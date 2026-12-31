import {createAjaxThunk, createFetchSlice, optionalData} from "../ajaxSlice";

export const fetchTaxonomies = createAjaxThunk("taxonomies/fetch", "fetchTaxonomiesAction", optionalData);

export const fetchTaxonomiesSlice = createFetchSlice(fetchTaxonomies);

export default fetchTaxonomiesSlice.reducer;
