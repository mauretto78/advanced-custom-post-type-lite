import {createAjaxThunk, createCommandSlice} from "../ajaxSlice";

export const saveMeta = createAjaxThunk("meta/save", "saveMetaAction");

export const saveMetaSlice = createCommandSlice(saveMeta);

export default saveMetaSlice.reducer;
