<?php

namespace ACPT_Lite\Core\Repository\Meta;

/**
 * Every meta definition row of the site, as MetaDefinitionLoader read them, indexed
 * the way the read paths look them up. Plain data (stdClass rows and arrays), so
 * it is cheap to keep for the request and safe to store in the persistent cache:
 * the models are built from it by MetaDefinitionHydrator, per read.
 *
 * Each list keeps the order of the SQL ORDER BY the legacy per-row query used
 * (e.g. `ORDER BY sort`, ties in primary key order), or primary key order where
 * that query had none.
 */
final class MetaDefinitionRows
{
    /**
     * Bumped whenever the shape of this class changes: part of the persistent cache key.
     */
    public const FORMAT = 1;

    /** @var array<int, \stdClass> groups, ORDER BY group_name */
    public array $groups = [];

    /** @var array<string, \stdClass> group id => group */
    public array $groupsById = [];

    /** @var array<string, array<int, \stdClass>> group id => location rules, ORDER BY sort */
    public array $belongsByGroup = [];

    /** @var array<string, \stdClass> box id => box */
    public array $boxes = [];

    /** @var array<int, string> every box id, ORDER BY sort */
    public array $boxIds = [];

    /** @var array<string, array<int, string>> group id => box ids, ORDER BY sort */
    public array $boxIdsByGroup = [];

    /** @var array<string, array<int, \stdClass>> box id => box visibility conditions, ORDER BY sort */
    public array $boxVisibilityByBox = [];

    /** @var array<string, \stdClass> field id => field (every column) */
    public array $fields = [];

    /** @var array<int, string> every field id, ORDER BY sort */
    public array $fieldIds = [];

    /** @var array<string, array<int, string>> box id => ids of its top level fields (no parent, no block), ORDER BY sort */
    public array $topFieldIdsByBox = [];

    /** @var array<string, array<int, string>> parent field id => children ids, ORDER BY sort */
    public array $childIdsByParent = [];

    /** @var array<string, array<int, string>> block id => field ids, ORDER BY sort */
    public array $fieldIdsByBlock = [];

    /** @var array<string, \stdClass> block id => block */
    public array $blocks = [];

    /** @var array<string, array<int, string>> field id => block ids, ORDER BY sort */
    public array $blockIdsByField = [];

    /** @var array<string, array<int, \stdClass>> field id => advanced options, primary key order */
    public array $advancedOptionsByField = [];

    /** @var array<string, array<int, \stdClass>> field id => options, ORDER BY sort */
    public array $optionsByField = [];

    /** @var array<string, array<int, \stdClass>> field id => validation rules, ORDER BY sort */
    public array $validationRulesByField = [];

    /** @var array<string, array<int, \stdClass>> field id => visibility conditions, ORDER BY sort */
    public array $visibilityByField = [];

    /** @var array<string, array<int, \stdClass>> field id => relations, primary key order */
    public array $relationsByField = [];

    /** @var array<string, array<int, \stdClass>> field id => permission rows, ORDER BY sort */
    public array $permissionsByEntity = [];

    /**
     * Equality as the meta tables' collation (utf8mb4_unicode_ci family) sees it for
     * names: case and accent insensitive, trailing spaces ignored. The legacy read
     * paths compared names in SQL (`WHERE group_name = %s`).
     *
     * @param mixed $a
     * @param mixed $b
     *
     * @return bool
     */
    public static function sameText($a, $b): bool
    {
        if (!is_scalar($a) || !is_scalar($b)) {
            return false;
        }

        $a = rtrim((string)$a, ' ');
        $b = rtrim((string)$b, ' ');

        if ($a === $b) {
            return true;
        }

        return self::fold($a) === self::fold($b);
    }

    /**
     * @param string $text
     *
     * @return string
     */
    private static function fold(string $text): string
    {
        if (function_exists('remove_accents')) {
            $text = remove_accents($text);
        }

        return function_exists('mb_strtolower') ? mb_strtolower($text, 'UTF-8') : strtolower($text);
    }
}
