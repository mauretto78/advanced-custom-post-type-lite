import React from 'react';
import PropTypes from 'prop-types';
import {fieldGroupsDisplay} from "../../constants/fields.jsx";
import {styleVariants} from "../../constants/styles.jsx";
import Badge from "../Badge/index.jsx";
import useTranslation from "../../hooks/useTranslation";

const BADGES = {
    [fieldGroupsDisplay.STANDARD]:        {style: styleVariants.INFO,    label: () => useTranslation("Standard view")},
    [fieldGroupsDisplay.ACCORDION]:       {style: styleVariants.SUCCESS, label: () => useTranslation("Accordion")},
    [fieldGroupsDisplay.HORIZONTAL_TABS]: {style: styleVariants.WARNING, label: () => useTranslation("Horizontal tabs")},
    [fieldGroupsDisplay.VERTICAL_TABS]:   {style: styleVariants.DANGER,  label: () => useTranslation("Vertical tabs")},
};

const DisplayBadge = ({display}) => {

    const badge = BADGES[display];

    if(!badge){
        return null;
    }

    return (
        <Badge style={badge.style}>
            {badge.label()}
        </Badge>
    );
}

DisplayBadge.propTypes = {
    // Not every meta group record has a `display` setting -- BADGES
    // above has no entry, so it renders nothing for a missing/unrecognized value.
    display: PropTypes.oneOf([
        fieldGroupsDisplay.STANDARD,
        fieldGroupsDisplay.ACCORDION,
        fieldGroupsDisplay.HORIZONTAL_TABS,
        fieldGroupsDisplay.VERTICAL_TABS
    ]),
}

export default DisplayBadge;