import {useEffect} from "react";

/**
 * While `isOpen`, Escape closes the element and gives the focus back to its trigger.
 *
 * @param {boolean} isOpen
 * @param {function} close
 * @param {React.RefObject} triggerRef
 */
export const useEscapeToClose = (isOpen, close, triggerRef) => {
    useEffect(() => {
        if(!isOpen){
            return;
        }

        const handleKeyDown = (e) => {
            if(e.key === 'Escape'){
                e.stopPropagation();
                close();
                triggerRef.current?.focus();
            }
        };

        document.addEventListener("keydown", handleKeyDown);

        return () => {
            document.removeEventListener("keydown", handleKeyDown);
        };
    }, [isOpen]);
};
