import React from "react";
import PropTypes from 'prop-types';
import useTranslation from "../../hooks/useTranslation";

/**
 * The text of a label with the "Auto slug" button at its end
 */
const AutoSlugLabel = ({label, autoSlug, setAutoSlug, className = "flex-between"}) => (
    <div className={className}>
        <span>{label}</span>
        <button
            type="button"
            className="btn-reset"
            style={{fontWeight: "normal"}}
            onClick={e => {
                e.preventDefault();
                setAutoSlug(!autoSlug);
            }}
        >
            {useTranslation(autoSlug ? "Auto slug ON" : "Auto slug OFF")}
        </button>
    </div>
);

AutoSlugLabel.propTypes = {
    label:       PropTypes.string.isRequired,
    autoSlug:    PropTypes.bool.isRequired,
    setAutoSlug: PropTypes.func.isRequired,
    className:   PropTypes.string,
};

export default AutoSlugLabel;
