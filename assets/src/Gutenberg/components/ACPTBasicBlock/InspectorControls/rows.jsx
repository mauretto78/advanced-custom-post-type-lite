import React from "react";
import PropTypes from "prop-types";
import {controlsProps} from "../../../props/attributes.js";
import {attributeSetter} from "../../../utils/attributes";
import {colors} from "../../../data/colors";

/**
 * The inspector rows shared by the controls of the basic block.
 * `name` is the block attribute the row reads and writes.
 */

/**
 * Adds the empty choice to the options of a select
 * @param {{label: string, value: string}[]} options
 * @return {{label: string, value: string}[]}
 */
export const withEmptyOption = (options) => {
    const { __ } = wp.i18n;

    return [{label: __("--Select---", "acpt"), value: ""}, ...options];
};

export const SelectRow = ({name, label, options, attributes, setAttributes}) => {
    const { PanelRow, SelectControl } = wp.components;

    return (
        <PanelRow>
            <SelectControl
                label={label}
                value={attributes[name]}
                options={options}
                onChange={attributeSetter({attributes, setAttributes})(name)}
            />
        </PanelRow>
    );
};

SelectRow.propTypes = {
    ...controlsProps,
    name: PropTypes.string.isRequired,
    label: PropTypes.string.isRequired,
    options: PropTypes.arrayOf(PropTypes.shape({
        label: PropTypes.string,
        value: PropTypes.string,
    })).isRequired,
};

export const TextRow = ({name, label, attributes, setAttributes}) => {
    const { PanelRow, TextControl } = wp.components;

    return (
        <PanelRow>
            <TextControl
                label={label}
                value={attributes[name]}
                onChange={attributeSetter({attributes, setAttributes})(name)}
            />
        </PanelRow>
    );
};

TextRow.propTypes = {
    ...controlsProps,
    name: PropTypes.string.isRequired,
    label: PropTypes.string.isRequired,
};

/**
 * Width and height
 */
export const SizeRows = (props) => {
    const { __ } = wp.i18n;

    return (
        <React.Fragment>
            <TextRow {...props} name="width" label={__("Width", "acpt")} />
            <TextRow {...props} name="height" label={__("Height", "acpt")} />
        </React.Fragment>
    );
};

SizeRows.propTypes = controlsProps;

export const ColorRow = ({attributes, setAttributes}) => {
    const { __ } = wp.i18n;
    const { PanelRow, ColorPicker } = wp.components;

    return (
        <PanelRow>
            <ColorPicker
                label={__("Color", "acpt")}
                color={attributes.color}
                enableAlpha
                defaultValue="#000"
                onChange={attributeSetter({attributes, setAttributes})("color")}
            />
        </PanelRow>
    );
};

ColorRow.propTypes = controlsProps;

/**
 * Border and border radius
 */
export const BorderRows = ({attributes, setAttributes}) => {
    const { __ } = wp.i18n;
    const {
        PanelRow,
        __experimentalBorderControl: BorderControl,
        __experimentalBoxControl: BoxControl
    } = wp.components;

    const set = attributeSetter({attributes, setAttributes});

    return (
        <React.Fragment>
            <PanelRow>
                <BorderControl
                    colors={colors}
                    label={__( 'Border' )}
                    onChange={set("border")}
                    value={attributes.border}
                />
            </PanelRow>
            <PanelRow>
                <BoxControl
                    label={__( 'Border radius' )}
                    onChange={set("borderRadius")}
                    values={attributes.borderRadius}
                />
            </PanelRow>
        </React.Fragment>
    );
};

BorderRows.propTypes = controlsProps;
