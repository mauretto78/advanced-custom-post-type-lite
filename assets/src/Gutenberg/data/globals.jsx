import {wpAjaxRequest} from "../utils/ajax";

export const fetchGlobals = async () => {
    const results = await wpAjaxRequest('fetchAllFindBelongsAction', {});

    document.globals.globals = results;
};
