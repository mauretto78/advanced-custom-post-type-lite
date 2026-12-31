<?php

namespace ACPT_Lite\Core\Generators;

use ACPT_Lite\Core\Generators\Meta\Fields\AbstractField;
use ACPT_Lite\Constants\MetaTypes;
use ACPT_Lite\Core\Helper\Fields;
use ACPT_Lite\Core\Helper\Strings;
use ACPT_Lite\Core\Models\Meta\MetaBoxModel;
use ACPT_Lite\Core\Models\Meta\MetaFieldModel;
use ACPT_Lite\Core\Models\Meta\MetaGroupModel;
use ACPT_Lite\Utils\PHP\Url;
use ACPT_Lite\Utils\Wordpress\Posts;
use ACPT_Lite\Utils\Wordpress\Terms;
use ACPT_Lite\Utils\Wordpress\Translator;
use ACPT_Lite\Utils\Wordpress\Users;

/**
 * *************************************************
 * AbstractGenerator class
 * *************************************************
 *
 * @author Mauro Cassani
 * @link https://github.com/mauretto78/
 */
abstract class AbstractGenerator
{
    public const NONCE_FIELD_NAME = 'acpt_nonce';

    /**
     * Helper method, that attaches a passed function to the 'init' WP action
     * @param callable $cb callback function.
     */
    protected function init(callable $cb): void
    {
        add_action("init", $cb);
    }

    /**
     * @param callable $cb
     */
    protected function postTypeLink(callable $cb): void
    {
        add_filter("post_type_link", $cb, 10, 2);
    }

    /**
     * Helper method, that attaches a passed function to the 'admin_init' WP action
     * @param callable $cb callback function.
     */
    protected function adminInit(callable $cb): void
    {
        add_action("admin_init", $cb);
    }

    /**
     * @param callable $cb
     */
    protected function woocommerceProductDataTabs(callable $cb): void
    {
        add_filter('woocommerce_product_data_tabs', $cb);
    }

    /**
     * @param callable $cb
     */
    protected function woocommerceProductDataPanels(callable $cb): void
    {
        add_filter('woocommerce_product_data_panels', $cb);
    }

    /**
     * @param callable $cb
     */
    protected function woocommerceProcessProductMeta(callable $cb): void
    {
        add_filter('woocommerce_process_product_meta', $cb);
    }

    /**
     * @param callable $cb
     */
    protected function woocommerceProductTabs(callable $cb): void
    {
        add_filter('woocommerce_product_tabs', $cb);
    }

    /**
     * @param callable $cb
     */
    protected function adminHead(callable $cb): void
    {
        add_action('admin_head', $cb);
    }

    /**
     * Enqueue JS scripts
     *
     * @param string $action
     */
    public function enqueueScripts(string $action): void
    {
        $pagenow = Url::pagenow();

        $belongsTo = null;
        $elementId = null;

        switch ($pagenow) {
            case "profile.php":
                if (function_exists('wp_get_current_user')) {
                    $elementId = wp_get_current_user()->ID;
                }
                $belongsTo = MetaTypes::USER;
                break;

            case "user-edit.php":
                $elementId = $_GET['user_id'] ?? null;
                $belongsTo = MetaTypes::USER;
                break;

            case "comment.php":
                $elementId = $_GET['c'] ?? null;
                $belongsTo = MetaTypes::COMMENT;
                break;

            case "post-new.php":
            case "post.php":
                $elementId = $_GET['post'] ?? 'post-new';
                $belongsTo = MetaTypes::CUSTOM_POST_TYPE;
                break;

            case "edit-tags.php":
                $elementId = $_GET['taxonomy'] ?? null;
                $belongsTo = MetaTypes::TAXONOMY;
                break;

            case "term.php":
                $elementId = $_GET['tag_ID'] ?? null;
                $belongsTo = MetaTypes::TAXONOMY;
                break;

        }

        // validation rules and conditional rendering are not part of ACPT Lite
    }

    /**
     * This method is used by CPT and Comment meta field generators
     *
     * @param MetaFieldModel $fieldModel
     *
     * @return array<string, mixed>
     */
    protected function generateMetaBoxFieldArray(MetaFieldModel $fieldModel): array
    {
        $options = [];

        foreach ($fieldModel->getOptions() as $optionModel) {
            $options[] = [
                'label' => $optionModel->getLabel(),
                'value' => $optionModel->getValue(),
            ];
        }

        $children = [];

        foreach ($fieldModel->getChildren() as $childFieldModel) {
            $children[] = $this->generateMetaBoxFieldArray($childFieldModel);
        }

        $advancedOptions = [];

        foreach ($fieldModel->getAdvancedOptions() as $advancedOptionModel) {
            if ($advancedOptionModel->isPlaceholder()) {
                continue;
            }

            $advancedOptions[] = [
                'key' => $advancedOptionModel->getKey(),
                'value' => $advancedOptionModel->getValue(),
            ];
        }

        $validationRules = [];

        foreach ($fieldModel->getValidationRules() as $validationRuleModel) {
            $validationRules[] = [
                'condition' => $validationRuleModel->getCondition(),
                'value' => $validationRuleModel->getValue(),
            ];
        }

        $blocks = [];

        foreach ($fieldModel->getBlocks() as $blockModel) {
            $nestedFields = [];

            foreach ($blockModel->getFields() as $nestedFieldModel) {
                $nestedFields[] = $this->generateMetaBoxFieldArray($nestedFieldModel);
            }

            $blocks[] = [
                'id' => $blockModel->getId(),
                'name' => $blockModel->getName(),
                'label' => $blockModel->getLabel(),
                'fields' => $nestedFields
            ];
        }

        return [
            'id' => $fieldModel->getId(),
            'type' => $fieldModel->getType(),
            'name' => $fieldModel->getName(),
            'defaultValue' => $fieldModel->getDefaultValue(),
            'description' => $fieldModel->getDescription(),
            'isRequired' => $fieldModel->isRequired(),
            'isShowInArchive' => $fieldModel->isShowInArchive(),
            'sort' => $fieldModel->getSort(),
            'options' => $options,
            'relations' => [],
            'children' => $children,
            'advancedOptions' => $advancedOptions,
            'validationRules' => $validationRules,
            'blocks' => $blocks,
        ];
    }

    /**
     * This method is used to generate quick edit fields
     *
     * @param string $key
     * @param string $label
     * @param mixed $value
     * @param MetaFieldModel $metaBoxFieldModel
     *
     * @return string
     */
    protected static function generateQuickEditField(string $key, string $label, $value, MetaFieldModel $metaBoxFieldModel): string
    {
        $return = '<fieldset class="inline-edit-col-right" id="#edit-'. $key.'">';
        $return .= '<input type="hidden" name="meta_fields[]" value="'. $key.'">';
        $return .= '<input type="hidden" name="meta_fields[]" value="'. $key.'_type">';
        $return .= '<input type="hidden" name="meta_fields[]" value="'. $key.'_id">';
        $return .= '<input type="hidden" name="'. $key.'_type" value="'. $metaBoxFieldModel->getType().'">';
        $return .= '<input type="hidden" name="'. $key.'_required" value="'. $metaBoxFieldModel->isRequired() .'">';
        $return .= '<input type="hidden" name="'. $key.'_id" value="'. $metaBoxFieldModel->getId() .'">';
        $return .= '<div class="inline-edit-col">';
        $return .= '<label>';
        $return .= '<span class="title">'.$label.'</span>';
        $return .= '<span class="input-text-wrap">';
        $type = $metaBoxFieldModel->getType();

        switch ($type) {
            // DATE_TYPE
            case MetaFieldModel::DATE_TYPE:
                $return .= '<input type="date" name="'. $key. '" data-acpt-column="column-'. $key. '" class="" value="'. $value.'">';
                break;

                // EMAIL_TYPE
            case MetaFieldModel::EMAIL_TYPE:
                $return .= '<input type="email" name="'. $key. '" data-acpt-column="column-'. $key. '" class="" value="'. $value.'">';
                break;

                // SELECT_TYPE
                // SELECT_MULTI_TYPE
            case MetaFieldModel::SELECT_TYPE:
                if ($type === MetaFieldModel::SELECT_TYPE) {
                    $fieldName = $key;
                } else {
                    $fieldName = $key."[]";
                }
                $multiple = '';
                $style = '';
                $select = '<select name="'. $fieldName. '" data-acpt-column="column-'. $key. '" class="" '.$multiple.' style="'.$style.'">';
                if (!$multiple) {
                    $select .= '<option value="">'.Translator::translate("--Select--").'</option>';
                }
                $selected = '';
                foreach ($metaBoxFieldModel->getOptions() as $option) {
                    if ($type === MetaFieldModel::SELECT_TYPE) {
                        $selected = selected($value, $option->getValue(), false);
                    } elseif (is_array($value)) {
                        $selected = selected(in_array($option->getValue(), $value), true, false);
                    }

                    $select .= '<option '.$selected.' value="'.$option->getValue().'">'.$option->getLabel().'</option>';
                }
                $select .= '</select>';
                $return .= $select;
                break;

                // TEXTAREA_TYPE
            case MetaFieldModel::TEXTAREA_TYPE:
                $return .= '<textarea name="'. $key. '" data-acpt-column="column-'. $key. '" class="" rows="5">'. $value.'</textarea>';
                break;

            default:
                if (!is_string($value)) {
                    $value = null;
                }

                $return .= '<input type="text" name="'. $key .'" data-acpt-column="column-'. $key.'" class="" value="'. $value .'">';
        }

        $return .= '</span>';
        $return .= '</label>';
        $return .= '</div>';
        $return .= '</fieldset>';

        return $return;
    }

    /**
     * @param MetaFieldModel $fieldModel
     *
     * @return array<mixed>
     */
    private static function postTypeList(MetaFieldModel $fieldModel): array
    {
        $postQuery = [];

        if ($fieldModel->getAdvancedOption('filter_post_type')) {
            $postQuery['post_type'] = $fieldModel->getAdvancedOption('filter_post_type');
        }

        if ($fieldModel->getAdvancedOption('filter_post_status')) {
            $postQuery['post_status'] = $fieldModel->getAdvancedOption('filter_post_status');
        }

        if ($fieldModel->getAdvancedOption('filter_taxonomy')) {
            $postQuery['taxonomy'] = $fieldModel->getAdvancedOption('filter_taxonomy');
        }

        return Posts::getList($postQuery);
    }

    /**
     * @param MetaFieldModel $fieldModel
     *
     * @return array<mixed>
     */
    private static function termList(MetaFieldModel $fieldModel): array
    {
        $termQuery = [];

        if ($fieldModel->getAdvancedOption('filter_taxonomy')) {
            $termQuery['taxonomy'] = $fieldModel->getAdvancedOption('filter_taxonomy');
        }

        return Terms::getList($termQuery);
    }

    /**
     * @param MetaFieldModel $fieldModel
     *
     * @return array<mixed>
     */
    private static function userList(MetaFieldModel $fieldModel): array
    {
        $userQuery = [];

        if ($fieldModel->getAdvancedOption('filter_role')) {
            $userQuery['role'] = $fieldModel->getAdvancedOption('filter_role');
        }

        return Users::getList($userQuery);
    }

    /**
     * @param string $postTypeName
     * @return string
     */
    protected function getPostTypeName(string $postTypeName): string
    {
        try {
            return apply_filters("modify_post_type_name", $postTypeName);
        } catch (\Exception $exception) {
            do_action("acpt/error", $exception);

            return $postTypeName;
        }
    }

    /**
     * @param MetaBoxModel $metaBoxModel
     * @return string
     */
    protected function metaBoxEditLinkButton(MetaBoxModel $metaBoxModel): string
    {
        // check admin permission
        if (!current_user_can('manage_options')) {
            return "";
        }

        $url = $this->generateEditMetaBoxLink($metaBoxModel);

        return "<a class='acpt-edit-field-group' target='_blank' href='".$url."'>".Translator::translate("Edit meta box")."</a>";
    }

    /**
     * Same as metaBoxEditLinkButton(), but tolerates a null box — the tab-display
     * generators resolve the "active" box via getBoxById(...) ?? getBoxes()[0],
     * both of which can be null (no/stale active-tab cookie, or a group with zero
     * boxes) — render nothing instead of fataling on the non-nullable param above.
     *
     * @param MetaBoxModel|null $metaBoxModel
     * @return string
     */
    protected function metaBoxEditLinkButtonOrEmpty(?MetaBoxModel $metaBoxModel): string
    {
        return $metaBoxModel !== null ? $this->metaBoxEditLinkButton($metaBoxModel) : '';
    }

    /**
     * @param MetaBoxModel $metaBoxModel
     * @return string
     */
    protected function metaBoxLabel(MetaBoxModel $metaBoxModel): string
    {
        return $metaBoxModel->getLabel() ?: $metaBoxModel->getName();
    }

    /**
     * Returns a hidden element containing the edit URL for the meta box.
     * JS will pick this up and inject the edit button into the appropriate header.
     *
     * @param MetaBoxModel $metaBoxModel
     * @return string
     */
    protected function metaBoxEditButtonPlaceholder(MetaBoxModel $metaBoxModel): string
    {
        if (!current_user_can('manage_options')) {
            return "";
        }

        $url = $this->generateEditMetaBoxLink($metaBoxModel);
        $label = Translator::translate("Edit meta box");

        return "<span class='acpt-edit-button-placeholder' data-acpt-edit-url='".$url."' data-acpt-edit-label='".$label."' style='display:none;'></span>";
    }

    /**
     * @param MetaBoxModel $metaBoxModel
     * @return string
     */
    protected function metaBoxHeading(MetaBoxModel $metaBoxModel): string
    {
        $boxLabel = "<div class='acpt-heading-wrapper'>";
        $boxLabel .= "<span class='acpt-heading-text'>";
        $boxLabel .= $this->metaBoxLabel($metaBoxModel);
        $boxLabel .= "</span>";
        $boxLabel .= $this->metaBoxEditLinkButton($metaBoxModel);
        $boxLabel .= "</div>";

        return $boxLabel;
    }

    /**
     * Whether the request is the edit screen of the post (or "Add new" when there is no post).
     *
     * @param int|null $postId
     *
     * @return bool
     */
    protected static function isPostEditScreen(?int $postId): bool
    {
        return
            ($postId === null && Url::pagenow() === 'post-new.php') ||
            (isset($_GET['post']) && $_GET['post'] == $postId) ||
            (isset($_GET['id']) && $_GET['id'] == $postId)
        ;
    }

    /**
     * The id of a new post's draft, if it already has values for these boxes, or null.
     *
     * The fields of post-new.php are built on admin_init, before WordPress creates the draft.
     * Polylang then copies the values of the original post to the draft of its translation: the
     * boxes showed them empty, and saving the post deleted them (#1490).
     *
     * @param int|null $postId null on post-new.php
     * @param mixed $post the post passed to the meta box
     * @param MetaBoxModel[] $boxes
     *
     * @return int|null
     */
    protected static function prefilledDraftId(?int $postId, $post, array $boxes): ?int
    {
        if ($postId !== null || !$post instanceof \WP_Post) {
            return null;
        }

        foreach ($boxes as $box) {
            foreach ($box->getFields() as $field) {
                if (metadata_exists('post', $post->ID, $field->getDbName())) {
                    return $post->ID;
                }
            }
        }

        return null;
    }

    /**
     * The hidden input with the id of the CCT record linked to the object, or ''
     * when the group is not a CCT copy or there is no record yet.
     * Without it the save creates a new record on every update (#1416).
     *
     * @param MetaGroupModel $group
     * @param array<string, mixed> $context the object, e.g. ['postId' => 12]
     * @param bool $escape
     *
     * @return string
     */
    public static function cctRecordIdInput(MetaGroupModel $group, array $context, bool $escape = true): string
    {
        return '';
    }

    /**
     * Rows of rendered fields, each with the number of its visible fields.
     *
     * @param MetaFieldModel[] $fields
     * @param callable(MetaFieldModel): ?AbstractField $fieldOf
     * @param bool $emptyWhenNoneVisible
     *
     * @return array<int, array<string, mixed>>
     */
    protected function buildFieldRows(array $fields, callable $fieldOf, bool $emptyWhenNoneVisible = true): array
    {
        $fieldRows = [];
        $visibleFieldsTotalCount = 0;

        foreach (Fields::extractFieldRows($fields) as $index => $row) {
            $visibleFieldsRowCount = 0;

            foreach ($row as $field) {
                $fieldGenerator = $fieldOf($field);

                if ($fieldGenerator) {
                    if ($fieldGenerator->isVisible()) {
                        $visibleFieldsTotalCount++;
                        $visibleFieldsRowCount++;
                    }

                    $fieldRows[$index]['fields'][] = $fieldGenerator->render();
                    $fieldRows[$index]['isVisible'] = $visibleFieldsRowCount;
                }
            }
        }

        if ($emptyWhenNoneVisible && $visibleFieldsTotalCount === 0) {
            return [];
        }

        return $fieldRows;
    }

    /**
     * @param array<int|string, array<string, mixed>> $rows from buildFieldRows()
     * @param string|null $rowClass the class of every row; null: "hidden" on a row without visible fields
     *
     * @return string
     */
    protected function fieldRowsHtml(array $rows, ?string $rowClass = null): string
    {
        $html = '';

        foreach ($rows as $row) {
            $html .= "<div class='acpt-admin-meta-row ".($rowClass ?? ($row['isVisible'] == 0 ? ' hidden' : ''))."'>";

            foreach ($row['fields'] as $field) {
                $html .= $field;
            }

            $html .= "</div>";
        }

        return $html;
    }

    /**
     * The boxes to render, with their field rows: visible (or revealed live by JS) and with fields.
     *
     * @param MetaGroupModel $group
     * @param mixed $elementId
     * @param string $belongsTo
     * @param callable(MetaFieldModel[]): array<int, array<string, mixed>> $fieldRowsOf
     *
     * @return \Generator<int, array{0: int, 1: MetaBoxModel, 2: bool, 3: array<int, array<string, mixed>>}>
     */
    protected function boxesWithRows(MetaGroupModel $group, $elementId, string $belongsTo, callable $fieldRowsOf): \Generator
    {
        foreach ($group->getBoxes() as $index => $metaBoxModel) {
            $rows = $fieldRowsOf($metaBoxModel->getFields());

            if (!empty($rows)) {
                yield [$index, $metaBoxModel, true, $rows];
            }
        }
    }

    /**
     * @param MetaBoxModel $metaBoxModel
     *
     * @return string
     */
    protected function postboxIdName(MetaBoxModel $metaBoxModel): string
    {
        return esc_html(Strings::toDBFormat($metaBoxModel->getName()).'_'.$metaBoxModel->getId());
    }

    /**
     * The class of a postbox, "closed" when its cookie says so.
     *
     * @param string $type e.g. acpt-tax-meta-box
     * @param string $element e.g. term-12
     * @param bool $isVisible
     *
     * @return string
     */
    protected function postboxClassName(string $type, string $element, bool $isVisible): string
    {
        $className = 'acpt-metabox '.$type.' '.$element.' postbox';
        $cookieName = 'acpt-metabox_'.$type.'_'.$element.'_postbox_closed';

        if (isset($_COOKIE[$cookieName]) && $_COOKIE[$cookieName] == 1) {
            $className .= ' closed';
        }

        if (!$isVisible) {
            $className .= ' hidden';
        }

        return $className;
    }

    /**
     * A postbox: header (title and toggle, unless hidden by the box settings), then $body.
     *
     * @param MetaBoxModel $metaBoxModel
     * @param string $className
     * @param string $headingTag
     * @param string $body
     *
     * @return string
     */
    protected function postboxHtml(MetaBoxModel $metaBoxModel, string $className, string $headingTag, string $body): string
    {
        $idName = $this->postboxIdName($metaBoxModel);

        $html = '<div class="'.$className.'" id="'.$idName.'" data-conditional-rules-box-id="'.esc_attr($metaBoxModel->getId()).'">';
        $html .= '<div class="postbox-header">';

        if (!$metaBoxModel->getSetting("hide_title")) {
            $html .= '<'.$headingTag.' class="hndle ui-sortable-handle">'.$this->metaBoxHeading($metaBoxModel).'</'.$headingTag.'>';
        }

        if (!$metaBoxModel->getSetting("hide_toggle")) {
            $html .= '<div class="handle-actions hide-if-no-js">';
            $html .= '<button type="button" class="handlediv" aria-expanded="true">';
            $html .= '<span class="screen-reader-text">'.__('Activate/deactivate the panel', ACPT_LITE_PLUGIN_NAME).':</span>';
            $html .= '<span class="toggle-indicator acpt-toggle-indicator" data-target="'.$idName.'" aria-hidden="true"></span>';
            $html .= '</button>';
            $html .= '</div>';
        }

        $html .= '</div>';

        return $html.$body.'</div>';
    }

    /**
     * A tab of the horizontal/vertical tabs display.
     *
     * @param string $dataId
     * @param string $className
     * @param MetaBoxModel $metaBoxModel
     *
     * @return string
     */
    protected function tabHtml(string $dataId, string $className, MetaBoxModel $metaBoxModel): string
    {
        return '<div data-id="'.$dataId.'" class="'.$className.'" data-target="'.$metaBoxModel->getId().'" data-conditional-rules-box-id="'.esc_attr($metaBoxModel->getId()).'">'.$metaBoxModel->getUiName().'</div>';
    }

    /**
     * Generates an admin URL link for editing a meta box based on its group association.
     *
     * @param MetaBoxModel $metaBoxModel The model representing the meta box.
     * @return string The generated admin URL link.
     */
    private function generateEditMetaBoxLink(MetaBoxModel $metaBoxModel): string
    {
        $group = $metaBoxModel->getGroup();

        return admin_url('admin.php?page='.ACPT_LITE_PLUGIN_NAME.'#/edit_meta/'.$group->getId().'#'.$metaBoxModel->getId());
    }
}
