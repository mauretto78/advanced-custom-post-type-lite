<?php

namespace ACPT_Lite\Integrations\WooCommerce\Generators;

use ACPT_Lite\Core\Models\Meta\MetaGroupModel;

class WooCommerceProductVariationMetaGroup
{
    /**
     * @var MetaGroupModel
     */
    private MetaGroupModel $groupModel;

    private int $loop;

    /**
     * @var array<string, mixed>
     */
    private array $variationData;

    /**
     * @var \WP_Post
     */
    private \WP_Post $variation;

    /**
     * @param MetaGroupModel       $groupModel
     * @param int                  $loop
     * @param array<string, mixed> $variationData
     * @param \WP_Post             $variation
     */
    public function __construct(MetaGroupModel $groupModel, int $loop, array $variationData, \WP_Post $variation)
    {
        $this->groupModel = $groupModel;
        $this->loop = $loop;
        $this->variationData = $variationData;
        $this->variation = $variation;
    }

    /**
     * @return string|null
     * @throws \Exception
     */
    public function render()
    {
        if (empty($this->groupModel->getBoxes())) {
            return null;
        }

        $render = "<div class='acpt-admin-meta-wc-variation-group'>";

        foreach ($this->groupModel->getBoxes() as $metaBoxModel) {
            $render .= (new WooCommerceProductVariationMetaBox($metaBoxModel, $this->loop, $this->variationData, $this->variation))->render();
        }

        $render .= "</div>";

        return $render;
    }
}
