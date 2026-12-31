import useTranslation from "../hooks/useTranslation.jsx";
import {fieldListElement, fieldTypes} from "./fields.jsx";

export const RADIO = 'Radio';
export const SELECT = 'Select';
export const SELECT_MULTI = 'SelectMulti';
export const TEXT = 'Text';

export const canFieldHaveOptions = (type) =>
    type === SELECT || type === SELECT_MULTI || type === RADIO;

export const WooCommerceFieldsList = [
    {
        label: useTranslation("BASIC"),
        options: [
            fieldListElement(fieldTypes.TEXT),
            fieldListElement(fieldTypes.TEXTAREA),
        ]
    },
    {
        label: useTranslation("ENUM"),
        options: [fieldListElement(fieldTypes.SELECT)]
    },
    {
        label: useTranslation("NUMERIC"),
        options: []
    },
    {
        label: useTranslation("DATE & TIME"),
        options: [fieldListElement(fieldTypes.DATE)]
    },
    {
        label: useTranslation("SPECIALIZED FIELDS"),
        options: [fieldListElement(fieldTypes.EMAIL)]
    },
    {
        label: useTranslation("RELATIONS"),
        options: []
    }
];