<?php

namespace ACPT_Lite\Core\Repository;

use ACPT_Lite\Core\Validators\ArgumentsArrayValidator;
use ACPT_Lite\Includes\ACPT_Lite_Cache;
use ACPT_Lite\Core\ValueObjects\BrokenEntityObject;
use ACPT_Lite\Includes\ACPT_Lite_DB;
use ACPT_Lite\Includes\ACPT_Lite_Plugin;
use ACPT_Lite\Utils\PHP\Arrays;

abstract class AbstractRepository
{
    public const CACHE_KEY_PREFIX = "AbstractRepository_";
    public const CACHE_TTL = 3600; // 1 hour

    /**
     * Per-request copies of repository results, in front of the persistent cache
     * (M16, #1455): with the ACPT cache off (or a pool that fails to build) the
     * boot loops rebuilt every meta group once per post type and taxonomy, about
     * 90k queries per admin page.
     *
     * Values are stored serialized, so every read gets its own copy: callers
     * change the models they get (setBelongsToLabel(), visibility checks), and a
     * shared instance would carry one caller's changes into the next.
     *
     * Cleared together with the persistent cache, by ACPT_Lite_DB::invalidateCacheTag()
     * (one repository) and ACPT_Lite_DB::flushCache() (all), whether or not the
     * persistent cache is enabled.
     *
     * @var array<string, array<string, string>> repository class => identifier => serialized value
     */
    private static array $requestMemo = [];

    /**
     * @param string $identifier
     *
     * @return mixed|null a fresh copy, or null when nothing is stored
     */
    protected static function fromRequestMemo(string $identifier)
    {
        if (!isset(self::$requestMemo[static::class][$identifier])) {
            return null;
        }

        try {
            return unserialize(self::$requestMemo[static::class][$identifier]);
        } catch (\Throwable $exception) {
            unset(self::$requestMemo[static::class][$identifier]);
            do_action("acpt/error", $exception);

            return null;
        }
    }

    /**
     * @param string $identifier
     * @param mixed $value
     *
     * @return bool false when the value can't be stored (not serializable)
     */
    protected static function saveInRequestMemo(string $identifier, $value): bool
    {
        try {
            self::$requestMemo[static::class][$identifier] = serialize($value);

            return true;
        } catch (\Throwable $exception) {
            do_action("acpt/error", $exception);

            return false;
        }
    }

    /**
     * @param string|null $repositoryClass null forgets every repository's copies
     */
    public static function forgetRequestMemo(?string $repositoryClass = null): void
    {
        if ($repositoryClass === null) {
            self::$requestMemo = [];

            return;
        }

        unset(self::$requestMemo[$repositoryClass]);
    }

    /**
     * @param array<string, mixed> $mandatoryKeys
     * @param array<string, mixed> $args
     * @return void
     * @throws \Exception
     */
    protected static function validateArgs(array $mandatoryKeys = [], array $args = [])
    {
        $validator = new ArgumentsArrayValidator();

        if (!$validator->validate($mandatoryKeys, $args)) {
            throw new \Exception('Invalid parameters. Required: ['.Arrays::toPlainText($mandatoryKeys).']. Provided: ['.Arrays::toPlainText($args).']');
        }
    }

    /**
     * @param string $identifier
     *
     * @return mixed|null
     */
    protected static function fromCache($identifier)
    {
        $cache = ACPT_Lite_Plugin::getCache();

        if ($cache === null) {
            return null;
        }

        try {
            $cacheKey = md5(self::CACHE_KEY_PREFIX.$identifier);
            $cachedElement = ACPT_Lite_Cache::quietly(fn () => $cache->getItem($cacheKey));

            if (!$cachedElement->isHit()) {
                return null;
            }

            return $cachedElement->get();
        } catch (\Exception $exception) {
            do_action("acpt/error", $exception);

            return null;
        } catch (\ACPT_Lite\Vendor\Psr\Cache\InvalidArgumentException $exception) {
            do_action("acpt/error", $exception);

            return null;
        }
    }

    /**
     * @param string $identifier
     * @param mixed $value
     * @return void
     */
    protected static function saveInCache($identifier, $value)
    {
        $cache = ACPT_Lite_Plugin::getCache();

        if ($cache === null) {
            return;
        }

        try {
            $cacheKey = md5(self::CACHE_KEY_PREFIX.$identifier);
            $cachedElement = ACPT_Lite_Cache::quietly(fn () => $cache->getItem($cacheKey));
            $tag = md5(static::class);
            $cachedElement->addTag($tag)->set($value)->expiresAfter(self::CACHE_TTL);
            ACPT_Lite_Cache::quietly(fn () => $cache->save($cachedElement));
        } catch (\Exception $exception) {
            do_action("acpt/error", $exception);
        } catch (\ACPT_Lite\Vendor\Psr\Cache\InvalidArgumentException $exception) {
            do_action("acpt/error", $exception);
        }
    }

    /**
     * Builds an ORDER BY clause from caller-supplied sort/order values without
     * ever putting them into the SQL: `$sort` must be a key of `$columns` (mapped
     * to the real SQL column), and the direction is ASC unless `$order` is "desc".
     * An unknown or missing sort key falls back to `$default`.
     *
     * Sort keys come from list pages (the column a user clicked) and from REST/AJAX
     * payloads, so they must never be concatenated into the query as they are.
     *
     * @param mixed $sort
     * @param mixed $order
     * @param array<string, string> $columns allowed sort key => SQL column (trusted)
     * @param string $default ORDER BY expression used when $sort is not allowed (trusted)
     * @return string e.g. " ORDER BY f.form_name DESC"
     */
    protected static function orderByClause($sort, $order, array $columns, string $default): string
    {
        if (!is_string($sort) || !isset($columns[$sort])) {
            return " ORDER BY " . $default;
        }

        $direction = (is_string($order) && strtoupper($order) === 'DESC') ? 'DESC' : 'ASC';

        return " ORDER BY " . $columns[$sort] . " " . $direction;
    }

    /**
     * The records for an admin list page. Same filters and pagination as the
     * repository's get(), but a record whose definition fails to load is
     * returned as a BrokenEntityObject instead of being left out: count() can't
     * know which rows load, so this keeps every row it counts in the list, and
     * the admin can delete the broken one (M13, #1455).
     *
     * A repository opts in by implementing listQuery() and hydrateRow() (and
     * brokenRow() when its name/label columns are named differently).
     *
     * Not cached at the repository level: it backs one admin page of at most
     * `perPage` rows, and the underlying query is cached by ACPT_Lite_DB.
     *
     * @param array<string, mixed> $args The repository's get() arguments
     * @return array<int, object>
     */
    public static function getForAdminList(array $args = []): array
    {
        [$query, $params] = static::listQuery($args);
        $skipCache = isset($args['skipCache']) && $args['skipCache'] === true;
        // The tag is explicit: this method is inherited, so the default one (the calling class)
        // would be AbstractRepository, which no write invalidates.
        $rows = ACPT_Lite_DB::getResults($query, $params, 7200, static::class, $skipCache);

        return static::hydrateRows($rows, $args, true);
    }

    /**
     * Hydrates the rows of listQuery(). A row that fails to load is logged and
     * then skipped, or kept as a BrokenEntityObject when $keepBroken is true.
     *
     * @param array<int, mixed> $rows
     * @param array<string, mixed> $args
     * @param bool $keepBroken
     * @return array<int, object>
     */
    protected static function hydrateRows(array $rows, array $args, bool $keepBroken): array
    {
        $results = [];

        foreach ($rows as $row) {
            if (!$row instanceof \stdClass) {
                continue;
            }

            try {
                $results[] = static::hydrateRow($row, $args);
            } catch (\Throwable $exception) {
                do_action("acpt/error", $exception);

                if ($keepBroken) {
                    $results[] = static::brokenRow($row, $exception);
                }
            }
        }

        return $results;
    }

    /**
     * The list query (SQL and params) for the given get() arguments.
     *
     * @param array<string, mixed> $args
     * @return array{0: string, 1: array<int, mixed>}
     */
    protected static function listQuery(array $args): array
    {
        throw new \LogicException(static::class . " has no admin list: implement listQuery() and hydrateRow().");
    }

    /**
     * Builds the model of one row of listQuery(). May throw: hydrateRows() catches it.
     *
     * @param \stdClass $row
     * @param array<string, mixed> $args
     * @return object
     */
    protected static function hydrateRow(\stdClass $row, array $args): object
    {
        throw new \LogicException(static::class . " has no admin list: implement listQuery() and hydrateRow().");
    }

    /**
     * The placeholder for a row that failed to load. The default reads the
     * row's `id`, `name` and `label`.
     *
     * @param \stdClass $row
     * @param \Throwable $exception
     * @return BrokenEntityObject
     */
    protected static function brokenRow(\stdClass $row, \Throwable $exception): BrokenEntityObject
    {
        return BrokenEntityObject::fromRow($row, $exception);
    }

    /**
     * Parameters of an `INSERT ... VALUES (...) ON DUPLICATE KEY UPDATE ...` whose UPDATE part
     * sets every inserted column but the first (the id), in the same order.
     *
     * @param array<int, mixed> $values the INSERT values, id first
     * @return array<int, mixed>
     */
    protected static function upsertParams(array $values): array
    {
        return array_merge($values, array_slice($values, 1));
    }

    /**
     * " AND <column> NOT IN (%s, %s...)" for the ids to keep, with the ids appended to $params.
     * The ids come from the saved payload: never concatenate them into the SQL.
     *
     * @param string $column
     * @param array<int, mixed> $ids
     * @param array<int, mixed> $params
     * @return string
     */
    protected static function notInClause(string $column, array $ids, array &$params): string
    {
        $ids = array_values(array_map('strval', array_filter($ids, 'is_scalar')));

        if (empty($ids)) {
            return '';
        }

        $params = array_merge($params, $ids);

        return " AND ".$column." NOT IN (".implode(",", array_fill(0, count($ids), "%s")).")";
    }
}
