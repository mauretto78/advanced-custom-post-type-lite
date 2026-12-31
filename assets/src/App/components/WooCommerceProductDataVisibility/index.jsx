import React from 'react';
import PropTypes from 'prop-types';
import useTranslation from "../../hooks/useTranslation";

export const VISIBILITY_LABELS = {
    show_if_simple:   "Show in simple products",
    show_if_variable: "Show in variable products",
    show_if_grouped:  "Show in grouped products",
    show_if_external: "Show in external products",
    hide_if_virtual:  "Hide in virtual products",
    hide_if_external: "Hide in external products",
};

const WooCommerceProductDataVisibility = ({visibility = []}) => (
    <div className="max-w-400 flex-wrap i-flex-center s-8">
        {Object.keys(VISIBILITY_LABELS).filter(key => visibility.includes(key)).map((key) => (
            <span key={key} className="acpt-badge">
                <span className="label">
                    {useTranslation(VISIBILITY_LABELS[key])}
                </span>
            </span>
        ))}
    </div>
);

WooCommerceProductDataVisibility.propTypes = {
    visibility: PropTypes.arrayOf(
        PropTypes.oneOf(Object.keys(VISIBILITY_LABELS))
    ).isRequired
};

export default WooCommerceProductDataVisibility;