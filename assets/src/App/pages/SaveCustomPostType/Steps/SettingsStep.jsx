import React, {useEffect, useState} from 'react';
import PropTypes from 'prop-types';
import {useForm} from "react-hook-form";
import {useSelector} from "react-redux";
import {useParams} from "react-router-dom";
import {slugify, transliterate} from "transliteration";
import CardRow from "../../../components/Card/CardRow";
import Input from "../../../components/Forms/Input";
import MenuPosition from "../../../components/Forms/MenuPosition";
import SortingElements from "../../../components/Forms/SortingElements.jsx";
import Toggle from "../../../components/Forms/Toggle";
import StepField from "../../../components/Steps/StepField.jsx";
import StepForm, {stepPropTypes} from "../../../components/Steps/StepForm.jsx";
import useTranslation from "../../../hooks/useTranslation";
import {validWPGraphQLName} from "../../../utils/validation";

const SETTINGS = [
    'hierarchical',
    'public',
    'publicly_queryable',
    'show_ui',
    'show_in_menu',
    'show_in_nav_menus',
    'show_in_admin_bar',
    'show_in_rest',
    'rest_base',
    'menu_position',
    'sorting',
    'capability_type',
    'has_archive',
    'rewrite',
    'with_front',
    'feeds',
    'custom_rewrite',
    'query_var',
    'custom_query_var',
    'front_url_prefix',
];

const trueIfMissing = (value) => value === undefined ? true : value;

// GraphQL names must match /^[_A-Za-z][_0-9A-Za-z]*$/ - no hyphens, can't start with a digit
const toGraphQLName = (label) => {
    const name = slugify(transliterate(label.toLowerCase()), {separator: '_'});

    return /^[0-9]/.test(name) ? `_${name}` : name;
};

const SettingsStep = ({isWPGraphQLActive = false, loading = false, ...props}) => {

    const {edit = false, formValues} = props;
    const {postType} = useParams();
    const {data} = useSelector(state => state.fetchCustomPostTypes);

    // a new one starts empty: the store can still hold the last one opened
    const isStored = edit && data.length > 0;
    const settings = isStored ? data[0].settings : {};
    const stored = (id, newValue = null) => isStored ? settings[id] : newValue;

    // the values of this step, while editing
    const values = edit ? formValues[3] : undefined;
    const current = (id) => values ? values[id] : stored(id);

    const postTypeName = postType ?? formValues[1]?.post_name ?? null;
    const defaultArchive = typeof settings.has_archive === 'string' ? settings.has_archive : postTypeName;

    const [customShowInMenu, setCustomShowInMenu] = useState(false);
    const [hasArchive, setHasArchive] = useState(stored('has_archive', true));

    const methods = useForm({
        mode: 'all',
        defaultValues: {
            ...Object.fromEntries(SETTINGS.map(id => [id, stored(id)])),
            capability_type: stored('capability_type', 'post'),
            has_archive: defaultArchive,
            rewrite: trueIfMissing(settings.rewrite),
            feeds: settings.feeds ?? true,
            front_url_prefix: settings.front_url_prefix === undefined ? postTypeName : settings.front_url_prefix,
        }
    });

    useEffect(() => {

        if(typeof settings.show_in_menu === 'string'){
            setCustomShowInMenu(true);
        }

        // GRAPHQL Integration
        if(formValues[1]){
            const {singular_label, plural_label} = formValues[1];

            methods.setValue("show_in_graphql", stored('show_in_graphql', true));
            methods.setValue("graphql_single_name", (settings.graphql_single_name || singular_label).toLowerCase());
            methods.setValue("graphql_plural_name", (settings.graphql_plural_name || plural_label).toLowerCase());
        }

        if(values){

            // A CPT whose stored settings JSON predates the `rewrite` key (created
            // before this setting existed) has no `rewrite`. WP's own default is true:
            // without it the toggle renders unchecked, the fields that depend on it
            // (has_archive/custom_rewrite/with_front) are hidden, and saving silently
            // drops them.
            const rewrite = trueIfMissing(values.rewrite);

            const archive = () => {
                if(!rewrite){
                    return null;
                }

                if(typeof values.has_archive === 'string'){
                    return values.has_archive;
                }

                return values.has_archive === true ? postTypeName : null;
            };

            const newValues = {
                ...values,
                has_archive: archive(),
                rewrite,
                with_front: trueIfMissing(values.with_front),
                feeds: values.feeds ?? true,
            };

            SETTINGS.forEach(id => methods.setValue(id, newValues[id]));
        }

    }, [formValues]);

    const [rewrite, queryVar, graphqlSingleName, graphqlPluralName] = methods.watch(["rewrite", "query_var", "graphql_single_name", "graphql_plural_name"]);

    const maxLength = {
        value: 255,
        message: useTranslation("max length is 255")
    };

    const differentFromPlural = (name) => {
        if(name === graphqlPluralName){
            return useTranslation('Single name MUST be different from plural name');
        }
    };

    const differentFromSingle = (name) => {
        if(name === graphqlSingleName){
            return useTranslation('Different name MUST be different from single name');
        }
    };

    const handleHasArchiveChange = (isChecked) => {
        setHasArchive(isChecked);

        if(isChecked){
            methods.setValue("has_archive", postTypeName);
        } else {
            methods.unregister("has_archive");
        }
    };

    return (
        <StepForm {...props} index={2} methods={methods} cardStyle="with-shadow" disabled={loading === true}>
            {isWPGraphQLActive && (
                <React.Fragment>
                    <StepField
                        as={Toggle}
                        id="show_in_graphql"
                        label={useTranslation("Show in GraphQL")}
                        description={useTranslation("Show the custom post type in WPGraphQL.")}
                        defaultValue={true}
                    />
                    <StepField
                        id="graphql_single_name"
                        label={useTranslation("GraphQL single name")}
                        placeholder={useTranslation("Ex. movie")}
                        description={useTranslation("Camel case string with no punctuation or spaces. Needs to start with a letter (not a number). Important to be different than the plural name.")}
                        onChangeCapture={e => methods.setValue('graphql_single_name', toGraphQLName(e.currentTarget.value))}
                        validate={{validate: {validWPGraphQLName, differentFromPlural}}}
                    />
                    <StepField
                        id="graphql_plural_name"
                        label={useTranslation("GraphQL plural name")}
                        placeholder={useTranslation("Ex. movies")}
                        description={useTranslation("Camel case string with no punctuation or spaces. Needs to start with a letter (not a number). Important to be different than the single name.")}
                        onChangeCapture={e => methods.setValue('graphql_plural_name', toGraphQLName(e.currentTarget.value))}
                        validate={{validate: {validWPGraphQLName, differentFromSingle}}}
                    />
                </React.Fragment>
            )}
            <StepField
                as={Toggle}
                id="hierarchical"
                label={useTranslation("Hierarchical")}
                description={useTranslation("Whether the post type is hierarchical (e.g. page). Default false.")}
                defaultValue={stored('hierarchical', false)}
            />
            <StepField
                as={Toggle}
                id="public"
                label={useTranslation("Is Public")}
                description={useTranslation("Whether a post type is intended for use publicly either via the admin interface or by front-end users.")}
                defaultValue={stored('public', true)}
            />
            <StepField
                as={Toggle}
                id="publicly_queryable"
                label={useTranslation("Publicly queryable")}
                description={useTranslation("Whether queries can be performed on the front end for the post type as part of parse_request().")}
                defaultValue={stored('publicly_queryable', true)}
            />
            <StepField
                as={Toggle}
                id="show_ui"
                label={useTranslation("Show in UI")}
                description={useTranslation("Whether to generate and allow a UI for managing this post type in the admin. Default is value of $public.")}
                defaultValue={stored('show_ui', true)}
            />
            <CardRow
                label={useTranslation("Show in menu")}
                value={
                    <React.Fragment>
                        {customShowInMenu ? (
                            <Input
                                id="show_in_menu"
                                defaultValue={stored('show_in_menu', "")}
                                placeholder={useTranslation("Custom show in menu rule")}
                                description={`${useTranslation("Where to show the post type in the admin menu. Set a custom show in menu rule here. For more info")} <a target='_blank' href='https://developer.wordpress.org/reference/functions/register_post_type/#show_in_menu'>${useTranslation("see here")}<a/>.`}
                                validate={{maxLength}}
                                register={methods.register}
                                errors={methods.formState.errors}
                            />
                        ) : (
                            <Toggle
                                id="show_in_menu"
                                description={useTranslation("Where to show the post type in the admin menu. To work, $show_ui must be true. If true, the post type is shown in its own top level menu. If false, no menu is shown.")}
                                defaultValue={stored('show_in_menu', true)}
                                register={methods.register}
                                errors={methods.formState.errors}
                            />
                        )}
                        <button
                            type="button"
                            className="btn-reset mt-12"
                            onClick={e => {
                                e.preventDefault();
                                setCustomShowInMenu(!customShowInMenu);
                            }}
                        >
                            {useTranslation(customShowInMenu ? "Standard settings" : "Set custom settings")}
                        </button>
                    </React.Fragment>
                }
            />
            <StepField
                as={Toggle}
                id="show_in_nav_menus"
                label={useTranslation("Show in nav menus")}
                description={useTranslation("Makes this post type available for selection in navigation menus. Default is value of $public.")}
                defaultValue={stored('show_in_nav_menus', true)}
            />
            <StepField
                as={Toggle}
                id="show_in_admin_bar"
                label={useTranslation("Show in admin bar")}
                description={useTranslation("Makes this post type available via the admin bar. Default is value of $show_in_menu.")}
                defaultValue={stored('show_in_admin_bar', true)}
            />
            <StepField
                as={Toggle}
                id="show_in_rest"
                label={useTranslation("Show in REST API")}
                description={useTranslation("Whether to include the post type in the REST API. Set this to true for the post type to be available in the block editor. SET TRUE TO ENABLE GUTEMBERG EDITOR.")}
                defaultValue={stored('show_in_rest', true)}
            />
            <StepField
                id="rest_base"
                label={useTranslation("REST API base slug")}
                placeholder={useTranslation("REST API base slug")}
                description={useTranslation("To change the base url of REST API route. Default is $post_type.")}
                validate={{maxLength}}
            />
            <StepField
                as={SortingElements}
                id="sorting"
                label={useTranslation("Default sorting")}
                defaultValue={current('sorting')}
                description={useTranslation("Sets the default sort order for posts in the admin list table. Defaults to WordPress standard (Date, Descending).")}
                setValue={methods.setValue}
            />
            <StepField
                as={MenuPosition}
                id="menu_position"
                label={useTranslation("Menu position")}
                defaultValue={current('menu_position')}
                description={useTranslation("The position in the menu order the post type should appear. To work, $show_in_menu must be true. Default null (at the bottom).")}
                setValue={methods.setValue}
            />
            <StepField
                id="capability_type"
                label={useTranslation("Capability type")}
                defaultValue="post"
                description={useTranslation("The string to use to build the read, edit, and delete capabilities. May be passed as an array to allow for alternative plurals when using this argument as a base to construct the capabilities, e.g. array('story', 'stories'). Default 'post'.")}
                validate={{maxLength}}
            />
            {rewrite && (
                <CardRow
                    label={useTranslation("Has archive")}
                    value={
                        <div className="flex-column s-12">
                            <div className="toggle-group">
                                <label
                                    className="toggle"
                                    aria-label={useTranslation("Has archive")}
                                >
                                    <input
                                        id="has_archive_toggle"
                                        type="checkbox"
                                        defaultChecked={hasArchive}
                                        onChangeCapture={e => handleHasArchiveChange(e.target.checked)}
                                    />
                                    <span className="slider round"/>
                                </label>
                            </div>
                            {hasArchive && (
                                <Input
                                    id="has_archive"
                                    defaultValue={defaultArchive}
                                    description={useTranslation("Whether there should be post type archives, or if a string, the archive slug to use. Will generate the proper rewrite rules if $rewrite is enabled. Default false.")}
                                    validate={{maxLength}}
                                    register={methods.register}
                                    errors={methods.formState.errors}
                                />
                            )}
                        </div>
                    }
                />
            )}
            <StepField
                as={Toggle}
                id="rewrite"
                label={useTranslation("Rewrite")}
                description={useTranslation("Triggers the handling of rewrites for this post type. To prevent rewrite, set to false. Defaults to true, using $post_type as slug. To specify rewrite rules, an array can be passed with any of these keys:")}
                defaultValue={trueIfMissing(settings.rewrite)}
            />
            {rewrite && (
                <React.Fragment>
                    <StepField
                        id="custom_rewrite"
                        label={useTranslation("Custom rewrite rules")}
                        placeholder={useTranslation("Custom rewrite rules")}
                        description={useTranslation("Custom post type slug to use instead of default.")}
                        validate={{maxLength}}
                    />
                    <StepField
                        as={Toggle}
                        id="with_front"
                        label={useTranslation("With front")}
                        description={useTranslation("Should the permalink structure be prepended with the front base. (example: if your permalink structure is /blog/, then your links will be: false->/news/, true->/blog/news/). Defaults to true")}
                        defaultValue={trueIfMissing(settings.with_front)}
                    />
                    <StepField
                        as={Toggle}
                        id="feeds"
                        label={useTranslation("Feeds")}
                        description={useTranslation("Whether the archive of this post type has an RSS feed (/{slug}/feed/). When off, the feed URLs redirect to the archive and the feed link is removed from the page head. Defaults to true")}
                        defaultValue={settings.feeds ?? true}
                    />
                </React.Fragment>
            )}
            <StepField
                as={Toggle}
                id="query_var"
                label={useTranslation("Query var")}
                description={useTranslation("Sets the query_var key for this post type. Defaults to  key. If false, a post type cannot be loaded at ?{query_var}={post_slug}. If specified as a string, the query {post_slug} will be valid.")}
                defaultValue={stored('query_var', true)}
            />
            {queryVar && (
                <StepField
                    id="custom_query_var"
                    label={useTranslation("Custom query var")}
                    placeholder={useTranslation("Custom query var")}
                    description={useTranslation("Custom query var slug to use instead of default.")}
                    validate={{maxLength}}
                />
            )}
            <StepField
                id="front_url_prefix"
                label={useTranslation("Front URL prefix")}
                placeholder={useTranslation("Front URL prefix")}
                description={useTranslation("Alters the post type permalink structure to add a prefix to singular posts URLs (ex. /movie/titanic). Default value is the post type name.")}
                validate={{maxLength}}
            />
        </StepForm>
    );
};

SettingsStep.propTypes = {
    ...stepPropTypes,
    isWPGraphQLActive: PropTypes.bool,
    loading: PropTypes.bool,
};

export default SettingsStep;
