import {useMemo} from "react";
import {useSelector} from "react-redux";
import {getFormId} from "../utils/fields.jsx";

/**
 * Returns a `formId(key)` function that gives the form path of a field's property,
 * e.g. "boxes.0.fields.1.label". The box is searched once, not on every call.
 *
 * @param {string|undefined} boxId  without a box every path is "_noop_"
 * @param {string} fieldId
 * @return {function(string): string}
 */
const useMetaFieldFormId = (boxId, fieldId) => {
    const {group} = useSelector(state => state.metaState);
    const boxes = group?.boxes;
    const path = useMemo(
        () => boxId ? getFormId(boxes ?? [], boxId, fieldId) : null,
        [boxes, boxId, fieldId]
    );

    return (key) => path ? `${path}.${key}` : '_noop_';
};

export default useMetaFieldFormId;
