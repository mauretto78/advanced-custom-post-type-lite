import React from 'react';
import {stepPropTypes} from "../../../components/Steps/StepForm.jsx";
import TypeBasicStep from "../../../components/Steps/TypeBasicStep.jsx";
import useTranslation from "../../../hooks/useTranslation";
import {asyncIsTaxonomySlugValid, isTaxonomySlugValid} from "../../../utils/validation";

const BasicStep = (props) => (
    <TypeBasicStep
        {...props}
        slug={{
            id: "slug",
            label: useTranslation("Slug"),
            description: useTranslation("The post name/slug. Used for various queries for taxonomy content."),
            maxLength: 32,
            validate: props.edit ? isTaxonomySlugValid : asyncIsTaxonomySlugValid,
        }}
        pluralDescription={useTranslation("Used for the taxonomy admin menu item")}
    />
);

BasicStep.propTypes = stepPropTypes;

export default BasicStep;
