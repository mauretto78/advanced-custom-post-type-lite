import React, {useEffect, useState} from 'react';
import {useNavigate, useParams} from "react-router-dom";
import PageNotFound from "../404";
import Basic from "./Tabs/Basic";
import Settings from "./Tabs/Settings";
import ButtonLink from "../../components/ButtonLink";
import LabelsCard from "../../components/Card/LabelsCard.jsx";
import Loader from "../../components/Loader";
import TabList from "../../components/Tabs/TabList.jsx";
import {styleVariants} from "../../constants/styles";
import {taxonomyLabels} from "../../constants/taxonomyLabels";
import useTranslation from "../../hooks/useTranslation";
import useViewPage from "../../hooks/useViewPage.jsx";
import Layout from "../../layout/Layout";
import {fetchTaxonomies} from "../../redux/reducers/fetchTaxonomiesSlice";
import {changeCurrentAdminMenuLink} from "../../utils/misc";

const ViewTaxonomy = () => {
    const {taxonomy} = useParams();
    const navigate = useNavigate();
    const [activeTab, setActiveTab] = useState(0);

    if(taxonomy === 'category' || taxonomy === 'product_cat'){
        navigate('/');
    }

    const {record, loading, fetchError} = useViewPage({
        state: "fetchTaxonomies",
        fetch: fetchTaxonomies,
        query: {taxonomy},
    });

    useEffect(() => {
        changeCurrentAdminMenuLink('#/taxonomies');
    }, [taxonomy]);

    if(loading){
        return <Loader/>;
    }

    if(fetchError){
        return <PageNotFound />;
    }

    const actions = [
        <ButtonLink key="edit" style={styleVariants.PRIMARY} size="sm" icon="bx:edit-alt" to={`/edit_taxonomy/${taxonomy}/${activeTab}`}>{useTranslation("Edit")}</ButtonLink>,
        <ButtonLink key="taxonomies-association" style={styleVariants.OUTLINED_PRIMARY} size="sm" icon="bx:link" to={`/assoc-post-taxonomy/${taxonomy}`}>{useTranslation("Taxonomies association")}</ButtonLink>,
    ];

    return (
        <Layout
            title={useTranslation("Taxonomy global settings")}
            actions={actions}
            crumbs={[
                {
                    label: useTranslation("Registered Taxonomies"),
                    link: "/taxonomies"
                },
                {
                    label: `${record?.singular ?? ""}: ${useTranslation("global settings")}`
                }
            ]}
        >
            <div>
                <TabList tabs={["Basic", "Labels", "Settings"]} activeTab={activeTab} setActiveTab={setActiveTab} />
                {record && activeTab === 0 && <Basic taxonomy={record} />}
                {record && activeTab === 1 && (
                    <LabelsCard
                        labels={taxonomyLabels}
                        values={record.labels}
                        regenerateAction="regenerateTaxonomyLabelsAction"
                        regenerateData={{taxonomy}}
                    />
                )}
                {record && activeTab === 2 && <Settings settings={record.settings} />}
            </div>
        </Layout>
    );
};

export default ViewTaxonomy;
