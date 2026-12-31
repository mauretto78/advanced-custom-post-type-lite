import {createAjaxThunk, createFetchSlice, optionalData} from "../ajaxSlice";

export const fetchWooCommerceProductData = createAjaxThunk(
    "wc/product-data/fetch",
    "fetchWooCommerceProductDataAction",
    optionalData
);

export const fetchWooCommerceProductDataSlice = createFetchSlice(fetchWooCommerceProductData);

export default fetchWooCommerceProductDataSlice.reducer;
