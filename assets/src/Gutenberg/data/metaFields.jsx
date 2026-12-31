import {wpAjaxRequest} from "../utils/ajax";

export const fetchMeta = async () => {

    const meta = [];
    const results = await wpAjaxRequest('fetchAllMetaAction', {
        gutenberg: true
    });

    for (const [belongsTo, records] of Object.entries(results)) {
        for (const [find, data] of Object.entries(records)) {
            if (data.records && data.records.length > 0){
                meta.push({
                    belongsTo: belongsTo,
                    find: find,
                    findLabel: data.label || find,
                    records: data.records
                });
            }
        }
    }

    return meta;
};
