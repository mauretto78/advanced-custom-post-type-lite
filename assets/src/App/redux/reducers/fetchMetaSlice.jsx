import {createAjaxThunk, createFetchSlice, optionalData} from "../ajaxSlice";

export const fetchMeta = createAjaxThunk("meta/fetch", "fetchMetaAction", optionalData);

export const fetchMetaSlice = createFetchSlice(fetchMeta);

export default fetchMetaSlice.reducer;
