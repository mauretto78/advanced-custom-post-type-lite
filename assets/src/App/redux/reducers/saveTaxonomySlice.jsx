import {createAjaxThunk, createCommandSlice} from "../ajaxSlice";

export const saveTaxonomy = createAjaxThunk("taxonomy/save", "saveTaxonomyAction");

export const saveTaxonomySlice = createCommandSlice(saveTaxonomy);

export default saveTaxonomySlice.reducer;
