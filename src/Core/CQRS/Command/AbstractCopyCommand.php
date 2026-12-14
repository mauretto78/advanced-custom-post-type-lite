<?php

namespace ACPT_Lite\Core\CQRS\Command;

use ACPT_Lite\Core\Helper\Strings;
use ACPT_Lite\Core\Models\Meta\MetaBoxModel;
use ACPT_Lite\Core\Models\Meta\MetaFieldModel;
use ACPT_Lite\Core\Models\Meta\MetaGroupModel;
use ACPT_Lite\Core\Repository\MetaRepository;
use ACPT_Lite\Utils\PHP\Arrays;

abstract class AbstractCopyCommand
{
    /**
     * @var array<string, mixed>
     */
    private array $metaNames;

    /**
     * AbstractCopyCommand constructor.
     */
    public function __construct()
    {
        $names = MetaRepository::getNames();

        foreach (['boxes', 'fields', 'blocks', 'groups'] as $type) {
            foreach ($names[$type] as $name) {
                $this->metaNames[$type][] = $name['name'];
            }
        }
    }

    /**
     * Sorts the copy after its new siblings or, with a position, right after that position,
     * shifting (and saving) the siblings that follow it.
     *
     * @param mixed             $copy
     * @param array<int, mixed> $siblings
     * @param int|null          $position
     * @param callable          $saveSibling
     */
    protected function placeCopy($copy, array $siblings, ?int $position, callable $saveSibling): void
    {
        $copy->changeSort(Arrays::count($siblings)+1);

        if ($position === null) {
            return;
        }

        $copy->changeSort($position+1);

        foreach ($siblings as $sort => $sibling) {
            $sibling->changeSort(($sort > $position) ? $sort+1 : $sort);
            $saveSibling($sibling);
        }
    }

    /**
     * @param MetaBoxModel $boxModel
     * @param MetaGroupModel $targetMetaGroup
     *
     * @return MetaBoxModel
     */
    protected function copyBox(MetaBoxModel $boxModel, MetaGroupModel $targetMetaGroup): MetaBoxModel
    {
        $duplicatedMetaBox = $boxModel->duplicate();
        $duplicatedMetaBox->changeGroup($targetMetaGroup);

        $duplicatedMetaBox->changeName(Strings::getTheFirstAvailableName($duplicatedMetaBox->getName(), $this->metaNames['boxes']));
        $this->metaNames['boxes'][] = $duplicatedMetaBox->getName();

        foreach ($duplicatedMetaBox->getFields() as $index => $fieldModel) {
            $duplicatedMetaBox->setField($index, $this->copyField($fieldModel, $duplicatedMetaBox));
        }

        return $duplicatedMetaBox;
    }

    /**
     * @param MetaFieldModel $fieldModel
     * @param MetaBoxModel $targetBoxModel
     *
     * @return MetaFieldModel
     */
    protected function copyField(MetaFieldModel $fieldModel, MetaBoxModel $targetBoxModel): MetaFieldModel
    {
        $duplicatedMetaField = $fieldModel->duplicate();
        $duplicatedMetaField->changeBox($targetBoxModel);
        $duplicatedMetaField->changeName(Strings::getTheFirstAvailableName($duplicatedMetaField->getName(), $this->metaNames['fields']));
        $this->metaNames['fields'][] = $duplicatedMetaField->getName();

        return $duplicatedMetaField;
    }

}
