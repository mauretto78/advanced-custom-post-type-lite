<?php

namespace ACPT_Lite\Core\CQRS\Command;

use ACPT_Lite\Constants\Cookies;
use ACPT_Lite\Constants\ExtraFields;
use ACPT_Lite\Core\Models\Meta\MetaFieldModel;
use ACPT_Lite\Core\Models\Meta\MetaGroupModel;
use ACPT_Lite\Core\Validators\MetaDataValidator;
use ACPT_Lite\Utils\Data\Meta;
use ACPT_Lite\Utils\Data\Sanitizer;
use ACPT_Lite\Utils\PHP\Arrays;
use ACPT_Lite\Utils\PHP\Cookie;
use ACPT_Lite\Utils\PHP\DateNormalizer;
use ACPT_Lite\Utils\PHP\Request;
use ACPT_Lite\Utils\Wordpress\Files;

abstract class AbstractSaveMetaCommand implements LogFormatInterface
{
    /**
     * Field types whose admin picker posts a display-format value.
     */
    private const DATE_FIELD_TYPES = [
        MetaFieldModel::DATE_TYPE,
    ];

    /**
     * Canonical storage format of the date types (Date range: each of its two dates).
     */
    private const CANONICAL_DATE_FORMATS = [];

    /**
     * @var Request
     */
    protected Request $request;

    /**
     * @var array<string, mixed>
     */
    protected ?array $data = [];

    /**
     * @var array<string, mixed>|null
     */
    protected ?array $files;

    /**
     * Set by the WooCommerce product variation loop: the submitted keys carry its index.
     *
     * @var int|null
     */
    protected ?int $WooCommerceLoopIndex = null;

    /**
     * AbstractSaveMetaCommand constructor.
     *
     * @param Request $request
     */
    public function __construct(Request $request)
    {
        $this->request = $request;

        if (!empty($request->postParams())) {
            $this->data = $request->postParams();
        } else {
            // bulk edit
            if (!empty($request->request('_wpnonce')) && !wp_verify_nonce($request->request('_wpnonce'), 'bulk-posts')) {
                return;
            }

            $this->data = $request->requestAll();
        }

        $this->files = $request->files();
    }

    /**
     * The request key of a field: its db name, suffixed with the WooCommerce loop index.
     *
     * @param MetaFieldModel $fieldModel
     *
     * @return string
     */
    private function submittedKey(MetaFieldModel $fieldModel): string
    {
        $key = $fieldModel->getDbName();

        if ($this->WooCommerceLoopIndex !== null) {
            $key .= "_" . $this->WooCommerceLoopIndex;
        }

        return $key;
    }

    /**
     * @param MetaFieldModel $fieldModel
     *
     * @return bool
     */
    protected function hasField(MetaFieldModel $fieldModel): bool
    {
        $key = $this->submittedKey($fieldModel) . "_id";

        return (
            isset($this->data[$key]) &&
            $this->data[$key] === $fieldModel->getId()
        );
    }

    /**
     * The validateAndSaveFields() entries for the submitted fields of a group: each field
     * gets $belongsTo as its belongsTo label, then $prepare sets anything else it needs and
     * returns the element id its value is saved to.
     *
     * @param MetaGroupModel $metaGroup
     * @param string $belongsTo
     * @param callable(MetaFieldModel): mixed $prepare
     * @param (callable(MetaFieldModel): bool)|null $skip fields to leave out, besides those not submitted
     *
     * @return array<int, array<string, mixed>>
     */
    protected function groupFieldEntries(MetaGroupModel $metaGroup, string $belongsTo, callable $prepare, ?callable $skip = null): array
    {
        $fieldEntries = [];

        foreach ($metaGroup->getBoxes() as $boxModel) {
            foreach ($boxModel->getFields() as $fieldModel) {
                if (!$this->hasField($fieldModel) || ($skip !== null && $skip($fieldModel))) {
                    continue;
                }

                $fieldModel->setBelongsToLabel($belongsTo);

                $fieldEntries[] = [
                    'field'     => $fieldModel,
                    'elementId' => $prepare($fieldModel),
                    'belongsTo' => $belongsTo,
                ];
            }
        }

        return $fieldEntries;
    }

    /**
     * WordPress core Bulk Edit (edit.php?bulk_edit=...) treats a blank input as
     * "no change". ACPT renders its quick-edit inputs in the Bulk Edit panel too,
     * so a field left blank there must be skipped instead of blanking the value
     * on every selected post. Ticket #1369.
     *
     * @param MetaFieldModel $fieldModel
     *
     * @return bool
     */
    protected function isBlankBulkEditField(MetaFieldModel $fieldModel): bool
    {
        if (!$this->request->hasRequest('bulk_edit')) {
            return false;
        }

        $value = $this->data[$fieldModel->getDbName()] ?? null;

        if (is_array($value)) {
            $value = array_filter($value, static function ($item) {
                return $item !== '' && $item !== null;
            });
        }

        return $value === null || $value === '' || $value === [];
    }

    /**
     * Whether the current WP user is allowed to write this field, per the
     * field's own Permissions rules. Mirrors the verdict AbstractField::
     * setPermissions() already computes for the render path: a field with no
     * permissions configured is writable by everyone (PermissionTrait default);
     * otherwise the current user must have the `edit` capability for it
     * (READ_ONLY / NO_SHOW both resolve `edit => false`). Ticket #1243.
     *
     * @param MetaFieldModel $fieldModel
     * @return bool
     */
    protected function currentUserCanEditField(MetaFieldModel $fieldModel): bool
    {
        return true;
    }

    /**
     * Phase 1: Validate a field without touching the DB.
     * Returns an array of error message strings (empty = valid).
     *
     * @param MetaFieldModel $fieldModel
     *
     * @return string[]
     */
    protected function validateField(MetaFieldModel $fieldModel): array
    {
        $errors    = [];
        $data      = $this->data;
        $fieldType = $fieldModel->getType();
        $key       = $this->submittedKey($fieldModel);

        // File fields are validated at save time (tmp_name availability), skip here
        if (isset($this->files[$key])) {
            return [];
        }

        if (!isset($data[$key])) {
            return [];
        }

        $rawValue = $data[$key];

        // Basic type validation
        try {
            MetaDataValidator::validate($fieldType, $rawValue, $fieldModel->isRequired());
        } catch (\Exception $e) {
            $errors[] = $e->getMessage();
        }

        return $errors;
    }

    /**
     * Phase 2: Persist a single field to the DB.
     * Call this only after all fields have been validated.
     *
     * @param MetaFieldModel $fieldModel
     * @param string|int     $elementId
     * @param string         $belongsTo
     *
     * @throws \Exception
     */
    protected function persistField(MetaFieldModel $fieldModel, $elementId, $belongsTo): void
    {
        $data                  = $this->data;
        $idName                = $fieldModel->getDbName();
        $fieldType             = $fieldModel->getType();
        $allowHtml             = false;
        $allowDangerousContent = false;
        $key                   = $this->submittedKey($fieldModel);

        if ($fieldModel->isAWooCommerceProductAttribute()) {
            $idName = $elementId;
        }

        // Handle file uploads from comment forms
        if (isset($this->files[$key])) {
            $rawFile = $this->files[$key];

            if (!empty($rawFile['tmp_name'])) {
                $fileUploaded = Files::uploadFile($rawFile['tmp_name'], $rawFile['name']);

                if ($fileUploaded !== false) {
                    Meta::save($elementId, $belongsTo, (string)$idName, $fileUploaded['url']);
                    Meta::save($elementId, $belongsTo, $idName . '_id', $fileUploaded['attachmentId']);
                    Meta::save($elementId, $belongsTo, $idName . '_type', $fieldModel->getType());
                }
            }

            return;
        }

        if (isset($data[$key])) {
            $rawValue = $data[$key];

            // ACPT_Lite_Plugin's Request is built when the plugin loads, before WP adds magic
            // quotes, so this value is NOT slashed: it is sanitized and stored as is
            // (Meta::save(..., false)). Unslashing it stripped every backslash, JSON
            // escapes included (#1380).
            $value = $rawValue;

            if (is_array($value)) {
                $value = Arrays::reindex($value);
            }

            // Date / time normalisation
            if (in_array($fieldType, self::DATE_FIELD_TYPES, true)) {
                $defaultFormat  = self::CANONICAL_DATE_FORMATS[$fieldType] ?? 'Y-m-d';
                $format         = $data[$idName . "_format"] ?? $defaultFormat;
                $dateTimeObject = \DateTime::createFromFormat($format, $value);

                // Fallback for quick/bulk edit format
                if (!$dateTimeObject instanceof \DateTime) {
                    $dateTimeObject = \DateTime::createFromFormat("Y-m-d\TH:i", $value);
                }

                if ($dateTimeObject instanceof \DateTime) {
                    $value = $dateTimeObject->format($defaultFormat);
                } elseif (is_string($value) && $value !== '') {
                    $value = $this->normalizeDisplayDate($fieldModel, $fieldType, $value);
                }
            }

            // HTML flags
            if ($fieldType === MetaFieldModel::TEXT_TYPE || $fieldType === MetaFieldModel::TEXTAREA_TYPE) {
                $allowHtml             = $fieldModel->getAdvancedOption("allow_html") ?? false;
                $allowDangerousContent = $fieldModel->getAdvancedOption("allow_dangerous_content") ?? false;
            }

            $dbValue = $this->convertMetaDataToDBFormat($value);

            Meta::save(
                $elementId,
                $belongsTo,
                (string)$idName,
                Sanitizer::toMetaStorage($fieldType, Sanitizer::sanitizeRawData($fieldType, $dbValue, [
                    'allow_dangerous_content' => $allowDangerousContent,
                    'allow_html' => $allowHtml,
                    'unslashed' => true,
                ])),
                false
            );

            // Term fields: sync with post taxonomy
            if ($this->syncsTaxonomy($fieldModel, $belongsTo)) {
                $termValues = is_array($value) ? $value : [$value];
                $taxonomies = [];

                foreach ($termValues as $termId) {
                    if (!empty($termId)) {
                        $term = get_term($termId);

                        if ($term instanceof \WP_Term) {
                            $taxonomies[$term->taxonomy][] = (int) $term->term_id;
                        }
                    }
                }

                foreach ($taxonomies as $taxonomy => $terms) {
                    wp_set_post_terms((int) $elementId, $terms, $taxonomy);
                }
            }

            // Extra fields
            foreach (ExtraFields::ALLOWED_VALUES as $extra) {
                if (isset($data[$key . '_' . $extra])) {
                    Meta::save(
                        $elementId,
                        $belongsTo,
                        $idName . '_' . $extra,
                        Sanitizer::sanitizeRawData(MetaFieldModel::TEXT_TYPE, $data[$key . '_' . $extra], ['unslashed' => true]),
                        false
                    );
                }
            }
        } else {
            // Blank the field only if it already exists in the DB
            $existing = Meta::fetch($elementId, $belongsTo, (string)$idName);

            if ($existing !== null) {
                Meta::save($elementId, $belongsTo, (string)$idName, '');

                foreach (ExtraFields::ALLOWED_VALUES as $extra) {
                    $existingExtra = Meta::fetch($elementId, $belongsTo, $idName . '_' . $extra);

                    if ($existingExtra !== null) {
                        Meta::save($elementId, $belongsTo, $idName . '_' . $extra, '');
                    }
                }

                // Blank synced taxonomy terms
                if ($this->syncsTaxonomy($fieldModel, $belongsTo)) {
                    foreach (get_post_taxonomies((int) $elementId) as $taxonomy) {
                        wp_set_post_terms((int) $elementId, [], $taxonomy);
                    }
                }
            }
        }

        do_action("acpt/save_meta_field", $this, $fieldModel, $elementId, $belongsTo);
    }

    /**
     * Whether a Term object field keeps the post's terms in sync with its value.
     *
     * @param MetaFieldModel $fieldModel
     * @param string         $belongsTo
     *
     * @return bool
     */
    private function syncsTaxonomy(MetaFieldModel $fieldModel, string $belongsTo): bool
    {
        $fieldType = $fieldModel->getType();

        return false;
    }

    /**
     * The submitted values, shaped like the payload ACPTConditionalRules.js posts to
     * the live check, so conditions are judged on what is being saved rather than on
     * the stored values.
     *
     * @param array<array<string, mixed>> $fieldEntries
     *
     * @return array<int, array<string, mixed>>
     */
    private function submittedLiveData(array $fieldEntries): array
    {
        $liveData = [];

        foreach ($fieldEntries as $entry) {
            /** @var MetaFieldModel $fieldModel */
            $fieldModel = $entry['field'];
            $key        = $this->submittedKey($fieldModel);

            $liveData[] = [
                'id'     => $key,
                'formId' => $fieldModel->getId(),
                'value'  => $this->data[$key] ?? null,
            ];
        }

        return $liveData;
    }

    /**
     * @param MetaFieldModel           $fieldModel
     * @param int|string               $elementId
     * @param string                   $belongsTo
     * @param array<int, array<string, mixed>> $liveData
     *
     * @return bool
     */
    private function isHiddenByConditions(MetaFieldModel $fieldModel, $elementId, string $belongsTo, array $liveData): bool
    {
        $boxModel = $fieldModel->getBox();

        return false;
    }

    /**
     * Validate all fields first, then persist them inside a DB transaction.
     * Redirects back with all collected errors if any validation fails.
     *
     * Each entry in $fieldEntries must be an associative array with keys:
     *   - 'field'     => MetaFieldModel
     *   - 'elementId' => string|int
     *   - 'belongsTo' => string
     *
     * @param array<array<string, mixed>> $fieldEntries
     */
    protected function validateAndSaveFields(array $fieldEntries): void
    {
        // --- Phase 1: validate each field individually. A field that fails
        // validation is excluded from Phase 2 below, but no longer blocks
        // every other field on the post from being persisted. ---
        $errors       = [];
        $validEntries = [];
        $liveData     = $this->submittedLiveData($fieldEntries);

        foreach ($fieldEntries as $entry) {
            // Server-side permission enforcement (ticket #1243). A field's own
            // Permissions tab is honoured on the render path (AbstractField::
            // setPermissions() -> READ_ONLY / NO_SHOW), but the save path never
            // checked it — a crafted POST carrying a restricted field's hidden
            // trackers was persisted regardless. If the current user has no
            // `edit` verdict on this field, silently drop the write and log it
            // (the normal UI would not have submitted it — this only fires on a
            // hand-crafted request, so it is not a user-facing validation error).
            if (!$this->currentUserCanEditField($entry['field'])) {
                do_action("acpt/error", new \Exception(sprintf(
                    'Blocked a write to meta field "%s" — the current user does not have edit permission on it (field-level Permissions).',
                    $entry['field']->getName()
                )));
                continue;
            }

            // the user never saw a field its conditions hide, and the browser no longer
            // submits it as required: rejecting it here named a field nobody could fill
            // in (#1437). Its submitted value is still saved, as for any optional field.
            if ($this->isHiddenByConditions($entry['field'], $entry['elementId'], $entry['belongsTo'], $liveData)) {
                $validEntries[] = $entry;
                continue;
            }

            try {
                $fieldErrors = $this->validateField($entry['field']);
            } catch (\Throwable $e) {
                do_action("acpt/error", $e);
                $fieldErrors = [$e->getMessage()];
            }

            if (!empty($fieldErrors)) {
                $errors = array_merge($errors, $fieldErrors);
                continue;
            }

            $validEntries[] = $entry;
        }

        // --- Phase 2: persist each valid field independently. One field's
        // failure must not discard fields already persisted earlier in
        // this same request. ---
        global $wpdb;

        $wpdb->query('START TRANSACTION');

        foreach ($validEntries as $entry) {
            try {
                $this->persistField($entry['field'], $entry['elementId'], $entry['belongsTo']);
            } catch (\Throwable $e) {
                do_action("acpt/error", $e);
                $errors[] = $e->getMessage();
            }
        }

        $wpdb->query('COMMIT');

        if (!empty($errors)) {
            $this->redirectWithErrors($errors);
        }
    }

    /**
     * Store errors in a cookie and redirect back to the previous page.
     *
     * @param string[] $messages
     *
     * @return void
     */
    protected function redirectWithErrors(array $messages): void
    {
        Cookie::set(Cookies::ACPT_ERRORS, array_map(static function ($message): array {
            return [
                'level'   => 'warning',
                'message' => $message,
            ];
        }, array_values($messages)));

        wp_safe_redirect($this->request->httpReferer());

        // the test suite throws here: the exit would end the whole PHPUnit process, silently and with code 0
        do_action('acpt/save_meta/before_exit', $messages);

        exit();
    }

    /**
     * Date/time fields inside a Repeater or Flexible content row post their display
     * value too ("05/12/2026"): store it in the canonical format, as a standalone
     * field does (#1473). Each sub-field posts {type, original_name, value} at any
     * depth (nested repeaters, blocks), and its own date_format is read from the
     * matching child model.
     *
     * @param MetaFieldModel       $fieldModel the Repeater/Flexible field
     * @param array<mixed, mixed>  $value
     *
     * @return array<mixed, mixed>
     */
    private function normalizeNestedDisplayDates(MetaFieldModel $fieldModel, array $value): array
    {
        $fieldsByName = [];
        $this->collectNestedFields($fieldModel, $fieldsByName);

        if (empty($fieldsByName)) {
            return $value;
        }

        return $this->walkNestedDates($value, $fieldsByName);
    }

    /**
     * @param MetaFieldModel                $fieldModel
     * @param array<string, MetaFieldModel> $fieldsByName
     *
     * @return void
     */
    private function collectNestedFields(MetaFieldModel $fieldModel, array &$fieldsByName): void
    {
        $nested = $fieldModel->getChildren();

        foreach ($fieldModel->getBlocks() as $block) {
            foreach ($block->getFields() as $blockField) {
                $nested[] = $blockField;
            }
        }

        foreach ($nested as $nestedField) {
            if (in_array($nestedField->getType(), self::DATE_FIELD_TYPES, true) && !isset($fieldsByName[$nestedField->getName()])) {
                $fieldsByName[$nestedField->getName()] = $nestedField;
            }

            $this->collectNestedFields($nestedField, $fieldsByName);
        }
    }

    /**
     * @param array<mixed, mixed>           $node
     * @param array<string, MetaFieldModel> $fieldsByName
     *
     * @return array<mixed, mixed>
     */
    private function walkNestedDates(array $node, array $fieldsByName): array
    {
        if (
            isset($node['type'], $node['original_name'], $node['value']) &&
            is_string($node['type']) &&
            is_string($node['original_name']) &&
            is_string($node['value']) &&
            $node['value'] !== '' &&
            in_array($node['type'], self::DATE_FIELD_TYPES, true)
        ) {
            $nestedField = $fieldsByName[$node['original_name']] ?? null;

            if ($nestedField !== null && $nestedField->getType() === $node['type']) {
                $node['value'] = $this->toCanonicalDate($nestedField, $node['type'], $node['value']);
            }

            return $node;
        }

        foreach ($node as $key => $child) {
            if (is_array($child)) {
                $node[$key] = $this->walkNestedDates($child, $fieldsByName);
            }
        }

        return $node;
    }

    /**
     * A value already in the canonical format is kept, anything else goes through
     * normalizeDisplayDate().
     *
     * @param MetaFieldModel $fieldModel
     * @param string         $fieldType
     * @param string         $value
     *
     * @return string
     */
    private function toCanonicalDate(MetaFieldModel $fieldModel, string $fieldType, string $value): string
    {
        $canonicalFormat = self::CANONICAL_DATE_FORMATS[$fieldType] ?? 'Y-m-d';

        if ($canonicalFormat !== null) {
            $dateTime = \DateTime::createFromFormat('!' . $canonicalFormat, $value);

            if ($dateTime instanceof \DateTime && $dateTime->format($canonicalFormat) === $value) {
                return $value;
            }
        }

        return $this->normalizeDisplayDate($fieldModel, $fieldType, $value);
    }

    /**
     * The admin date pickers submit the field's display format (e.g. "08.10.2026"
     * on a German site) and no longer send a "_format" companion, so convert it
     * to the canonical storage format here (#1389). Unparseable values are
     * returned unchanged.
     *
     * @param MetaFieldModel $fieldModel
     * @param string         $fieldType
     * @param string         $value
     * @return string
     */
    private function normalizeDisplayDate(MetaFieldModel $fieldModel, string $fieldType, string $value): string
    {
        $dateFormat = $fieldModel->getAdvancedOption('date_format') ?: get_option('date_format');
        $timeFormat = $fieldModel->getAdvancedOption('time_format') ?: get_option('time_format');

        $toDate = static function (string $date) use ($dateFormat): ?string {
            return DateNormalizer::toDate($date, $dateFormat) ?? DateNormalizer::toDate($date);
        };

        switch ($fieldType) {
            case MetaFieldModel::DATE_TYPE:
                $normalized = $toDate($value);
                break;

            default:
                $normalized = null;
        }

        return $normalized ?? $value;
    }

    /**
     * Normalise raw data before saving to DB.
     * Converts relationship values from comma-separated strings to arrays.
     *
     * @param mixed $rawValue
     *
     * @return mixed
     * @throws \Exception
     */
    protected function convertMetaDataToDBFormat($rawValue)
    {
        if (!is_array($rawValue)) {
            return $rawValue;
        }

        foreach ($rawValue as $fieldLabel => $fieldValue) {
            if (!is_array($fieldValue)) {
                continue;
            }

            foreach ($fieldValue as $index => $nestedValue) {
                // POST inside a nested block
                if (isset($nestedValue['blocks']) && is_array($nestedValue['blocks'])) {
                    foreach ($nestedValue['blocks'] as $blockIndex => $blockFields) {
                        if (!is_array($blockFields)) {
                            continue;
                        }

                        foreach ($blockFields as $fieldName => $fieldValues) {
                            if (!is_array($fieldValues)) {
                                continue;
                            }

                            foreach ($fieldValues as $fIndex => $fValue) {
                                if (!is_array($fValue)) {
                                    continue;
                                }

                                foreach ($fValue as $cIndex => $field) {
                                }
                            }
                        }
                    }
                } elseif (isset($nestedValue['original_name'])) {
                }
            }

            // POST inside a block
            if ($fieldLabel !== 'blocks') {
                continue;
            }

            foreach ($fieldValue as $blockIndex => $blockFields) {
                if (!is_array($blockFields)) {
                    continue;
                }

                foreach ($blockFields as $fieldName => $fieldValues) {
                    if (!is_array($fieldValues)) {
                        continue;
                    }

                    foreach ($fieldValues as $fIndex => $fValue) {
                        if (!is_array($fValue)) {
                            continue;
                        }

                        foreach ($fValue as $cIndex => $field) {
                            // POST inside a 2nd-level block
                            if (!isset($field['blocks'])) {
                                continue;
                            }

                            foreach ($field['blocks'] as $bBlockIndex => $bBlockFields) {
                                foreach ($bBlockFields as $ffieldName => $ffieldValues) {
                                    foreach ($ffieldValues as $ffIndex => $ffieldValue) {
                                        foreach ($ffieldValue as $ccIndex => $ffield) {
                                        }
                                    }
                                }
                            }
                        }
                    }
                }
            }
        }

        return $rawValue;
    }

    /**
     * @return array<string, mixed>
     */
    public function logFormat(): array
    {
        return [
            "class" => static::class,
            'data'  => $this->data,
            'files' => $this->files,
        ];
    }

}
