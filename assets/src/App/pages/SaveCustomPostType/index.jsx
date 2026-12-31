import React, {useEffect, useState} from 'react';
import {useSelector} from "react-redux";
import {useParams} from "react-router-dom";
import PageNotFound from "../404";
import BasicStep from "./Steps/BasicStep";
import LabelsStep from "./Steps/LabelsStep";
import SettingsStep from "./Steps/SettingsStep";
import Loader from "../../components/Loader";
import Steps from "../../components/Steps";
import {postSupports} from "../../constants/postSupports.jsx";
import useTranslation from "../../hooks/useTranslation";
import useTypeWizard from "../../hooks/useTypeWizard.jsx";
import {fetchCustomPostTypes} from "../../redux/reducers/fetchCustomPostTypesSlice";
import {saveCustomPostType} from "../../redux/reducers/saveCustomPostTypeSlice";
import {wpAjaxRequest} from "../../utils/ajax";
import {getErrorMessage} from "../../utils/errors";

const toBasicValues = ({icon, plural, name, singular, supports}) => ({
    icon,
    plural_label: plural,
    post_name: name,
    singular_label: singular,
    ...Object.fromEntries(postSupports.map((support, index) => [`support_${index}`, supports.includes(support) ? support : false])),
});

const SaveCustomPostType = () => {
    const {loading: saving} = useSelector(state => state.saveCustomPostType);
    const {postType} = useParams();
    const [isWPGraphQLActive, setIsWPGraphQLActive] = useState(false);

    const {loading, fetchError, stepProps} = useTypeWizard({
        slug: postType,
        nativeSlugs: ['page', 'post'],
        state: "fetchCustomPostTypes",
        fetch: fetchCustomPostTypes,
        query: {postType},
        toBasicValues,
        save: saveCustomPostType,
        savedMessage: "Custom post type successfully saved.",
        list: {
            label: useTranslation("Registered Custom Post Types"),
            link: "/"
        },
        creation: {
            title: useTranslation("Create new Custom Post Type"),
            metaTitle: useTranslation("Register new Post Type"),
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
                <SettingsStep {...stepProps} isWPGraphQLActive={isWPGraphQLActive} loading={saving} />
            ]}
            activeStep={stepProps.stepActive}
        />
    );
};

export default SaveCustomPostType;
