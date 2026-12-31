import React, {useEffect} from 'react';
import {useDispatch, useSelector} from "react-redux";
import {Link, useParams} from "react-router-dom";
import Alert from "../../components/Alert";
import AssociationTable from "../../components/AssociationTable/index.jsx";
import ButtonLink from "../../components/ButtonLink";
import Loader from "../../components/Loader";
import {styleVariants} from "../../constants/styles";
import useTranslation from "../../hooks/useTranslation";
import Layout from "../../layout/Layout";
import {assocPostTypeToTaxonomy} from "../../redux/reducers/assocPostTypeToTaxonomySlice";
import {fetchCustomPostTypes} from "../../redux/reducers/fetchCustomPostTypesSlice";
import {fetchTaxonomies} from "../../redux/reducers/fetchTaxonomiesSlice";
import {metaTitle} from "../../utils/misc";
import {getPageSize} from "../../utils/pagination.jsx";

const AssocCustomPostTypeToTaxonomy = () => {

    const dispatch = useDispatch();
    const {taxonomy, page} = useParams();
    const {data: taxonomies, loading: loadingTaxonomies} = useSelector(state => state.fetchTaxonomies);
    const {data: postTypes, loading: loadingPostTypes} = useSelector(state => state.fetchCustomPostTypes);

    const title = `${useTranslation("Associate custom post types to")} ${taxonomy}`;

    useEffect(() => {
        metaTitle(title);
        dispatch(fetchTaxonomies({taxonomy}));
        dispatch(fetchCustomPostTypes({
            page: page ? page : 1,
            perPage: getPageSize()
        }));
    }, [page, taxonomy]);

    if(loadingTaxonomies && loadingPostTypes){
        return <Loader/>;
    }

    const actions = [
        <ButtonLink key="register-new-taxonomy" style={styleVariants.PRIMARY} size="sm" icon="bx:plus" to="/register_taxonomy">
            {useTranslation("Register new Taxonomy")}
        </ButtonLink>,
    ];

    return (
        <Layout
            title={title}
            actions={actions}
            crumbs={[
                {
                    label: useTranslation("Registered Taxonomies"),
                    link: "/taxonomies"
                },
                {
                    label: taxonomy,
                    link: `/view_taxonomy/${taxonomy}`
                },
                {
                    label: title
                }
            ]}
        >
            <Alert style={styleVariants.SECONDARY} className="mb-24">
                {useTranslation("Only post types registered through ACPT are listed here. Don't see the post type you're looking for (e.g. one added by another plugin, like WooCommerce's Product)?")} <Link to="/">{useTranslation("Sync it in first from the Custom Post Types list")}</Link>.
            </Alert>
            {taxonomies.length > 0 && postTypes.records?.length > 0 ? (
                <AssociationTable
                    testId="taxonomy-table"
                    list={postTypes}
                    nameKey="name"
                    nameHeader={useTranslation("Name")}
                    target={taxonomy}
                    associated={taxonomies[0].customPostTypes ?? []}
                    associate={element => assocPostTypeToTaxonomy({taxonomy, postTypes: [element]})}
                    associatedMessage={useTranslation("Taxonomy was associated to selected Custom post types")}
                    baseLink={`/assoc-post-taxonomy/${taxonomy}`}
                />
            ) : (
                <Alert style={styleVariants.SECONDARY}>
                    {useTranslation("No custom post type found.")} <Link to="/register">{useTranslation("Register the first one")}</Link>!
                </Alert>
            )}
        </Layout>
    );
};

export default AssocCustomPostTypeToTaxonomy;
