<?php

namespace ACPT_Lite\Core\CQRS\Query;

class FetchPostTypeTaxonomiesQuery implements QueryInterface
{
    /**
     * @var string
     */
    private string $postType;

    /**
     * @param string $postType
     */
    public function __construct(string $postType)
    {
        $this->postType = $postType;
    }

    /**
     * @return array<int, mixed>
     */
    public function execute(): array
    {
        $data = [];

        foreach (get_object_taxonomies($this->postType, 'objects') as $taxonomy) {
            if ($taxonomy->public !== true) {
                continue;
            }

            $args = [
                'taxonomy' => $taxonomy->name,
                'hide_empty' => false,
            ];
            $terms = $this->postType === 'post' ? get_categories($args) : get_terms($args);

            if (is_wp_error($terms)) {
                continue;
            }

            $options = [];

            foreach ($terms as $term) {
                $options[] = [
                    'label' => $term->name,
                    'value' => $term->term_id
                ];
            }

            $data[] = [
                "label" => $taxonomy->name,
                "options" => $options
            ];
        }

        return $data;
    }
}
