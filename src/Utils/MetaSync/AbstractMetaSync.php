<?php

namespace ACPT_Lite\Utils\MetaSync;

use ACPT_Lite\Constants\ExtraFields;
use ACPT_Lite\Core\Helper\Strings;
use ACPT_Lite\Core\Models\Meta\MetaBoxModel;
use ACPT_Lite\Core\Models\Meta\MetaFieldModel;
use ACPT_Lite\Core\Repository\MetaRepository;
use ACPT_Lite\Includes\ACPT_Lite_DB;
use ACPT_Lite\Utils\PHP\Arrays;

/**
 * Every read in the syncers skips ACPT's cache: the stored (pre-save) name and the values a
 * rename rewrites must come from the database. A cache flush that fails part-way (phpfastcache
 * can't empty a directory another request is writing to) left a stale name here, so the rename
 * computed the wrong old key and moved nothing.
 */
abstract class AbstractMetaSync
{
    /**
     * @param MetaBoxModel $metaBoxModel
     * @param string|null $find
     *
     * @return mixed
     */
    abstract public static function syncBox(MetaBoxModel $metaBoxModel, ?string $find = null);

    /**
     * @param MetaFieldModel $fieldModel
     * @param string|null $find
     *
     * @return mixed
     */
    abstract public static function syncField(MetaFieldModel $fieldModel, ?string $find = null);

    /**
     * The SET and WHERE that move a renamed box's values (see renameBoxKeys()), or null when the
     * box isn't stored yet or keeps its key.
     *
     * @param string       $column    the key column, e.g. `pm.meta_key`
     * @param MetaBoxModel $metaBoxModel
     * @param string       $keyPrefix what comes before the box name in the key (option pages: `<menu slug>_`)
     *
     * @return array{set: string, where: string, args: array<int, string|int>}|null
     * @throws \Exception
     */
    protected static function boxRename(string $column, MetaBoxModel $metaBoxModel, string $keyPrefix = ''): ?array
    {
        $oldBox = self::getMetaBoxData($metaBoxModel);

        if (!$oldBox) {
            return null;
        }

        return self::renameBoxKeys($column, $metaBoxModel->getId(), (string)$oldBox->meta_box_name, $metaBoxModel->getName(), $keyPrefix);
    }

    /**
     * [old key, new key] of a top-level field: `<box>_<field>` as stored (pre-save), and
     * getDbName() of the renamed model. Null when the field isn't stored yet.
     *
     * @param MetaFieldModel $fieldModel
     *
     * @return array{0: string, 1: string}|null
     */
    protected static function fieldKeys(MetaFieldModel $fieldModel): ?array
    {
        $oldField = self::getMetaFieldData($fieldModel->getId());

        if (!$oldField) {
            return null;
        }

        return [
            Strings::toDBFormat($oldField->meta_box_name).'_'.Strings::toDBFormat($oldField->field_name),
            $fieldModel->getDbName(),
        ];
    }

    /**
     * [parent key, old key, new key] of a repeater's child: the stored `<box>_<field>` of the
     * repeater, the child's stored name and its new name. Null when either isn't stored yet.
     *
     * @param MetaFieldModel $fieldModel
     *
     * @return array{0: string, 1: string, 2: string}|null
     */
    protected static function nestedFieldKeys(MetaFieldModel $fieldModel): ?array
    {
        $oldField = self::getMetaFieldData($fieldModel->getId());

        if (!$oldField) {
            return null;
        }

        $parentField = self::getMetaFieldData($fieldModel->getParentId());

        if (!$parentField) {
            return null;
        }

        return [
            Strings::toDBFormat($parentField->meta_box_name).'_'.Strings::toDBFormat($parentField->field_name),
            Strings::toDBFormat($oldField->field_name),
            Strings::toDBFormat($fieldModel->getName()),
        ];
    }

    /**
     * A stored repeater or flexible value with one nested key renamed: in every block of a
     * flexible value, otherwise at the top level.
     *
     * @param mixed  $value the unserialized value
     * @param string $oldKey
     * @param string $newKey
     *
     * @return mixed
     */
    protected static function renameNestedKey($value, string $oldKey, string $newKey)
    {
        if (isset($value['blocks']) && is_array($value['blocks'])) {
            foreach ($value['blocks'] as $blockIndex => $block) {
                foreach ($block as $blockName => $blockValues) {
                    foreach ($blockValues as $fieldName => $fieldValues) {
                        if ($fieldName === $oldKey) {
                            $value['blocks'][$blockIndex][$blockName][$newKey] = $value['blocks'][$blockIndex][$blockName][$oldKey];
                            unset($value['blocks'][$blockIndex][$blockName][$oldKey]);
                        }
                    }
                }
            }
        } else {
            $value[$newKey] = $value[$oldKey];
            unset($value[$oldKey]);
        }

        return $value;
    }

    /**
     * @param MetaBoxModel $metaBoxModel
     *
     * @return mixed
     */
    private static function getMetaBoxData(MetaBoxModel $metaBoxModel)
    {
        // check if box already exists
        $query = "SELECT * FROM 
            `".ACPT_Lite_DB::prefixedTableName(ACPT_Lite_DB::TABLE_META_BOX)."` 
            WHERE id = %s 
        ";
        $results = ACPT_Lite_DB::getResults($query, [$metaBoxModel->getId()], 7200, null, true);

        if (isset($results[0]) && Arrays::count($results) === 1) {
            return $results[0];
        }

        return false;
    }

    /**
     * The stored field row (with its box's columns) of a field id.
     *
     * @param string|null $fieldId
     *
     * @return mixed|bool
     */
    private static function getMetaFieldData(?string $fieldId)
    {
        $query = "SELECT * FROM 
            `".ACPT_Lite_DB::prefixedTableName(ACPT_Lite_DB::TABLE_META_FIELD)."` f
            JOIN `".ACPT_Lite_DB::prefixedTableName(ACPT_Lite_DB::TABLE_META_BOX)."` b ON b.id = f.meta_box_id
            WHERE f.id = %s 
            GROUP BY f.id
        ";
        $results = ACPT_Lite_DB::getResults($query, [$fieldId], 7200, null, true);

        if (isset($results[0]) && Arrays::count($results) === 1) {
            return $results[0];
        }

        return false;
    }

    /**
     * The SET and WHERE of the query that moves the values of a renamed box (every key starting
     * with `<key prefix><old box>_`) to `<key prefix><new box>_`, or null when the name is the same.
     *
     * Only the leading prefix is rewritten, and it is compared byte for byte. The old query ran
     * `REPLACE(key, '<old>_', '<new>_') WHERE key LIKE '<old>_%'`: `_` is a LIKE wildcard (box
     * "my_box" also matched "myXboxY..."), the collation ignores case, and REPLACE rewrote every
     * occurrence inside the key, not just the prefix (#1455, found with L7).
     *
     * Keys of another box whose name starts with `<old box>_` (box "info" and box "info_extra")
     * are left alone, unless the renamed box has a field whose key starts the same way.
     *
     * @param string $column     the key column, e.g. `pm.meta_key`
     * @param string $boxId
     * @param string $oldBoxName the stored (pre-save) name
     * @param string $newBoxName
     * @param string $keyPrefix  what comes before the box name in the key (option pages: `<menu slug>_`)
     *
     * @return array{set: string, where: string, args: array<int, string|int>}|null args: SET's, then WHERE's
     * @throws \Exception
     */
    protected static function renameBoxKeys(string $column, string $boxId, string $oldBoxName, string $newBoxName, string $keyPrefix = ''): ?array
    {
        global $wpdb;

        $oldBoxKey = Strings::toDBFormat($oldBoxName).'_';
        $newBoxKey = Strings::toDBFormat($newBoxName).'_';

        if ($oldBoxKey === $newBoxKey) {
            return null;
        }

        $oldKey = $keyPrefix.$oldBoxKey;
        $newKey = $keyPrefix.$newBoxKey;
        $length = mb_strlen($oldKey);

        $set = "{$column} = CONCAT(%s, SUBSTRING({$column}, %d))";
        $where = "{$column} LIKE %s AND CAST(LEFT({$column}, %d) AS BINARY) = CAST(%s AS BINARY)";
        $whereArgs = [$wpdb->esc_like($oldKey).'%', $length, $oldKey];

        foreach (self::otherBoxKeysStartingWith($boxId, $oldBoxKey) as $otherBoxKey) {
            $where .= " AND CAST(LEFT({$column}, %d) AS BINARY) != CAST(%s AS BINARY)";
            $whereArgs[] = mb_strlen($keyPrefix.$otherBoxKey);
            $whereArgs[] = $keyPrefix.$otherBoxKey;
        }

        return [
            'set' => $set,
            'where' => $where,
            'args' => array_merge([$newKey, $length + 1], $whereArgs),
        ];
    }

    /**
     * `<name>_` of the other boxes whose keys start with `$oldBoxKey`, minus those the renamed box's
     * own top-level fields also start with (box "info" with a field "extra_phone" owns
     * `info_extra_phone` even when a box "info_extra" exists).
     *
     * @param string $boxId
     * @param string $oldBoxKey `<old box>_`
     *
     * @return array<int, string>
     * @throws \Exception
     */
    private static function otherBoxKeysStartingWith(string $boxId, string $oldBoxKey): array
    {
        $boxes = ACPT_Lite_DB::getResults("
            SELECT id, meta_box_name FROM `".ACPT_Lite_DB::prefixedTableName(ACPT_Lite_DB::TABLE_META_BOX)."`
        ", [], 0, null, true);

        $otherBoxKeys = [];

        foreach (is_array($boxes) ? $boxes : [] as $box) {
            /** @var \stdClass $box */
            $otherBoxKey = Strings::toDBFormat((string)$box->meta_box_name).'_';

            if ((string)$box->id !== $boxId && $otherBoxKey !== $oldBoxKey && strpos($otherBoxKey, $oldBoxKey) === 0) {
                $otherBoxKeys[$otherBoxKey] = $otherBoxKey;
            }
        }

        if (empty($otherBoxKeys)) {
            return [];
        }

        $fields = ACPT_Lite_DB::getResults("
            SELECT field_name FROM `".ACPT_Lite_DB::prefixedTableName(ACPT_Lite_DB::TABLE_META_FIELD)."`
            WHERE meta_box_id = %s AND parent_id IS NULL AND block_id IS NULL
        ", [$boxId], 0, null, true);

        foreach (is_array($fields) ? $fields : [] as $field) {
            /** @var \stdClass $field */
            $ownKey = $oldBoxKey.Strings::toDBFormat((string)$field->field_name);

            foreach ($otherBoxKeys as $otherBoxKey) {
                if (strpos($ownKey, $otherBoxKey) === 0) {
                    unset($otherBoxKeys[$otherBoxKey]);
                }
            }
        }

        return array_values($otherBoxKeys);
    }

    /**
     * The SET and WHERE of the query that moves a renamed field's value and its extra keys
     * (`<key>_id`, `<key>_type`, `<key>_attachment_id`...) to the new key, in one statement.
     *
     * One CASE renames each row once. The old two-step rename (exact key, then
     * REPLACE over `LIKE '<key>_%'`) matched the key it had just renamed when the new name
     * starts with `<old name>_` (zz_field -> zz_field_renamed stored the value under
     * zz_field_renamed_renamed), and also moved a sibling field named `<old name>_<anything>`.
     * Only the exact key and the ExtraFields suffixes are touched.
     *
     * @param string $column  the key column, e.g. `pm.meta_key`
     * @param string $oldKey
     * @param string $newKey
     *
     * @return array{set: string, where: string, args: array<int, string>} args: SET's, then WHERE's
     */
    protected static function renameFieldKeys(string $column, string $oldKey, string $newKey): array
    {
        $pairs = [$oldKey => $newKey];

        foreach (ExtraFields::ALLOWED_VALUES as $suffix) {
            $pairs[$oldKey.'_'.$suffix] = $newKey.'_'.$suffix;
        }

        $set = "{$column} = CASE {$column}";
        $setArgs = [];

        foreach ($pairs as $old => $new) {
            $set .= " WHEN %s THEN %s";
            $setArgs[] = (string)$old;
            $setArgs[] = $new;
        }

        $set .= " ELSE {$column} END";
        $where = "{$column} IN (".implode(', ', array_fill(0, count($pairs), '%s')).")";

        return [
            'set' => $set,
            'where' => $where,
            'args' => array_merge($setArgs, array_map('strval', array_keys($pairs))),
        ];
    }
}
