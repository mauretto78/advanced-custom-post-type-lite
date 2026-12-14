<?php

namespace ACPT_Lite\Core\CQRS\Query;

use ACPT_Lite\Constants\BelongsTo;
use ACPT_Lite\Constants\MetaTypes;
use ACPT_Lite\Core\Repository\CustomPostTypeRepository;
use ACPT_Lite\Core\Repository\MetaRepository;
use ACPT_Lite\Core\Repository\TaxonomyRepository;
use ACPT_Lite\Utils\Wordpress\Files;
use ACPT_Lite\Utils\Wordpress\Posts;
use ACPT_Lite\Utils\Wordpress\Terms;
use ACPT_Lite\Utils\Wordpress\Translator;

class FetchAllFindBelongsQuery implements QueryInterface
{
    /**
     * @return array<string, mixed>
     * @throws \Exception
     */
    public function execute(): array
    {
        $postTypes = $this->postTypes();
        $taxonomies = $this->taxonomies();

        return [
            MetaTypes::CUSTOM_POST_TYPE => $postTypes[MetaTypes::CUSTOM_POST_TYPE],
            BelongsTo::PARENT_POST_ID => $postTypes[BelongsTo::PARENT_POST_ID],
            BelongsTo::POST_ID => $postTypes[BelongsTo::POST_ID],
            BelongsTo::POST_CAT => $this->categories(),
            BelongsTo::POST_TEMPLATE => $this->pageTemplates(),
            BelongsTo::POST_FORMAT => $this->postFormats(),
            MetaTypes::TAXONOMY => $taxonomies[MetaTypes::TAXONOMY],
            BelongsTo::TERM_ID => $taxonomies[BelongsTo::TERM_ID],
            BelongsTo::POST_TAX => $taxonomies[BelongsTo::POST_TAX],
            MetaTypes::MEDIA => $this->mimeTypes(),
            MetaTypes::META => $this->metaGroups(),
            MetaTypes::FIELDS => $this->metaFieldSlugs(),
            MetaTypes::USER => $this->allUsers(),
            BelongsTo::USER_ID => $this->users(),
            'post_statuses' => $this->postStatues(),
            'woo_product_data' => $this->productData(),
        ];
    }

    /**
     * @return array<string, mixed>
     */
    private function nullValue(): array
    {
        return [
            'value' => null,
            'label' => Translator::translate("Select"),
        ];
    }

    /**
     * @param string[] $keys
     * @return array<string, mixed>
     */
    private function nullValues(array $keys): array
    {
        return array_fill_keys($keys, [$this->nullValue()]);
    }

    /**
     * The "Select" entry, then one option per item.
     *
     * @param iterable<mixed> $items
     * @param callable        $toOption receives the item and its key
     * @return array<int, mixed>
     */
    private function withNullValue(iterable $items, callable $toOption): array
    {
        $data = [$this->nullValue()];

        foreach ($items as $key => $item) {
            $data[] = $toOption($item, $key);
        }

        return $data;
    }

    /**
     * @return array<int, mixed>
     */
    private function mimeTypes(): array
    {
        return $this->withNullValue(Files::getMimeType(), fn ($mimeType) => [
            'value' => $mimeType,
            'label' => $mimeType,
        ]);
    }

    /**
     * @return array<int, mixed>
     */
    private function pageTemplates(): array
    {
        return $this->withNullValue(wp_get_theme()->get_page_templates(), fn ($template, $file) => [
            'value' => $file,
            'label' => $template,
        ]);
    }

    /**
     * @return array<int, mixed>
     */
    private function postFormats(): array
    {
        return $this->withNullValue(get_post_format_strings(), fn ($label, $slug) => [
            'value' => $slug,
            'label' => $label,
        ]);
    }

    /**
     * @return array<int, mixed>
     */
    private function categories(): array
    {
        $categories = get_categories([
            "orderby" => "name",
            "hide_empty" => false
        ]);

        usort($categories, function (\WP_Term $a, \WP_Term $b) {
            return strtolower($a->name) <=> strtolower($b->name);
        });

        return $this->withNullValue($categories, fn ($category) => [
            'value' => $category->term_id,
            'label' => $category->name,
        ]);
    }

    /**
     * @return array<int, mixed>
     */
    private function allUsers(): array
    {
        return [
            $this->nullValue(),
            [
                'value' => null,
                'label' => Translator::translate('User'),
            ]
        ];
    }

    /**
     * @return array<int, mixed>
     */
    private function users(): array
    {
        $users = get_users([
            'fields' => [
                'ID',
                'display_name',
            ]
        ]);

        usort($users, function (\stdClass $a, \stdClass $b) {
            return strtolower($a->display_name) <=> strtolower($b->display_name);
        });

        return $this->withNullValue($users, fn ($user) => [
            'value' => $user->ID,
            'label' => $user->display_name,
        ]);
    }

    /**
     * @return array<int, mixed>
     */
    private function postStatues(): array
    {
        $statues = [];

        foreach (get_post_statuses() as $key => $label) {
            $statues[] = [
                'value' => $key,
                'label' => $label
            ];
        }

        return $statues;
    }

    /**
     * @return array<int, mixed>
     * @throws \Exception
     */
    private function metaGroups(): array
    {
        return $this->withNullValue(MetaRepository::get(['lazy' => true]), fn ($metaGroup) => [
            'value' => $metaGroup->getId(),
            'label' => $metaGroup->getUIName(),
        ]);
    }

    /**
     * Get all parent fields slugs
     *
     * @return array<int, mixed>
     * @throws \Exception
     */
    private function metaFieldSlugs(): array
    {
        return $this->withNullValue(MetaRepository::getFieldDBNames(), fn ($field) => [
            'value' => $field['id'],
            'label' => $field['box_name']."_".$field['field_name'],
        ]);
    }

    /**
     * @return array<int, mixed>
     * @throws \Exception
     */
    private function productData(): array
    {
        return apply_filters('add_woo_product_data_to_acpt_list', [$this->nullValue()]);
    }

    /**
     * @return array<string, mixed>
     */
    private function taxonomies(): array
    {
        $keys = [MetaTypes::TAXONOMY, BelongsTo::POST_TAX, BelongsTo::TERM_ID];

        try {
            $data = $this->nullValues($keys);

            $taxonomies = get_taxonomies(['show_ui' => true], 'objects');

            // Add ACPT taxonomies
            foreach (TaxonomyRepository::get([]) as $acptTaxonomy) {
                if (!taxonomy_exists($acptTaxonomy->getSlug())) {
                    $tax = new \WP_Taxonomy($acptTaxonomy->getSlug(), 'page');
                    $tax->label = $acptTaxonomy->getSlug();
                    $taxonomies[] = $tax;
                }
            }

            usort($taxonomies, function (\WP_Taxonomy $a, \WP_Taxonomy $b) {
                return strtolower($a->label) <=> strtolower($b->label);
            });

            /** @var \WP_Taxonomy $taxonomy */
            foreach ($taxonomies as $taxonomy) {
                $data[MetaTypes::TAXONOMY][]  = [
                    'value' => $taxonomy->name,
                    'label' => Terms::formatTaxonomyLabel($taxonomy),
                ];

                $queriedTerms = get_terms([
                    'taxonomy'   => $taxonomy->name,
                    'hide_empty' => false,
                    'orderby'    => 'name',
                    'order'      => 'ASC',
                    'fields' => 'id=>name',
                ]);

                if (is_wp_error($queriedTerms)) {
                    continue;
                }

                $terms = [];

                foreach ($queriedTerms as $termId => $queriedTerm) {
                    // @phpstan-ignore-next-line function.alreadyNarrowedType
                    if (is_string($queriedTerm)) {
                        $terms[] = [
                            'label' => $queriedTerm,
                            'value' => $termId,
                        ];
                    }
                }

                if (!empty($terms)) {
                    $taxGroup = [
                        'label' => Terms::formatTaxonomyLabel($taxonomy),
                        'taxonomy' => $taxonomy->name,
                        'options' => $terms
                    ];

                    $data[BelongsTo::POST_TAX][] = $taxGroup;
                    $data[BelongsTo::TERM_ID][] = $taxGroup;
                }
            }

            return $data;
        } catch (\Exception $exception) {
            do_action("acpt/error", $exception);

            return $this->nullValues($keys);
        }
    }

    /**
     * @return array<string, mixed>
     */
    private function postTypes(): array
    {
        $keys = [MetaTypes::CUSTOM_POST_TYPE, BelongsTo::PARENT_POST_ID, BelongsTo::POST_ID];

        try {
            $data = $this->nullValues($keys);

            $customPostTypes = get_post_types([
                'public' => true,
            ], 'objects');

            // Add other cpt to the list from integrations with third parts plugins
            $customPostTypes = apply_filters('add_cpt_to_acpt_list', $customPostTypes);

            // Add ACPT post types
            foreach (CustomPostTypeRepository::get([]) as $acptCustomPostType) {
                if (!post_type_exists($acptCustomPostType->getName())) {
                    $postType = new \WP_Post_Type($acptCustomPostType->getName());
                    $postType->name = $acptCustomPostType->getName();
                    $postType->label = $acptCustomPostType->getPlural();

                    $customPostTypes[] = $postType;
                }
            }

            // force only \WP_Post_Type objects in the array because some plugins
            // may add other types of data to the list through the 'add_cpt_to_acpt_list' filter
            $customPostTypes = array_filter(
                $customPostTypes,
                fn ($item) => $item instanceof \WP_Post_Type
            );

            usort($customPostTypes, function (\WP_Post_Type $a, \WP_Post_Type $b) {
                return strtolower($a->label) <=> strtolower($b->label);
            });

            foreach ($customPostTypes as $customPostType) {
                if ($customPostType->name === 'attachment') {
                    continue;
                }

                $data[MetaTypes::CUSTOM_POST_TYPE][]  = [
                    'value' => $customPostType->name,
                    'label' => $customPostType->label,
                ];

                $posts = [];
                $parentPosts = [];

                foreach (Posts::getPostsByTypeFromCache($customPostType->name) as $p) {
                    $option = [
                        'label' => $p->post_title ." (#".$p->ID.")",
                        'value' => $p->ID,
                    ];

                    if ($p->post_parent == 0) {
                        $parentPosts[] = $option;
                    }

                    $posts[] = $option;
                }

                if (!empty($parentPosts)) {
                    $data[BelongsTo::PARENT_POST_ID][] = [
                        'label' => $customPostType->name,
                        'options' => $parentPosts
                    ];
                }

                if (!empty($posts)) {
                    $data[BelongsTo::POST_ID][] = [
                        'label' => $customPostType->name,
                        'options' => $posts
                    ];
                }
            }

            return $data;
        } catch (\Exception $exception) {
            do_action("acpt/error", $exception);

            return $this->nullValues($keys);
        }
    }
}
