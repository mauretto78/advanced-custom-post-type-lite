import {useFormContext, useWatch} from "react-hook-form";
import {slugify, transliterate} from "transliteration";
import useTranslation from "./useTranslation";

/**
 * Returns an RHF-compatible validate function that refuses the name of another
 * element of the same form list (block controls, product data fields). Shared by
 * the sidebar settings panels and the inline canvas rename editors, so both stay
 * backed by the same uniqueness check.
 *
 * @param {{listName: string, index: number}} params
 * @returns {(name: string) => string|undefined}
 */
const useUniqueNameValidator = ({listName, index}) => {
    const {control} = useFormContext();
    const watchedElements = useWatch({control, name: listName});

    return (name) => {
        const slugified = slugify(transliterate(name));
        const otherNames = (watchedElements ?? [])
            .filter((_, i) => i !== index)
            .map(element => element?.name);

        if (otherNames.includes(slugified)) {
            return useTranslation('Name is already taken');
        }
    };
};

export default useUniqueNameValidator;
