import React, {useEffect} from 'react';
import {useDispatch, useSelector} from "react-redux";
import {Link, useParams} from "react-router-dom";
import Alert from "../../components/Alert";
import AssociationTable from "../../components/AssociationTable/index.jsx";
import ButtonLink from "../../components/ButtonLink";
import Loader from "../../components/Loader";
import Tooltip from "../../components/Tooltip";
import {styleVariants} from "../../constants/styles";
import useTranslation from "../../hooks/useTranslation";
import Layout from "../../layout/Layout";
import {assocTaxonomyToPostType} from "../../redux/reducers/assocTaxonomyToPostTypeSlice";
import {fetchCustomPostTypes} from "../../redux/reducers/fetchCustomPostTypesSlice";
import {fetchTaxonomies} from "../../redux/reducers/fetchTaxonomiesSlice";
import {metaTitle} from "../../utils/misc";
import {getPageSize} from "../../utils/pagination.jsx";

const AssocTaxonomyToCustomPostType = () => {

    const dispatch = useDispatch();
    const {postType, page} = useParams();
    const {data: taxonomies, loading: loadingTaxonomies} = useSelector(state => state.fetchTaxonomies);
    const {data: postTypes, loading: loadingPostTypes} = useSelector(state => state.fetchCustomPostTypes);

    const title = `${useTranslation("Associate taxonomies to")} ${postType}`;

    useEffect(() => {
        metaTitle(title);
        dispatch(fetchTaxonomies({
            page: page ? page : 1,
            perPage: getPageSize()
        }));
        dispatch(fetchCustomPostTypes({postType}));
    }, [page, postType]);

    if(loadingTaxonomies && loadingPostTypes){
        return <Loader/>;
    }

    const actions = [
        <ButtonLink key="register-new-post-type" style={styleVariants.PRIMARY} size="sm" icon="bx:plus" to="/register">
            {useTranslation("Register new Post Type")}
        </ButtonLink>,
    ];

    return (
        <Layout
            title={title}
            actions={actions}
            crumbs={[
                {
                    label: useTranslation("Registered Custom Post Types"),
                    link: "/"
                },
                {
                    label: postType,
                    link: `/view/${postType}`
                },
                {
                    label: title
                }
            ]}
        >
            {postTypes.length > 0 && taxonomies.records?.length > 0 ? (
                <AssociationTable
                    list={taxonomies}
                    nameKey="slug"
                    nameHeader={
                        <Tooltip
                            tip={useTranslation("Taxonomy slug. The post name/slug. Used for various queries for taxonomy content.")}
                            label={useTranslation("Slug")}
                        />
                    }
                    target={postType}
                    associated={postTypes[0].taxonomies ?? []}
                    associate={element => assocTaxonomyToPostType({postType, taxonomies: [element]})}
                    associatedMessage={useTranslation("Custom post type was associated to selected taxonomies")}
                    baseLink={`/assoc-taxonomy-post/${postType}`}
                />
            ) : (
                <Alert style={styleVariants.SECONDARY}>
                    {useTranslation("No taxonomies found.")} <Link to="/register_taxonomy">{useTranslation("Register the first one")}</Link>!
                </Alert>
            )}
        </Layout>
    );
};

export default AssocTaxonomyToCustomPostType;
