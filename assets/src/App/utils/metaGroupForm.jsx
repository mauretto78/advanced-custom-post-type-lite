import {nestFields} from "./flattenFields.jsx";

const BELONG_KEYS = ['id', 'belongsTo', 'operator', 'find', 'logic'];

/**
 * Fill the form of the field group editor with a group coming from the server.
 *
 * @param {function} setValue  react-hook-form's setValue
 * @param {string} id
 * @param {object} group
 * @param {object[]} boxes     flat (see hydrateFormBoxes): a submit rebuilds the nested fields
 *                             from the flat list, and would empty repeaters and blocks (#1231)
 * @param {string[]} keys      the settings of the group to fill
 */
export const fillMetaGroupForm = (setValue, id, group, boxes, keys = ['name', 'label', 'display']) => {
    setValue('id', id);
    keys.forEach(key => setValue(key, group[key]));

    group.belongs?.forEach((belong, index) => {
        BELONG_KEYS.forEach(key => setValue(`belongs.${index}.${key}`, belong[key]));
    });

    boxes?.forEach((box, index) => setValue(`boxes.${index}`, box));
};

/**
 * The boxes or fields whose name (case-insensitive) was already used by a previous one.
 *
 * @param {{name: string, label: string}[]} items
 * @return {{name: string, labelA: string, labelB: string}[]}
 */
export const findDuplicateNames = (items) => {
    const labels = new Map();
    const duplicates = [];

    (items ?? []).forEach((item) => {
        if (!item?.name) return;

        const key = item.name.toLowerCase();
        const label = item.label || item.name;

        if (labels.has(key)) {
            duplicates.push({name: item.name, labelA: labels.get(key), labelB: label});
        } else {
            labels.set(key, label);
        }
    });

    return duplicates;
};

/**
 * Redux decides which items exist (add/delete change its list), the form has their content.
 * An item whose tab was never opened is only in Redux.
 */
const mergeItems = (formItems, reduxItems) => (reduxItems ?? []).map(reduxItem =>
    (reduxItem && formItems?.find(item => item?.id === reduxItem.id)) || reduxItem
);

/**
 * The form's boxes after a structural change in Redux (drag, sort, add, delete): Redux decides
 * which boxes, fields and blocks exist, their order and the lists it manages, the form keeps the edits.
 *
 * @param {object[]} reduxBoxes
 * @param {object[]} formBoxes
 * @return {object[]}
 */
export const mergeReduxBoxesIntoForm = (reduxBoxes, formBoxes) => reduxBoxes.map(reduxBox => {
    const formBox = formBoxes.find(b => b?.id === reduxBox.id);
    if (!formBox) return reduxBox;

    // a field just dragged here is still in its old box in the form
    const findFormField = (box, id) => [box, ...formBoxes]
        .flatMap(b => b?.fields ?? [])
        .find(f => f?.id === id);

    const fields = (reduxBox.fields ?? []).map(reduxField => {
        const formField = findFormField(formBox, reduxField.id);
        if (!formField) return reduxField;

        return {
            ...formField,
            parentId: reduxField.parentId,
            blockId: reduxField.blockId,
            // a block renamed on the canvas is renamed only in the form
            blocks: (reduxField.blocks ?? []).map((block, index) => ({
                ...block,
                ...formField.blocks?.find(b => b?.id === block.id),
                sort: block.sort ?? index,
            })),
            visibilityConditions: mergeItems(formField.visibilityConditions, reduxField.visibilityConditions),
            validationRules: mergeItems(formField.validationRules, reduxField.validationRules),
            permissions: mergeItems(formField.permissions, reduxField.permissions),
        };
    });

    return {...formBox, fields};
});

const mergeFields = (formFields, reduxFields) => {
    if (!formFields || !reduxFields) return formFields ?? [];

    return formFields.map(field => {
        const reduxField = field && reduxFields.find(f => f?.id === field.id);
        if (!reduxField) return field;

        return {
            ...field,
            visibilityConditions: mergeItems(field.visibilityConditions, reduxField.visibilityConditions),
            validationRules: mergeItems(field.validationRules, reduxField.validationRules),
            permissions: mergeItems(field.permissions, reduxField.permissions),
        };
    });
};

/**
 * The data to save: the form's values with the lists managed by Redux, and the fields nested
 * again in their repeater or block, as the backend expects.
 *
 * @param {object} data          form values
 * @param {object[]} reduxBoxes
 * @return {object}
 */
export const buildMetaGroupData = (data, reduxBoxes) => ({
    ...data,
    boxes: (data.boxes ?? []).map((box, index) => {
        const reduxBox = reduxBoxes?.[index] ?? reduxBoxes?.find(b => b.id === box?.id);

        return {
            ...box,
            visibilityConditions: mergeItems(box.visibilityConditions, reduxBox?.visibilityConditions),
            fields: nestFields(mergeFields(box.fields, reduxBox?.fields)),
        };
    })
});
