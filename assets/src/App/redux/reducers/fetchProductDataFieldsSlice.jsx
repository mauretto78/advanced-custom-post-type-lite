import {createAjaxThunk, createFetchSlice, idData} from "../ajaxSlice";

export const fetchProductDataFields = createAjaxThunk(
    "wp/product-data/fields/fetch",
    "fetchWooCommerceProductDataFieldsAction",
    idData
);

export const fetchProductDataFieldsSlice = createFetchSlice(fetchProductDataFields);

export default fetchProductDataFieldsSlice.reducer;
