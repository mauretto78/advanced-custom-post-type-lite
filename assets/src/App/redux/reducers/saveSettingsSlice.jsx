import {createAjaxThunk, createCommandSlice} from "../ajaxSlice";

export const saveSettings = createAjaxThunk("settings/save", "saveSettingsAction");

export const saveSettingsSlice = createCommandSlice(saveSettings);

export default saveSettingsSlice.reducer;
