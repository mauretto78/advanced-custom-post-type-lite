import {createAjaxThunk, createCommandSlice} from "../ajaxSlice";

export const saveWooCommerceProductData = createAjaxThunk("wc/product-data/save", "saveWooCommerceProductDataAction");

export const saveWooCommerceProductDataSlice = createCommandSlice(saveWooCommerceProductData);

export default saveWooCommerceProductDataSlice.reducer;
