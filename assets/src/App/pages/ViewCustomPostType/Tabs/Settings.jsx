import React from 'react';
import PropTypes from 'prop-types';
import Boolean from "../../../components/Boolean";
import Card from "../../../components/Card";
import CardRow from "../../../components/Card/CardRow";
import useTranslation from "../../../hooks/useTranslation";
import {customPostTypeProps} from "../../../props/cptTaxonomyProps.js";

const flag = (status) => <Boolean status={status} />;

// a setting that is on/off or a custom text
const flagOrText = (value) => typeof value === 'string' ? value : flag(value);

const Settings = ({settings, isWPGraphQLActive = false}) => {

    const rows = [
        ...(isWPGraphQLActive ? [
            [useTranslation("Show the custom post type in WPGraphQL"), flag(settings.show_in_graphql)],
            [useTranslation("GraphQL single name"), settings.graphql_single_name],
            [useTranslation("GraphQL plural name"), settings.graphql_plural_name],
        ] : []),
        [useTranslation("Hierarchical"), flag(settings.hierarchical)],
        [useTranslation("Is Public"), flag(settings.public)],
        [useTranslation("Publicly queryable"), flag(settings.publicly_queryable)],
        [useTranslation("Show in UI"), flag(settings.show_ui)],
        [useTranslation("Show in menu"), flagOrText(settings.show_in_menu)],
        [useTranslation("Show in nav menus"), flag(settings.show_in_nav_menus)],
        [useTranslation("Show in admin bar"), flag(settings.show_in_admin_bar)],
        [useTranslation("Show in REST API"), flag(settings.show_in_rest)],
        [useTranslation("REST API base slug"), settings.rest_base],
        [useTranslation("Sorting"), (
            <div className="i-flex-center s-4">
                <span>{useTranslation(settings.sorting?.orderBy || "Date")}</span>
                <span>—</span>
                <span>{useTranslation(settings.sorting?.direction || "Descending")}</span>
            </div>
        )],
        [useTranslation("Menu position"), settings.menu_position],
        [useTranslation("Capability Type"), settings.capability_type],
        [useTranslation("Has archive"), flagOrText(settings.has_archive)],
        [useTranslation("Rewrite"), flag(settings.rewrite)],
        ...(settings.rewrite ? [
            [useTranslation("Custom rewrite rules"), settings.custom_rewrite],
            [useTranslation("With front"), flag(settings.with_front)],
            [useTranslation("Feeds"), flag(settings.feeds !== false)],
        ] : []),
        [useTranslation("Query var"), typeof settings.query_var === "boolean" ? flag(settings.query_var) : settings.query_var],
        [useTranslation("Custom query var"), settings.custom_query_var],
        [useTranslation("Front URL prefix"), settings.front_url_prefix],
    ];

    return (
        <Card>
            {rows.map(([label, value]) => <CardRow key={label} label={label} value={value} />)}
        </Card>
    );
};

Settings.propTypes = {
    settings: customPostTypeProps.settings,
    isWPGraphQLActive: PropTypes.bool,
};

export default Settings;
