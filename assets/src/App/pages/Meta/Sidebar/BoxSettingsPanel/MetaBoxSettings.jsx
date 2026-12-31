import React from "react";
import PropTypes from "prop-types";
import {useFormContext, useWatch} from "react-hook-form";
import Label from "../../../../components/Forms/Label.jsx";
import useTranslation from "../../../../hooks/useTranslation.jsx";
import Select from "../../../../components/Forms/Select.jsx";
import {contextOptions, priorityOptions} from "../../../../constants/fields.jsx";
import Toggle from "../../../../components/Forms/Toggle.jsx";
import ConditionalRendering from "./ConditionalRendering.jsx";
import {metaBoxProps} from "../../../../props/metaProps.js";

const MetaBoxSettings = ({index, box}) => {

    // manage form state
    const formId = (value) => `boxes.${index}.settings[0].${value}`;

    const { register, formState: {errors}, control } = useFormContext();

    const watchedContext = useWatch({
        control,
        name: "context"
    });

    const watchedPriority = useWatch({
        control,
        name: "priority"
    });

    const renderSelect = (name, label, values, defaultValue) => (
        <div>
            <Label
                size="xs"
                id={formId(name)}
                label={label}
            />
            <Select
                size="xs"
                id={formId(name)}
                register={register}
                errors={errors}
                values={values}
                defaultValue={box?.settings?.[name] || defaultValue}
            />
        </div>
    );

    const renderToggle = (name, label) => (
        <div className="i-flex-center s-8">
            <Toggle
                id={formId(name)}
                register={register}
                errors={errors}
                defaultValue={box?.settings?.[name]}
            />
            <Label
                size="xs"
                className="m-0"
                id={formId(name)}
                label={label}
            />
        </div>
    );

    return (
        <React.Fragment>
            {renderSelect("context", useTranslation("Context"), contextOptions, watchedContext || 'advanced')}
            {renderSelect("priority", useTranslation("Priority"), priorityOptions, watchedPriority || 'default')}
            {renderToggle("hide_title", useTranslation("Hide title"))}
            {renderToggle("hide_toggle", useTranslation("Hide toggle visibility"))}
            <ConditionalRendering
                box={box}
                boxIndex={index}
            />
        </React.Fragment>
    );
};

MetaBoxSettings.propTypes = {
    index: PropTypes.number.isRequired,
    box: PropTypes.shape(metaBoxProps).isRequired,
};

export default MetaBoxSettings;