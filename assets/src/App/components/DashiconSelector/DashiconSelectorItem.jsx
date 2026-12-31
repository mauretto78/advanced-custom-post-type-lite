import React from 'react';
import {Icon} from "@iconify/react";
import PropTypes from 'prop-types';
import {onActivationKey} from "../../utils/keyboard.jsx";

const DashiconSelectorItem = ({icon, isSelected, callback}) => {

    return (
        <div
            title={icon}
            className={`icon ${isSelected ? 'selected' : ''}`}
            role="button"
            tabIndex={0}
            aria-pressed={!!isSelected}
            onClick={() => callback(icon)}
            onKeyDown={onActivationKey(() => callback(icon))}
        >
            <Icon icon={icon} width="24px"/>
        </div>
    );
};

DashiconSelectorItem.propTypes = {
    icon: PropTypes.string.isRequired,
    isSelected: PropTypes.bool,
    callback: PropTypes.func,
};

export default DashiconSelectorItem;