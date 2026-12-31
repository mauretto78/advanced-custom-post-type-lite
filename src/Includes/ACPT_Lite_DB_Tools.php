<?php

namespace ACPT_Lite\Includes;

use ACPT_Lite\Core\Helper\Features;
use ACPT_Lite\Core\Repository\CustomPostTypeRepository;
use ACPT_Lite\Core\Repository\TaxonomyRepository;
use ACPT_Lite\Integrations\WooCommerce\ACPT_Lite_WooCommerce;
use ACPT_Lite\Utils\Wordpress\Transient;

abstract class ACPT_Lite_DB_Tools
{
    public const HEALTH_CHECK_TRANSIENT_KEY = 'acpt_lite_health_check';
    public const HEALTH_CHECK_TRANSIENT_TTL = 86400; // 1 day

    /**
     * Run health check and repair DB
     * (once a day)
     *
     * @return bool
     * @throws \Exception
     */
    public static function runHealthCheck(): bool
    {
        if (Transient::has(self::HEALTH_CHECK_TRANSIENT_KEY)) {
            return true;
        }

        $healthCheckIssues = ACPT_Lite_DB_Tools::healthCheck();
        $repaired = empty($healthCheckIssues) ? true : ACPT_Lite_DB_Tools::repair($healthCheckIssues);
        Transient::set(self::HEALTH_CHECK_TRANSIENT_KEY, $repaired, self::HEALTH_CHECK_TRANSIENT_TTL);

        return $repaired;
    }

    /**
     * @return array<string, mixed>
     * @throws \Exception
     */
    public static function healthCheck(): array
    {
        $issues = [];
        $schema = ACPT_Lite_Schema::get();

        // ACPT's tables must be InnoDB, whatever the server default is (#1455 M17)
        $engines = ACPT_Lite_DB::supportsInnoDB() ? ACPT_Lite_DB::tableEngines(array_keys($schema)) : [];

        // check schema
        foreach ($schema as $tableName => $specs) {
            if (self::tableShouldBeIncludedInHealthCheck($tableName)) {
                $create = $specs['create'];
                $columns = $specs['columns'];

                if (false === ACPT_Lite_DB::tableExists($tableName)) {
                    $issues[$tableName] = [
                            'create' => $create,
                    ];
                } else {
                    if (isset($engines[$tableName]) && strcasecmp($engines[$tableName], 'InnoDB') !== 0) {
                        $issues[$tableName]['engine'] = $engines[$tableName];
                    }

                    foreach ($columns as $column => $desc) {
                        if (false === ACPT_Lite_DB::checkIfColumnExistsInTable($tableName, $column)) {
                            $desc['reason'] = "add_column";
                            $issues[$tableName]['columns'][$column] = $desc;
                        } elseif (false === ACPT_Lite_DB::checkColumnType($tableName, $column, $desc['type'])) {
                            $desc['reason'] = "change_column_type";
                            $issues[$tableName]['columns'][$column] = $desc;
                        }
                    }
                }
            }
        }

        // ACPT's tables must share one collation (#1499)
        foreach (self::collationMismatches() as $tableName => $mismatch) {
            if (self::tableShouldBeIncludedInHealthCheck($tableName)) {
                $issues[$tableName]['collation'] = $mismatch;
            }
        }

        // check native post types
        $postTypes = [
            'page',
            'post',
            'attachment'
        ];

        foreach ($postTypes as $postType) {
            $postTypeModel = CustomPostTypeRepository::get(['postType' => $postType]);

            if (!isset($postTypeModel[0])) {
                $issues['sync'] = true;
            }
        }

        // check native taxonomies
        $taxonomies = [
            'category',
            'post_tag',
        ];

        foreach ($taxonomies as $taxonomy) {
            $taxonomyModel = TaxonomyRepository::get(['taxonomy' => $taxonomy]);

            if (!isset($taxonomyModel[0])) {
                $issues['sync'] = true;
            }
        }

        return $issues;
    }

    /**
     * ACPT tables whose collation differs from the one ACPT's tables should use.
     *
     * A table gets the collation the site has when the table is created. If the site moves to
     * another server or is converted later, the tables created from then on get another one, and
     * MySQL refuses to compare them: "Illegal mix of collations" on every field group save (#1499).
     *
     * Only the collation is compared, never the charset: MySQL compares utf8 and utf8mb4 columns,
     * and changing the charset could lose characters. Binary collations are left alone: they are
     * chosen on purpose (MariaDB's JSON columns) and compare with any other.
     *
     * @return array<string, array{default?: string, columns?: array<string, string>}> Table name => target collations
     */
    public static function collationMismatches(): array
    {
        global $wpdb;

        $names = array_keys(ACPT_Lite_Schema::get());
        $placeholders = implode(', ', array_fill(0, count($names), '%s'));

        $columns = $wpdb->get_results($wpdb->prepare(
            "SELECT TABLE_NAME AS table_name, COLUMN_NAME AS column_name, COLLATION_NAME AS collation_name
            FROM information_schema.COLUMNS
            WHERE TABLE_SCHEMA = DATABASE() AND COLLATION_NAME IS NOT NULL AND TABLE_NAME IN ({$placeholders})
            ORDER BY TABLE_NAME, ORDINAL_POSITION",
            $names
        ));
        $defaults = $wpdb->get_results($wpdb->prepare(
            "SELECT TABLE_NAME AS table_name, TABLE_COLLATION AS collation_name
            FROM information_schema.TABLES
            WHERE TABLE_SCHEMA = DATABASE() AND TABLE_COLLATION IS NOT NULL AND TABLE_NAME IN ({$placeholders})
            ORDER BY TABLE_NAME",
            $names
        ));

        $rows = array_merge((array)$defaults, (array)$columns);
        $targets = self::targetCollations(array_map(function ($row) {
            return (string)$row->collation_name;
        }, $rows));

        /** @var array<string, array{default?: string, columns?: array<string, string>}> $mismatches */
        $mismatches = [];

        foreach ($rows as $row) {
            /** @var \stdClass $row */
            $collation = (string)$row->collation_name;
            $charset = self::charsetOf($collation);

            if (!isset($targets[$charset]) || self::isBinaryCollation($collation) || $collation === $targets[$charset]) {
                continue;
            }

            $table = (string)$row->table_name;

            if (isset($row->column_name)) {
                $mismatches[$table]['columns'][(string)$row->column_name] = $targets[$charset];
            } else {
                $mismatches[$table]['default'] = $targets[$charset];
            }
        }

        ksort($mismatches);

        return $mismatches;
    }

    /**
     * The collation to use for each charset: the site's own one for its charset, the most used
     * one for any other charset.
     *
     * @param string[] $collations The collations in use
     * @return array<string, string> Charset => collation
     */
    private static function targetCollations(array $collations): array
    {
        $collations = array_filter($collations, function ($collation) {
            return !self::isBinaryCollation($collation);
        });

        $counts = array_count_values($collations);
        ksort($counts);
        $targets = [];

        foreach ($counts as $collation => $count) {
            $charset = self::charsetOf($collation);

            if (!isset($targets[$charset]) || $count > $counts[$targets[$charset]]) {
                $targets[$charset] = $collation;
            }
        }

        // The collation new ACPT tables get
        if (preg_match('/COLLATE\s+(\w+)/i', (string)ACPT_Lite_DB::getCharsetCollation(), $matches)) {
            $charset = self::charsetOf($matches[1]);

            // "utf8" is reported as "utf8mb3" by newer servers
            if ($charset === 'utf8' && !isset($targets['utf8']) && isset($targets['utf8mb3'])) {
                $charset = 'utf8mb3';
                $matches[1] = 'utf8mb3' . substr($matches[1], strlen('utf8'));
            }

            if (!self::isBinaryCollation($matches[1])) {
                $targets[$charset] = $matches[1];
            }
        }

        return $targets;
    }

    private static function charsetOf(string $collation): string
    {
        return explode('_', $collation)[0];
    }

    private static function isBinaryCollation(string $collation): bool
    {
        return $collation === 'binary' || substr($collation, -4) === '_bin';
    }

    /**
     * The query that gives a table's columns their target collation, and keeps everything else in
     * their definition. ALTER TABLE ... CONVERT TO isn't used: it also converts the JSON columns
     * of MariaDB, and fails or loses characters if the table is utf8.
     *
     * @param string $table
     * @param array{default?: string, columns?: array<string, string>} $mismatch An item of collationMismatches()
     * @return string
     * @throws \Exception
     */
    public static function collationQuery(string $table, array $mismatch): string
    {
        global $wpdb;

        $create = $wpdb->get_row("SHOW CREATE TABLE `" . esc_sql($table) . "`", ARRAY_N);
        $create = (string)($create[1] ?? '');
        $changes = [];

        foreach ($mismatch['columns'] ?? [] as $column => $collation) {
            $pattern = '/^\s*(`' . preg_quote((string)$column, '/') . '` \w+(?:\((?:\'(?:[^\']|\'\')*\'|[^\')])*\))?)'
                . '(?: CHARACTER SET \w+)?(?: COLLATE \w+)?(.*?),?$/m';

            if (!preg_match($pattern, $create, $matches)) {
                throw new \Exception("Can't read the definition of column " . $column . " in table " . $table);
            }

            $changes[] = 'MODIFY ' . $matches[1] . ' CHARACTER SET ' . self::charsetOf($collation) . ' COLLATE ' . $collation . $matches[2];
        }

        if (isset($mismatch['default'])) {
            $changes[] = 'DEFAULT CHARACTER SET ' . self::charsetOf($mismatch['default']) . ' COLLATE ' . $mismatch['default'];
        }

        return "ALTER TABLE `" . esc_sql($table) . "` " . implode(', ', $changes);
    }

    private static function tableShouldBeIncludedInHealthCheck(string $tableName): bool
    {
        if (!Features::deleteUnusedTables()) {
            return true;
        }

        switch ($tableName) {
            case ACPT_Lite_DB::prefixedTableName(ACPT_Lite_DB::TABLE_META_FIELD):
            case ACPT_Lite_DB::prefixedTableName(ACPT_Lite_DB::TABLE_META_BOX):
            case ACPT_Lite_DB::prefixedTableName(ACPT_Lite_DB::TABLE_META_GROUP):
            case ACPT_Lite_DB::prefixedTableName(ACPT_Lite_DB::TABLE_META_GROUP_BELONG):
            case ACPT_Lite_DB::prefixedTableName(ACPT_Lite_DB::TABLE_META_OPTION):
                return Features::hasMeta();

            case ACPT_Lite_DB::prefixedTableName(ACPT_Lite_DB::TABLE_CUSTOM_POST_TYPE):
                return Features::hasCpt();

            case ACPT_Lite_DB::prefixedTableName(ACPT_Lite_DB::TABLE_TAXONOMY):
            case ACPT_Lite_DB::prefixedTableName(ACPT_Lite_DB::TABLE_TAXONOMY_PIVOT):
                return Features::hasTax();

            case ACPT_Lite_DB::prefixedTableName(ACPT_Lite_DB::TABLE_WOOCOMMERCE_PRODUCT_DATA):
            case ACPT_Lite_DB::prefixedTableName(ACPT_Lite_DB::TABLE_WOOCOMMERCE_PRODUCT_DATA_FIELD):
            case ACPT_Lite_DB::prefixedTableName(ACPT_Lite_DB::TABLE_WOOCOMMERCE_PRODUCT_DATA_OPTION):
                return ACPT_Lite_WooCommerce::active();
        }

        return true;
    }

    /**
     * @param array<string, mixed> $issues
     * @return bool
     */
    public static function repair(array $issues): bool
    {
        if (empty($issues)) {
            return true;
        }

        // One table that can't be repaired must not stop the others from being repaired
        $repaired = true;

        foreach ($issues as $table => $issue) {
            if (!is_array($issue)) {
                continue;
            }

            try {
                if (isset($issue['create'])) {
                    self::repairTable($table, $issue['create']);
                } else {
                    if (isset($issue['engine'])) {
                        self::repairEngine($table);
                    }

                    // Before the columns: a column added below gets the table's collation
                    // and a table left with another collation still works, so its columns are added anyway
                    if (isset($issue['collation'])) {
                        try {
                            self::repairCollation($table, $issue['collation']);
                        } catch (\Exception $exception) {
                            do_action("acpt/error", $exception);
                            $repaired = false;
                        }
                    }

                    if (isset($issue['columns'])) {
                        self::repairColumns($table, $issue['columns']);
                    }
                }
            } catch (\Exception $exception) {
                do_action("acpt/error", $exception);
                $repaired = false;
            }
        }

        try {
            if (isset($issues['sync']) && $issues['sync'] === true) {
                ACPT_Lite_DB::sync();
                unset($issues['sync']);
            }
        } catch (\Exception $exception) {
            do_action("acpt/error", $exception);
            $repaired = false;
        }

        return $repaired;
    }

    /**
     * Move a table to InnoDB.
     *
     * @param string $table
     * @throws \Exception
     */
    private static function repairEngine(string $table): void
    {
        global $wpdb;

        if ($wpdb->query("ALTER TABLE `" . esc_sql($table) . "` ENGINE=InnoDB") === false) {
            throw new \Exception("Moving table " . $table . " to InnoDB failed: " . $wpdb->last_error);
        }
    }

    /**
     * @param string $table
     * @param array{default?: string, columns?: array<string, string>} $mismatch
     * @throws \Exception
     */
    private static function repairCollation(string $table, array $mismatch): void
    {
        global $wpdb;

        if ($wpdb->query(self::collationQuery($table, $mismatch)) === false) {
            throw new \Exception("Changing the collation of table " . $table . " failed: " . $wpdb->last_error);
        }
    }

    /**
     * @param string $table
     * @param string $create
     * @throws \Exception
     */
    private static function repairTable(string $table, string $create): void
    {
        global $wpdb;

        if (!$wpdb->query($create)) {
            throw new \Exception("Repairing table ".$table." failed: ".$wpdb->last_error);
        }
    }

    /**
     * @param string               $table
     * @param array<string, mixed> $columns
     * @throws \Exception
     */
    private static function repairColumns(string $table, array $columns): void
    {
        if (empty($columns)) {
            return;
        }

        global $wpdb;

        foreach ($columns as $column => $specs) {
            $query = self::alterTableQuery($table, $column, $specs);

            if (!$wpdb->query($query)) {
                throw new \Exception("Repairing column ".$column." in table ".$table." failed");
            }
        }
    }

    /**
     * @param string               $table
     * @param string               $column
     * @param array<string, mixed> $specs
     * @return string
     */
    private static function alterTableQuery(string $table, string $column, array $specs): string
    {
        $type = $specs['type'] ?? null;
        $unique = $specs['unique'] ?? null;
        $length = $specs['length'] ?? null;
        $nullable = $specs['nullable'] ?? null;
        $default = $specs['default'] ?? null;
        $reason = $specs['reason'] ?? null;
        $unsigned = $specs['unsigned'] ?? null;
        $autoIncrement = $specs['auto_increment'] ?? null;
        $primaryKey = $specs['primary_key'] ?? null;

        switch ($reason) {
            default:
            case "add_column":
                $query = "ALTER TABLE `".$table."` ADD COLUMN `".$column."` " . $type;

                if ($length) {
                    $query .= "(".$length.") ";
                }

                break;

            case "change_column_type":
                $query = "ALTER TABLE `".$table."` CHANGE COLUMN `".$column."` `".$column."` " . $type;
                break;
        }

        if ($unsigned) {
            $query .= " UNSIGNED";
        }

        if ($autoIncrement) {
            $query .= " AUTO_INCREMENT";
        }

        if ($primaryKey) {
            $query .= " PRIMARY KEY";
        }

        if ($unique) {
            $query .= "UNIQUE ";
        }

        if ($nullable === false) {
            $query .= " NOT NULL";
        }

        if (!empty($default)) {
            $query .= " DEFAULT " . $default;
        }

        return $query;
    }
}
