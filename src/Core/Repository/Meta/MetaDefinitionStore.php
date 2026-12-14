<?php

namespace ACPT_Lite\Core\Repository\Meta;

use ACPT_Lite\Core\Repository\AbstractRepository;
use ACPT_Lite\Includes\ACPT_Lite_Cache;
use ACPT_Lite\Core\Repository\MetaRepository;
use ACPT_Lite\Includes\ACPT_Lite_Plugin;

/**
 * Request-scoped owner of the meta definitions (2.1.13).
 *
 * - The rows are read once per request: from one persistent cache entry when the
 *   ACPT cache is on, otherwise (or on a miss) with MetaDefinitionLoader's 12
 *   queries, then saved in that entry. One entry replaces the per-location,
 *   per-argument entries of the legacy read paths.
 * - Every read result (a group list, a field, a box...) is built once from the
 *   rows and kept serialized, for the request and, with the cache on, in its own
 *   persistent entry (so a warm request builds nothing and reads the rows only on
 *   a miss, as the legacy per-read entries did): each caller gets its own copy,
 *   because callers change the models they receive (labels, forging, sorting,
 *   getTypeForUI()...), and a shared instance would carry one caller's changes
 *   into the next.
 * - forget() drops the request copies on any write to the meta definitions
 *   (ACPT_Lite_DB::invalidateCacheTag(MetaRepository::class) and
 *   PermissionRepository::class, ACPT_Lite_DB::flushCache()), whether or not the
 *   persistent cache is enabled; the same invalidation deletes the persistent
 *   entries by tag (results are also tagged TableRepository: OTHER_COLUMNS).
 *
 * Reads go through the MetaRepository facade; nothing else should hold the rows.
 */
class MetaDefinitionStore
{
    private const CACHE_IDENTIFIER = 'meta_definitions';
    private const RESULT_CACHE_IDENTIFIER = 'meta_definitions_result';

    private MetaDefinitionLoader $loader;

    private ?MetaDefinitionRows $rows = null;

    private ?MetaDefinitionHydrator $hydrator = null;

    /**
     * @var array<string, string> read key => serialized result
     */
    private array $results = [];

    /**
     * Bumped by forget(): a result built across a forget() is not kept.
     */
    private int $generation = 0;

    /**
     * Serialized bytes copied since the last cycle collection.
     */
    private int $copiedBytes = 0;

    /**
     * Copied bytes after which the garbage cycles are collected (see copy()).
     */
    private const COLLECT_CYCLES_AFTER_BYTES = 4 * 1024 * 1024;

    public function __construct(MetaDefinitionLoader $loader)
    {
        $this->loader = $loader;
    }

    /**
     * The result stored under $key, or $build's result (stored for the next reads).
     * Always a copy the caller owns.
     *
     * @template T
     *
     * @param string $key
     * @param callable(MetaDefinitionHydrator): T $build
     *
     * @return T
     * @throws MetaDefinitionsUnavailableException
     */
    public function remember(string $key, callable $build)
    {
        if (array_key_exists($key, $this->results)) {
            try {
                return $this->copy($this->results[$key]);
            } catch (\Throwable $exception) {
                unset($this->results[$key]);
                do_action("acpt/error", $exception);
            }
        }

        $persisted = $this->persistedResult($key);

        if ($persisted !== null) {
            try {
                $value = $this->copy($persisted);
                $this->results[$key] = $persisted;

                return $value;
            } catch (\Throwable $exception) {
                do_action("acpt/error", $exception);
            }
        }

        $generation = $this->generation;
        $value = $build($this->hydrator());

        if ($generation === $this->generation) {
            try {
                $this->results[$key] = serialize($value);
                $this->persistResult($key, $this->results[$key]);
            } catch (\Throwable $exception) {
                // not serializable: rebuilt on every read
                do_action("acpt/error", $exception);
            }
        }

        return $value;
    }

    /**
     * A copy of a stored result.
     *
     * The copies are cyclic (field -> box -> group -> boxes -> fields), so a dropped one
     * is freed only by PHP's cycle collector, which runs rarely once its earlier runs
     * freed little: a script reading the fields of many posts (get_acpt_fields() in a
     * loop, ~50 KB copied per field) grew by MBs per post and hit memory_limit (#1493).
     * Collecting every few MB copied keeps the peak near what the live copies need.
     *
     * @param string $serialized
     *
     * @return mixed
     */
    private function copy(string $serialized)
    {
        $this->copiedBytes += strlen($serialized);

        if ($this->copiedBytes >= self::COLLECT_CYCLES_AFTER_BYTES) {
            $this->copiedBytes = 0;
            gc_collect_cycles();
        }

        return unserialize($serialized);
    }

    /**
     * @return MetaDefinitionHydrator
     * @throws MetaDefinitionsUnavailableException
     */
    public function hydrator(): MetaDefinitionHydrator
    {
        if ($this->hydrator === null) {
            $this->hydrator = new MetaDefinitionHydrator($this->rows());
        }

        return $this->hydrator;
    }

    /**
     * @return MetaDefinitionRows
     * @throws MetaDefinitionsUnavailableException
     */
    public function rows(): MetaDefinitionRows
    {
        if ($this->rows !== null) {
            return $this->rows;
        }

        $rows = $this->fromPersistentCache();

        if ($rows === null) {
            try {
                $rows = $this->loader->load();
            } catch (\Throwable $exception) {
                throw new MetaDefinitionsUnavailableException($exception->getMessage(), 0, $exception);
            }

            $this->saveInPersistentCache($rows);
        }

        $this->rows = $rows;

        return $rows;
    }

    /**
     * Whether the rows are loaded for this request (they are loaded on the first read).
     *
     * @return bool
     */
    public function isLoaded(): bool
    {
        return $this->rows !== null;
    }

    /**
     * Forgets the rows and every built result: the next read loads them again.
     */
    public function forget(): void
    {
        $this->rows = null;
        $this->hydrator = null;
        $this->results = [];
        $this->generation++;
    }

    /**
     * Forgets the built results only (the rows are unchanged): for a write to data the
     * hydration reads outside the meta tables, e.g. a CCT column an OTHER_COLUMNS
     * visibility condition points to.
     */
    public function forgetResults(): void
    {
        $this->results = [];
        $this->generation++;
    }

    /**
     * @param string $key
     *
     * @return string|null the serialized result, null on a miss or with the cache off
     */
    private function persistedResult(string $key): ?string
    {
        $cache = ACPT_Lite_Plugin::getCache();

        if ($cache === null) {
            return null;
        }

        try {
            $item = ACPT_Lite_Cache::quietly(fn () => $cache->getItem($this->cacheKey(self::RESULT_CACHE_IDENTIFIER.'_'.$key)));

            if (!$item->isHit()) {
                return null;
            }

            $value = $item->get();

            return is_string($value) ? $value : null;
        } catch (\Throwable $exception) {
            do_action("acpt/error", $exception);

            return null;
        }
    }

    /**
     * Stored serialized: the pool hands the same value to every reader in a request.
     *
     * @param string $key
     * @param string $serialized
     */
    private function persistResult(string $key, string $serialized): void
    {
        $cache = ACPT_Lite_Plugin::getCache();

        if ($cache === null) {
            return;
        }

        try {
            $item = ACPT_Lite_Cache::quietly(fn () => $cache->getItem($this->cacheKey(self::RESULT_CACHE_IDENTIFIER.'_'.$key)));
            $item->addTag(md5(MetaRepository::class))
                ->set($serialized)
                ->expiresAfter(AbstractRepository::CACHE_TTL);
            ACPT_Lite_Cache::quietly(fn () => $cache->save($item));
        } catch (\Throwable $exception) {
            do_action("acpt/error", $exception);
        }
    }

    /**
     * @return MetaDefinitionRows|null
     */
    private function fromPersistentCache(): ?MetaDefinitionRows
    {
        $cache = ACPT_Lite_Plugin::getCache();

        if ($cache === null) {
            return null;
        }

        try {
            $item = ACPT_Lite_Cache::quietly(fn () => $cache->getItem($this->cacheKey(self::CACHE_IDENTIFIER)));

            if (!$item->isHit()) {
                return null;
            }

            $rows = $item->get();

            return $rows instanceof MetaDefinitionRows ? $rows : null;
        } catch (\Throwable $exception) {
            do_action("acpt/error", $exception);

            return null;
        }
    }

    /**
     * @param MetaDefinitionRows $rows
     */
    private function saveInPersistentCache(MetaDefinitionRows $rows): void
    {
        $cache = ACPT_Lite_Plugin::getCache();

        if ($cache === null) {
            return;
        }

        try {
            $item = ACPT_Lite_Cache::quietly(fn () => $cache->getItem($this->cacheKey(self::CACHE_IDENTIFIER)));
            // invalidated with the meta definitions and with the field permissions
            $item->addTag(md5(MetaRepository::class))
                ->set($rows)
                ->expiresAfter(AbstractRepository::CACHE_TTL);
            ACPT_Lite_Cache::quietly(fn () => $cache->save($item));
        } catch (\Throwable $exception) {
            do_action("acpt/error", $exception);
        }
    }

    /**
     * @param string $identifier
     *
     * @return string
     */
    private function cacheKey(string $identifier): string
    {
        $version = defined('ACPT_LITE_PLUGIN_VERSION') ? (string)ACPT_LITE_PLUGIN_VERSION : '';

        return md5(AbstractRepository::CACHE_KEY_PREFIX.MetaDefinitionRows::FORMAT.'_'.$version.'_'.$identifier);
    }
}
