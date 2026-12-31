import {createAjaxThunk, createCommandSlice, idData} from "../ajaxSlice";

export const deleteWooCommerceProductData = createAjaxThunk(
    "wp/product-data/delete",
    "deleteWooCommerceProductDataAction",
    idData
);

export const deleteWooCommerceProductDataSlice = createCommandSlice(deleteWooCommerceProductData);

export default deleteWooCommerceProductDataSlice.reducer;
