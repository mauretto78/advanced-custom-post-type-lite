import React from 'react';
import {useParams} from "react-router-dom";
import PageNotFound from "../404";
import BasicStep from "./Steps/BasicStep";
import LabelsStep from "./Steps/LabelsStep";
import SettingsStep from "./Steps/SettingsStep";
import Loader from "../../components/Loader";
import Steps from "../../components/Steps";
import useTranslation from "../../hooks/useTranslation";
import useTypeWizard from "../../hooks/useTypeWizard.jsx";
import {fetchTaxonomies} from "../../redux/reducers/fetchTaxonomiesSlice";
import {saveTaxonomy} from "../../redux/reducers/saveTaxonomySlice";

const toBasicValues = ({slug, plural, singular}) => ({
    slug,
    plural_label: plural,
    singular_label: singular,
});

const SaveTaxonomy = () => {

    const {taxonomy} = useParams();
    const newTitle = useTranslation("Create new Taxonomy");

    const {loading, fetchError, stepProps} = useTypeWizard({
        slug: taxonomy,
        nativeSlugs: ['category', 'product_tag'],
        state: "fetchTaxonomies",
        fetch: fetchTaxonomies,
        query: {taxonomy},
        toBasicValues,
        save: saveTaxonomy,
        savedMessage: "Taxonomy successfully saved.",
        list: {
            label: useTranslation("Registered Taxonomies"),
            link: "/taxonomies"
        },
        creation: {
            title: newTitle,
            metaTitle: newTitle,
            menuLink: '#/register_taxonomy',
        },
    });

    if(loading){
        return <Loader/>;
    }

    if(fetchError){
        return <PageNotFound />;
    }

    return (
        <Steps
            steps={[
                <BasicStep {...stepProps} />,
                <LabelsStep {...stepProps} />,
                <SettingsStep {...stepProps} />
            ]}
            activeStep={stepProps.stepActive}
        />
    );
};

export default SaveTaxonomy;
