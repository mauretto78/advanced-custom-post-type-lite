<?php

namespace ACPT_Lite\Integrations\Gutenberg\Generators\ACPTBlocks\Blocks;

use ACPT_Lite\Constants\MetaTypes;

abstract class AbstractBlockRenderer
{
    /**
     * Default of the postId attribute: use the current post or term
     */
    public const NO_POST_ID = 99999999999999999;

    /**
     * Where to read the field: the argument of get_acpt_field() and its value (null with no
     * current post or term).
     *
     * @param array<string, mixed> $field
     * @param mixed                $attributes
     *
     * @return array{0: string, 1: mixed}|null null if the edited template can't be read from the request
     */
    protected function location(array $field, $attributes): ?array
    {
        $belongsTo = $field['belongsTo'] ?? null;

        $postId = $attributes['postId'] ?? null;
        $hasPostId = $postId !== null && $postId < self::NO_POST_ID;

        if ($belongsTo === MetaTypes::TAXONOMY) {
            $termId = $this->currentTermId($field['find']);

            if ($termId === false) {
                return null;
            }

            return ['term_id', $hasPostId ? $postId : $termId];
        }

        global $post;

        $currentPostId = $post instanceof \WP_Post ? $post->ID : null;

        return ['post_id', $hasPostId ? $postId : $currentPostId];
    }

    /**
     * The queried term (front end), or the term whose template is being edited, taken from
     * HTTP_REFERER (AJAX request)
     *
     * @param mixed $taxonomy
     *
     * @return int|false|null false if the referer has no valid template
     */
    private function currentTermId($taxonomy)
    {
        $queriedObject = get_queried_object();

        if ($queriedObject instanceof \WP_Term) {
            return $queriedObject->term_id;
        }

        $referer = parse_url($_SERVER['HTTP_REFERER'] ?? '');

        if (!is_array($referer) || !isset($referer['query'])) {
            return null;
        }

        parse_str($referer['query'], $params);

        $prefix = wp_get_theme()->get_stylesheet()."//".$taxonomy."-";
        $slug = str_replace($prefix, "", $params['postId'] ?? '');

        if (!is_string($slug)) {
            return false;
        }

        $term = get_term_by('slug', $slug, $taxonomy);

        return $term instanceof \WP_Term ? $term->term_id : null;
    }
}
