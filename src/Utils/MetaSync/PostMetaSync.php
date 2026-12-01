<?php

namespace ACPT_Lite\Utils\MetaSync;

use ACPT_Lite\Core\Helper\Strings;
use ACPT_Lite\Core\Models\Meta\MetaBoxModel;
use ACPT_Lite\Core\Models\Meta\MetaFieldModel;
use ACPT_Lite\Includes\ACPT_Lite_DB;
use ACPT_Lite\Utils\PHP\Serializer;

class PostMetaSync extends AbstractMetaSync
{
    /**
     * @param MetaBoxModel $metaBoxModel
     * @param string|null $find
     *
     * @throws \Exception
     */
    public static function syncBox(MetaBoxModel $metaBoxModel, ?string $find = null)
    {
        if ($oldBox = self::getMetaBoxData($metaBoxModel)) {
            $rename = self::renameBoxKeys('pm.meta_key', $metaBoxModel->getId(), (string)$oldBox->meta_box_name, $metaBoxModel->getName(), '');

            if ($rename !== null) {
                self::updateBoxPostMeta($rename, [$find]);
            }
        }
    }

    /**
     * @param array{set: string, where: string, args: array<int, string|int>} $rename see renameBoxKeys()
     * @param array<int, string|null> $scope the location's own WHERE args
     *
     * @return void
     * @throws \Exception
     */
    private static function updateBoxPostMeta(array $rename, array $scope): void
    {
        global $wpdb;

        $sql = "UPDATE `{$wpdb->prefix}postmeta` pm 
                    JOIN `{$wpdb->prefix}posts` p ON p.ID=pm.post_id
                SET {$rename['set']}
                WHERE {$rename['where']} AND p.post_type=%s";
        ACPT_Lite_DB::executeQueryOrThrowException($sql, array_merge($rename['args'], $scope));
    }

    /**
     * @param MetaFieldModel $fieldModel
     * @param string|null $find
     *
     * @throws \Exception
     */
    public static function syncField(MetaFieldModel $fieldModel, ?string $find = null)
    {
        if ($fieldModel->getParentId() !== null) {
            self::updateNestedPostMetaWhenFieldNameChanges($fieldModel, $find);
        } elseif ($fieldModel->getBlockId() !== null) {
        } else {
            self::updatePostMetaWhenFieldNameChanges($fieldModel, $find);
        }
    }

    /**
     * @param MetaFieldModel $fieldModel
     * @param string|null    $postType
     *
     * @return void
     * @throws \Exception
     */
    private static function updateNestedPostMetaWhenFieldNameChanges(MetaFieldModel $fieldModel, $postType)
    {
        if ($oldField = self::getMetaFieldData($fieldModel)) {
            if ($parentField = self::getParentMetaFieldData($fieldModel)) {

                // old parent key
                $parentBoxName = $parentField->meta_box_name;
                $parentFieldName = $parentField->field_name;
                $parentKey = Strings::toDBFormat($parentBoxName).'_'.Strings::toDBFormat($parentFieldName);

                // old key
                $fieldName = $oldField->field_name;
                $oldKey = Strings::toDBFormat($fieldName);

                // new key
                $newKey = Strings::toDBFormat($fieldModel->getName());

                self::updateNestedPostMetaData($parentKey, $oldKey, $newKey, $postType);
            }
        }
    }

    /**
     * @param string      $parentKey
     * @param string      $oldKey
     * @param string      $newKey
     * @param string|null $postType
     *
     * @return void
     * @throws \Exception
     */
    private static function updateNestedPostMetaData($parentKey, $oldKey, $newKey, $postType)
    {
        global $wpdb;

        $query = "
                    SELECT * FROM `{$wpdb->prefix}postmeta` pm 
                    JOIN `{$wpdb->prefix}posts` p ON p.ID=pm.post_id
                    WHERE pm.meta_key=%s AND p.post_type=%s
                ";
        $results = ACPT_Lite_DB::getResults($query, [$parentKey, $postType], 7200, null, true);

        foreach ($results as $result) {
            $oldMetaValue = Serializer::unserialize($result->meta_value);

            // key update
            if ($newKey !== $oldKey) {

                // blocks
                if (isset($oldMetaValue['blocks']) && is_array($oldMetaValue['blocks'])) {
                    foreach ($oldMetaValue['blocks'] as $blockIndex => $block) {
                        foreach ($block as $blockName => $blockValues) {
                            foreach ($blockValues as $fieldName => $fieldValues) {
                                if ($fieldName === $oldKey) {
                                    $oldMetaValue['blocks'][$blockIndex][$blockName][$newKey] = $oldMetaValue['blocks'][$blockIndex][$blockName][$oldKey];
                                    unset($oldMetaValue['blocks'][$blockIndex][$blockName][$oldKey]);
                                }
                            }
                        }
                    }
                } else {
                    $oldMetaValue[$newKey] = $oldMetaValue[$oldKey];
                    unset($oldMetaValue[$oldKey]);
                }

                $metaValue = serialize($oldMetaValue);

                $sql = "
                            UPDATE `{$wpdb->prefix}postmeta` pm 
                            JOIN `{$wpdb->prefix}posts` p ON p.ID=pm.post_id
                            SET pm.meta_value=%s 
                            WHERE pm.meta_key=%s AND p.post_type=%s
                        ";
                ACPT_Lite_DB::executeQueryOrThrowException($sql, [$metaValue, $parentKey, $postType]);
            }
        }
    }

    /**
     * @param MetaFieldModel $fieldModel
     * @param string|null    $postType
     *
     * @return void
     * @throws \Exception
     */
    private static function updatePostMetaWhenFieldNameChanges(MetaFieldModel $fieldModel, $postType)
    {
        if ($oldField = self::getMetaFieldData($fieldModel)) {

            // old key
            $boxName = $oldField->meta_box_name;
            $fieldName = $oldField->field_name;
            $oldKey = Strings::toDBFormat($boxName).'_'.Strings::toDBFormat($fieldName);

            // new key
            $newKey = $fieldModel->getDbName();

            self::updateFieldPostMeta($newKey, $oldKey, $postType);
        }
    }

    /**
     * @param string      $newKey
     * @param string      $oldKey
     * @param string|null $postType
     *
     * @return void
     * @throws \Exception
     */
    private static function updateFieldPostMeta($newKey, $oldKey, $postType)
    {
        global $wpdb;

        if ($newKey !== $oldKey) {
            $rename = self::renameFieldKeys('pm.meta_key', $oldKey, $newKey);
            $sql = "
                UPDATE `{$wpdb->prefix}postmeta` pm
                JOIN `{$wpdb->prefix}posts` p ON p.ID=pm.post_id
                SET {$rename['set']}
                WHERE {$rename['where']} AND p.post_type=%s
            ";

            ACPT_Lite_DB::executeQueryOrThrowException($sql, array_merge($rename['args'], [$postType]));
        }
    }
}
