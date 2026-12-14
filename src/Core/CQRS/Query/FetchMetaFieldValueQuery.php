<?php

namespace ACPT_Lite\Core\CQRS\Query;

use ACPT_Lite\Core\CQRS\Command\AbstractMetaFieldValueCommand;
use ACPT_Lite\Core\Helper\Strings;
use ACPT_Lite\Core\Models\Meta\MetaFieldModel;
use ACPT_Lite\Utils\PHP\Date;
use ACPT_Lite\Utils\Wordpress\WPAttachment;
use ACPT_Lite\Utils\Wordpress\WPUtils;

class FetchMetaFieldValueQuery extends AbstractMetaFieldValueCommand implements QueryInterface
{
    /**
     * @return mixed
     * @throws \Exception
     */
    public function execute()
    {
        // Prevent any error if one of those functions is undefined:
        if (!function_exists('get_user_by')) {
            include_once(ABSPATH . 'wp-includes/pluggable.php');
        }

        if (!function_exists('get_term')) {
            include_once(ABSPATH . 'wp-includes/taxonomy.php');
        }

        $saved_field_type = $this->getData('_type') ?? $this->fieldModel->getType();
        $saved_field_value = $this->getData();

        if ($saved_field_value === null || $saved_field_value === '') {
            return null;
        }

        [$before, $after] = $this->beforeAndAfter();

        if ($this->return === "string") {
            return $before . Strings::intoString($saved_field_value) . $after;
        }

        switch ($saved_field_type) {
            // DATE_TYPE
            case MetaFieldModel::DATE_TYPE:

                $defaultFormat = 'Y-m-d';
                $dateFormat = $this->fieldModel->getAdvancedOption('date_format') ?? get_option('date_format');
                $savedFormat =  $this->getData('_format') ?? $defaultFormat;
                $saved_date = $this->createDateFromFormats($saved_field_value, [$savedFormat, $dateFormat, $defaultFormat]);

                if ($saved_date === null) {
                    return null;
                }

                $date = Date::format($dateFormat, $saved_date);

                return $this->formatRawValue([
                    'format' => $dateFormat,
                    'object' => $saved_date,
                    'value'  => $this->formatNestedRawValue($date, $after, $before),
                ], $after, $before);

                // DEFAULT VALUE
            default:

                $allowHtml = $this->fieldModel->getAdvancedOption("allow_html");

                if ($allowHtml == 1) {
                    $saved_field_value = html_entity_decode($saved_field_value);
                }

                if (!is_string($saved_field_value)) {
                    $saved_field_value = (string)$saved_field_value;
                }

                return $this->formatRawValue(WPUtils::renderShortCode($saved_field_value), $after, $before);
        }
    }

    /**
     * The field's "before" and "after" advanced options (the last of each, empty included).
     *
     * @return array{0: mixed, 1: mixed}
     */
    private function beforeAndAfter(): array
    {
        $before = null;
        $after  = null;

        foreach ($this->fieldModel->getAdvancedOptions() as $advancedOption) {
            if ($advancedOption->getKey() === 'after') {
                $after = $advancedOption->getValue();
            }

            if ($advancedOption->getKey() === 'before') {
                $before = $advancedOption->getValue();
            }
        }

        return [$before, $after];
    }

    /**
     * The value parsed with the first of the formats that matches it.
     *
     * @param mixed             $value
     * @param array<int, mixed> $formats
     *
     * @return \DateTime|null
     */
    private function createDateFromFormats($value, array $formats): ?\DateTime
    {
        foreach ($formats as $format) {
            $date = \DateTime::createFromFormat($format, $value);

            if ($date instanceof \DateTime) {
                return $date;
            }
        }

        return null;
    }

    /**
     * @return string|null
     */
    private function getAttachmentId(): ?string
    {
        // legacy format
        $legacyId = $this->getData('_id');

        if (!empty($legacyId) && is_numeric($legacyId)) {
            return (string)$legacyId;
        }

        // current format
        $attachmentId = $this->getData('_attachment_id');

        return $attachmentId ? (string)$attachmentId : null;
    }

    /**
     * @param mixed $value
     * @param mixed $after
     * @param mixed $before
     * @return array<string, mixed>|string
     */
    private function formatRawValue($value, $after = null, $before = null)
    {
        if ($this->withContext) {
            return [
                'before' => $before,
                'value' => $value,
                'after' => $after,
            ];
        }

        if (is_string($value)) {
            return $before.$value.$after;
        }

        return $value;
    }

    /**
     * @param mixed $value
     * @param mixed $after
     * @param mixed $before
     * @return mixed
     */
    private function formatNestedRawValue($value, $after = null, $before = null)
    {
        if ($this->withContext) {
            return $value;
        }

        if (is_string($value)) {
            return $before.$value.$after;
        }

        return $value;
    }

    /**
     * @param int    $postId
     * @param string $return
     * @return int|\WP_Post|null
     */
    private function getPost(int $postId, string $return = 'object')
    {
        if ($return === 'raw') {
            return (int)$postId;
        }

        return get_post($postId);
    }

    /**
     * @param int    $termId
     * @param string $return
     * @return int|\WP_Term|null
     */
    private function getTerm(int $termId, string $return = 'object')
    {
        if ($return === 'raw') {
            return (int)$termId;
        }

        $term = get_term($termId);

        return ($term instanceof \WP_Term) ? $term : null;
    }

    /**
     * @param int    $userId
     * @param string $return
     * @return int|\WP_User
     */
    private function getUser(int $userId, string $return = 'object')
    {
        if ($return === 'raw') {
            return (int)$userId;
        }

        $user = get_user_by('id', $userId);

        if ($user instanceof \WP_User) {
            return $user;
        }

        return 0;
    }

    /**
     * @param mixed  $id
     * @param string $return
     * @return WPAttachment|int|null
     */
    private function getAttachment($id, string $return = 'object')
    {
        // if $id is the media ID
        if (is_numeric($id)) {
            if ($return === 'raw') {
                return (int)$id;
            }

            $wpAttachment = WPAttachment::fromId((int)$id);

            if ($wpAttachment->isEmpty()) {
                return null;
            }

            return $wpAttachment;
        }

        // if $id is the media URL
        $wpAttachment = WPAttachment::fromUrl($id);

        if ($wpAttachment->isEmpty()) {
            return null;
        }

        if ($return === 'raw') {
            return (int)$wpAttachment->getId();
        }

        return $wpAttachment;
    }

}
