import React from "react";
import {controlsProps} from "../../../props/attributes.js";
import {DATE_FORMATS} from "../../../data/formats";
import {SelectRow, withEmptyOption} from "./rows";

const DateFormatControls = (props) => {

    const { __ } = wp.i18n;

    return (
        <SelectRow
            {...props}
            name="dateFormat"
            label={__("Select date format", "acpt")}
            options={withEmptyOption(DATE_FORMATS)}
        />
    );
};

DateFormatControls.propTypes = controlsProps;

export default DateFormatControls;
