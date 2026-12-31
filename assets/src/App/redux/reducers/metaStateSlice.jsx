import {createSlice} from '@reduxjs/toolkit';
import {getUniqueFieldName} from "../../utils/fields";
import {fieldAndDescendantIds, hydrateFormBoxes} from "../../utils/flattenFields";

/**
 * ****************************************************
 * Initial state
 * ****************************************************
 */
const initialState = {
    group: {},
    activeElement: null,  // { id, boxId, boxIndex, fieldIndex, parentFieldId, parentFieldIndex, parentBlockId }
    activeBox: null,      // { id, index }
};

/**
 * ****************************************************
 * Helpers
 * ****************************************************
 */
const findBox = (state, boxId) => state.group.boxes.find((b) => b.id === boxId);

const findField = (state, boxId, fieldId) => findBox(state, boxId)?.fields.find(f => f.id === fieldId);

/**
 * Add an item to a list of a box or field (options, validationRules, ...). Nothing happens without owner.
 */
const addToList = (owner, list, item) => {
    if(owner){
        if(!owner[list]) owner[list] = [];
        owner[list].push(item);
    }
};

const removeFromList = (owner, list, id) => {
    if(owner?.[list]){
        owner[list] = owner[list].filter(item => item.id !== id);
    }
};

/**
 * ****************************************************
 * Reducer logic
 * ****************************************************
 */

export const metaStateSlice = createSlice({
    name: 'metaState',
    initialState,
    reducers: {
        addBelong: (state, action) => {
            if(action.payload){
                addToList(state.group, 'belongs', action.payload.belong);

                if(!state.group.boxes){
                    state.group.boxes = [];
                }
            }
        },
        addBlock: (state, action) => {
            if(action.payload){
                const {boxId, parentFieldId, block} = action.payload;
                addToList(findField(state, boxId, parentFieldId), 'blocks', block);
            }
        },
        addBox: (state, action) => {
            if(action.payload){
                addToList(state.group, 'boxes', action.payload);
            }
        },
        addBoxConditionalRenderingElement: (state, action) => {
            if(action.payload){
                const {boxId, element} = action.payload;
                addToList(findBox(state, boxId), 'visibilityConditions', element);
            }
        },
        addField: (state, action) => {
            if(action.payload){
                const {boxId, parentFieldId, parentBlockId, field} = action.payload;
                const box = findBox(state, boxId);
                if(!box) return;

                box.fields.push({
                    ...field,
                    name: getUniqueFieldName(field.name, box.fields),
                    parentId: parentFieldId || null,
                    blockId: parentBlockId || null,
                });
            }
        },
        addOption: (state, action) => {
            if(action.payload){
                const {boxId, fieldId, option} = action.payload;
                addToList(findField(state, boxId, fieldId), 'options', option);
            }
        },
        addConditionalRenderingElement: (state, action) => {
            if(action.payload){
                const {boxId, fieldId, element} = action.payload;
                addToList(findField(state, boxId, fieldId), 'visibilityConditions', element);
            }
        },
        addValidationRule: (state, action) => {
            if(action.payload){
                const {boxId, fieldId, rule} = action.payload;
                addToList(findField(state, boxId, fieldId), 'validationRules', rule);
            }
        },
        addPermission: (state, action) => {
            if(action.payload){
                const {boxId, fieldId, permission} = action.payload;
                addToList(findField(state, boxId, fieldId), 'permissions', permission);
            }
        },
        deleteAllBoxes: (state) => {
            state.group.boxes = [];
            state.activeBox = null;
            state.activeElement = null;
        },
        deleteBelong: (state, action) => {
            if(action.payload){
                const {belongId} = action.payload;

                state.group.belongs = (state.group.belongs || []).filter((b) => b.id !== belongId);
            }
        },
        deleteBlock: (state, action) => {
            if(action.payload){
                const {boxId, parentFieldId, blockId} = action.payload;
                const box = findBox(state, boxId);
                if(!box) return;

                removeFromList(findField(state, boxId, parentFieldId), 'blocks', blockId);
                // Also remove any fields that belonged to this block
                box.fields = box.fields.filter(f => f.blockId !== blockId);
            }
        },
        deleteBox: (state, action) => {
            if(action.payload){
                state.group.boxes = (state.group.boxes || []).filter((b) => b.id !== action.payload);
                state.activeBox = null;
            }
        },
        deleteBoxConditionalRenderingElement: (state, action) => {
            if(action.payload){
                const {boxId, elementId} = action.payload;
                removeFromList(findBox(state, boxId), 'visibilityConditions', elementId);
            }
        },
        deleteConditionalRenderingElement: (state, action) => {
            if(action.payload){
                const {boxId, fieldId, elementId} = action.payload;
                removeFromList(findField(state, boxId, fieldId), 'visibilityConditions', elementId);
            }
        },
        deleteField: (state, action) => {
            if(action.payload){
                const {boxId, fieldId} = action.payload;
                const box = findBox(state, boxId);
                if(!box) return;

                if(state.activeElement?.id === fieldId){
                    state.activeElement = null;
                }

                // Cascade delete: remove the field and all its descendants, through their
                // parent field or the block of a removed field
                const idsToRemove = new Set([fieldId]);
                let previousSize;

                do {
                    previousSize = idsToRemove.size;
                    const removedBlockIds = new Set(
                        box.fields.filter(f => idsToRemove.has(f.id)).flatMap(f => f.blocks ?? []).map(b => b.id)
                    );

                    box.fields.forEach(f => {
                        if((f.parentId && idsToRemove.has(f.parentId)) || (f.blockId && removedBlockIds.has(f.blockId))){
                            idsToRemove.add(f.id);
                        }
                    });
                } while(idsToRemove.size > previousSize);

                box.fields = box.fields.filter(f => !idsToRemove.has(f.id));
            }
        },
        deleteOption: (state, action) => {
            if(action.payload){
                const {boxId, fieldId, optionId} = action.payload;
                removeFromList(findField(state, boxId, fieldId), 'options', optionId);
            }
        },
        deleteValidationRule: (state, action) => {
            if(action.payload){
                const {boxId, fieldId, ruleId} = action.payload;
                removeFromList(findField(state, boxId, fieldId), 'validationRules', ruleId);
            }
        },
        deletePermission: (state, action) => {
            if(action.payload){
                const {boxId, fieldId, permissionId} = action.payload;
                removeFromList(findField(state, boxId, fieldId), 'permissions', permissionId);
            }
        },
        hydrateState: (state, action) => {
            if(action.payload){
                const payload = {...action.payload};

                // Flatten nested children/block-fields into flat box.fields
                if(Array.isArray(payload.boxes)){
                    payload.boxes = hydrateFormBoxes(payload.boxes);
                }

                state.group = payload;
            }
        },
        setActiveBox: (state, action) => {
            if(action.payload){
                state.activeBox     = action.payload; // { id, index }
                state.activeElement = null;
            }
        },
        setActiveElement: (state, action) => {
            if(action.payload){
                // payload: { id, boxId, boxIndex, fieldIndex, parentFieldId, parentFieldIndex, parentBlockId }
                state.activeElement = action.payload;
                state.activeBox     = null;
            }
        },
        setBlocks: (state, action) => {
            if(action.payload){
                const {boxId, sortedBlocks, parentFieldId} = action.payload;
                const field = findField(state, boxId, parentFieldId);
                if(field){
                    field.blocks = sortedBlocks;
                }
            }
        },
        setBoxes: (state, action) => {
            if(action.payload){
                state.group.boxes = action.payload;
            }
        },
        setFields: (state, action) => {
            if(action.payload){
                const {boxId, sortedFields, parentFieldId, parentBlockId} = action.payload;
                const box = findBox(state, boxId);
                if(!box) return;

                // Replace only the fields matching the given parent scope
                const otherFields = box.fields.filter(f => {
                    if(parentBlockId) return f.blockId !== parentBlockId;
                    if(parentFieldId) return !(f.parentId === parentFieldId && !f.blockId);
                    // Root level: keep nested fields, replace root ones
                    return !!(f.parentId || f.blockId);
                });

                box.fields = [...otherFields, ...sortedFields];
            }
        },
        updateField: (state, action) => {
            if(action.payload){
                const {field, boxId} = action.payload;
                const stateField = findBox(state, boxId)?.fields.find(f => f.id === field.id);
                if(stateField){
                    Object.assign(stateField, field);
                }
            }
        },
        unsetActiveBox: (state) => {
            state.activeBox = null;
        },
        unsetActiveElement: (state) => {
            state.activeElement = null;
        },
        // moves a field to another box, with everything nested in it
        moveField: (state, action) => {
            if(action.payload){
                const {fieldId, fromBoxId, toBoxId, insertBeforeFieldId, parentFieldId, parentBlockId} = action.payload;
                const fromBox = findBox(state, fromBoxId);
                const toBox   = findBox(state, toBoxId);
                if(!fromBox || !toBox) return;
                const field = fromBox.fields.find(f => f.id === fieldId);
                if(!field) return;

                const ids = fieldAndDescendantIds(fromBox.fields, fieldId);
                const nested = fromBox.fields.filter(f => ids.has(f.id) && f.id !== fieldId);

                // the old parent is in the box the field leaves
                field.parentId = parentFieldId || null;
                field.blockId  = parentBlockId || null;

                fromBox.fields = fromBox.fields.filter(f => !ids.has(f.id));
                const index = insertBeforeFieldId ? toBox.fields.findIndex(f => f.id === insertBeforeFieldId) : -1;
                toBox.fields.splice(index === -1 ? toBox.fields.length : index, 0, field, ...nested);
            }
        },
    }
});

export const {
    addBelong,
    addBlock,
    addBox,
    addBoxConditionalRenderingElement,
    addField,
    addOption,
    addConditionalRenderingElement,
    addValidationRule,
    addPermission,
    deleteAllBoxes,
    deleteBelong,
    deleteBlock,
    deleteBox,
    deleteBoxConditionalRenderingElement,
    deleteConditionalRenderingElement,
    deleteField,
    deleteOption,
    deleteValidationRule,
    deletePermission,
    hydrateState,
    moveField,
    setActiveBox,
    setActiveElement,
    setBlocks,
    setBoxes,
    setFields,
    updateField,
    unsetActiveBox,
    unsetActiveElement
} = metaStateSlice.actions;

export default metaStateSlice.reducer;
