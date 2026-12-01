<?php

namespace ACPT_Lite\Core\Repository\Meta;

use ACPT_Lite\Core\Models\Belong\BelongModel;
use ACPT_Lite\Core\Models\Meta\MetaBoxModel;
use ACPT_Lite\Core\Models\Meta\MetaFieldModel;
use ACPT_Lite\Core\Models\Meta\MetaFieldOptionModel;
use ACPT_Lite\Core\Models\Meta\MetaGroupModel;
use ACPT_Lite\Core\Repository\MetaRepository;

/**
 * Builds the meta models from MetaDefinitionRows, with no query.
 *
 * Each public method is the legacy MetaRepository read path of the same name with
 * its SQL replaced by lookups in the row indexes: same models, same order, same
 * quirks (the golden master, tests/repo/MetaDefinitionsGoldenMasterTest.php, holds
 * both to the same output). In particular each row is cut down to the columns the
 * legacy query selected, because the hydration reads some of them with isset():
 * children and block fields never got quick_edit/filter_in_admin, getMetaFields()
 * aliased the default value away, and so on.
 *
 * The lookups the legacy code made through MetaRepository itself (a Clone's
 * fields, the field an OTHER_FIELDS condition points to, the inverse of a
 * relation, a box's group...) still go through the MetaRepository facade, so they
 * are served (and memoised) by MetaDefinitionStore too.
 */
class MetaDefinitionHydrator
{
    // columns of the legacy queries
    private const TOP_FIELD = ['id' => 'id', 'name' => 'name', 'label' => 'label', 'field_type' => 'field_type', 'field_default_value' => 'field_default_value', 'field_description' => 'field_description', 'required' => 'required', 'showInArchive' => 'showInArchive', 'block_id' => 'block_id', 'filter_in_admin' => 'filter_in_admin', 'quick_edit' => 'quick_edit', 'sort' => 'sort'];
    private const NESTED_FIELD = ['id' => 'id', 'name' => 'name', 'label' => 'label', 'field_type' => 'field_type', 'field_default_value' => 'field_default_value', 'field_description' => 'field_description', 'required' => 'required', 'showInArchive' => 'showInArchive', 'sort' => 'sort'];
    private const FIELD_BY_ID = ['id' => 'id', 'meta_box_id' => 'meta_box_id', 'name' => 'name', 'label' => 'label', 'field_default_value' => 'field_default_value', 'field_description' => 'field_description', 'field_type' => 'field_type', 'parent_id' => 'parent_id', 'block_id' => 'block_id', 'required' => 'required', 'showInArchive' => 'showInArchive', 'filter_in_admin' => 'filter_in_admin', 'quick_edit' => 'quick_edit', 'sort' => 'sort'];
    private const FIELD_BY_NAME = ['id' => 'id', 'meta_box_id' => 'meta_box_id', 'name' => 'name', 'label' => 'label', 'field_default_value' => 'field_default_value', 'description' => 'field_description', 'field_type' => 'field_type', 'parent_id' => 'parent_id', 'block_id' => 'block_id', 'required' => 'required', 'showInArchive' => 'showInArchive', 'filter_in_admin' => 'filter_in_admin', 'quick_edit' => 'quick_edit', 'sort' => 'sort'];
    private const FIELD_LIST = ['id' => 'id', 'block_id' => 'block_id', 'meta_box_id' => 'meta_box_id', 'name' => 'name', 'label' => 'label', 'default_value' => 'field_default_value', 'field_description' => 'field_description', 'field_type' => 'field_type', 'required' => 'required', 'showInArchive' => 'showInArchive', 'filter_in_admin' => 'filter_in_admin', 'quick_edit' => 'quick_edit', 'sort' => 'sort'];

    private MetaDefinitionRows $rows;

    public function __construct(MetaDefinitionRows $rows)
    {
        $this->rows = $rows;
    }

    /**
     * The legacy MetaRepository::getResults(), without cache and labels.
     *
     * @param mixed $id
     * @param mixed $groupName
     * @param mixed $boxName
     * @param bool $lazy
     * @param mixed $excludeField
     * @param bool $clonedFields
     * @param bool $formBuilder
     * @param string[]|null $orderedGroupIds the ids of the groups to return, in order, when the
     *                                      caller resolved sort/search in SQL; null = every group
     *                                      matching $id/$groupName, ORDER BY group_name
     *
     * @return MetaGroupModel[]
     * @throws \Exception
     */
    public function groups($id, $groupName, $boxName, $lazy, $excludeField, $clonedFields, $formBuilder, ?array $orderedGroupIds = null): array
    {
        $groupRows = [];

        if ($orderedGroupIds !== null) {
            foreach ($orderedGroupIds as $groupId) {
                if (isset($this->rows->groupsById[$groupId])) {
                    $groupRows[] = $this->rows->groupsById[$groupId];
                }
            }
        } else {
            foreach ($this->rows->groups as $group) {
                if ($id !== null && !MetaDefinitionRows::sameText($group->id, $id)) {
                    continue;
                }

                if ($groupName !== null && !MetaDefinitionRows::sameText($group->name, $groupName)) {
                    continue;
                }

                $groupRows[] = $group;
            }
        }

        $groupModels = [];

        foreach ($groupRows as $group) {
            $groupModel = MetaGroupModel::hydrateFromArray([
                'id'       => $group->id,
                'name'     => $group->name,
                'label'    => $group->label,
                'display'    => $group->display,
            ]);

            if (!empty($group->priority)) {
                $groupModel->setPriority($group->priority);
            }

            if (!empty($group->context)) {
                $groupModel->setContext($group->context);
            }

            $this->addBelongs($groupModel, $group->id);
            $groupModels[] = $groupModel;
        }

        $results = [];

        foreach ($groupModels as $groupModel) {
            if ($lazy === false) {
                foreach ($this->rows->boxIdsByGroup[$groupModel->getId()] ?? [] as $boxId) {
                    $box = $this->rows->boxes[$boxId];

                    if ($boxName && !MetaDefinitionRows::sameText($box->name, $boxName)) {
                        continue;
                    }

                    $boxModel = MetaBoxModel::hydrateFromArray([
                        'id' => $box->id,
                        'group' => $groupModel,
                        'name' => $box->name,
                        'sort' => $box->sort,
                        'label' => $box->label,
                    ]);

                    if (!empty($box->settings)) {
                        $boxModel->setSettings(json_decode($box->settings, true));
                    }

                    foreach ($this->rows->topFieldIdsByBox[$box->id] ?? [] as $fieldId) {
                        if ($excludeField && MetaDefinitionRows::sameText($fieldId, $excludeField)) {
                            continue;
                        }

                        $fieldModel = $this->hydrateField($this->project($fieldId, self::TOP_FIELD), $boxModel, $excludeField, $clonedFields);

                        // if is for formBuilder
                        if ($formBuilder) {
                            if ($fieldModel->isForFormBuilder()) {
                                $boxModel->addField($fieldModel);
                            }
                        } else {
                            $boxModel->addField($fieldModel);
                        }

                        // add cloned fields
                        if ($clonedFields) {
                            self::addClonedFieldsToBox($boxModel, $fieldModel);
                        }
                    }

                    $groupModel->addBox($boxModel);
                }
            }

            $results[] = $groupModel;
        }

        return $results;
    }

    /**
     * The legacy MetaRepository::getMetaBoxByName().
     *
     * @param string $boxName
     * @param string|null $groupId
     *
     * @return MetaBoxModel|null
     * @throws \Exception
     */
    public function metaBoxByName(string $boxName, ?string $groupId = null): ?MetaBoxModel
    {
        $box = null;

        foreach ($this->rows->boxIds as $boxId) {
            $candidate = $this->rows->boxes[$boxId];

            if (!MetaDefinitionRows::sameText($candidate->name, $boxName)) {
                continue;
            }

            if ($groupId !== null && !MetaDefinitionRows::sameText($candidate->group_id, $groupId)) {
                continue;
            }

            $box = $candidate;
            break;
        }

        if ($box === null) {
            return null;
        }

        $groupModel = MetaRepository::get([
            'id' => $box->group_id,
            'lazy' => true
        ]);

        $boxModel = MetaBoxModel::hydrateFromArray([
            'id' => $box->id,
            'group' => $groupModel[0] ?? null,
            'name' => $box->name,
            'sort' => $box->sort,
            'label' => $box->label,
        ]);

        if (!empty($box->settings)) {
            $boxModel->setSettings(json_decode($box->settings, true));
        }

        foreach ($this->rows->topFieldIdsByBox[$box->id] ?? [] as $fieldId) {
            $fieldModel = $this->hydrateField($this->project($fieldId, self::TOP_FIELD), $boxModel);
            $boxModel->addField($fieldModel);
        }

        return $boxModel;
    }

    /**
     * The legacy MetaRepository::getMetaFieldByName() (arguments already validated).
     *
     * @param string $boxName
     * @param string $fieldName
     * @param bool $lazy
     * @param array<string, mixed> $forgedBy
     *
     * @return MetaFieldModel|null
     * @throws \Exception
     */
    public function metaFieldByName(string $boxName, string $fieldName, bool $lazy, array $forgedBy): ?MetaFieldModel
    {
        // f JOIN b ON f.meta_box_id = b.id WHERE f.field_name = %s AND b.meta_box_name = %s ORDER BY b.sort, f.sort, f.id
        $matches = [];

        foreach ($this->rows->fields as $field) {
            $box = $this->rows->boxes[$field->meta_box_id] ?? null;

            if ($box !== null && MetaDefinitionRows::sameText($field->name, $fieldName) && MetaDefinitionRows::sameText($box->name, $boxName)) {
                $matches[] = $field;
            }
        }

        if (empty($matches)) {
            return null;
        }

        usort($matches, function (\stdClass $a, \stdClass $b): int {
            return self::compareSqlValues($this->rows->boxes[$a->meta_box_id]->sort, $this->rows->boxes[$b->meta_box_id]->sort)
                ?: self::compareSqlValues($a->sort, $b->sort)
                ?: strcmp(strtolower((string)$a->id), strtolower((string)$b->id));
        });

        $field = $this->projectRow($matches[0], self::FIELD_BY_NAME);
        $boxModel = MetaRepository::getMetaBoxById($field->meta_box_id, $lazy);

        if ($boxModel === null) {
            return null;
        }

        if ($lazy) {
            return MetaFieldModel::hydrateFromArray([
                'id'            => $field->id,
                'box'           => $boxModel,
                'name'          => $field->name,
                'label'         => $field->label,
                'type'          => $field->field_type,
                'isRequired'    => $field->required == 1,
                'defaultValue'  => $field->field_default_value,
                'description'   => $field->description,
                'showInArchive' => $field->showInArchive == 1,
                'sort'          => $field->sort
            ]);
        }

        return $this->hydrateField($field, $boxModel);
    }

    /**
     * The legacy MetaRepository::getMetaBoxById().
     *
     * @param string $id
     * @param bool $lazy
     *
     * @return MetaBoxModel|null
     */
    public function metaBoxById(string $id, bool $lazy = false): ?MetaBoxModel
    {
        $box = $this->findBy($this->rows->boxes, $id);

        if ($box === null) {
            return null;
        }

        $groupModel = null;
        $boxModel = null;

        try {
            $group = $this->findBy($this->rows->groupsById, (string)$box->group_id);

            if ($group === null) {
                return null;
            }

            // no display: the legacy query didn't select it
            $groupModel = MetaGroupModel::hydrateFromArray([
                'id'    => $group->id,
                'name'  => $group->name,
                'label' => $group->label,
            ]);

            if (!empty($group->priority)) {
                $groupModel->setPriority($group->priority);
            }

            if (!empty($group->context)) {
                $groupModel->setContext($group->context);
            }

            $this->addBelongs($groupModel, $group->id);

            $boxModel = MetaBoxModel::hydrateFromArray([
                'id'       => $box->id,
                'group'    => $groupModel,
                'name'     => $box->name,
                'label'    => $box->label,
                'sort'     => $box->sort
            ]);

            if (!empty($box->settings)) {
                $boxModel->setSettings(json_decode($box->settings, true));
            }
        } catch (\Exception $exception) {
            do_action("acpt/error", $exception);
        }

        // fields
        if ($lazy === false) {
            try {
                foreach ($this->rows->topFieldIdsByBox[$box->id] ?? [] as $fieldId) {
                    $boxModel->addField($this->hydrateField($this->project($fieldId, self::TOP_FIELD), $boxModel));
                }

                $groupModel->addBox($boxModel);

            } catch (\Exception $exception) {
                do_action("acpt/error", $exception);
            }
        }

        return $boxModel;
    }

    /**
     * The legacy MetaRepository::getMetaFieldById().
     *
     * @param string $id
     * @param bool $lazy
     *
     * @return MetaFieldModel|null
     */
    public function metaFieldById(string $id, bool $lazy = false): ?MetaFieldModel
    {
        $row = $this->findBy($this->rows->fields, $id);

        if ($row === null) {
            return null;
        }

        $field = $this->projectRow($row, self::FIELD_BY_ID);

        try {
            $boxModel = MetaRepository::getMetaBoxById($field->meta_box_id, $lazy);

            if ($boxModel === null) {
                return null;
            }

            // lazy mode
            if ($lazy) {
                $metaField = MetaFieldModel::hydrateFromArray([
                    'id'            => $field->id,
                    'box'           => $boxModel,
                    'name'          => $field->name,
                    'label'         => $field->label,
                    'type'          => $field->field_type,
                    'isRequired'    => $field->required == 1,
                    'defaultValue'  => $field->field_default_value,
                    'description'   => $field->field_description,
                    'showInArchive' => $field->showInArchive == 1,
                    'sort'          => $field->sort
                ]);

                if (isset($field->parent_id) && !empty($field->parent_id)) {
                    $metaField->setParentId($field->parent_id);
                }

                if (isset($field->block_id) && !empty($field->block_id)) {
                    $metaField->setBlockId($field->block_id);
                }

                return $metaField;
            }

            // The legacy code hydrated the box's top level fields again and added them with
            // addField(), which skips an id the box already holds: only a field the box lacks
            // (one that failed to load there) can still be added.
            $inBox = [];

            foreach ($boxModel->getFields() as $boxField) {
                $inBox[$boxField->getId()] = true;
            }

            foreach ($this->rows->topFieldIdsByBox[$boxModel->getId()] ?? [] as $boxFieldId) {
                if (isset($inBox[$boxFieldId])) {
                    continue;
                }

                $boxFieldModel = $this->hydrateField($this->project($boxFieldId, self::TOP_FIELD), $boxModel);
                $boxModel->addField($boxFieldModel);
            }

            return $this->hydrateField($field, $boxModel);
        } catch (\Exception $exception) {
            do_action("acpt/error", $exception);

            return null;
        }
    }

    /**
     * The legacy MetaRepository::getMetaFields() (arguments already validated).
     *
     * @param string[] $orderedFieldIds the ids its SQL selected, in its order (the name order
     *                                  follows the column collation, so it stays in SQL)
     * @param bool $lazy
     *
     * @return MetaFieldModel[]
     */
    public function metaFields(array $orderedFieldIds, bool $lazy): array
    {
        $results = [];
        $boxes = [];

        foreach ($orderedFieldIds as $fieldId) {
            if (!isset($this->rows->fields[$fieldId])) {
                continue;
            }

            $field = $this->project($fieldId, self::FIELD_LIST);

            try {
                if (!array_key_exists($field->meta_box_id, $boxes)) {
                    $boxes[$field->meta_box_id] = MetaRepository::getMetaBoxById($field->meta_box_id);
                }

                $boxModel = $boxes[$field->meta_box_id];

                if ($boxModel !== null) {
                    if ($lazy) {
                        $results[] = MetaFieldModel::hydrateFromArray([
                            'id'            => $field->id,
                            'box'           => $boxModel,
                            'name'          => $field->name,
                            'label'         => $field->label,
                            'type'          => $field->field_type,
                            'isRequired'    => (bool)(int)$field->required,
                            'defaultValue'  => $field->default_value,
                            'description'   => $field->field_description,
                            'showInArchive' => (bool)(int)$field->showInArchive,
                            'sort'          => $field->sort
                        ]);
                    } else {
                        $results[] = $this->hydrateField($field, $boxModel);
                    }
                }
            } catch (\Exception $exception) {
                do_action("acpt/error", $exception);
            }
        }

        return $results;
    }

    /**
     * The legacy MetaRepository::hydrateMetaBoxFieldModel() (its callers never passed a location).
     *
     * @param \stdClass $field
     * @param MetaBoxModel $boxModel
     * @param mixed $excludeField
     * @param bool $clonedFields
     *
     * @return MetaFieldModel
     * @throws \Exception
     */
    private function hydrateField(\stdClass $field, MetaBoxModel $boxModel, $excludeField = null, $clonedFields = false): MetaFieldModel
    {
        $fieldModel = MetaFieldModel::hydrateFromArray([
            'id' => $field->id,
            'box' => $boxModel,
            'name' => $field->name,
            'label' => $field->label,
            'type' => $field->field_type,
            'isRequired' => (bool)$field->required,
            'defaultValue' => isset($field->field_default_value) ? $field->field_default_value : null,
            'description' => $field->field_description ?? $field->description ?? null,
            'showInArchive' => (bool)$field->showInArchive,
            'sort' => (int)$field->sort
        ]);

        if (isset($field->quick_edit) && $field->quick_edit == 1) {
            $fieldModel->setQuickEdit(true);
        }

        if (isset($field->filter_in_admin) && $field->filter_in_admin == 1) {
            $fieldModel->setFilterableInAdmin(true);
        }

        if (isset($field->parent_id)) {
            $fieldModel->setParentId($field->parent_id);
        }

        if (isset($field->block_id)) {
            $fieldModel->setBlockId($field->block_id);
        }

        $fieldId = (string)$field->id;

        // Children (the exclusion applies to the first level only, as the legacy query did)
        foreach ($this->rows->childIdsByParent[$fieldId] ?? [] as $childId) {
            if ($excludeField && MetaDefinitionRows::sameText($childId, $excludeField)) {
                continue;
            }

            $childFieldModel = $this->hydrateField($this->project($childId, self::NESTED_FIELD), $boxModel);
            $childFieldModel->setParentId($field->id);

            if ($clonedFields) {
            }

            $fieldModel->addChild($childFieldModel);
        }

        // Options
        foreach ($this->rows->optionsByField[$fieldId] ?? [] as $option) {
            try {
                $optionModel = MetaFieldOptionModel::hydrateFromArray([
                    'id' => $option->id,
                    'metaField' => $fieldModel,
                    'label' => $option->label,
                    'value' => $option->value,
                    'sort' => $option->sort,
                    'isDefault' => $option->is_default == '0' ? false : true,
                ]);

                $fieldModel->addOption($optionModel);
            } catch (\Exception $exception) {
                do_action("acpt/error", $exception);
            }
        }

        return $fieldModel;
    }

    /**
     * @param MetaGroupModel $groupModel
     * @param string $groupId
     *
     * @throws \Exception
     */
    private function addBelongs(MetaGroupModel $groupModel, string $groupId): void
    {
        foreach ($this->rows->belongsByGroup[$groupId] ?? [] as $belong) {
            $belongModel = BelongModel::hydrateFromArray([
                'id' => $belong->id,
                'belongsTo' => $belong->belongs,
                'operator' => $belong->operator,
                'find' => $belong->find,
                'logic' => $belong->logic,
                'sort' => $belong->sort,
            ]);

            $groupModel->addBelong($belongModel);
        }
    }

    /**
     * The legacy MetaRepository::addClonedFieldsToBox().
     *
     * @param MetaBoxModel $boxModel
     * @param MetaFieldModel $fieldModel
     */
    private static function addClonedFieldsToBox(MetaBoxModel $boxModel, MetaFieldModel $fieldModel): void
    {
        return;
    }

    /**
     * A field row cut down to the columns of a legacy query.
     *
     * @param string $fieldId
     * @param array<string, string> $columns alias => column
     *
     * @return \stdClass
     */
    private function project(string $fieldId, array $columns): \stdClass
    {
        return $this->projectRow($this->rows->fields[$fieldId], $columns);
    }

    /**
     * @param \stdClass $row
     * @param array<string, string> $columns alias => column
     *
     * @return \stdClass
     */
    private function projectRow(\stdClass $row, array $columns): \stdClass
    {
        $projected = new \stdClass();

        foreach ($columns as $alias => $column) {
            $projected->{$alias} = $row->{$column} ?? null;
        }

        return $projected;
    }

    /**
     * The row whose key matches $id as `WHERE id = %s` did (exact first, then the collation).
     *
     * @param array<string, \stdClass> $rows
     * @param string $id
     *
     * @return \stdClass|null
     */
    private function findBy(array $rows, string $id): ?\stdClass
    {
        if (isset($rows[$id])) {
            return $rows[$id];
        }

        foreach ($rows as $key => $row) {
            if (MetaDefinitionRows::sameText($key, $id)) {
                return $row;
            }
        }

        return null;
    }

    /**
     * ORDER BY on an INT column: NULL first, then by value.
     *
     * @param mixed $a
     * @param mixed $b
     *
     * @return int
     */
    private static function compareSqlValues($a, $b): int
    {
        if ($a === null || $b === null) {
            return ($a === null ? 0 : 1) - ($b === null ? 0 : 1);
        }

        return (int)$a <=> (int)$b;
    }
}
