import React from 'react';
import PropTypes from 'prop-types';
import {useFormContext} from "react-hook-form";
import CardRow from "../Card/CardRow.jsx";
import Input from "../Forms/Input.jsx";

/**
 * A field in the step of a wizard or in a tab of the settings: its label, and the input (`as`) next to it.
 * Every other prop goes to the input.
 */
const StepField = ({as: Field = Input, id, label, wizard, ...props}) => {

    const {register, formState: {errors}} = useFormContext();

    return (
        <CardRow
            label={label}
            wizard={wizard}
            value={<Field id={id} register={register} errors={errors} {...props} />}
        />
    );
};

StepField.propTypes = {
    as: PropTypes.elementType,
    id: PropTypes.string.isRequired,
    label: PropTypes.string.isRequired,
    wizard: PropTypes.string,
};

export default StepField;
