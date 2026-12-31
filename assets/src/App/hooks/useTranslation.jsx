/**
 * Return a translated string from global document object
 * @param string
 * @returns {*}
 */
import {htmlspecialcharsDecode} from "../utils/strings";

/**
 * Replace every {{key}} placeholder in a string with its arg value.
 * Applied on both the translated and the fallback (untranslated) string, so a
 * locale missing a translation for an interpolated key still renders the real
 * values instead of leaking raw "{{key}}" placeholders to the user.
 * @param string
 * @param args
 * @returns {*}
 */
const replaceArgs = (string, args) => {
    let result = string;

    for (const key in args) {
        result = result.replace("{{"+key+"}}", args[key]);
    }

    return result;
};

const useTranslation = (string, args) => {

    const globals = document.globals ? document.globals.globals : undefined;
    const translations = globals === undefined ? undefined : globals.translations;
    const translated = translations === undefined ? undefined : translations[string];
    const isTranslated = translated !== undefined && translated !== '';

    return replaceArgs(isTranslated ? htmlspecialcharsDecode(translated) : string, args);
};

export default useTranslation;
