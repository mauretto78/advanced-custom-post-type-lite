import React, {useEffect, useReducer} from 'react';
import useTranslation from "../../../hooks/useTranslation";
import Layout from "../../../layout/Layout";
import {styleVariants} from "../../../constants/styles";
import ButtonLink from "../../../components/ButtonLink";
import {useDispatch, useSelector} from "react-redux";
import {Link, useParams} from "react-router-dom";
import {fetchSettingValue} from "../../../utils/objects";
import Loader from "../../../components/Loader";
import {metaTitle, isRTLOrientation} from "../../../utils/misc";
import {fetchWooCommerceProductData} from "../../../redux/reducers/fetchWooCommerceProductDataSlice";
import Alert from "../../../components/Alert";
import Pagination from "../../../components/Pagination";
import ProductDataListElement from "./ProductDataListElement";
import {FormProvider, useForm} from "react-hook-form";
import {runListAction} from "../../../utils/records.jsx";
import BulkActions from "../../../components/BulkActions";
import {hideElements, isElementHidden} from "../../../utils/localStorage";
import {flushCookieMessages} from "../../../utils/cookies";

const BULK_ACTION_MESSAGES = {
    delete:    "WooCommerce product data successfully deleted",
    duplicate: "WooCommerce product data successfully duplicated",
};

const ProductDataList = () => {

    // re-render component
    const [_, forceUpdate] = useReducer((x) => x + 1, 0);

    // form init
    const methods = useForm({
        mode: 'all'
    });

    // manage global state
    const dispatch = useDispatch();
    const {data, loading} = useSelector(state => state.fetchWooCommerceProductData);

    // manage local state
    const {page} = useParams();
    const perPage = fetchSettingValue('records_per_page', document.globals.settings, 20);
    const totalPages = Math.ceil( data.count / perPage );

    useEffect(() => {
        metaTitle(useTranslation("WooCommerce product data"));
        dispatch(fetchWooCommerceProductData({
            page: page ? page : 1,
            perPage: perPage
        })).then(res => {
            flushCookieMessages();
        });
    }, [page]);

    const actions = [
        <ButtonLink
            key="add-product-data"
            to="/product-data/product/add"
            style={styleVariants.PRIMARY}
            size="sm"
            icon="bx:plus"
        >
            {useTranslation("Add product data")}
        </ButtonLink>
    ];

    const handleSelectAll = (checked) => {
        data.records
            .filter(r => !isElementHidden(r.id, "woo_product_data"))
            .forEach((r) => {
                methods.setValue(`elements.${r.id}`, checked);
            });
    };

    // re-render the app when hidden elements are restored
    useEffect(() => {
        document.addEventListener("restoredElement", forceUpdate);

        return () => document.removeEventListener("restoredElement", forceUpdate);
    }, []);

    const onSubmit = (data) => {

        methods.reset();
        data.belongsTo = "woo_product_data";

        if(data.action === "hide"){
            hideElements(data);
            forceUpdate();
            return;
        }

        if(BULK_ACTION_MESSAGES[data.action]){
            runListAction('bulkActionsAction', data, BULK_ACTION_MESSAGES[data.action]);
        }
    };

    if(loading){
        return (
            <Loader/>
        );
    }

    return (
        <FormProvider {...methods}>
            <form onSubmit={methods.handleSubmit(onSubmit)}>
                <Layout
                    title={useTranslation("WooCommerce product data")}
                    actions={actions}
                    crumbs={[
                        {
                            label: useTranslation("Registered Custom Post Types"),
                            link: "/"
                        },
                        {
                            label: useTranslation("WooCommerce product data")
                        }
                    ]}
                >
                    <BulkActions belongsTo="woo_product_data" />
                    {data.records && data.records.length > 0 ? (
                        <div className="responsive with-shadow b-rounded">
                            <table className={`acpt-table ${isRTLOrientation()}`}>
                                <thead>
                                    <tr>
                                        <th style={{
                                            width: "24px"
                                        }}>
                                            <label className="checkbox" htmlFor="all" aria-label="Select all">
                                                <input
                                                    type="checkbox"
                                                    id="all"
                                                    defaultChecked={false}
                                                    onClick={e => {
                                                        handleSelectAll(e.currentTarget.checked);
                                                    }}
                                                />
                                                <span/>
                                            </label>
                                        </th>
                                        <th/>
                                        <th>
                                            {useTranslation("Name")}
                                        </th>
                                        <th>
                                            {useTranslation("Show on UI")}
                                        </th>
                                        <th>
                                            {useTranslation("Visibility")}
                                        </th>
                                        <th>
                                            {useTranslation("Fields")}
                                        </th>
                                        <th>
                                            {useTranslation("Actions")}
                                        </th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {data.records.map((record) => {
                                        if(!isElementHidden(record.id, "woo_product_data")){
                                            return (
                                                <ProductDataListElement
                                                    key={record.id}
                                                    record={record}
                                                />
                                            );
                                        }
                                    })}
                                </tbody>
                                {totalPages > 1 && (
                                    <tfoot>
                                        <tr>
                                            <td colSpan={6}>
                                                <Pagination
                                                    currentPage={page ? parseInt(page) : 1}
                                                    totalRows={data.count}
                                                    baseLink="/product-data/product"
                                                />
                                            </td>
                                        </tr>
                                    </tfoot>
                                )}
                            </table>
                        </div>
                    ) : (
                        <Alert style={styleVariants.SECONDARY}>
                            {useTranslation("No product data found.")} <Link to="/product-data/product/add">{useTranslation("Register the first one")}</Link>!
                        </Alert>
                    )}
                </Layout>
            </form>
        </FormProvider>
    );
};

export default ProductDataList;