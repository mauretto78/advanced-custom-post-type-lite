import React from 'react';
import PropTypes from 'prop-types';
import {useFormContext} from "react-hook-form";
import Checkbox from "../../../components/Forms/Checkbox";
import IconPicker from "../../../components/Forms/IconPicker";
import StepField from "../../../components/Steps/StepField.jsx";
import {stepPropTypes} from "../../../components/Steps/StepForm.jsx";
import TypeBasicStep from "../../../components/Steps/TypeBasicStep.jsx";
import {defaultPostSupports, postSupports} from "../../../constants/postSupports.jsx";
import useTranslation from "../../../hooks/useTranslation";
import {asyncIsPostTypeNameValid, isPostTypeNameValid} from "../../../utils/validation";

const IconField = ({defaultValue}) => {

    const {setValue} = useFormContext();

    return (
        <StepField
            as={IconPicker}
            id="icon"
            label={useTranslation("Icon")}
            callback={value => setValue("icon", value, {shouldValidate: true})}
            defaultValue={defaultValue}
            description={useTranslation("Displayed on the sidebar of the admin panel")}
            validate={{
                required: useTranslation("This field is mandatory")
            }}
        />
    );
};

IconField.propTypes = {
    defaultValue: PropTypes.string,
};

const BasicStep = (props) => {

    const {edit = false, formValues} = props;
    const values = formValues[1];

    const isSupported = (support, index) => values ? !!values[`support_${index}`] : defaultPostSupports.includes(support);

    return (
        <TypeBasicStep
            {...props}
            slug={{
                id: "post_name",
                label: useTranslation("Post name"),
                description: useTranslation("The post name/slug. Used for various queries."),
                maxLength: 20,
                validate: edit ? isPostTypeNameValid : asyncIsPostTypeNameValid,
            }}
            pluralDescription={useTranslation("Used for the post type admin menu item")}
        >
            <IconField defaultValue={values?.icon ?? null} />
            <StepField
                as={Checkbox}
                id="support"
                label={useTranslation("Support")}
                wizard={`${useTranslation("Add support for various available post edit features. For more info")} <a target='_blank' href='https://developer.wordpress.org/reference/functions/register_post_type/#supports'>${useTranslation("see here")}<a/>.`}
                values={Object.fromEntries(postSupports.map((support, index) => [
                    support,
                    {value: support, checked: isSupported(support, index)}
                ]))}
            />
        </TypeBasicStep>
    );
};

BasicStep.propTypes = stepPropTypes;

export default BasicStep;
