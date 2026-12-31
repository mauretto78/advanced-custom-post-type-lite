import React from 'react';
import PropTypes from 'prop-types';
import {useFormContext} from "react-hook-form";
import Label from "../Forms/Label";

/**
 * A setting in the sidebar of a canvas: its label, and the input (`as`) below it.
 * Every other prop goes to the input.
 */
const SettingField = ({as: Field, id, label, isRequired, ...props}) => {

    const {register, formState: {errors}} = useFormContext();

    return (
        <div>
            <Label size="xs" isRequired={isRequired} id={id} label={label} />
            <Field size="xs" id={id} register={register} errors={errors} {...props} />
        </div>
    );
};

SettingField.propTypes = {
    as: PropTypes.elementType.isRequired,
    id: PropTypes.string.isRequired,
    label: PropTypes.node.isRequired,
    isRequired: PropTypes.bool,
};

export default SettingField;
