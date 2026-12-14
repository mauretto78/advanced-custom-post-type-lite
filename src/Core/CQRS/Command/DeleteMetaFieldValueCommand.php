<?php

namespace ACPT_Lite\Core\CQRS\Command;

use ACPT_Lite\Constants\MetaTypes;
use ACPT_Lite\Core\Helper\Strings;
use ACPT_Lite\Includes\ACPT_Lite_DB;

class DeleteMetaFieldValueCommand extends AbstractMetaFieldValueCommand implements CommandInterface
{
    /**
     * @throws \Exception
     */
    public function execute()
    {
        global $wpdb;

        $this->fieldModel->setFindLabel($this->location);
        $this->fieldModel->setBelongsToLabel($this->belongsTo);

        switch ($this->belongsTo) {
            case MetaTypes::MEDIA:
            case MetaTypes::CUSTOM_POST_TYPE:
                [$sql, $args] = $this->metaTableDelete('postmeta', 'post_id');
                break;

            case MetaTypes::TAXONOMY:
                [$sql, $args] = $this->metaTableDelete('termmeta', 'term_id');
                break;

            case MetaTypes::USER:
                [$sql, $args] = $this->metaTableDelete('usermeta', 'user_id');
                break;

            case MetaTypes::COMMENT:
                [$sql, $args] = $this->metaTableDelete('commentmeta', 'comment_id');
                break;
        }

        if (isset($sql) && isset($args)) {
            ACPT_Lite_DB::executeQueryOrThrowException($sql, $args);
        }
    }

    /**
     * The DELETE of this field's keys from a meta table, for this location's object.
     *
     * @param string $table
     * @param string $idColumn
     * @return array{0: string, 1: array<int, mixed>}
     */
    private function metaTableDelete(string $table, string $idColumn): array
    {
        global $wpdb;

        [$keyClause, $keyArgs] = $this->keyPredicate('meta_key', $this->fieldModel->getDbName());

        return [
            "DELETE FROM `{$wpdb->prefix}{$table}` WHERE {$keyClause} AND {$idColumn} = %d",
            array_merge($keyArgs, [$this->location]),
        ];
    }

    /**
     * Build the meta_key / option_name WHERE fragment that matches exactly this
     * field's stored keys — its value (`<dbName>`) and its companion / nested
     * sub-keys (`<dbName>_type`, `<dbName>_id`, repeater rows `<dbName>_0_…`,
     * address `<dbName>_lat`, currency `<dbName>_currency`, …) — WITHOUT catching
     * a sibling field in the same box whose db-name shares this one's as a
     * prefix (ticket #1244: `name` used to also wipe `name_full`).
     *
     * The old code used `LIKE '<dbName>%'` unescaped, so the trailing `%` matched
     * any sibling `<dbName>_x`, and the always-present literal `_` characters in a
     * db-name were themselves treated as single-char LIKE wildcards.
     *
     * @param string $column  'meta_key' or 'option_name'
     * @param string $dbName
     * @return array{0: string, 1: array<int, string>}
     */
    private function keyPredicate(string $column, string $dbName): array
    {
        global $wpdb;

        // exact value key, or a properly-escaped, `_`-anchored sub-key
        $sql  = "( `{$column}` = %s OR `{$column}` LIKE %s )";
        $args = [$dbName, $wpdb->esc_like($dbName) . '\\_%'];

        $thisSegment = Strings::toDBFormat($this->fieldModel->getName());

        // Only the field name (not a WooCommerce attribute location, not a
        // parent-prefixed nested key) sits at the tail of $dbName; if it does
        // not, there is nothing to reconcile against siblings.
        if ($thisSegment === '' || substr($dbName, -\strlen($thisSegment)) !== $thisSegment) {
            return [$sql, $args];
        }

        $prefix = substr($dbName, 0, \strlen($dbName) - \strlen($thisSegment));

        foreach ($this->fieldModel->getBox()->getFields() as $sibling) {
            if ($sibling->getId() === $this->fieldModel->getId()) {
                continue;
            }

            $siblingSegment = Strings::toDBFormat($sibling->getName());

            // A sibling only collides when its name begins with this field's
            // name + '_' (e.g. this = `name`, sibling = `name_full`).
            if ($siblingSegment === $thisSegment || strpos($siblingSegment, $thisSegment . '_') !== 0) {
                continue;
            }

            $siblingDbName = $prefix . $siblingSegment;
            $sql   .= " AND `{$column}` <> %s AND `{$column}` NOT LIKE %s";
            $args[] = $siblingDbName;
            $args[] = $wpdb->esc_like($siblingDbName) . '\\_%';
        }

        return [$sql, $args];
    }
}
