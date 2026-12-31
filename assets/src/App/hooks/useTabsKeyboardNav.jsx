import {useRef} from "react";

export const useTabsKeyboardNav = (activeIndex, setActiveIndex, count) => {

    const tabRefs = useRef({});

    const moveFocus = (targetIndex) => {
        setActiveIndex(targetIndex);
        tabRefs.current[targetIndex]?.focus();
    };

    const handleKeyDown = (e, index) => {
        if(e.key === 'Enter' || e.key === ' '){
            e.preventDefault();
            setActiveIndex(index);
            return;
        }

        const targets = {
            ArrowRight: (index + 1) % count,
            ArrowLeft: (index - 1 + count) % count,
            Home: 0,
            End: count - 1,
        };

        if(targets[e.key] === undefined){
            return;
        }

        e.preventDefault();
        moveFocus(targets[e.key]);
    };

    const getTabProps = (index) => ({
        ref: (el) => { tabRefs.current[index] = el; },
        role: 'tab',
        tabIndex: activeIndex === index ? 0 : -1,
        'aria-selected': activeIndex === index,
        onClick: () => setActiveIndex(index),
        onKeyDown: (e) => handleKeyDown(e, index),
    });

    return {getTabProps};
};
