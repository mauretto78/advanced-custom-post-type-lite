import {createAjaxThunk, createCommandSlice} from "../ajaxSlice";

export const assocTaxonomyToPostType = createAjaxThunk("taxonomy/assoc-to-post", "assocTaxonomyToPostTypeAction");

export const assocTaxonomyToPostTypeSlice = createCommandSlice(assocTaxonomyToPostType);

export default assocTaxonomyToPostTypeSlice.reducer;
