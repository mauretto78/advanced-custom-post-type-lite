<?php

namespace ACPT_Lite\Core\CQRS\Command;

use ACPT_Lite\Core\Models\Meta\MetaFieldModel;
use ACPT_Lite\Utils\Data\Sanitizer;

class SaveMetaFieldValueCommand extends AbstractMetaFieldValueCommand implements CommandInterface
{
    /**
     * Relational values come back from get_acpt_field() as WP_Post / WP_User /
     * WP_Term objects, but are stored as IDs: turn the objects into their IDs so
     * a value that was read can be saved back (#1371). Re-indexes lists, so a
     * value with a gap left by unset() is saved as a plain list.
     *
     * @param mixed $value
     *
     * @return mixed
     */
    public static function objectsToIds($value)
    {
        if ($value instanceof \WP_Post || $value instanceof \WP_User) {
            return $value->ID;
        }

        if ($value instanceof \WP_Term) {
            return $value->term_id;
        }

        if (!is_array($value)) {
            return $value;
        }

        $isList = array_keys($value) === array_filter(array_keys($value), 'is_int');
        $hasObjects = false;

        foreach ($value as $item) {
            if ($item instanceof \WP_Post || $item instanceof \WP_User || $item instanceof \WP_Term) {
                $hasObjects = true;
                break;
            }
        }

        if (!$hasObjects) {
            return $value;
        }

        $ids = array_map([self::class, 'objectsToIds'], $value);

        return $isList ? array_values($ids) : $ids;
    }

    /**
     * Loose comparison of the stored value with the new one, as before, except that a
     * numeric 0 is never "the same" as a value that isn't stored at all: `null == 0` is true
     * in PHP, so an int 0 or float 0.0 saved as the first value was skipped and the field
     * stayed empty (the string "0" was saved fine).
     *
     * @param mixed $savedValue
     * @param mixed $newValue
     * @return bool
     */
    private static function sameValue($savedValue, $newValue): bool
    {
        if (($savedValue === null || $savedValue === false) && (is_int($newValue) || is_float($newValue))) {
            return false;
        }

        return $savedValue == $newValue;
    }

    /**
     * @throws \Exception
     *
     * @return bool
     */
    public function execute(): bool
    {
        $metaFieldModelType = $this->fieldModel->getType();
        $dbName = $this->fieldModel->getDbName();
        $savedFieldValue = $this->get($dbName);
        $savedFieldType = $this->get($dbName.'_type');
        $savedFieldId = $this->get($dbName.'_id');
        $value = self::objectsToIds($this->args['value'] ?? null);

        // check is value is changed, if not, do nothing and return true
        if (self::sameValue($savedFieldValue, $value)) {
            return true;
        }

        // save _type
        if ($metaFieldModelType != $savedFieldType) {
            if (!$this->set($dbName.'_type', $metaFieldModelType)) {
                return false;
            }
        }

        // save _id
        if ($savedFieldId != $this->fieldModel->getId()) {
            if (!$this->set($dbName.'_id', $this->fieldModel->getId())) {
                return false;
            }
        }

        // from here on, an unchanged value has already returned above
        switch ($metaFieldModelType) {
            case MetaFieldModel::SELECT_TYPE:

                return in_array($value, $this->fieldModel->getOptionValues()) && $this->saveValue($value);

                // Default behaviour
            default:
                return $this->saveValue($value);
        }

        return true;
    }

    /**
     * Saves the field's value, sanitized as the field type.
     *
     * @param mixed $value
     * @return bool
     */
    private function saveValue($value): bool
    {
        return $this->set($this->fieldModel->getDbName(), Sanitizer::sanitizeRawData($this->fieldModel->getType(), $value));
    }

}
