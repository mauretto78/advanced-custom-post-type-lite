import React from 'react';
import {Link} from "react-router-dom";
import CustomPostTypeElement from "./CustomPostTypeElement";
import SyncPostsModal from "./Modal/SyncPostsModal";
import Alert from "../../components/Alert";
import ButtonLink from "../../components/ButtonLink";
import Loader from "../../components/Loader";
import Table from "../../components/Table/index.jsx";
import {metaTypes} from "../../constants/metaTypes";
import {styleVariants} from "../../constants/styles";
import useListPage from "../../hooks/useListPage.jsx";
import useTranslation from "../../hooks/useTranslation";
import Layout from "../../layout/Layout";
import {fetchCustomPostTypes} from "../../redux/reducers/fetchCustomPostTypesSlice";
import {isElementHidden} from "../../utils/localStorage";

const CustomPostTypeList = () => {

    const {data, loading, page, forceUpdate} = useListPage({
        state: "fetchCustomPostTypes",
        fetch: fetchCustomPostTypes,
        title: useTranslation("Registered Custom Post Types"),
        menuLink: "",
    });

    const showWooCommerceColumn = !!data.records?.some(({isWooCommerce}) => isWooCommerce === true);

    const actions = [
        <ButtonLink key="register-post-type" testId="register-post-type" style={styleVariants.PRIMARY} size="sm" icon="bx:plus" to="/register">
            {useTranslation("Register new Post Type")}
        </ButtonLink>,
        <SyncPostsModal key="sync-posts" />
    ];

    if(loading){
        return (
            <Loader/>
        );
    }

    return (
        <Layout
            title={useTranslation("Registered Custom Post Types")}
            actions={actions}
            crumbs={[
                {
                    label: useTranslation("Registered Custom Post Types"),
                }
            ]}
        >
            <Table
                rowKey="name"
                isSelectable={r => !r.isNative}
                belongsTo={metaTypes.CUSTOM_POST_TYPE}
                columns={[
                    {key: "", cell: <span />, sortable: false},
                    {key: "name", cell: <span>{useTranslation("Name")}</span>, sortable: true},
                    {key: "type", cell: <span>{useTranslation("Type")}</span>, sortable: false},
                    {key: "associated_taxonomies", cell: <span>{useTranslation("Associated taxonomies")}</span>, sortable: false},
                    ...(showWooCommerceColumn ? [{key: "product_data", cell: <span>{useTranslation("Product data")}</span>, sortable: false}] : []),
                    {key: "field_groups", cell: <span>{useTranslation("Field groups")}</span>, sortable: false},
                    {key: "actions", cell: <span>{useTranslation("Actions")}</span>, sortable: false},
                ]}
                page={page ? parseInt(page) : 1}
                total={data.count ?? 0}
                data={data.records ?? []}
                baseLink=""
                forceUpdate={forceUpdate}
                noRecordsElement={
                    <Alert style={styleVariants.SECONDARY}>
                        {useTranslation("No custom post types found.")} <Link to="/register">{useTranslation("Register the first one")}</Link>!
                    </Alert>
                }
                renderRow={(record, {handleSelect}) => {
                    if(!isElementHidden(record.name, metaTypes.CUSTOM_POST_TYPE)){
                        return (
                            <CustomPostTypeElement
                                handleSelect={handleSelect}
                                key={record.id}
                                record={record}
                                showWooCommerceColumn={showWooCommerceColumn}
                            />
                        );
                    }
                    return null;
                }}
            />
        </Layout>
    );
};

export default CustomPostTypeList;
