import React from "react";
import PropTypes from "prop-types";
import {controlsProps} from "../../../props/attributes.js";
import {parseJson} from "../../../utils/json";
import FieldLabelRow from "../../FieldLabelRow";
import {TextRow} from "./rows";

const CommonControls = ({fields, attributes, setAttributes}) => {

    const { __ } = wp.i18n;
    const { PanelRow, SelectControl } = wp.components;

    const field = parseJson(attributes.field);

    if(!field){
        return (
            <PanelRow>
                <SelectControl
                    label={__("Field", "acpt")}
                    value={attributes.field ?? ""}
                    options={fields}
                    onChange={(field) => setAttributes({ ...attributes, field: field })}
                />
            </PanelRow>
        );
    }

    return (
        <React.Fragment>
            {field.block_name || field.parent_field ? (
                <PanelRow>
                    <div className="acpt-inline-block">
                        <span className="acpt-badge acpt-badge-primary">{field.parent_field}</span>
                        {field.block_name && (
                            <React.Fragment>
                                <span className="acpt-badge acpt-badge-success">{field.block_name}</span>
                                <span className="acpt-badge acpt-badge-success-outline">{field.block_index}</span>
                            </React.Fragment>
                        )}
                        <span className="acpt-badge acpt-badge-secondary-outline">{field.field}</span>
                        <span className="acpt-badge acpt-badge-secondary-outline">{field.index}</span>
                    </div>
                </PanelRow>
            ) : (
                <FieldLabelRow label={field.label} />
            )}
            <TextRow attributes={attributes} setAttributes={setAttributes} name="prefix" label={__("Prefix", "acpt")} />
            <TextRow attributes={attributes} setAttributes={setAttributes} name="suffix" label={__("Suffix", "acpt")} />
        </React.Fragment>
    );
};

CommonControls.propTypes = {
    ...controlsProps,
    fields: PropTypes.arrayOf(PropTypes.shape({
        label: PropTypes.string,
        value: PropTypes.string,
        group: PropTypes.string,
    })).isRequired,
};

export default CommonControls;
