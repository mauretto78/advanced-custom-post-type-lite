import React from 'react';
import {Link} from "react-router-dom";
import DeleteTaxonomyModal from "./Modal/DeleteTaxonomyModal";
import SyncTaxonomiesModal from "./Modal/SyncTaxonomiesModal.jsx";
import TaxonomyListElement from "./TaxonomyListElement";
import Alert from "../../components/Alert";
import ButtonLink from "../../components/ButtonLink";
import Loader from "../../components/Loader";
import BrokenListRow from "../../components/Table/BrokenListRow.jsx";
import Table from "../../components/Table/index.jsx";
import {metaTypes} from "../../constants/metaTypes";
import {styleVariants} from "../../constants/styles";
import useListPage from "../../hooks/useListPage.jsx";
import useTranslation from "../../hooks/useTranslation";
import Layout from "../../layout/Layout";
import {fetchTaxonomies} from "../../redux/reducers/fetchTaxonomiesSlice";
import {isElementHidden} from "../../utils/localStorage";

const TaxonomyList = () => {

    const {data, loading, page, forceUpdate} = useListPage({
        state: "fetchTaxonomies",
        fetch: fetchTaxonomies,
        // list broken records too, so the rows match the total (M13)
        query: {includeBroken: true},
        title: useTranslation("Registered Taxonomies"),
        menuLink: '#/taxonomies',
    });

    const actions = [
        <ButtonLink key="register-new-taxonomy" style={styleVariants.PRIMARY} size="sm" icon="bx:plus" to="/register_taxonomy">{useTranslation("Register new Taxonomy")}</ButtonLink>,
        <SyncTaxonomiesModal key="sync-taxonomies" />
    ];

    if(loading){
        return (
            <Loader/>
        );
    }

    return (
        <Layout
            title={useTranslation("Registered Taxonomies")}
            actions={actions}
            crumbs={[
                {
                    label: useTranslation("Registered Taxonomies")
                }
            ]}
        >
            <Table
                rowKey="slug"
                isSelectable={r => !r.isNative && !r.broken}
                belongsTo={metaTypes.TAXONOMY}
                columns={[
                    {key: "slug", cell: <span>{useTranslation("Slug")}</span>, sortable: true},
                    {key: "type", cell: <span>{useTranslation("Type")}</span>, sortable: false},
                    {key: "associated_post_types", cell: <span>{useTranslation("Associated post types")}</span>, sortable: false},
                    {key: "field_groups", cell: <span>{useTranslation("Field groups")}</span>, sortable: false},
                    {key: "actions", cell: <span>{useTranslation("Actions")}</span>, sortable: false},
                ]}
                page={page ? parseInt(page) : 1}
                total={data.count ?? 0}
                data={data.records ?? []}
                baseLink="/taxonomies"
                forceUpdate={forceUpdate}
                noRecordsElement={
                    <Alert style={styleVariants.SECONDARY}>
                        {useTranslation("No taxonomies found.")} <Link to="/register_taxonomy">{useTranslation("Register the first one")}</Link>!
                    </Alert>
                }
                renderRow={(record, {handleSelect}) => {
                    if (record.broken) {
                        return (
                            <BrokenListRow
                                key={record.id}
                                record={record}
                                columnsCount={5}
                                deleteAction={<DeleteTaxonomyModal taxonomy={record.name} />}
                            />
                        );
                    }

                    if(!isElementHidden(record.slug, metaTypes.TAXONOMY)){
                        return (
                            <TaxonomyListElement
                                handleSelect={handleSelect}
                                key={record.id}
                                record={record}
                            />
                        );
                    }
                    return null;
                }}
            />
        </Layout>
    );
};

export default TaxonomyList;
