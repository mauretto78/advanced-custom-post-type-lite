import {fetchMeta} from "./metaFields";

/**
 * The "--Select--" entry heading every block's field picker
 * @return {{label: *, value: null, group: string}}
 */
export const fieldPlaceholder = () => ({
    value: null,
    label: wp.i18n.__("--Select---", 'acpt'),
    group: 'all'
});

/**
 * The definition of a field, as the blocks save it (JSON) in their `field` attribute
 *
 * @param {{belongsTo: string, find: string|null, findLabel: string|null, group: string, box: string}} location
 * @param {object} field
 * @param {object|null} parent
 * @return {object}
 */
const formatField = (location, field, parent = null) => {

    const {belongsTo, find, findLabel, group, box} = location;
    const formatChild = (child) => formatField(location, child, field);
    const relation = field.relations[0];

    return {
        group: group,
        value: find +'_'+field.db_name,
        label: '['+findLabel+'] - ' + field.ui_name,
        box: box,
        field: field.name,
        type: field.type,
        belongsTo: belongsTo,
        find: find,
        advanced_options: field.advancedOptions,
        relations: relation ? {
            relationship: relation.relationship,
            from: relation.from,
            to: relation.to,
        } : null,
        parent_field: parent ? parent.name : null,
        blocks: (field.blocks || []).map((block) => ({
            name: block.name,
            fields: (block.fields || []).map(formatChild),
        })),
        children: (field.children || []).map(formatChild)
    };
};

/**
 * Fetches the options of the field pickers. When the request (or a broken field)
 * fails, the options collected so far are returned.
 *
 * @return {Promise<{label: *, value: string|null, group: string}[]>}
 */
export const fetchFieldOptions = async () => {

    const options = [fieldPlaceholder()];

    try {
        const groups = await fetchMeta();

        groups.forEach(({records, belongsTo, find: slug, findLabel: label}) => {

            const find = slug || null;
            const findLabel = label || find;

            records.forEach((record) => {
                if(record.boxes.length > 0){
                    record.boxes.forEach((box) => {
                        const location = {belongsTo, find, findLabel, group: record.name, box: box.name};

                        (box.fields || []).forEach((field) => {
                            options.push({
                                label: '['+findLabel+'] - ' + field.ui_name,
                                group: field.group,
                                value: JSON.stringify(formatField(location, field))
                            });
                        });
                    });
                }
            });
        });
    } catch (error) {
        console.error(error);
    }

    return options;
};
