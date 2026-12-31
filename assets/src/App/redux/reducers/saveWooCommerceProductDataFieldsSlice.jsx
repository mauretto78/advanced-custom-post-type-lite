import {createAjaxThunk, createCommandSlice} from "../ajaxSlice";

export const saveWooCommerceProductDataFields = createAjaxThunk(
    "wc/product-data/fields/save",
    "saveWooCommerceProductDataFieldsAction"
);

export const saveWooCommerceProductDataFieldsSlice = createCommandSlice(saveWooCommerceProductDataFields);

export default saveWooCommerceProductDataFieldsSlice.reducer;
