<?php

namespace ACPT_Lite\Integrations\Gutenberg\Generators\ACPTBlocks\Generators;

use ACPT_Lite\Integrations\Gutenberg\Generators\ACPTBlocks\Blocks\AbstractBlockRenderer;

abstract class AbstractACPTBlockGenerator
{
    /**
     * Generate the ACPT block
     *
     * @return void
     */
    abstract public function generate(): void;

    /**
     * Register the block calling register_block_type
     *
     * @param string               $name
     * @param callable             $renderCallback
     * @param array<string, mixed> $attributes besides postId
     *
     * @return void
     */
    protected function registerBlock(string $name, callable $renderCallback, array $attributes): void
    {
        register_block_type($name, [
            'api_version' => '3',
            'editor_script' => 'block_js',
            'editor_style' => 'block_css',
            'keywords' => [
                'acpt',
                'meta field'
            ],
            'render_callback' => $renderCallback,
            'attributes' => array_merge([
                'postId' => $this->attribute('integer', AbstractBlockRenderer::NO_POST_ID),
            ], $attributes),
        ]);
    }

    /**
     * @param string|string[] $type
     * @param mixed           $default
     *
     * @return array<string, mixed>
     */
    protected function attribute($type, $default = null): array
    {
        return [
            'type' => $type,
            'default' => $default,
        ];
    }
}
