<?php

namespace ACPT_Lite\Integrations\WooCommerce\Generators;

use ACPT_Lite\Constants\BelongsTo;
use ACPT_Lite\Constants\MetaTypes;
use ACPT_Lite\Core\Models\Meta\MetaGroupModel;
use ACPT_Lite\Core\Repository\MetaRepository;
use ACPT_Lite\Utils\Wordpress\WPUtils;

class WooCommerceProductVariationMetaGroups
{
    /**
     * Add product data
     */
    public function generate(): void
    {
        $this->renderGroups();
        $this->saveData();
    }

    /**
     * Render fields on WC product variation data
     */
    private function renderGroups(): void
    {
        add_action('woocommerce_product_after_variable_attributes', function ($loop, $variationData, \WP_Post $variation) {
            foreach ($this->variationGroups($variation->ID) as $group) {
                echo (new WooCommerceProductVariationMetaGroup($group, $loop, $variationData, $variation))->render();
            }
        }, 10, 3);
    }

    /**
     * Save WC product variation data
     */
    private function saveData(): void
    {
        add_action('woocommerce_save_product_variation', function ($variationId, $loop) {
            WPUtils::handleSavePost((int)$variationId, 'product_variation', $this->variationGroups($variationId), $loop);
        }, 10, 2);
    }

    /**
     * The groups of all the variations, then the ones of this variation only.
     *
     * Both queries can return the same group: it must be listed once, or its inputs
     * are printed twice with the same name and the save keeps the second one only.
     *
     * @param mixed $variationId
     *
     * @return MetaGroupModel[]
     * @throws \Exception
     */
    private function variationGroups($variationId): array
    {
        $singleVariationGroups = MetaRepository::get([
            'belongsTo' => BelongsTo::POST_ID,
            'find' => $variationId,
            'clonedFields' => true,
        ]);

        $groups = MetaRepository::get([
            'belongsTo' => MetaTypes::CUSTOM_POST_TYPE,
            'find' => 'product_variation',
            'postId' => $variationId,
            'clonedFields' => true,
        ]);

        $variationGroups = [];

        foreach (array_merge($groups, $singleVariationGroups) as $group) {
            $variationGroups[$group->getId()] = $variationGroups[$group->getId()] ?? $group;
        }

        return array_values($variationGroups);
    }
}
