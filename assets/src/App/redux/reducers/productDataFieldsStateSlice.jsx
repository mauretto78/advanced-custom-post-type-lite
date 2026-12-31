import {createSlice} from "@reduxjs/toolkit";

/**
 * ****************************************************
 * Initial state
 * ****************************************************
 */
const initialState = {
    fields: [],
    activeElement: null
};

/**
 * ****************************************************
 * Reducer logic
 * ****************************************************
 */

export const productDataFieldsStateSlice = createSlice({
    name: 'wc/product-data/fields/state',
    initialState,
    reducers: {
        addField: (state, action) => {
            if(action.payload){
                const {field} = action.payload;

                state.fields.push(field);
            }
        },
        addOption: (state, action) => {
            if(action.payload){
                const {fieldIndex, option} = action.payload;
                const field = state.fields[fieldIndex];
                if(!field) return;

                if(!field.options){
                    field.options = [];
                }

                field.options.push(option);
            }
        },
        deleteAllFields: (state) => {
            state.fields = [];
            state.activeElement = null;
        },
        deleteField: (state, action) => {
            if(action.payload){
                const {field} = action.payload;

                state.fields = state.fields.filter(p => p.id !== field.id);

                if(state.activeElement?.id === field.id){
                    state.activeElement = null;
                }
            }
        },
        deleteOption: (state, action) => {
            if(action.payload){
                const {fieldIndex, optionIndex} = action.payload;
                state.fields[fieldIndex]?.options?.splice(optionIndex, 1);
            }
        },
        hydrateState: (state, action) => {
            if(action.payload){
                state.fields = action.payload;
            }
        },
        setFields: (state, action) => {
            if(action.payload){
                // Support both {fields: [...]} wrapper (canvas UI) and direct array (legacy)
                state.fields = Array.isArray(action.payload) ? action.payload : action.payload.fields;
            }
        },
        setActiveElement: (state, action) => {
            state.activeElement = action.payload?.field ?? null;
        },
        unsetActiveElement: (state) => {
            state.activeElement = null;
        },
        setOptions: (state, action) => {
            if(action.payload){
                const {fieldIndex, sortedOptions} = action.payload;
                if(!state.fields[fieldIndex]) return;

                state.fields[fieldIndex].options = sortedOptions;
            }
        },
        updateField: (state, action) => {
            if(action.payload){
                const {field} = action.payload;
                const fieldIndex = state.fields.findIndex((f) => f.id === field.id);

                if(fieldIndex !== -1){
                    state.fields[fieldIndex] = field;
                }
            }
        },
    }
});

export const {
    addField,
    addOption,
    deleteAllFields,
    deleteField,
    deleteOption,
    hydrateState,
    setActiveElement,
    setFields,
    setOptions,
    unsetActiveElement,
    updateField,
} = productDataFieldsStateSlice.actions;

export default productDataFieldsStateSlice.reducer;
