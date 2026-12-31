import {createAjaxThunk, createCommandSlice} from "../ajaxSlice";

export const deleteTaxonomy = createAjaxThunk("taxonomy/delete", "deleteTaxonomyAction", (taxonomy) => ({taxonomy}));

export const deleteTaxonomySlice = createCommandSlice(deleteTaxonomy);

export default deleteTaxonomySlice.reducer;
