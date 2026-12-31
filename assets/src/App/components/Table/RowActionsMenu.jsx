import React from 'react';
import PropTypes from 'prop-types';
import {Icon} from "@iconify/react";
import DropdownMenu from "../DropdownMenu";
import useTranslation from "../../hooks/useTranslation";
import {styleVariants} from "../../constants/styles";
import {primaryColor} from "../../utils/colors";

/**
 * Menu with the actions on a record of an admin list
 */
const RowActionsMenu = ({name, recordName, links}) => (
    <DropdownMenu
        name={name}
        label={`${useTranslation("Actions for")} ${recordName}`}
        buttonClass={styleVariants.OUTLINED_SECONDARY}
        anchor={
            <Icon icon="bx:dots-vertical-rounded" color={primaryColor()} width={24} />
        }
        links={links}
    />
);

RowActionsMenu.propTypes = {
    name: PropTypes.string.isRequired,
    recordName: PropTypes.string,
    links: PropTypes.arrayOf(PropTypes.element).isRequired,
};

/**
 * An item of the menu that runs an action instead of opening a page
 */
export const RowAction = ({onClick, children}) => (
    <button
        type="button"
        className="btn-reset"
        onClick={e => {
            e.preventDefault();
            onClick();
        }}
    >
        {children}
    </button>
);

RowAction.propTypes = {
    onClick: PropTypes.func.isRequired,
    children: PropTypes.node.isRequired,
};

export default RowActionsMenu;
