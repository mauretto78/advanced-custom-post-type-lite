import React from 'react';
import MetaListElement from "./MetaListElement";
import ButtonLink from "../../components/ButtonLink";
import Loader from "../../components/Loader";
import EmptyList from "../../components/Table/EmptyList.jsx";
import Table from "../../components/Table/index.jsx";
import {metaTypes} from "../../constants/metaTypes";
import {styleVariants} from "../../constants/styles";
import useListPage from "../../hooks/useListPage.jsx";
import useTranslation from "../../hooks/useTranslation";
import Layout from "../../layout/Layout";
import {fetchMeta} from "../../redux/reducers/fetchMetaSlice";
import {isElementHidden} from "../../utils/localStorage";

const MetaList = () => {

    const {data, loading, page, forceUpdate} = useListPage({
        state: "fetchMeta",
        fetch: fetchMeta,
        query: {cct: false},
        title: useTranslation("Field groups"),
        menuLink: '#/meta',
    });

    const actions = [
        <ButtonLink key="create-meta-group" testId="create-meta-group" style={styleVariants.PRIMARY} size="sm" icon="bx:plus" to="/register_meta">
            {useTranslation("Create new Meta group")}
        </ButtonLink>,
    ];

    if(loading){
        return (
            <Loader/>
        );
    }

    return (
        <Layout
            title={useTranslation("Field groups")}
            actions={actions}
            crumbs={[
                {
                    label: useTranslation("Field groups")
                }
            ]}
        >
            <Table
                rowKey="id"
                isSelectable={() => true}
                belongsTo={metaTypes.META}
                columns={[
                    {key: "name", cell: <span>{useTranslation("Group name")}</span>, sortable: true},
                    {key: "label", cell: <span>{useTranslation("Group label")}</span>, sortable: true},
                    {key: "display", cell: <span>{useTranslation("Display mode")}</span>, sortable: false},
                    {key: "context", cell: <span>{useTranslation("Context")}</span>, sortable: false},
                    {key: "priority", cell: <span>{useTranslation("Priority")}</span>, sortable: false},
                    {key: "location", cell: <span>{useTranslation("Location")}</span>, sortable: false},
                    {key: "fields_count", cell: <span>{useTranslation("Fields count")}</span>, sortable: false},
                    {key: "actions", cell: <span>{useTranslation("Actions")}</span>, sortable: false},
                ]}
                page={page ? parseInt(page) : 1}
                total={data.count ?? 0}
                data={data.records ?? []}
                baseLink="/meta"
                forceUpdate={forceUpdate}
                noRecordsElement={
                    <EmptyList message={useTranslation('No meta group found.')}>
                        <ButtonLink
                            testId="create-meta-group-empty-state"
                            type="button"
                            style={styleVariants.OUTLINED_PRIMARY}
                            size="sm"
                            icon="bx:plus"
                            to="/register_meta"
                        >
                            {useTranslation("Create new Meta group")}
                        </ButtonLink>
                    </EmptyList>
                }
                renderRow={(record, {handleSelect}) => {
                    if(!isElementHidden(record.id, metaTypes.META)){
                        return (
                            <MetaListElement
                                handleSelect={handleSelect}
                                record={record}
                                key={record.id}
                            />
                        );
                    }
                    return null;
                }}
            />
        </Layout>
    );
};

export default MetaList;
