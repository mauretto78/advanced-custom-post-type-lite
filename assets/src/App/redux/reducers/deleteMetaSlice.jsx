import {createAjaxThunk, createCommandSlice, idData} from "../ajaxSlice";

export const deleteMeta = createAjaxThunk("meta/delete", "deleteMetaAction", idData);

export const deleteMetaSlice = createCommandSlice(deleteMeta);

export default deleteMetaSlice.reducer;
