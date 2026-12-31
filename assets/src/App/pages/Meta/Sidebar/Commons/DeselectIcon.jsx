import React from "react";
import PropTypes from 'prop-types';
import {Icon} from "@iconify/react";
import useTranslation from "../../../../hooks/useTranslation.jsx";
import {grayColor} from "../../../../utils/colors.jsx";
import {onActivationKey} from "../../../../utils/keyboard.jsx";

/**
 * Closes the settings of the selected field or box
 */
const DeselectIcon = ({className = "", onDeselect}) => (
    <Icon
        className={`cursor-pointer ${className}`.trim()}
        role="button"
        tabIndex={0}
        aria-hidden={false}
        aria-label={useTranslation("Deselect")}
        onClick={e => { e.preventDefault(); onDeselect(); }}
        onKeyDown={onActivationKey(() => onDeselect())}
        icon="bx:x"
        width={18}
        color={grayColor()}
    />
);

DeselectIcon.propTypes = {
    className:  PropTypes.string,
    onDeselect: PropTypes.func.isRequired,
};

export default DeselectIcon;
