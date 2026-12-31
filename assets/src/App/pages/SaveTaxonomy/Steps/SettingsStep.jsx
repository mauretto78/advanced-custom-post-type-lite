import React, {useEffect} from 'react';
import {useForm} from "react-hook-form";
import {useSelector} from "react-redux";
import Checkbox from "../../../components/Forms/Checkbox";
import Toggle from "../../../components/Forms/Toggle";
import StepField from "../../../components/Steps/StepField.jsx";
import StepForm, {stepPropTypes} from "../../../components/Steps/StepForm.jsx";
import useTranslation from "../../../hooks/useTranslation";

const SETTINGS = [
    'public',
    'publicly_queryable',
    'hierarchical',
    'show_ui',
    'show_in_menu',
    'show_in_nav_menus',
    'show_in_rest',
    'rest_base',
    'rest_controller_class',
    'show_tagcloud',
    'show_in_quick_edit',
    'show_admin_column',
    'show_meta_box',
    'capabilities',
    'rewrite',
    'custom_rewrite',
    'query_var',
    'custom_query_var',
    'default_term',
    'sort',
];

const CAPABILITIES = ['manage_terms', 'edit_terms', 'delete_terms', 'assign_terms'];

const trueIfMissing = (value) => value === undefined ? true : value;

/**
 * Settings that a taxonomy saved before they existed doesn't have: WP's own default is true.
 * Without it the toggle renders unchecked and, for `rewrite`, the fields that depend on it
 * (custom_rewrite/with_front/rewrite_hierarchical) are hidden and saving silently drops
 * them (ticket #1251).
 */
const withDefaults = ({rewrite, show_meta_box}) => ({
    rewrite: trueIfMissing(rewrite),
    show_meta_box: trueIfMissing(show_meta_box),
});

const SettingsStep = (props) => {

    const {edit = false, formValues} = props;
    const {data} = useSelector(state => state.fetchTaxonomies);

    // a new one starts empty: the store can still hold the last one opened
    const isStored = edit && data.length > 0;
    const settings = isStored ? data[0].settings : {};
    const stored = (id, newValue = null) => isStored ? settings[id] : newValue;

    const methods = useForm({
        mode: 'all',
        defaultValues: {
            ...Object.fromEntries(SETTINGS.map(id => [id, stored(id)])),
            ...withDefaults(settings),
        }
    });

    useEffect(() => {
        if(edit && formValues[3]){
            const values = {...formValues[3], ...withDefaults(formValues[3])};

            SETTINGS.forEach(id => methods.setValue(id, values[id]));
        }
    }, [formValues]);

    const [rewrite, queryVar] = methods.watch(["rewrite", "query_var"]);

    const maxLength = {
        value: 255,
        message: useTranslation("max length is 255")
    };

    return (
        <StepForm {...props} index={2} methods={methods} cardStyle="with-shadow">
            <StepField
                as={Toggle}
                id="public"
                label={useTranslation("Is Public")}
                description={useTranslation("Whether a taxonomy is intended for use publicly either via the admin interface or by front-end users.")}
                defaultValue={stored('public', true)}
            />
            <StepField
                as={Toggle}
                id="publicly_queryable"
                label={useTranslation("Publicly queryable")}
                description={useTranslation("Whether the taxonomy is publicly queryable. If not set, the default is inherited from $public.")}
                defaultValue={stored('publicly_queryable', true)}
            />
            <StepField
                as={Toggle}
                id="hierarchical"
                label={useTranslation("Hierarchical")}
                description={useTranslation("Whether the taxonomy is hierarchical. Default false.")}
                defaultValue={stored('hierarchical', false)}
            />
            <StepField
                as={Toggle}
                id="show_ui"
                label={useTranslation("Show in UI")}
                description={useTranslation("Whether to generate and allow a UI for managing terms in this taxonomy in the admin. If not set, the default is inherited from $public (default true).")}
                defaultValue={stored('show_ui', true)}
            />
            <StepField
                as={Toggle}
                id="show_in_menu"
                label={useTranslation("Show in menu")}
                description={useTranslation("Whether to show the taxonomy in the admin menu. If true, the taxonomy is shown as a submenu of the object type menu. If false, no menu is shown. $show_ui must be true. If not set, default is inherited from $show_ui (default true).")}
                defaultValue={stored('show_in_menu', true)}
            />
            <StepField
                as={Toggle}
                id="show_in_nav_menus"
                label={useTranslation("Show in nav menus")}
                description={useTranslation("Makes this taxonomy available for selection in navigation menus. If not set, the default is inherited from $public (default true).")}
                defaultValue={stored('show_in_nav_menus', true)}
            />
            <StepField
                as={Toggle}
                id="show_in_rest"
                label={useTranslation("Show in REST API")}
                description={useTranslation("Whether to include the taxonomy in the REST API. Set this to true for the taxonomy to be available in the block editor. SET TRUE TO ENABLE VISUALIZATION ON GUTEMBERG EDITOR.")}
                defaultValue={stored('show_in_rest', true)}
            />
            <StepField
                id="rest_base"
                label={useTranslation("REST API base slug")}
                placeholder={useTranslation("REST API base slug")}
                description={useTranslation("To change the base url of REST API route. Default is $taxonomy.")}
                validate={{maxLength}}
            />
            <StepField
                id="rest_controller_class"
                label={useTranslation("REST controller class")}
                placeholder={useTranslation("REST controller class")}
                description={useTranslation("REST API Controller class name. Default is 'WP_REST_Terms_Controller'.")}
                validate={{maxLength}}
            />
            <StepField
                as={Toggle}
                id="show_tagcloud"
                label={useTranslation("Show Tagcloud")}
                description={useTranslation("Whether to list the taxonomy in the Tag Cloud Widget controls. If not set, the default is inherited from $show_ui (default true).")}
                defaultValue={stored('show_tagcloud', true)}
            />
            <StepField
                as={Toggle}
                id="show_in_quick_edit"
                label={useTranslation("Show in quick edit")}
                description={useTranslation("Whether to show the taxonomy in the quick/bulk edit panel. It not set, the default is inherited from $show_ui (default true).")}
                defaultValue={stored('show_in_quick_edit', true)}
            />
            <StepField
                as={Toggle}
                id="show_admin_column"
                label={useTranslation("Show admin column")}
                description={useTranslation("Whether to display a column for the taxonomy on its post type listing screens. Default false.")}
                defaultValue={stored('show_admin_column', false)}
            />
            <StepField
                as={Toggle}
                id="show_meta_box"
                label={useTranslation("Show meta box")}
                description={useTranslation("Whether to show the taxonomy meta box on the post edit screen (classic editor). Turn it off when the terms are assigned through a custom field. Default true.")}
                defaultValue={trueIfMissing(settings.show_meta_box)}
            />
            <StepField
                as={Checkbox}
                id="capabilities"
                label={useTranslation("Capabilities")}
                description={useTranslation("Array of capabilities for this taxonomy.")}
                values={Object.fromEntries(CAPABILITIES.map(capability => [
                    capability,
                    {value: capability, checked: settings.capabilities ? settings.capabilities.includes(capability) : true}
                ]))}
                validate={{maxLength}}
            />
            <StepField
                as={Toggle}
                id="rewrite"
                label={useTranslation("Rewrite")}
                description={useTranslation("Triggers the handling of rewrites for this taxonomy. Default true, using $taxonomy as slug. To prevent rewrite, set to false. To specify rewrite rules, an array can be passed with any of these keys:")}
                defaultValue={trueIfMissing(settings.rewrite)}
            />
            {rewrite && (
                <React.Fragment>
                    <StepField
                        id="custom_rewrite"
                        label={useTranslation("Custom rewrite rules")}
                        placeholder={useTranslation("Custom rewrite rules")}
                        description={useTranslation("Taxonomy slug to use instead of default.")}
                        validate={{maxLength}}
                    />
                    <StepField
                        as={Toggle}
                        id="with_front"
                        label={useTranslation("With front")}
                        description={useTranslation("Should the permastruct be prepended with WP_Rewrite::$front. Default true.")}
                        defaultValue={trueIfMissing(settings.with_front)}
                    />
                    <StepField
                        as={Toggle}
                        id="rewrite_hierarchical"
                        label={useTranslation("Rewrite hierarchical")}
                        description={useTranslation("Either hierarchical rewrite tag or not. Default false.")}
                        defaultValue={settings.rewrite_hierarchical}
                    />
                </React.Fragment>
            )}
            <StepField
                as={Toggle}
                id="query_var"
                label={useTranslation("Query var")}
                description={useTranslation("Sets the query var key for this taxonomy. Default $taxonomy key. If false, a taxonomy cannot be loaded at ?{query_var}={term_slug}. If a string, the query ?{query_var}={term_slug} will be valid.")}
                defaultValue={stored('query_var', false)}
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
                id="default_term"
                label={useTranslation("Default term")}
                placeholder={useTranslation("Default term to be used for the taxonomy.")}
                description={useTranslation("Allowed keys: 'name', name of default term.|'slug', Slug for default term.|'description', Description for default term")}
                validate={{maxLength}}
            />
            <StepField
                as={Toggle}
                id="sort"
                label={useTranslation("Sort")}
                description={useTranslation("Whether terms in this taxonomy should be sorted in the order they are provided to wp_set_object_terms(). Default null which equates to false.")}
                defaultValue={stored('sort', false)}
            />
        </StepForm>
    );
};

SettingsStep.propTypes = stepPropTypes;

export default SettingsStep;
