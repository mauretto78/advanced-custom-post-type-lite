import React from "react";
import PropTypes from "prop-types";

/**
 * The label of the selected field, shown instead of the field picker
 */
const FieldLabelRow = ({label}) => {

    const { PanelRow } = wp.components;

    return (
        <PanelRow>
            <div className="acpt-inline-block">
                <span className="acpt-badge acpt-badge-secondary-outline">
                    {label}
                </span>
            </div>
        </PanelRow>
    );
};

FieldLabelRow.propTypes = {
    label: PropTypes.string,
};

export default FieldLabelRow;
