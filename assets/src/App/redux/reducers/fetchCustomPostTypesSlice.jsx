import {createAjaxThunk, createFetchSlice, optionalData} from "../ajaxSlice";

export const fetchCustomPostTypes = createAjaxThunk(
    "custom-post-types/fetch",
    "fetchCustomPostTypesAction",
    optionalData
);

export const fetchCustomPostTypesSlice = createFetchSlice(fetchCustomPostTypes);

export default fetchCustomPostTypesSlice.reducer;
