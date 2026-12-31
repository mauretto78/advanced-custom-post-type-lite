import React, {useEffect, useState} from 'react';
import {useNavigate, useParams} from "react-router-dom";
import PageNotFound from "../404";
import Basic from "./Tabs/Basic";
import Settings from "./Tabs/Settings";
import ButtonLink from "../../components/ButtonLink";
import LabelsCard from "../../components/Card/LabelsCard.jsx";
import Loader from "../../components/Loader";
import TabList from "../../components/Tabs/TabList.jsx";
import {postLabels} from "../../constants/postLabels";
import {styleVariants} from "../../constants/styles";
import useTranslation from "../../hooks/useTranslation";
import useViewPage from "../../hooks/useViewPage.jsx";
import Layout from "../../layout/Layout";
import {fetchCustomPostTypes} from "../../redux/reducers/fetchCustomPostTypesSlice";
import {wpAjaxRequest} from "../../utils/ajax";

const ViewCustomPostType = () => {
    const {postType} = useParams();
    const navigate = useNavigate();
    const [isWPGraphQLActive, setIsWPGraphQLActive] = useState(false);
    const [activeTab, setActiveTab] = useState(0);

    if(postType === 'page' || postType === 'post'){
        navigate('/');
    }

    const {record, loading, fetchError} = useViewPage({
        state: "fetchCustomPostTypes",
        fetch: fetchCustomPostTypes,
        query: {postType},
    });

    if(loading){
        return <Loader/>;
    }

    if(fetchError){
        return <PageNotFound />;
    }

    const actions = [
        <ButtonLink key="edit" style={styleVariants.PRIMARY} size="sm" icon="bx:edit-alt" to={`/edit/${postType}/${activeTab}`}>{useTranslation("Edit")}</ButtonLink>,
        <ButtonLink key="taxonomies-association" style={styleVariants.OUTLINED_PRIMARY} size="sm" icon="bx:link" to={`/assoc-taxonomy-post/${postType}`}>{useTranslation("Taxonomies association")}</ButtonLink>,
    ];

    return (
        <Layout
            title={`${postType}: ${useTranslation("global settings")}`}
            actions={actions}
            crumbs={[
                {
                    label: useTranslation("Registered Custom Post Types"),
                    link: "/"
                },
                {
                    label: `${record?.singular ?? ""}: ${useTranslation("global settings")}`
                }
            ]}
        >
            <div>
                <TabList tabs={["Basic", "Labels", "Settings"]} activeTab={activeTab} setActiveTab={setActiveTab} />
                {record && activeTab === 0 && <Basic postType={record} />}
                {record && activeTab === 1 && (
                    <LabelsCard
                        labels={postLabels}
                        values={record.labels}
                        regenerateAction="regeneratePostLabelsAction"
                        regenerateData={{postType}}
                    />
                )}
                {record && activeTab === 2 && <Settings settings={record.settings} isWPGraphQLActive={isWPGraphQLActive} />}
            </div>
        </Layout>
    );
};

export default ViewCustomPostType;
