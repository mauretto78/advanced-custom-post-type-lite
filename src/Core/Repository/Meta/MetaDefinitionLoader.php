<?php

namespace ACPT_Lite\Core\Repository\Meta;

use ACPT_Lite\Includes\ACPT_Lite_DB;

/**
 * Reads every meta definition of the site with one query per table (12 in all,
 * whatever the number of groups and fields), replacing the per-field queries of
 * the legacy hydration (~9 per field, recursively: M16, #1455).
 *
 * It returns rows only: MetaDefinitionHydrator builds the models from them the way
 * each legacy read path did. One JOIN is not possible (the one-to-many tables would
 * multiply the rows) and JSON aggregation needs MySQL 5.7.22+/MariaDB 10.5+.
 *
 * The queries skip ACPT_Lite_DB's per-query cache: MetaDefinitionStore caches the
 * whole row set as a single entry.
 *
 * Rows sharing a sort value come in primary key order (`ORDER BY sort, id`): the
 * legacy per-row queries filtered a primary key scan and sorted it, so their ties
 * came in that order, while sorting a whole table gives no such guarantee (seen on
 * 13 boxes named "main", all with sort 0).
 */
class MetaDefinitionLoader
{
    /**
     * @return MetaDefinitionRows
     * @throws \Exception
     */
    public function load(): MetaDefinitionRows
    {
        $rows = new MetaDefinitionRows();

        // 1. groups
        foreach ($this->select("
            SELECT
                g.id,
                g.group_name as name,
                g.label,
                g.display,
                g.priority,
                g.context
            FROM `".ACPT_Lite_DB::prefixedTableName(ACPT_Lite_DB::TABLE_META_GROUP)."` g
            ORDER BY g.group_name ASC
        ") as $group) {
            $rows->groups[] = $group;
            $rows->groupsById[$group->id] = $group;
        }

        // 2. location rules (a rule linked twice to the same group counts once: GROUP BY b.id)
        foreach ($this->select("
            SELECT
                b.id,
                b.belongs,
                b.operator,
                b.find,
                b.logic,
                b.sort,
                bb.group_id
            FROM `".ACPT_Lite_DB::prefixedTableName(ACPT_Lite_DB::TABLE_BELONG)."` b
            JOIN `".ACPT_Lite_DB::prefixedTableName(ACPT_Lite_DB::TABLE_META_GROUP_BELONG)."` bb ON bb.belong_id = b.id
            ORDER BY b.sort, b.id
        ") as $belong) {
            $groupId = (string)$belong->group_id;
            unset($belong->group_id);

            foreach ($rows->belongsByGroup[$groupId] ?? [] as $existing) {
                if ($existing->id === $belong->id) {
                    continue 2;
                }
            }

            $rows->belongsByGroup[$groupId][] = $belong;
        }

        // 3. boxes
        foreach ($this->select("
            SELECT
                id,
                group_id,
                meta_box_name as name,
                meta_box_label as label,
                settings,
                sort
            FROM `".ACPT_Lite_DB::prefixedTableName(ACPT_Lite_DB::TABLE_META_BOX)."`
            ORDER BY sort, id
        ") as $box) {
            $rows->boxes[$box->id] = $box;
            $rows->boxIds[] = $box->id;
            $rows->boxIdsByGroup[(string)$box->group_id][] = $box->id;
        }

        // 5. fields, at any depth
        foreach ($this->select("
            SELECT
                id,
                meta_box_id,
                field_name as name,
                field_label as label,
                field_type,
                field_default_value,
                field_description,
                required,
                showInArchive,
                parent_id,
                block_id,
                filter_in_admin,
                quick_edit,
                sort
            FROM `".ACPT_Lite_DB::prefixedTableName(ACPT_Lite_DB::TABLE_META_FIELD)."`
            ORDER BY sort, id
        ") as $field) {
            $rows->fields[$field->id] = $field;
            $rows->fieldIds[] = $field->id;

            if ($field->parent_id === null && $field->block_id === null) {
                $rows->topFieldIdsByBox[(string)$field->meta_box_id][] = $field->id;
            }

            if ($field->parent_id !== null) {
                $rows->childIdsByParent[(string)$field->parent_id][] = $field->id;
            }

            if ($field->block_id !== null) {
                $rows->fieldIdsByBlock[(string)$field->block_id][] = $field->id;
            }
        }

        // 8. options
        foreach ($this->select("
            SELECT
                id,
                meta_box_id as boxId,
                meta_field_id as fieldId,
                option_label as label,
                option_value as value,
                sort,
                is_default
            FROM `".ACPT_Lite_DB::prefixedTableName(ACPT_Lite_DB::TABLE_META_OPTION)."`
            ORDER BY sort, id
        ") as $option) {
            $rows->optionsByField[(string)$option->fieldId][] = $option;
        }

        return $rows;
    }

    /**
     * @param string $sql
     *
     * @return array<int, \stdClass>
     * @throws \Exception when MySQL rejects the query: a partial row set must never be cached
     */
    private function select(string $sql): array
    {
        global $wpdb;

        $wpdb->last_error = '';
        $results = ACPT_Lite_DB::getResults($sql, [], 0, null, true);
        $error = $this->lastError();

        if (!is_array($results) || $error !== '') {
            throw new \Exception('Meta definitions could not be loaded: '.($error !== '' ? $error : 'invalid query'));
        }

        return array_values(array_filter($results, function ($row) {
            return $row instanceof \stdClass;
        }));
    }

    /**
     * @return string the error of the last query run through $wpdb, '' if it succeeded
     */
    private function lastError(): string
    {
        global $wpdb;

        return (string)$wpdb->last_error;
    }
}
