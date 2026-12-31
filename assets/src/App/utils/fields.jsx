import {v4 as uuidv4} from "uuid";
import {fieldTypes} from "../constants/fields";
import useTranslation from "../hooks/useTranslation";

/**
 * @return bool
 */
export const canControlHaveOptions = (type) => {
    return [fieldTypes.SELECT].includes(type);
};

/**
 * @return bool
 */
export const canBeQuickEdited = (type) => {
    return [
        fieldTypes.DATE,
        fieldTypes.SELECT,
        fieldTypes.EMAIL,
        fieldTypes.TEXT,
        fieldTypes.TEXTAREA
    ].includes(type);
}

/**
 * @return bool
 */
export const isFilterable = (type) => {
    return [
        fieldTypes.DATE,
        fieldTypes.EMAIL,
        fieldTypes.SELECT,
        fieldTypes.TEXT,
        fieldTypes.TEXTAREA
    ].includes(type);
};

export const canHaveAfterAndBefore = (type) => {
    return [
        fieldTypes.DATE,
        fieldTypes.EMAIL,
        fieldTypes.SELECT,
        fieldTypes.TEXTAREA,
        fieldTypes.TEXT
    ].includes(type);
};

/**
 *
 * @param type
 * @return {boolean}
 */
export const isCheckboxField = (type) => {
    return false;
};

/**
 *
 * @param type
 * @return {boolean}
 */
export const isTextualField = (type) => {
    return [
        fieldTypes.DATE,
        fieldTypes.EMAIL,
        fieldTypes.TEXT,
        fieldTypes.TEXTAREA,
        fieldTypes.SELECT
    ].includes(type);
};

/**
 * The numeric/scalar field family that shares min/max/step settings in
 * TextualFieldsSettings.jsx's group1 (NUMBER, RANGE and TIME have no unit
 * of measure, the others do).
 *
 * @return bool
 */
export const isNumericField = (type) => {
    return false;
};

/**
 *
 * @return {boolean}
 */
export const isPasswordField = (type) => false;

export const isMessageField = (type) => false;

/**
 *
 * @return {boolean}
 */
export const isNestableField = (type) => {
    return false;
};

/**
 *
 * @return {boolean}
 */
export const isDateField = (type) => {
    return type === fieldTypes.DATE;
};

/**
 *
 * @return {boolean}
 */
export const isDateTimeField = (type) => {
    return false;
};

/**
 *
 * @return {boolean}
 */
export const isTimeField = (type) => {
    return false;
};

/**
 *
 * @return {boolean}
 */
export const isUserField = (type) => {
    return false;
};

/**
 *
 * @return {boolean}
 */
export const isTermObjectField = (type) => {
    return false;
};

/**
 *
 * @param type
 * @return {boolean}
 */
export const isPostObjectField = (type) => {
    return false;
};

/**
 *
 * @param type
 * @return {boolean}
 */
export const isRelationalField = (type) => {
    return false;
};

/**
 *
 * @param type
 * @return {boolean}
 */
export const isAudioField = (type) => {
    return false;
};

/**
 *
 * @param type
 * @return {boolean}
 */
export const isCloneField = (type) => {
    return false;
};

/**
 *
 * @param type
 * @return {boolean}
 */
export const isIDfield = (type) => {
    return false;
};

/**
 *
 * @param type
 * @return {boolean}
 */
export const isImageField = (type) => {
    return false;
};

/**
 *
 * @param type
 * @return {boolean}
 */
export const isImageSliderField = (type) => {
    return false;
};

/**
 *
 * @param type
 * @return {boolean}
 */
export const isGalleryField = (type) => {
    return false;
};

/**
 *
 * @param type
 * @return {boolean}
 */
export const isVideoField = (type) => {
    return false;
};

/**
 *
 * @param type
 * @return {boolean}
 */
export const isVideoMultiField = (type) => {
    return false;
};

/**
 *
 * @param type
 * @return {boolean}
 */
export const isFileField = (type) => {
    return false;
};

/**
 *
 * @param type
 * @return {boolean}
 */
export const isHTMLField = (type) => {
    return false;
};

/**
 *
 * @param type
 * @return {boolean}
 */
export const isTableField = (type) => {
    return false;
};

/**
 *
 * @param type
 * @return {boolean}
 */
export const isTextarea = (type) => {
    return type === fieldTypes.TEXTAREA;
};

/**
 *
 * @return {boolean}
 */
export const isRadioField = (type) => {
    return false;
};

/**
 *
 * @return {boolean}
 */
export const isURLField = (type) => {
    return false;
};

/**
 *
 * @return {boolean}
 */
export const canCopyTheField = (isSaved) => isSaved !== false;

/**
 *
 * @return {[{label: string, value: string}, {label: string, value: string}, {label: string, value: string}]}
 */
export const postFieldLayouts = () => {
    return [
        {label: useTranslation("Only name or title"), value: "basic"},
        {label: useTranslation("With image"), value: "image"}
    ];
};

/**
 *
 * @param type
 * @return {boolean}
 */
export const canFieldHaveValidationAndLogicRules = (type) => {
    return [
        fieldTypes.TEXT,
        fieldTypes.TEXTAREA,
        fieldTypes.SELECT,
        fieldTypes.DATE,
        fieldTypes.EMAIL
    ].includes(type);
};

/**
 * Get a field from boxes array
 * @param boxes
 * @param fieldId
 */
export const getField = (boxes, fieldId) => {

    let f = null;

    boxes.map((box) => {

        const recursiveSearchField = (field) => {
            if(field.id === fieldId){
                f = field;
            }

            field.children && field.children.map((c) => {
                recursiveSearchField(c);
            });

            field.blocks && field.blocks.map((b) => {
                b.fields && b.fields.map((c) => {
                    recursiveSearchField(c);
                });
            });
        };

        box.fields && box.fields.map((field) => {
            recursiveSearchField(field);
        });
    });

    return f;
};

/**
 * The fields a field's conditional rendering can depend on ("Other fields").
 *
 * The canvas form state is flat (children/block fields are box.fields
 * siblings carrying parentId/blockId), and conditions are evaluated against
 * the whole edit screen, so the candidates are (#1383):
 *  - every root field of every box of the group;
 *  - for a nested field, the fields of its own row (same parentId and blockId).
 * The field itself is never a candidate.
 *
 * @param {object[]} boxes   the form's boxes (flat fields)
 * @param {string} fieldId   the field being edited
 * @param {string[]} allowedTypes
 * @return {{box: object, field: object}[]}
 */
export const getConditionalRenderingOtherFields = (boxes, fieldId, allowedTypes) => {
    const allFields = (boxes ?? []).flatMap(box => (box?.fields ?? []).filter(Boolean));
    const current = allFields.find(f => f.id === fieldId);
    const isNested = !!(current && (current.parentId || current.blockId));

    const candidates = [];

    (boxes ?? []).forEach((box) => {
        (box?.fields ?? []).filter(Boolean).forEach((field) => {
            if(field.id === fieldId || !allowedTypes.includes(field.type)){
                return;
            }

            const isRoot = !field.parentId && !field.blockId;
            const isSameRow = isNested &&
                (field.parentId ?? null) === (current.parentId ?? null) &&
                (field.blockId ?? null) === (current.blockId ?? null);

            if(isRoot || isSameRow){
                candidates.push({box, field});
            }
        });
    });

    return candidates;
};

/**
 * Returns (recursively) a form id for any field. Example:
 *
 * box.0.fields.1.text
 *
 * @param boxes
 * @param boxId
 * @param elementId
 * @param showIndex
 * @return {string}
 */
export const getFormId = (boxes, boxId, elementId, showIndex = true) => {

    const boxIndex = boxes.findIndex((b) => b.id === boxId);
    let label = `boxes.${boxIndex}.fields`;

    const recursiveSearchLabel = (el, index, prefix = '') => {

        if(el.id === elementId){
            label += `${prefix}`;

            if(showIndex){
                label += `.${index}`;
            }

        } else if(el.children && el.children.length > 0) {
            el.children.map((c, cIndex) => {
                recursiveSearchLabel(c, cIndex, `${prefix}.${index}.children`);
            });
        } else if(el.blocks && el.blocks.length > 0) {
            el.blocks.map((b, bIndex) => {
                recursiveSearchLabel(b, bIndex, `${prefix}.${index}.blocks`);
            });
        } else if(el.fields && el.fields.length > 0) {
            el.fields.map((f, fIndex) => {
                recursiveSearchLabel(f, fIndex, `${prefix}.${index}.fields`);
            });
        }
    };

    boxes
        .filter((b) => b.id === boxId)
        .map((box) => {
            box.fields && box.fields.map((f, fIndex) => {
                recursiveSearchLabel(f, fIndex);
            });
        });

    return label;
};

/**
 *
 * @param boxes
 * @param boxId
 * @param elementId
 * @return {number}
 */
export const fieldNestingLevel = (boxes, boxId, elementId) => {
    const formId = getFormId(boxes, boxId, elementId);
    const formIdArray = formId.split(".");

    if(formIdArray.length >= 4){
        return (formIdArray.length - 4)/2;
    }

    return 0;
};

/**
 *
 * @param boxes
 * @param boxId
 * @param fieldId
 * @param value
 * @return {string}
 */
export const metaFieldFormId = (boxes, boxId, fieldId, value) => {
    return `${getFormId(boxes, boxId, fieldId)}.${value}`;
};

/**
 * Returns baseName unchanged if no field in existingFields already uses it
 * (case-insensitively); otherwise appends the smallest free `_N` suffix.
 * Mirrors the backend's own Strings::getTheFirstAvailableName() scheme.
 *
 * @param {string} baseName
 * @param {object[]} existingFields
 * @return {string}
 */
export const getUniqueFieldName = (baseName, existingFields = []) => {
    const taken = new Set((existingFields ?? []).filter(Boolean).map(f => (f.name ?? '').toLowerCase()));

    if (!taken.has((baseName ?? '').toLowerCase())) return baseName;

    let n = 1;
    while (taken.has(`${baseName}_${n}`.toLowerCase())) n++;

    return `${baseName}_${n}`;
};

export const NEW_FIELD_NAME = 'meta_box_field';
export const NEW_BOX_NAME = 'meta_box_title';

/**
 * Whether an unsaved field/box still has the name createField()/createBox() gave it
 * (getUniqueFieldName() may have added a `_N` suffix). Auto slug starts ON for it: the
 * default name never equals its label's slug ("meta box field" slugifies to
 * "meta-box-field"), so the name/label comparison alone left it OFF (#1492).
 * Saved elements are never "untouched": turning auto slug on would rename their meta key.
 *
 * @param {object} element
 * @param {string} defaultName NEW_FIELD_NAME or NEW_BOX_NAME
 * @return {boolean}
 */
export const hasUntouchedNewName = (element, defaultName) => (
    element?.isSaved === false && new RegExp(`^${defaultName}(_\\d+)?$`).test(element?.name ?? '')
);

/**
 * Canonical new-field factory for the Meta canvas.
 *
 * @param type
 * @param boxId
 * @param parentFieldId
 * @param parentBlockId
 * @return {object}
 */
export const createField = (type, boxId, parentFieldId = null, parentBlockId = null) => ({
    id:                   uuidv4(),
    boxId,
    name:                 NEW_FIELD_NAME,
    label:                'meta box field',
    type:                 type ?? fieldTypes.TEXT,
    defaultValue:         "",
    description:          "",
    isRequired:           false,
    showInArchive:        false,
    quickEdit:            false,
    filterableInAdmin:    false,
    sort:                 1,
    advancedOptions:      [],
    options:              [],
    relations:            [],
    blocks:               [],
    blockId:              parentBlockId,
    validationRules:      [],
    visibilityConditions: [],
    hasManyRelation:      [],
    children:             [],
    parentId:             parentFieldId,
    isATextualField:      true,
    isFilterable:         true,
    isSaved:              false
});

/**
 * Canonical new-box factory for the Meta canvas.
 *
 * @param existingBoxesCount
 * @return {object}
 */
export const createBox = (existingBoxesCount = 0) => ({
    id:      uuidv4(),
    name:    NEW_BOX_NAME,
    UIName:  "meta box title",
    label:   "meta box title",
    fields:  [],
    isSaved: false,
    sort:    existingBoxesCount
});
