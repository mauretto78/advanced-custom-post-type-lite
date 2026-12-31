import React, {useEffect} from 'react';
import PropTypes from 'prop-types';
import {useForm} from "react-hook-form";
import StepField from "./StepField.jsx";
import StepForm, {stepPropTypes} from "./StepForm.jsx";
import useTranslation from "../../hooks/useTranslation.jsx";

/**
 * Second step of the post type and taxonomy wizards: the labels.
 *
 * @param {object[]} labels         `postLabels` or `taxonomyLabels`
 * @param {function} defaultLabels  the labels of a new one, from the values of the first step
 */
const TypeLabelsStep = ({labels, defaultLabels, ...props}) => {

    const {edit = false, formValues} = props;

    const methods = useForm({
        mode: 'onChange'
    });

    useEffect(() => {
        const values = edit ? formValues[2] : formValues[1] && defaultLabels(formValues[1]);

        if(values){
            labels.forEach(({id}) => methods.setValue(id, values[id]));
        }
    }, [formValues]);

    return (
        <StepForm {...props} index={1} methods={methods} cardStyle="with-shadow">
            {labels.map(({id, label, description}) => (
                <StepField
                    key={id}
                    id={id}
                    label={label}
                    description={description}
                    validate={{
                        required: useTranslation("This field is mandatory")
                    }}
                />
            ))}
        </StepForm>
    );
};

TypeLabelsStep.propTypes = {
    ...stepPropTypes,
    labels: PropTypes.arrayOf(PropTypes.shape({
        id: PropTypes.string.isRequired,
        label: PropTypes.string.isRequired,
        description: PropTypes.string.isRequired,
    })).isRequired,
    defaultLabels: PropTypes.func.isRequired,
};

export default TypeLabelsStep;
