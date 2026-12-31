import {fieldTypes} from "../constants/fields";

let types;

/**
 * [icon, label] of every field and column type. Built on first use: this file and
 * constants/fields.jsx import each other, so fieldTypes may not be ready at load time.
 */
const typesMap = () => types ??= {
 [fieldTypes.DATE]: ["bx:bx-calendar", "Date"],
 [fieldTypes.EMAIL]: ["bx:bx-envelope", "Email"],
 [fieldTypes.TEXT]: ["bx:bx-text", "Text"],
 [fieldTypes.TEXTAREA]: ["bx:bx-pen", "Textarea"],
 [fieldTypes.SELECT]: ["bx:bx-select-multiple", "Select"]
};

/**
 *
 * @param fieldType
 * @return {{icon: string, label: string}}
 */
export const resolveField = (fieldType) => {
    const [icon, label] = Object.prototype.hasOwnProperty.call(typesMap(), fieldType) ? typesMap()[fieldType] : ["bx:bx-map", "Address"];

    return {icon, label};
};
