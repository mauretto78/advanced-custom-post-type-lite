<?php

namespace ACPT_Lite\Core\CQRS\Command;

use ACPT_Lite\Constants\ReservedTerms;
use ACPT_Lite\Core\Helper\Uuid;
use ACPT_Lite\Core\Models\Taxonomy\TaxonomyModel;
use ACPT_Lite\Core\Repository\CustomPostTypeRepository;
use ACPT_Lite\Core\Repository\TaxonomyRepository;
use ACPT_Lite\Includes\ACPT_Lite_DB;
use ACPT_Lite\Utils\Wordpress\Translator;

class SaveTaxonomyCommand implements CommandInterface, LogFormatInterface
{
    /**
     * The labels translated for register_taxonomy(), each read from its own key except
     * `singular_name` (read from `singular_label`).
     */
    private const TRANSLATED_LABELS = [
        'name' => 'name',
        'singular_name' => 'singular_label',
        'search_items' => 'search_items',
        'popular_items' => 'popular_items',
        'all_items' => 'all_items',
        'parent_item' => 'parent_item',
        'parent_item_colon' => 'parent_item_colon',
        'edit_item' => 'edit_item',
        'view_item' => 'view_item',
        'update_item' => 'update_item',
        'add_new_item' => 'add_new_item',
        'new_item_name' => 'new_item_name',
        'separate_items_with_commas' => 'separate_items_with_commas',
        'add_or_remove_items' => 'add_or_remove_items',
        'choose_from_most_used' => 'choose_from_most_used',
        'not_found' => 'not_found',
        'no_terms' => 'no_terms',
        'filter_by_item' => 'filter_by_item',
        'items_list_navigation' => 'items_list_navigation',
        'items_list' => 'items_list',
        'back_to_items' => 'back_to_items',
        'item_link' => 'item_link',
        'item_link_description' => 'item_link_description',
        'menu_name' => 'menu_name',
        'name_admin_bar' => 'name_admin_bar',
        'archives' => 'archives',
    ];

    /**
     * @var array<string, mixed>
     */
    private array $data;

    /**
     * SaveTaxonomyCommand constructor.
     *
     * @param array<string, mixed> $data
     */
    public function __construct(array $data)
    {
        $this->data = $this->normalizeData($data);
    }

    /**
     * Normalizes the provided data by removing trailing slashes from specific rewrite rule settings.
     *
     * @param array<string, mixed> $data The input data containing settings that may include rewrite rules.
     * @return array<string, mixed> The normalized data with updated rewrite rule settings.
     */
    private function normalizeData(array $data): array
    {
        if (isset($data['settings']['rewrite']['slug'])) {
            $data['settings']['rewrite']['slug'] = trim($data['settings']['rewrite']['slug'], "/");
        }

        if (isset($data['settings']['custom_rewrite'])) {
            $data['settings']['custom_rewrite'] = trim($data['settings']['custom_rewrite'], "/");
        }

        return $data;
    }

    /**
     * @return string|null
     * @throws \Exception
     */
    public function execute(): ?string
    {
        $data = $this->data;
        $taxonomyModel = TaxonomyModel::hydrateFromArray([
            'id' => ($data['id'] ? $data['id'] : Uuid::v4()),
            'slug' => @$data["slug"],
            'singular' => @$data["singular_label"],
            'plural' => @$data["plural_label"],
            'native' => false,
            'labels' => $data['labels'] ?? [],
            'settings' => $data['settings'] ?? [],
        ]);

        if (in_array($taxonomyModel->getSlug(), ReservedTerms::list())) {
            throw new \Exception('Slug must not collide with any reserved term. Please see the <a href="https://developer.wordpress.org/reference/functions/register_taxonomy/#reserved-terms" target="_blank">official docs</a> for more info');
        }

        TaxonomyRepository::save($taxonomyModel);

        // Assoc post types
        if (isset($data['post_types']) && is_array($data['post_types'])) {
            foreach ($data['post_types'] as $post_type) {
                // Assoc ACPT post type definition
                $post_id = CustomPostTypeRepository::getId($post_type);

                if (!empty($post_id) && !empty($taxonomyModel->getId())) {
                    $command = new AssocTaxonomyToCustomPostTypeCommand($post_id, $taxonomyModel->getId());
                    $command->execute();
                }

                $singular = Translator::translateString($data["singular_label"]);
                $plural = Translator::translateString($data["plural_label"]);
                $labels = $data['labels'];

                foreach (self::TRANSLATED_LABELS as $label => $sourceKey) {
                    $labels[$label] = Translator::translateString(@$labels[$sourceKey]);
                }

                $modelOptions = array_merge(
                    [
                        'singular_label' =>  $singular,
                        'plural' => $plural,
                        'labels' => $labels,
                    ],
                    $data['settings']
                );

                $options = array_merge(
                    [
                        "hierarchical" => false,
                        "label" => $data["slug"],
                        "singular_label" => $plural,
                        "show_ui" => true,
                        "query_var" => true,
                        'show_admin_column' => true,
                        "show_in_rest" => true,
                        "rewrite" => ["slug" => strtolower(trim($data["slug"], "/"))]
                    ],
                    $modelOptions
                );

                // custom_rewrite
                if (isset($data['custom_rewrite']) && $data['rewrite'] === true && !empty($data['custom_rewrite'])) {
                    $options['rewrite'] = [
                        'slug' => trim($data['custom_rewrite'], "/"),
                    ];
                }

                // with_front
                if (isset($data['with_front']) && $data['rewrite'] === true) {
                    if (!is_array($options['rewrite'])) {
                        $options['rewrite'] = [];
                    }

                    $options['rewrite']['with_front'] = $data['with_front'];
                }

                // hierarchical
                if (isset($data['rewrite_hierarchical']) && $data['rewrite'] === true) {
                    if (!is_array($options['rewrite'])) {
                        $options['rewrite'] = [];
                    }

                    $options['rewrite']['hierarchical'] = $data['rewrite_hierarchical'];
                }

                if (!taxonomy_exists(strtolower($data["slug"]))) {
                    register_taxonomy(
                        strtolower($data["slug"]),
                        $post_type,
                        $options
                    );
                }
            }
        }

        ACPT_Lite_DB::flushCache();
        flush_rewrite_rules();

        do_action("acpt/taxonomy/save", $this, $taxonomyModel);

        return $taxonomyModel->getId();
    }

    /**
     * @inheritDoc
     */
    public function logFormat(): array
    {
        return [
            "class" => SaveTaxonomyCommand::class,
            'data' => $this->data
        ];
    }
}
