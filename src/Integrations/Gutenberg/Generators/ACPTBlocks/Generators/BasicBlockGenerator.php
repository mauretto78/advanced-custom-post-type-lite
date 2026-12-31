<?php

namespace ACPT_Lite\Integrations\Gutenberg\Generators\ACPTBlocks\Generators;

use ACPT_Lite\Integrations\Gutenberg\Generators\ACPTBlocks\Blocks\BasicBlockRenderer;

class BasicBlockGenerator extends AbstractACPTBlockGenerator
{
    /**
     * Generate the ACPT Basic block
     */
    public function generate(): void
    {
        $nullableString = $this->attribute(['string', 'null']);

        $this->registerBlock('advanced-custom-post-type/basic-block', [new BasicBlockRenderer(), 'render'], [
            'field' => $nullableString,
            'gradient' => $nullableString,
            'backgroundColor' => $nullableString,
            'textColor' => $nullableString,
            'style' => $this->attribute('object', []),
            'align' => $this->attribute('string', 'left'),
            'display' => $nullableString,
            'color' => $nullableString,
            'target' => $nullableString,
            'fontSize' => $nullableString,
            'width' => $nullableString,
            'height' => $nullableString,
            'uomFormatDecimalPoints' => $nullableString,
            'uomFormatDecimalSeparator' => $nullableString,
            'uomFormatThousandsSeparator' => $nullableString,
            'uomFormat' => $nullableString,
            'uomPosition' => $nullableString,
            'phoneFormat' => $nullableString,
            'dateFormat' => $nullableString,
            'timeFormat' => $nullableString,
            'audioStyle' => $nullableString,
            'zoom' => $this->attribute('integer', 14),
            'gap' => $this->attribute('integer', 20),
            'elements' => $this->attribute('integer', 3),
            'uniformHeight' => $this->attribute('bool', false),
            'lightbox' => $this->attribute('bool', false),
            'customHeight' => $this->attribute('integer', 250),
            'carouselSpeed' => $this->attribute('integer', 5000),
            'sort' => $nullableString,
            'border' => $this->attribute('object', []),
            'borderRadius' => $this->attribute('object', []),
            'prefix' => $this->attribute(['string', 'null'], ''),
            'suffix' => $this->attribute(['string', 'null'], ''),
            'padding' => $this->attribute('object', []),
        ]);

        wp_enqueue_block_style("advanced-custom-post-type/basic-block", [
            'handle' => "advanced-custom-post-type/basic-block",
            'src'    => plugins_url(ACPT_LITE_DEV_MODE ? 'acpt-lite/assets/static/css/gallery.css' : 'acpt-lite/assets/static/css/gallery.min.css')
        ]);
    }
}
