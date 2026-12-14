<?php

namespace ACPT_Lite\Core\Helper;

use ACPT_Lite\Core\Models\Meta\MetaBoxModel;
use ACPT_Lite\Core\Models\Meta\MetaFieldModel;
use ACPT_Lite\Core\Models\Meta\MetaGroupModel;

class Fields
{
    /**
      * @template T of MetaFieldModel
     * @param array<int, T> $fields
     * @return array<int, array<int, T>>
     */
    public static function extractFieldRows(array $fields = [])
    {
        $rows = [];
        $sum = 0;
        $sumRows = [];

        foreach ($fields as $field) {
            $width = self::fieldWidth($field);

            // A field that doesn't fit starts the next row. It used to be put alone
            // in a row of its own, so with 33% fields (3 x 33 = 99) every row after
            // the first was off by one (#1467)
            if (!empty($sumRows) && $sum + $width > 100) {
                $rows[] = $sumRows;
                $sum = 0;
                $sumRows = [];
            }

            $sum += $width;
            $sumRows[] = $field;

            if ($sum >= 100) {
                $rows[] = $sumRows;
                $sum = 0;
                $sumRows = [];
            }
        }

        if (!empty($sumRows)) {
            $rows[] = $sumRows;
        }

        return $rows;
    }

    /**
     * The fields shown as admin list columns, with their column key (box_field).
     *
     * @param MetaGroupModel[] $metaGroups
     * @param bool $filterableOnly only the fields that can be filtered and sorted in the admin list
     *
     * @return \Generator<int, array{0: string, 1: MetaBoxModel, 2: MetaFieldModel}>
     */
    public static function archiveFields(array $metaGroups, bool $filterableOnly = false): \Generator
    {
        foreach ($metaGroups as $metaGroup) {
            foreach ($metaGroup->getBoxes() as $metaBoxModel) {
                foreach ($metaBoxModel->getFields() as $metaFieldModel) {
                    if (
                        $metaFieldModel->isShowInArchive() &&
                        (!$filterableOnly || ($metaFieldModel->isFilterable() && $metaFieldModel->isFilterableInAdmin()))
                    ) {
                        yield [Strings::toDBFormat($metaBoxModel->getName()).'_'.Strings::toDBFormat($metaFieldModel->getName()), $metaBoxModel, $metaFieldModel];
                    }
                }
            }
        }
    }

    /**
     * The fields editable in the quick edit, with their (escaped) input key and label.
     *
     * @param MetaGroupModel[] $metaGroups
     *
     * @return \Generator<int, array{0: string, 1: string, 2: MetaFieldModel}>
     */
    public static function quickEditFields(array $metaGroups): \Generator
    {
        foreach ($metaGroups as $metaGroup) {
            foreach ($metaGroup->getBoxes() as $metaBoxModel) {
                foreach ($metaBoxModel->getFields() as $metaFieldModel) {
                    if ($metaFieldModel->isForQuickEdit() && $metaFieldModel->canBeQuickEdited()) {
                        $key = esc_html(Strings::toDBFormat($metaBoxModel->getName()).'_'.Strings::toDBFormat($metaFieldModel->getName()));

                        yield [$key, Strings::toHumanReadableFormat($metaFieldModel->getName()), $metaFieldModel];
                    }
                }
            }
        }
    }

    /**
      * @param MetaFieldModel $field
     *
     * @return int
     */
    private static function fieldWidth($field): int
    {
        $width = $field->getAdvancedOption('width');

        return $width ? (int)$width : 100;
    }
}
