import {createAjaxThunk, createCommandSlice} from "../ajaxSlice";

export const assocPostTypeToTaxonomy = createAjaxThunk(
    "custom-post-type/assoc-to-taxonomy",
    "assocPostTypeToTaxonomyAction"
);

export const assocPostTypeToTaxonomySlice = createCommandSlice(assocPostTypeToTaxonomy);

export default assocPostTypeToTaxonomySlice.reducer;
