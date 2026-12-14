<?php

namespace ACPT_Lite\Core\Generators\Meta\Fields;

use ACPT_Lite\Core\Generators\Meta\AfterAndBeforeFieldGenerator;
use ACPT_Lite\Core\Helper\Strings;
use ACPT_Lite\Core\Models\Meta\MetaFieldModel;

class EmailField extends AbstractField
{
    /**
     * @inheritDoc
     */
    public function render()
    {
        $cssClass = 'regular-text acpt-admin-meta-field-input';

        if ($this->hasErrors()) {
            $cssClass .= ' has-errors';
        }

        if ($this->isChild()) {
            if ($this->isLeadingField()) {
                $cssClass .= ' acpt-leading-field';
            }

            $field = $this->nestedTypeInputs(MetaFieldModel::EMAIL_TYPE);
            $email = '<input '.$this->required().' id="'.Strings::esc_attr($this->getIdName()).'[value]" name="'. Strings::esc_attr($this->getIdName()).'[value]" value="'.Strings::esc_attr($this->getDefaultValue()).'" type="email" class="'.$cssClass.'"';
        } else {
            $field = $this->typeInput(MetaFieldModel::EMAIL_TYPE);
            $email = '<input '.$this->required().' id="'.Strings::esc_attr($this->getIdName()).'" name="'. Strings::esc_attr($this->getIdName()).'" type="email" class="'.$cssClass.'" value="'.Strings::esc_attr($this->getDefaultValue()).'"';
        }

        $min = $this->getAdvancedOption('min');
        $max = $this->getAdvancedOption('max');

        $email .= $this->appendPatternMaxlengthAndMinlength($max, $min);
        $email .= $this->appendDataValidateAndLogicAttributes();
        $email .= '>';

        $field .= (new AfterAndBeforeFieldGenerator())->generate($this->metaField, $email);

        return $this->renderField($field);
    }
}
