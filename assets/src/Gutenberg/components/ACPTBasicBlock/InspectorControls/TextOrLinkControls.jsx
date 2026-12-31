import React from "react";
import {controlsProps} from "../../../props/attributes.js";
import {SelectRow} from "./rows";

const TextOrLinkControls = (props) => {

    const { __ } = wp.i18n;

    return (
        <SelectRow
            {...props}
            name="display"
            label={__("Display as", "acpt")}
            options={[
                {label: __("text", "acpt"), value: "text"},
                {label: __("link", "acpt"), value: "link"},
            ]}
        />
    );
};

TextOrLinkControls.propTypes = controlsProps;

export default TextOrLinkControls;
