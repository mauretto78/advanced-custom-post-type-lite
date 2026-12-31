import {createAjaxThunk, createCommandSlice} from "../ajaxSlice";

export const saveCustomPostType = createAjaxThunk("custom-post-type/save", "saveCustomPostTypeAction");

export const saveCustomPostTypeSlice = createCommandSlice(saveCustomPostType);

export default saveCustomPostTypeSlice.reducer;
