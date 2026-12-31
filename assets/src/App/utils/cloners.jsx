import {v4 as uuidv4} from "uuid";

/**
 * Clone a page object
 *
 * @param page
 * @return {*}
 */
export const clonePage = (page) => {

    const objCopy = {...page};
    const newPageId = uuidv4();

    objCopy.id = newPageId;
    objCopy.menuSlug = objCopy.menuSlug + "_copy";
    objCopy.menuTitle = objCopy.menuTitle + " copy";
    objCopy.pageTitle = objCopy.pageTitle + " copy";
    objCopy.isSaved = false;
    objCopy.children = (objCopy.children || []).map((child) => cloneChildPage(newPageId, child));

    return objCopy;
};

/**
 * Clone a child page object
 *
 * @param parentId
 * @param page
 * @return {*}
 */
export const cloneChildPage = (parentId, page) => {

    const objCopy = {...page};

    objCopy.id = uuidv4();
    objCopy.parentId = parentId;
    objCopy.menuSlug = objCopy.menuSlug + "_copy";
    objCopy.menuTitle = objCopy.menuTitle + " copy";
    objCopy.pageTitle = objCopy.pageTitle + " copy";
    objCopy.isSaved = false;

    return objCopy;
};

/**
 * Clone a box object
 *
 * @param box
 * @return {*}
 */
export const cloneBox = (box) => {

    const objCopy = {...box};
    const newBoxId = uuidv4();

    objCopy.id = newBoxId;
    objCopy.name = objCopy.name + "_copy";
    objCopy.label = objCopy.label + " copy";
    objCopy.isSaved = false;
    objCopy.fields = (objCopy.fields || []).map((field) => cloneField(newBoxId, field));
    objCopy.visibilityConditions = (objCopy.visibilityConditions || []).map(cloneVisibilityCondition);

    return objCopy;
};

export const cloneWCField = (field) => {
    const objCopy = {...field};
    const newFieldId = uuidv4();

    objCopy.id = newFieldId;
    objCopy.name = objCopy.name + "_copy";
    objCopy.options = (objCopy.options || []).map((option) => ({...option, id: uuidv4(), fieldId: newFieldId}));

    return objCopy;
};

/**
 * Clone a dynamic block control object
 *
 * @param control
 * @return {*}
 */
export const cloneControl = (control) => {
    const objCopy = {...control};

    objCopy.id = uuidv4();
    objCopy.name = objCopy.name + "_copy";
    objCopy.label = objCopy.label + " copy";
    objCopy.options = (objCopy.options || []).map((option) => ({...option, id: uuidv4()}));

    return objCopy;
};

/**
 * Clone a field object
 *
 * @param boxId
 * @param field
 * @param parentId
 * @param parentBlockId
 */
export const cloneField = (boxId, field, parentId = null, parentBlockId = null) => {

    const objCopy = {...field};
    const newFieldId = uuidv4();
    const clonedAdvancedOptions = [];

    objCopy.id = newFieldId;
    objCopy.boxId = boxId;
    objCopy.label = objCopy.label + " copy";
    objCopy.name = objCopy.name + "_copy";
    objCopy.parentId = parentId;
    objCopy.blockId = parentBlockId;
    objCopy.isSaved = false;

    objCopy.advancedOptions && Object.keys(objCopy.advancedOptions).map((index) => {
        clonedAdvancedOptions[index] = cloneOption(boxId, newFieldId, objCopy.advancedOptions[index]);
    });

    objCopy.advancedOptions = clonedAdvancedOptions;
    objCopy.options = (objCopy.options || []).map((option) => cloneOption(boxId, newFieldId, option));
    objCopy.validationRules = (objCopy.validationRules || []).map(cloneValidationRule);
    objCopy.visibilityConditions = (objCopy.visibilityConditions || []).map(cloneVisibilityCondition);
    objCopy.children = (objCopy.children || []).map((child) => cloneField(boxId, child, newFieldId));
    objCopy.blocks = (objCopy.blocks || []).map((block) => cloneBlock(boxId, newFieldId, block));

    return objCopy;
};

const cloneOption = (boxId, fieldId, option) => ({...option, id: uuidv4(), boxId, fieldId});

const cloneVisibilityCondition = (condition) => {
    const objCopy = {...condition};

    objCopy.id = uuidv4();
    objCopy.operator = condition.operator;
    objCopy.value = condition.value;
    objCopy.logic = condition.logic;
    objCopy.type = condition.type;

    return objCopy;
};

const cloneValidationRule = (rule) => {
    const objCopy = {...rule};

    objCopy.id = uuidv4();
    objCopy.condition = rule.condition;
    objCopy.value = rule.value;

    return objCopy;
};

export const cloneBlock = (boxId, fieldId, block) => {
    const objCopy = {...block};
    const newBlockId = uuidv4();

    objCopy.id = newBlockId;
    objCopy.boxId = boxId;
    objCopy.fieldId = fieldId;
    objCopy.name = block.name + "_copy";
    objCopy.label = block.label + " copy";
    objCopy.isSaved = false;
    objCopy.fields = (objCopy.fields || []).map((field) => cloneField(boxId, field, null, newBlockId));

    return objCopy;
};