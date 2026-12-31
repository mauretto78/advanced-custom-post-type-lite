<?php

namespace ACPT_Lite\Integrations\Gutenberg\Generators\ACPTBlocks\Blocks;

use ACPT_Lite\Core\Models\Meta\MetaFieldModel;
use ACPT_Lite\Utils\PHP\Date;
use ACPT_Lite\Utils\PHP\Email;
use ACPT_Lite\Utils\Wordpress\WPUtils;

class BasicBlockRenderer extends AbstractBlockRenderer
{
    /**
     * @param mixed $attributes
     * @param mixed $content
     *
     * @return string|null
     */
    public function render($attributes, $content)
    {
        if (!isset($attributes['field'])) {
            return null;
        }

        $field = json_decode($attributes['field'], true);

        if (!is_array($field) || empty($field)) {
            return null;
        }

        $closingDiv = '</div>';
        $openingDiv = str_replace($closingDiv, '', $content);
        $className = $attributes['className'] ?? null;
        $align = $attributes['align'] ?? 'left';
        $value = ($attributes['prefix'] ?? null) . $this->renderField($field, $attributes) . ($attributes['suffix'] ?? null);

        return $openingDiv.'<p style="text-align: '.$align.';" class="'.$className.'">'.$value.'</p>'.$closingDiv;
    }

    /**
     * @param array<string, mixed> $field
     * @param array<string, mixed> $attributes
     *
     * @return mixed|string|null
     */
    private function renderField(array $field, array $attributes)
    {
        $location = $this->location($field, $attributes);

        if ($location === null) {
            return null;
        }

        [$find, $findValue] = $location;

        // static preview if no context is available
        if (empty($findValue)) {
            return '{acpt_'.$field['box'].'_'.$field['field'].'}';
        }

        $args = [
            $find => $findValue,
            'box_name' => $field['box'],
            'field_name' => $field['field'],
            'with_context' => true,
        ];

        $rawData = get_acpt_field($args);

        if (empty($rawData) || !isset($rawData['value'])) {
            return null;
        }

        $value = $rawData['value'];
        $after = $rawData['after'] ?? null;
        $before = $rawData['before'] ?? null;

        switch ($field['type']) {
            // DATE_TYPE
            case MetaFieldModel::DATE_TYPE:
                return $this->renderDate($value, [$attributes['dateFormat'] ?? null], $before, $after);

                // EMAIL_TYPE
            case MetaFieldModel::EMAIL_TYPE:

                if (!is_string($value)) {
                    return null;
                }

                if (isset($attributes['display']) && $attributes['display'] === 'link') {
                    return '<a href="mailto:'.Email::sanitize($value).'">'.$before . $value . $after.'</a>';
                }

                return $before . $value . $after;

                // TEXTAREA_TYPE
            case MetaFieldModel::TEXTAREA_TYPE:
                return is_string($value) ? $before . WPUtils::renderShortCode($value, true) . $after : null;

            default:
                return is_string($value) ? $before . do_shortcode($value) . $after : null;
        }
    }

    /**
     * A date, a time or both. The saved value is printed as it is unless all the formats are valid.
     *
     * @param mixed             $value
     * @param array<int, mixed> $formats
     * @param mixed             $before
     * @param mixed             $after
     *
     * @return string|null
     */
    private function renderDate($value, array $formats, $before, $after): ?string
    {
        if (!isset($value['value']) || !isset($value['object'])) {
            return null;
        }

        $validFormats = array_filter($formats) === $formats ? array_filter($formats, [Date::class, 'isDateFormatValid']) : [];

        if ($validFormats !== $formats) {
            return $before . $value['value'] . $after;
        }

        return $before . Date::format(implode(' ', $formats), $value['object']) . $after;
    }
}
