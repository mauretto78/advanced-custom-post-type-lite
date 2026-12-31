import {arrayMove} from "@dnd-kit/sortable";
import {createDndAnnouncements} from "./dndAnnouncements.jsx";
import useTranslation from "../hooks/useTranslation.jsx";

/**
 * Drag & drop of the canvases with a flat list of elements (block controls, product data fields):
 * a type of the sidebar becomes a new element, an element of the canvas changes position.
 *
 * @param {string} kind        key of the element in the drag data: "control" or "field"
 * @param {array} elements     the current list
 * @param {function} create    creates an element of the given type
 * @param {function} onAdd     receives the new element, to append
 * @param {function} onChange  receives the new list
 * @return {function(Object): void}
 */
export const createListDragEnd = ({kind, elements, create, onAdd, onChange}) => ({active, over}) => {

    if (!active || !over) return;

    const activeData = active.data.current;
    const target     = over.data.current?.[kind];
    const indexOf    = (id) => elements.findIndex(e => e.id === id);

    // position of the half (top or bottom) of the target where the element was dropped
    const insertAt = target && indexOf(target.id) + (over.data.current.isTopHalfElement ? 0 : 1);

    if (activeData?.fromSidebar) {
        const element = create(activeData.column?.type ?? 'Text');

        if (!target) {
            onAdd(element);
            return;
        }

        const updated = [...elements];
        updated.splice(insertAt < 0 ? updated.length : insertAt, 0, element);
        onChange(updated);
        return;
    }

    const element = activeData?.fromCanvas && activeData[kind];

    if (!element || element.id === target?.id) return;

    const oldIndex = indexOf(element.id);
    if (oldIndex === -1) return;

    if (target) {
        if (indexOf(target.id) === -1) return;

        const updated = elements.filter(e => e.id !== element.id);
        updated.splice(insertAt <= oldIndex ? insertAt : insertAt - 1, 0, element);
        onChange(updated);
        return;
    }

    const newIndex = indexOf(over.id);
    if (newIndex === -1 || oldIndex === newIndex) return;

    onChange(arrayMove(elements, oldIndex, newIndex));
};

/**
 * What a screen reader says while dragging
 *
 * @param {string} kind        "control" or "field"
 * @param {string} label       name of the elements of the canvas
 * @param {string} newLabel    name of the types of the sidebar
 */
export const createListAnnouncements = ({kind, label, newLabel}) => createDndAnnouncements((activeOrOver) => {

    const data    = activeOrOver?.data?.current;
    const element = data?.[kind];

    if (element) return `${label} "${element.label || element.name}"`;
    if (data?.column) return `${newLabel} "${data.column.label}"`;

    return useTranslation("Item");
});
