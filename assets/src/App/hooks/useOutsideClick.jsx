import {useEffect} from "react";
import {isIterable} from "../utils/objects";

/**
 * @param {React.RefObject[]} refs
 * @param {function} callback
 * @param {boolean} enabled pass false while there is nothing to close: the document listener is
 *                          registered again on every render, which adds up with one per list row
 */
export const useOutsideClick = (refs, callback, enabled = true) => {

    const handleOutsideTitleBoxClick = e => {

        // if the clicked element is no longer in the DOM
        // (e.g. a dropdown that unmounted on click), ignore it
        if (!document.contains(e.target)) return;

        // Ignore clicks inside modals or overlays
        if (e.target.closest('.acpt-overlay')) return;

        const isInside = isIterable(refs) && refs.some((ref) => ref?.current?.contains(e.target));

        if (!isInside && typeof callback === 'function') {
            callback();
        }
    };

    useEffect(() => {
        if (!enabled) return;

        document.addEventListener("mousedown", handleOutsideTitleBoxClick);

        return () => {
            document.removeEventListener("mousedown", handleOutsideTitleBoxClick);
        };
    }, [refs, enabled]);
};