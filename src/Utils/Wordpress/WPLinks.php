<?php

namespace ACPT_Lite\Utils\Wordpress;

/**
 * Fired during plugin activation.
 *
 * This class defines all code necessary to run during the plugin's activation.
 *
 * @since      1.0.0
 * @package    acpt-lite
 * @subpackage acpt-lite/includes
 * @author     Mauro Cassani <maurocassani1978@gmail.com>
 */
class WPLinks
{
    /**
     * getNextLink
     *
     * @param string|int $postId
     * @return array{title: string, link: string|false}|null
     * @since    1.0.0
     */
    public static function getNextLink($postId)
    {
        return self::adjacentLink($postId, false);
    }

    /**
     * getPrevLink
     *
     * @param string|int $postId
     * @return array{title: string, link: string|false}|null
     * @since    1.0.0
     */
    public static function getPrevLink($postId)
    {
        return self::adjacentLink($postId, true);
    }

    /**
     * @param string|int $postId
     * @param bool $previous
     * @return array{title: string, link: string|false}|null
     */
    private static function adjacentLink($postId, bool $previous): ?array
    {
        // get_adjacent_post() reads the global $post: point it at the given post, then restore it
        global $post;

        $oldGlobal = $post;
        $post = get_post((int)$postId);
        $adjacentPost = $previous ? get_previous_post() : get_next_post();
        $post = $oldGlobal;

        if (!$adjacentPost instanceof \WP_Post) {
            return null;
        }

        return [
            'title' => get_the_title($adjacentPost->ID),
            'link' => get_permalink($adjacentPost->ID),
        ];
    }

    /**
     * @param string|int $postId
     * @param string $postType
     * @return array<int, array{name: string, slug: string, taxonomy: string, link: mixed}>
     */
    public static function getTaxonomiesLinks($postId, string $postType): array
    {
        $taxonomies = [];
        $registeredTaxonomies =  get_object_taxonomies($postType);
        $queriedTaxonomies = wp_get_object_terms((int)$postId, $registeredTaxonomies);

        if (!empty($queriedTaxonomies) && !is_wp_error($queriedTaxonomies)) {
            foreach ($queriedTaxonomies as $queriedTaxonomy) {
                $taxonomies[] = [
                        'name' => $queriedTaxonomy->name,
                        'slug' => $queriedTaxonomy->slug,
                        'taxonomy' => $queriedTaxonomy->taxonomy,
                        'link' => get_term_link($queriedTaxonomy),
                ];
            }
        }

        return $taxonomies;
    }
}
