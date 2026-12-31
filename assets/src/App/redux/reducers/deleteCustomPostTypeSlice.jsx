import {createAjaxThunk, createCommandSlice} from "../ajaxSlice";

export const deleteCustomPostType = createAjaxThunk(
    "custom-post-type/delete",
    "deleteCustomPostTypeAction",
    ({postType, mode} = {}) => postType ? {postType, mode} : {}
);

export const deleteCustomPostTypeSlice = createCommandSlice(deleteCustomPostType);

export default deleteCustomPostTypeSlice.reducer;
