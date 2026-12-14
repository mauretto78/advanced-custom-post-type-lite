<?php

namespace ACPT_Lite\Utils\Data;

use ACPT_Lite\Constants\MetaTypes;
use ACPT_Lite\Includes\ACPT_Lite_Cache;
use ACPT_Lite\Core\Helper\Features;
use ACPT_Lite\Core\Helper\Strings;
use ACPT_Lite\Includes\ACPT_Lite_DB;
use ACPT_Lite\Includes\ACPT_Lite_Plugin;
use ACPT_Lite\Vendor\Psr\Cache\InvalidArgumentException;

class Meta
{
    public const CACHE_KEY_PREFIX = "Meta_";
    public const CACHE_TTL = 3600; // 1 hour

    /**
     * Table and columns queried by fetchBy()/deleteBy()/deleteByMetaId(), per meta type
     * (the options table has no object id column).
     */
    private const META_TABLES = [
        MetaTypes::MEDIA => ['table' => 'postmeta', 'meta_id' => 'meta_id', 'key' => 'meta_key', 'value' => 'meta_value', 'id' => 'post_id'],
        MetaTypes::CUSTOM_POST_TYPE => ['table' => 'postmeta', 'meta_id' => 'meta_id', 'key' => 'meta_key', 'value' => 'meta_value', 'id' => 'post_id'],
        MetaTypes::TAXONOMY => ['table' => 'termmeta', 'meta_id' => 'meta_id', 'key' => 'meta_key', 'value' => 'meta_value', 'id' => 'term_id'],
        MetaTypes::USER => ['table' => 'usermeta', 'meta_id' => 'meta_id', 'key' => 'meta_key', 'value' => 'meta_value', 'id' => 'user_id'],
    ];

    /**
     * @param mixed $id
     * @param string $belongsTo
     * @param string $key
     */
    public static function delete($id, string $belongsTo, string $key): void
    {
        switch ($belongsTo) {
            case MetaTypes::MEDIA:
            case MetaTypes::CUSTOM_POST_TYPE:
                delete_post_meta((int)$id, $key);
                break;

            case MetaTypes::TAXONOMY:
                delete_term_meta((int)$id, $key);
                break;

            case MetaTypes::USER:
                delete_user_meta((int)$id, $key);
                break;

            case MetaTypes::COMMENT:
                delete_comment_meta((int)$id, $key);
                break;
        }

        self::deleteFromCache($id, $belongsTo, $key);
    }

    /**
     * @param string $belongsTo
     * @param array<string, mixed> $args
     *
     * @throws \Exception
     */
    public static function deleteBy(string $belongsTo, $args = []): void
    {
        $query = self::metaTableQuery('DELETE', $belongsTo, $args);

        if ($query !== null) {
            ACPT_Lite_DB::executeQueryOrThrowException($query[0], $query[1]);
        }
    }

    /**
     * @param string $belongsTo
     * @param int $id
     *
     * @throws \Exception
     */
    public static function deleteByMetaId(string $belongsTo, int $id): void
    {
        global $wpdb;

        $columns = self::META_TABLES[$belongsTo] ?? null;

        if ($columns !== null) {
            ACPT_Lite_DB::executeQueryOrThrowException("DELETE FROM `{$wpdb->prefix}{$columns['table']}` WHERE {$columns['meta_id']} = %d", [$id]);
        }
    }

    /**
     * @param int|string $id
     * @param string $belongsTo
     * @param string $key
     * @param bool $single
     *
     * @return mixed|null
     */
    public static function fetch($id, string $belongsTo, string $key, bool $single = true)
    {
        $fromCache = self::fetchFromCache($id, $belongsTo, $key);

        if ($fromCache !== null) {
            return $fromCache;
        }

        $fetched = null;

        switch ($belongsTo) {
            case MetaTypes::MEDIA:
            case MetaTypes::CUSTOM_POST_TYPE:
                $fetched = get_post_meta((int)$id, $key, $single);
                break;

            case MetaTypes::TAXONOMY:
                $fetched = get_term_meta((int)$id, $key, $single);
                break;

            case MetaTypes::USER:
                $fetched = get_user_meta((int)$id, $key, $single);
                break;

            case MetaTypes::COMMENT:
                $fetched = get_comment_meta((int)$id, $key, $single);
                break;
        }

        // in case of failure, return null
        if ($fetched === false || $fetched === '') {
            return null;
        }

        self::saveInCache($id, $belongsTo, $key, $fetched);

        return $fetched;
    }

    /**
     * @param string $belongsTo
     * @param array<string, mixed> $args
     *
     * @return array<int, mixed>
     */
    public static function fetchBy(string $belongsTo, array $args = []): array
    {
        $postIdClauses = '';

        if ($belongsTo === MetaTypes::MEDIA || $belongsTo === MetaTypes::CUSTOM_POST_TYPE) {
            if (!empty($args['meta_id_in']) && is_array($args['meta_id_in'])) {
                $postIdClauses .= " AND post_id IN ('".implode("','", $args['meta_id_in']) . "')";
            }

            if (!empty($args['meta_id_not_in']) && is_array($args['meta_id_not_in'])) {
                $postIdClauses .= " AND post_id NOT IN ('".implode("','", $args['meta_id_not_in']) . "')";
            }
        }

        $query = self::metaTableQuery('SELECT *', $belongsTo, $args, $postIdClauses);

        if ($query !== null) {
            return ACPT_Lite_DB::getResults($query[0], $query[1]);
        }

        return [];
    }

    /**
     * The query of fetchBy()/deleteBy(): one condition per non-empty arg among
     * meta_id, key, value and id, in this order, after $extraClauses.
     *
     * @param string $statement "SELECT *" or "DELETE"
     * @param string $belongsTo
     * @param array<string, mixed> $args
     * @param string $extraClauses
     *
     * @return array{0: string, 1: array<int, mixed>}|null null for a meta type with no table
     */
    private static function metaTableQuery(string $statement, string $belongsTo, array $args, string $extraClauses = ''): ?array
    {
        global $wpdb;

        $columns = self::META_TABLES[$belongsTo] ?? null;

        if ($columns === null) {
            return null;
        }

        $sql = "{$statement} FROM `{$wpdb->prefix}{$columns['table']}` WHERE 1=1" . $extraClauses;
        $queryArgs = [];

        foreach (['meta_id' => '%d', 'key' => '%s', 'value' => '%s', 'id' => '%d'] as $arg => $placeholder) {
            if ($columns[$arg] === null || empty($args[$arg])) {
                continue;
            }

            $sql .= " AND {$columns[$arg]} = {$placeholder}";
            $queryArgs[] = $placeholder === '%d' ? (int)$args[$arg] : $args[$arg];
        }

        return [$sql, $queryArgs];
    }

    /**
     * @param mixed $id
     * @param string $belongsTo
     * @param string $key
     * @param string|array<mixed, mixed> $value
     * @param bool $slashed false when $value is not slashed (the admin save commands, whose
     *                      Request predates WP's magic quotes, #1380): stored byte for byte
     *
     * @return bool
     */
    public static function save($id, string $belongsTo, string $key, $value, bool $slashed = true): bool
    {
        // Always invalidate before writing
        self::deleteFromCache($id, $belongsTo, $key);

        switch ($belongsTo) {
            default:
            case MetaTypes::MEDIA:
            case MetaTypes::CUSTOM_POST_TYPE:
                $update = update_post_meta((int)$id, $key, self::slashForMetaApi($value, $slashed));
                break;

            case MetaTypes::TAXONOMY:
                $update = update_term_meta((int)$id, $key, self::slashForMetaApi($value, $slashed));
                break;

            case MetaTypes::USER:
                $update = update_user_meta((int)$id, $key, self::slashForMetaApi($value, $slashed));
                break;

            case MetaTypes::COMMENT:
                $update = update_comment_meta((int)$id, $key, self::slashForMetaApi($value, $slashed));
                break;
        }

        if ($update === false) {
            return false;
        }

        // Update cache only on confirmed write
        self::saveInCache($id, $belongsTo, $key, $value);

        return !($update instanceof \WP_Error) && (bool)$update;
    }

    /**
     * This function adds the value to field object representations
     *
     * @param \stdClass $fieldObject
     * @param mixed $value
     * @param string|null $format
     * @return mixed
     */
    public static function format(\stdClass $fieldObject, $value, ?string $format = 'only_value')
    {
        if ($format !== "complete") {
            return $value;
        }

        $fieldObject->value = $value;

        return $fieldObject;
    }

    /**
     * @param \stdClass $field a child of a repeater or a block
     */
    private static function injectNestedRepeaterValues(\stdClass $field): void
    {
    }

    /**
     * @param string $childName
     * @param \stdClass $fieldObject
     * @return array<int, mixed>
     */
    private static function injectNestedValues(string $childName, \stdClass $fieldObject): array
    {
        $v = [];

        if (!is_array($fieldObject->value)) {
            return $v;
        }

        foreach ($fieldObject->value as $nestedValues) {
            if (!is_array($nestedValues)) {
                continue;
            }

            foreach ($nestedValues as $key => $nestedValue) {
                if ($childName === $key) {
                    $v[] = $nestedValue;
                }

                // nested flexible
                if (is_array($nestedValue)) {
                    foreach ($nestedValue as $row) {
                        if (!is_array($row)) {
                            continue;
                        }

                        foreach ($row as $rowKey => $rowValue) {
                            if ($childName === $rowKey) {
                                $v[] = $rowValue;
                            }
                        }
                    }
                }
            }
        }

        return $v;
    }

    /**
     * A TABLE id is encoded as "{tableName}:{recordId}".
     *
     * @param mixed $id
     *
     * @return array{0: string, 1: string}|null null without a record id
     */
    private static function tableRecord($id): ?array
    {
        $parts = explode(':', (string)$id, 2);

        if (count($parts) !== 2 || empty($parts[1])) {
            return null;
        }

        return $parts;
    }

    /**
     * update_*_meta() run wp_unslash() on what they are given. A value that is not
     * slashed (#1380) is slashed once to come out of it unchanged; a slashed one keeps
     * going through treatSlashes(), as every caller relied on before.
     *
     * @param mixed $value
     *
     * @return mixed
     */
    private static function slashForMetaApi($value, bool $slashed)
    {
        if ($slashed) {
            return Strings::treatSlashes($value);
        }

        // same types as treatSlashes(): arrays as they are, anything else as a string
        return wp_slash(is_array($value) ? $value : (string)$value);
    }

    /**
     * @param string|int $id
     * @param string $belongsTo
     * @param string $key
     *
     * @return mixed|null
     */
    private static function fetchFromCache($id, string $belongsTo, string $key)
    {
        if (!Features::hasMetaCache()) {
            return null;
        }

        $cache = ACPT_Lite_Plugin::getCache();

        if ($cache === null) {
            return null;
        }

        try {
            $cacheKey = self::cacheKey($id, $belongsTo, $key);
            $cachedElement = ACPT_Lite_Cache::quietly(fn () => $cache->getItem($cacheKey));

            if (!$cachedElement->isHit()) {
                return null;
            }

            return $cachedElement->get();
        } catch (\Exception | InvalidArgumentException $exception) {
            do_action("acpt/error", $exception);

            return null;
        }
    }

    /**
     * @param string|int $id
     * @param string $belongsTo
     * @param string $key
     */
    private static function deleteFromCache($id, string $belongsTo, string $key): void
    {
        // invalidate meta key cache

        if (!Features::hasMetaCache()) {
            return;
        }

        $cache = ACPT_Lite_Plugin::getCache();

        if ($cache === null) {
            return;
        }

        try {
            $cacheKey = self::cacheKey($id, $belongsTo, $key);
            ACPT_Lite_Cache::quietly(fn () => $cache->deleteItem($cacheKey));
        } catch (\Exception | InvalidArgumentException $exception) {
            do_action("acpt/error", $exception);
        }
    }

    /**
     * @param string|int $id
     * @param string $belongsTo
     * @param string $key
     * @param mixed $value
     */
    private static function saveInCache($id, string $belongsTo, string $key, $value): void
    {
        if (!Features::hasMetaCache()) {
            return;
        }

        $cache = ACPT_Lite_Plugin::getCache();

        if ($cache === null) {
            return;
        }

        try {
            self::deleteFromCache($id, $belongsTo, $key);
            $cacheKey = self::cacheKey($id, $belongsTo, $key);
            $cachedElement = ACPT_Lite_Cache::quietly(fn () => $cache->getItem($cacheKey));
            $tag = md5(static::class);
            $cachedElement->addTag($tag)->set($value)->expiresAfter(self::CACHE_TTL);
            ACPT_Lite_Cache::quietly(fn () => $cache->save($cachedElement));
        } catch (\Exception | InvalidArgumentException $exception) {
            do_action("acpt/error", $exception);
        }
    }

    /**
     * @param string|int $id
     * @param string $belongsTo
     * @param string $key
     *
     * @return string
     */
    private static function cacheKey($id, string $belongsTo, string $key): string
    {
        $identifier = $id . "_" . $belongsTo . "_" . $key;
        $language = self::currentLanguage();

        if (!empty($language)) {
            $identifier .= "_" . $language;
        }

        return md5(self::CACHE_KEY_PREFIX.$identifier);
    }

    /**
     * Returns the current language code (WPML or Polylang), if a multilingual
     * plugin is active. Used to scope the meta cache per language, otherwise
     * a cached value fetched in one language would be served untranslated
     * in every other language until it expires.
     *
     * @return string|null
     */
    private static function currentLanguage(): ?string
    {
        $language = apply_filters('wpml_current_language', null);

        if (!empty($language)) {
            return $language;
        }

        if (function_exists('pll_current_language')) {
            return pll_current_language() ?: null;
        }

        return null;
    }
}
