<?php

namespace ACPT_Lite\Core\Generators\CustomPostType;

use ACPT_Lite\Constants\BelongsTo;
use ACPT_Lite\Constants\Logic;
use ACPT_Lite\Constants\MetaTypes;
use ACPT_Lite\Core\CQRS\Query\FetchMetaGroupsQuery;
use ACPT_Lite\Core\Generators\AbstractGenerator;
use ACPT_Lite\Core\Models\Meta\MetaGroupModel;
use ACPT_Lite\Utils\Wordpress\WPUtils;

class CustomPostTypeMetaGroupsGenerator
{
    /**
     * @var MetaGroupModel[]
     */
    private array $metaGroupModels = [];

    /**
     * @var string|null
     */
    private ?string $postType = null;

    /**
     * generate() runs once per post type: the attachment filters must be added only once,
     * or every attachment save runs once per group and post type.
     *
     * @var bool
     */
    private static bool $attachmentHooksRegistered = false;

    /**
     * CustomPostTypeMetaGroupsGenerator constructor.
     *
     * @param string|null $postType
     * @param MetaGroupModel[] $metaGroupModels
     */
    public function __construct(?string $postType, array $metaGroupModels)
    {
        $this->metaGroupModels = $metaGroupModels;
        $this->postType = $postType;
    }

    /**
     * @param bool $render
     * @return MetaGroupModel[]
     * @throws \Exception
     */
    public function generate(bool $render = true): array
    {
        $groups = [];
        $render = $render && $this->postType !== 'attachment' && $this->isEditedPostType();

        foreach ($this->metaGroupModels as $metaGroupModel) {
            $cptBelongs = [];
            $otherAndConditions = false;
            $allowedConditions = [
                MetaTypes::MEDIA,
                MetaTypes::CUSTOM_POST_TYPE,
                BelongsTo::PARENT_POST_ID,
                BelongsTo::POST_ID,
                BelongsTo::POST_TEMPLATE,
                BelongsTo::POST_TAX,
                BelongsTo::POST_CAT,
            ];

            foreach ($metaGroupModel->getBelongs() as $index => $belong) {

                // allow only cpt belongs
                if (in_array($belong->getBelongsTo(), $allowedConditions)) {
                    $cptBelongs[] = $belong;
                } else {
                    if ($belong->getLogic() === Logic::AND) {
                        $otherAndConditions = true;
                    }

                    if (isset($metaGroupModel->getBelongs()[$index-1]) && $metaGroupModel->getBelongs()[$index-1]->getLogic() === Logic::AND) {
                        $otherAndConditions = true;
                    }
                }
            }

            if ($otherAndConditions === false) {
                $groups[] = $metaGroupModel;

                if ($render) {
                    $generator = new CustomPostTypeMetaGroupGenerator($metaGroupModel, $this->postType);
                    $generator->render();
                }
            }
        }

        $this->renderForAttachments();

        return $groups;
    }

    /**
     * False on the edit screen of a post of another type. A group is generated once for every
     * post type it may belong to, and on post.php?post=ID its location rules are checked
     * against the post, so without this every copy built all its fields to show one (#1493).
     * Post types are registered lowercased (CustomPostTypeGenerator), names may be stored "Movie".
     *
     * @return bool
     */
    private function isEditedPostType(): bool
    {
        if ($this->postType === null || !isset($_GET['post']) || !is_numeric($_GET['post'])) {
            return true;
        }

        $postType = get_post_type((int) $_GET['post']);

        return $postType === false || $postType === strtolower($this->postType);
    }

    /**
     * Render meta fields for attachments
     *
     * @return void
     * @throws \Exception
     */
    private function renderForAttachments(): void
    {
        if (self::$attachmentHooksRegistered) {
            return;
        }

        self::$attachmentHooksRegistered = true;

        add_filter("attachment_fields_to_edit", function ($formFields, $post) {
            $postId = $post->ID;

            foreach (self::attachmentMetaGroups((int)$postId) as $meta_group) {
                $recordIdInput = empty($postId) ? '' : AbstractGenerator::cctRecordIdInput($meta_group, ['postId' => (int)$postId]);

                foreach ($meta_group->getBoxes() as $meta_box_model) {
                    foreach ($meta_box_model->getFields() as $fieldModel) {
                        $fieldGenerator = CustomPostTypeMetaBoxFieldGenerator::generate($fieldModel, $postId);

                        $formFields[$fieldModel->getDbName()] = array(
                            "label" => $fieldModel->getLabelOrName(),
                            "input" => "html",
                            "value" => get_post_meta($postId, $fieldModel->getDbName(), true),
                            "html" => $recordIdInput . $fieldGenerator->render()
                        );

                        // print the record id once per group
                        $recordIdInput = '';
                    }
                }
            }

            return $formFields;
        }, 10, 2);

        add_filter('attachment_fields_to_save', function ($post, $attachment) {
            $postId = $post['post_ID'] ?? $post['ID'];

            if (!empty($postId)) {
                WPUtils::handleSavePost((int)$postId, 'attachment', self::attachmentMetaGroups((int)$postId));
            }

            return $post;
        }, 10, 2);
    }

    /**
     * Field groups and table groups (CCT) visible on an attachment.
     *
     * @param int $postId
     * @return MetaGroupModel[]
     */
    private static function attachmentMetaGroups(int $postId): array
    {
        $metaGroups = (new FetchMetaGroupsQuery(['cct' => true]))->execute();

        return array_values(array_filter($metaGroups, function (MetaGroupModel $metaGroup) use ($postId) {
            return $metaGroup->isVisible([
                'post_id' => $postId
            ]);
        }));
    }
}
