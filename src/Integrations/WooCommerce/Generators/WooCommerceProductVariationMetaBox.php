<?php

namespace ACPT_Lite\Integrations\WooCommerce\Generators;

use ACPT_Lite\Core\Generators\AbstractGenerator;
use ACPT_Lite\Core\Generators\Meta\Fields\AbstractField;
use ACPT_Lite\Core\Helper\Strings;
use ACPT_Lite\Core\Models\Meta\MetaBoxModel;
use ACPT_Lite\Core\Models\Meta\MetaFieldModel;

class WooCommerceProductVariationMetaBox extends AbstractGenerator
{
    /**
     * @var MetaBoxModel
     */
    private MetaBoxModel $metaBoxModel;

    /**
     * @var int
     */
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
     * @param MetaBoxModel         $metaBoxModel
     * @param int                  $loop
     * @param array<string, mixed> $variationData
     * @param \WP_Post             $variation
     */
    public function __construct(MetaBoxModel $metaBoxModel, int $loop, array $variationData, \WP_Post $variation)
    {
        $this->metaBoxModel = $metaBoxModel;
        $this->loop = $loop;
        $this->variationData = $variationData;
        $this->variation = $variation;
    }

    /**
     * @return string|null
     * @throws \Exception
     */
    public function render(): ?string
    {
        if (empty($this->metaBoxModel->getFields())) {
            return null;
        }

        $rows = $this->buildFieldRows($this->metaBoxModel->getFields(), function (MetaFieldModel $field): ?AbstractField {
            return (new WooCommerceProductVariationMetaField($field, $this->loop, $this->variationData, $this->variation))->generate();
        });

        $box = "<div class='acpt-admin-meta-wc-variation-box' id='acpt_metabox_".Strings::toDBFormat($this->metaBoxModel->getName())."'>";
        $box .= "<div class='acpt-admin-meta-wc-variation-box-header'>".$this->metaBoxLabel($this->metaBoxModel)."</div>";
        $box .= $this->fieldRowsHtml($rows);
        $box .= "</div>";

        return $box;
    }
}
