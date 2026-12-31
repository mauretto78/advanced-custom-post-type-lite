import React from 'react';
import PropTypes from 'prop-types';
import {Icon} from "@iconify/react";
import Tooltip from "../Tooltip";
import useTranslation from "../../hooks/useTranslation.jsx";
import {primaryColor} from "../../utils/colors.jsx";
import {onActivationKey} from "../../utils/keyboard.jsx";

export const CanvasIconButton = ({label, icon, width = 18, color = primaryColor(), className = "btn-reset", onClick, onKeyDown}) => (
    <button
        type="button"
        className={className}
        aria-label={label}
        onClick={onClick}
        onKeyDown={onKeyDown}
    >
        <Icon icon={icon} width={width} color={color} />
    </button>
);

CanvasIconButton.propTypes = {
    label:     PropTypes.string.isRequired,
    icon:      PropTypes.string.isRequired,
    width:     PropTypes.number,
    color:     PropTypes.string,
    className: PropTypes.string,
    onClick:   PropTypes.func,
    onKeyDown: PropTypes.func,
};

/**
 * An action of a canvas card header (box, block): an icon button with its tooltip.
 * Pass `children` when the button comes from another component (e.g. a modal's trigger).
 */
export const CanvasHeaderAction = ({label, children, ...button}) => (
    <Tooltip
        label={children ?? <CanvasIconButton label={label} {...button} />}
        tip={label}
        icon={false}
    />
);

CanvasHeaderAction.propTypes = {
    label:    PropTypes.string.isRequired,
    children: PropTypes.element,
};

/**
 * Kept apart from Delete, so a click meant to collapse can't land on it (#1469)
 */
export const CanvasExpandToggle = ({isExpanded, onToggle, width}) => (
    <span className="canvas-header-row__toggle">
        <CanvasHeaderAction
            label={useTranslation(isExpanded ? "Collapse" : "Expand")}
            icon={isExpanded ? "bx:chevron-up" : "bx:chevron-down"}
            width={width}
            className="btn-reset cursor-pointer"
            onClick={onToggle}
            onKeyDown={onActivationKey(onToggle)}
        />
    </span>
);

CanvasExpandToggle.propTypes = {
    isExpanded: PropTypes.bool.isRequired,
    onToggle:   PropTypes.func.isRequired,
    width:      PropTypes.number,
};
