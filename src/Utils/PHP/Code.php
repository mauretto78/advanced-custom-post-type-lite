<?php

namespace ACPT_Lite\Utils\PHP;

class Code
{
    private const WORDPRESS_TAGS = [
        '{{wp_term_name}}' => '[wp_term_name]',
        '{{wp_term_description}}' => '[wp_term_description]',
        '{{wp_title}}' => '[wp_title]',
        '{{wp_content}}' => '[wp_content]',
        '{{wp_excerpt}}' => '[wp_excerpt]',
        '{{wp_author}}' => '[wp_author]',
        '{{wp_date}}' => '[wp_date]',
        '{{wp_thumbnail}}' => '[wp_thumbnail]',
        '{{wp_permalink}}' => '[wp_permalink]',
        '{{wp_taxonomy}}' => '<?php do_action("acpt_taxonomy_links"); ?>',
        '{{wp_navigation_links}}' => '<?php do_action("acpt_prev_next_links"); ?>',
        '{{acpt_breadcrumbs}}' => '<?php do_action("acpt_breadcrumb"); ?>',
    ];

    private const WOOCOMMERCE_TAGS = [
        '{{wc_breadcrumb}}' => "<?php add_action('woocommerce_before_main_content', 'woocommerce_breadcrumb'); ?>",
        '{{wc_sale_flash}}' => "<?php add_action('woocommerce_before_single_product_summary', 'woocommerce_show_product_sale_flash'); ?>",
        '{{wc_product_images}}' => "<?php add_action('woocommerce_before_single_product_summary', 'woocommerce_show_product_images'); ?>",
        '{{wc_product_thumbnails}}' => "<?php add_action('woocommerce_before_single_product_summary', 'woocommerce_show_product_thumbnails'); ?>",
        '{{wc_product_sku}}' => "<?php add_action('woocommerce_single_product_summary', 'woocommerce_template_single_sku'); ?>",
        '{{wc_product_title}}' => "<?php add_action('woocommerce_single_product_summary', 'woocommerce_template_single_title'); ?>",
        '{{wc_product_rating}}' => "<?php add_action('woocommerce_single_product_summary', 'woocommerce_template_single_rating'); ?>",
        '{{wc_product_price}}' => "<?php add_action('woocommerce_single_product_summary', 'woocommerce_template_single_price'); ?>",
        '{{wc_product_excerpt}}' => "<?php add_action('woocommerce_single_product_summary', 'woocommerce_template_single_excerpt'); ?>",
        '{{wc_add_to_cart}}' => "<?php add_action('woocommerce_single_product_summary', 'woocommerce_template_single_add_to_cart'); ?>",
        '{{wc_sharing}}' => "<?php add_action('woocommerce_single_product_summary', 'woocommerce_template_single_sharing'); ?>",
        '{{wc_product_meta}}' => "<?php add_action('woocommerce_single_product_summary', 'woocommerce_template_single_meta'); ?>",
        '{{wc_product_data_tabs}}' => "<?php add_action('woocommerce_after_single_product_summary', 'woocommerce_output_product_data_tabs'); ?>",
        '{{wc_product_upsell}}' => "<?php add_action('woocommerce_after_single_product_summary', 'woocommerce_upsell_display'); ?>",
        '{{wc_product_related}}' => "<?php add_action('woocommerce_after_single_product_summary', 'woocommerce_output_related_products'); ?>",
        '<wc-product-summary>' => '<?php while ( have_posts() ) : the_post(); remove_action( \'woocommerce_single_product_summary\', \'woocommerce_template_single_title\', 5 , 0); remove_action( \'woocommerce_single_product_summary\', \'woocommerce_template_single_rating\', 10 , 0); remove_action( \'woocommerce_single_product_summary\', \'woocommerce_template_single_price\', 10 , 0); remove_action( \'woocommerce_single_product_summary\', \'woocommerce_template_single_excerpt\', 20 , 0); remove_action( \'woocommerce_single_product_summary\', \'woocommerce_template_single_add_to_cart\', 30 , 0); remove_action( \'woocommerce_single_product_summary\', \'woocommerce_template_single_meta\', 40 , 0); remove_action( \'woocommerce_single_product_summary\', \'woocommerce_template_single_sharing\', 50 , 0); ?>',
        '</wc-product-summary>' => '<?php do_action( \'woocommerce_single_product_summary\' ); endwhile; ?>',
        '<wp-before-main-content>' => '<?php while ( have_posts() ) : the_post(); remove_action( \'woocommerce_before_single_product_summary\', \'woocommerce_show_product_sale_flash\', 10 , 0); remove_action( \'woocommerce_before_single_product_summary\', \'woocommerce_show_product_images\', 20 , 0); remove_action( \'woocommerce_before_single_product_summary\', \'woocommerce_show_product_thumbnails\', 10 , 0); ?>',
        '</wp-before-main-content>' => '<?php do_action( \'woocommerce_before_single_product_summary\' ); endwhile; ?>',
        '<wc-before-product-summary>' => '<?php remove_action( \'woocommerce_before_main_content\', \'woocommerce_breadcrumb\', 20, 0 ); ?>',
        '</wc-before-product-summary>' => '<?php do_action( \'woocommerce_before_main_content\' ); ?>',
        '<wc-after-product-summary>' => '<?php while ( have_posts() ) : the_post(); remove_action( \'woocommerce_after_single_product_summary\', \'woocommerce_output_product_data_tabs\', 10 , 0); remove_action( \'woocommerce_after_single_product_summary\', \'woocommerce_upsell_display\', 15 , 0); remove_action( \'woocommerce_after_single_product_summary\', \'woocommerce_output_related_products\', 20 , 0); ?>',
        '</wc-after-product-summary>' => '<?php do_action( \'woocommerce_after_single_product_summary\' ); endwhile; ?>',
    ];

    private const THEME_TAGS = [
        '{{header}}' => "<?php get_header(); ?>",
        '{{footer}}' => "<?php get_footer(); ?>",
    ];

    /**
     * @param string $html
     *
     * @return string
     */
    public static function htmlToPhp($html)
    {
        $html = self::convertWordPressTags($html);
        $html = self::convertWooCommerceTags($html);
        $html = self::convertThemeTags($html);
        $html = self::convertACPTTags($html);
        $html = self::convertACPTLoopTags($html);

        return $html;
    }

    /**
     * @param string $html
     *
     * @return string
     */
    private static function convertWordPressTags($html)
    {
        $html = str_replace(array_keys(self::WORDPRESS_TAGS), array_values(self::WORDPRESS_TAGS), $html);

        $html = self::convertFormatTag($html, 'wp_date');
        $html = self::convertFormatTag($html, 'wp_thumbnail');

        preg_match_all('/{{wp_permalink[^}]*}}/', $html, $permalinks);

        if (!empty($permalinks[0])) {
            foreach ($permalinks[0] as $permalink) {
                $permalinkShortcode = '[wp_permalink';

                preg_match('/anchor=\"[a-zA-Z0-9\-\/\.\s+]+\"/', $permalink, $anchor);

                if (!empty($anchor[0])) {
                    $permalinkShortcode .= ' ' . $anchor[0];
                }

                preg_match('/target=\"[a-zA-Z0-9_\-\/\.\s+]+\"/', $permalink, $target);

                if (!empty($target[0])) {
                    $permalinkShortcode .= ' ' . $target[0];
                }

                $permalinkShortcode .= ']';

                $html = str_replace($permalink, $permalinkShortcode, $html);
            }
        }

        preg_match_all('/{{acpt_breadcrumb[^}]*}}/', $html, $breadcrumbs);

        if (!empty($breadcrumbs[0])) {
            foreach ($breadcrumbs[0] as $breadcrumb) {
                preg_match('/separator=\"[a-zA-Z0-9;&\-\/.\s+]+\"/', $breadcrumb, $separator);

                if (!empty($separator[0])) {
                    $html = str_replace($breadcrumb, '<?php do_action("acpt_breadcrumb", "'.str_replace(['separator="', '"'], '', $separator[0]).'"); ?>', $html);
                }
            }
        }

        return $html;
    }

    /**
     * {{<tag> format="..."}} -> [<tag> format="..."]
     *
     * @param string $html
     * @param string $tag
     *
     * @return string
     */
    private static function convertFormatTag($html, string $tag)
    {
        preg_match_all('/{{'.$tag.' format[^}]*}}/', $html, $matches);

        foreach ($matches[0] ?? [] as $match) {
            preg_match('/format=\"[a-zA-Z0-9\-\/\.\s+]+\"/', $match, $format);

            if (!empty($format[0])) {
                $html = str_replace($match, '['.$tag.' '. $format[0].']', $html);
            }
        }

        return $html;
    }

    /**
     * Replaces each match of $regex with $prefix . (the match without $strip) . $suffix.
     *
     * @param string $html
     * @param string $regex
     * @param string[] $strip
     * @param string $prefix
     * @param string $suffix
     *
     * @return string
     */
    private static function wrapMatches($html, string $regex, array $strip, string $prefix, string $suffix)
    {
        preg_match_all($regex, $html, $matches);

        foreach ($matches[0] ?? [] as $match) {
            $html = str_replace($match, $prefix.str_replace($strip, '', $match).$suffix, $html);
        }

        return $html;
    }

    /**
     * @param string $html
     *
     * @return string
     */
    private static function convertACPTLoopTags($html)
    {
        $tags = [
            'acpt-loop',
            'acpt-tax-loop',
            'acpt-field-loop',
            'acpt-block-loop',
        ];

        foreach ($tags as $tag) {
            preg_match_all('/<'.$tag.'[^>]*>/', $html, $loops);

            $newTag = str_replace('-', '_', $tag);

            if (!empty($loops[0])) {
                foreach ($loops[ 0 ] as $loop) {
                    $shortcode = str_replace('<'.$tag, '['.$newTag, $loop);
                    $shortcode = str_replace('>', ']', $shortcode);

                    $html = str_replace($loop, $shortcode, $html);
                    $html = str_replace('</'.$tag.'>', '[/'.$newTag.']', $html);
                }
            }
        }

        return $html;
    }

    /**
     * @param string $html
     *
     * @return string
     */
    private static function convertWooCommerceTags($html)
    {
        $html = str_replace(array_keys(self::WOOCOMMERCE_TAGS), array_values(self::WOOCOMMERCE_TAGS), $html);

        return $html;
    }

    /**
     * @param string $html
     *
     * @return string
     */
    private static function convertThemeTags($html)
    {
        $html = str_replace(array_keys(self::THEME_TAGS), array_values(self::THEME_TAGS), $html);

        $html = self::wrapMatches($html, '/{{template_part[^}]*}}/', ['{{template_part="', '"}}'], "<?php dynamic_sidebar('", "'); ?>");
        $html = self::wrapMatches($html, '/{{header[^}]*}}/', ['{{header name="', '"}}'], "<?php get_header('", "'); ?>");

        return self::wrapMatches($html, '/{{footer[^}]*}}/', ['{{footer name="', '"}}'], "<?php get_footer('", "'); ?>");
    }

    /**
     * @param string $html
     *
     * @return string
     */
    private static function convertACPTTags($html)
    {
        return self::wrapMatches($html, '/{{acpt[^}]*}}/', ['{{', '}}'], '[', ']');
    }

    /**
     * @param string $php
     * @return void
     */
    public static function phpToHtml(string $php): void
    {
        // @TODO to be implemented
    }
}
