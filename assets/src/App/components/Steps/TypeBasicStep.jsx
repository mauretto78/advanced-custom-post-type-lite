import React, {useEffect} from 'react';
import PropTypes from 'prop-types';
import {useForm} from "react-hook-form";
import StepField from "./StepField.jsx";
import StepForm, {stepPropTypes} from "./StepForm.jsx";
import useTranslation from "../../hooks/useTranslation.jsx";
import {sluggifyString} from "../../utils/strings.jsx";

/**
 * First step of the post type and taxonomy wizards: the slug and the two labels.
 *
 * @param {object} slug               id, label, description, maxLength and validation (`validate`) of the slug
 * @param {string} pluralDescription  already translated
 * @param {React.ReactNode} children  the other fields of the step
 */
const TypeBasicStep = ({slug, pluralDescription, children, ...props}) => {

    const {edit = false, formValues, setFormValues} = props;

    const methods = useForm({
        mode: 'onChange'
    });

    useEffect(() => {
        Object.entries(formValues[1] ?? {}).forEach(([key, value]) => methods.setValue(key, value));
    }, [formValues]);

    // The title of the page follows the singular label
    const handleSingularLabelChange = (label) => {
        if(formValues[1]){
            // with the unsaved changes of the other fields: the effect above fills the form again with these values
            const values = {...methods.getValues(), singular_label: label};

            setFormValues(steps => ({...steps, 1: {...steps[1], ...values}}));
        }
    };

    const required = useTranslation("This field is mandatory");

    return (
        <StepForm {...props} index={0} methods={methods} cardStyle="with-shadow">
            <StepField
                id={slug.id}
                label={slug.label}
                placeholder={slug.label}
                readOnly={edit}
                description={slug.description}
                onChangeCapture={e => methods.setValue(slug.id, sluggifyString(e.currentTarget.value, slug.maxLength))}
                validate={{validate: slug.validate, required}}
            />
            <StepField
                id="singular_label"
                label={useTranslation("Singular label")}
                placeholder={useTranslation("(e.g. Movie)")}
                description={useTranslation("Used when a singular label is needed")}
                onChangeCapture={e => handleSingularLabelChange(e.currentTarget.value)}
                validate={{required}}
            />
            <StepField
                id="plural_label"
                label={useTranslation("Plural label")}
                placeholder={useTranslation("(e.g. Movies)")}
                description={pluralDescription}
                validate={{required}}
            />
            {children}
        </StepForm>
    );
};

TypeBasicStep.propTypes = {
    ...stepPropTypes,
    slug: PropTypes.shape({
        id: PropTypes.string.isRequired,
        label: PropTypes.string.isRequired,
        description: PropTypes.string.isRequired,
        maxLength: PropTypes.number.isRequired,
        validate: PropTypes.func.isRequired,
    }).isRequired,
    pluralDescription: PropTypes.string.isRequired,
    children: PropTypes.node,
};

export default TypeBasicStep;
