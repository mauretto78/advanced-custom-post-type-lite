import {useEffect, useRef} from "react";

/**
 * Mirrors into the form what changes in the list of a canvas (add, delete, reorder), which lives in
 * the Redux state. Redux decides which elements there are and their order, the form keeps the
 * values the user typed.
 *
 * @param {object} methods    the form, from useForm()
 * @param {string} listName   path of the list in the form
 * @param {array} elements    the list in the Redux state
 * @param {function} merge    merges an element with its values in the form
 */
const useListFormSync = ({methods, listName, elements, merge}) => {

    // null until the first run, which only takes note of the initial list
    const prevJson = useRef(null);

    useEffect(() => {
        if (!elements) return;

        const json = JSON.stringify(elements);
        const isFirstRun = prevJson.current === null;

        if (json === prevJson.current) return;

        prevJson.current = json;

        if (isFirstRun) return;

        const formElements = methods.getValues(listName) ?? [];

        methods.setValue(listName, elements.map(element => {
            const formElement = formElements.find(e => e?.id === element.id);

            return formElement ? merge(element, formElement) : element;
        }), {shouldDirty: false});
    }, [elements]);
};

export default useListFormSync;
