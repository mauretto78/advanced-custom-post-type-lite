import React from 'react';
import Badge from "../../../components/Badge";
import Boolean from "../../../components/Boolean";
import Card from "../../../components/Card";
import CardRow from "../../../components/Card/CardRow";
import useTranslation from "../../../hooks/useTranslation";
import {taxonomyProps} from "../../../props/cptTaxonomyProps.js";

const flag = (status) => <Boolean status={status} />;

const Settings = ({settings}) => {

    const rows = [
        [useTranslation("Is Public"), flag(settings.public)],
        [useTranslation("Publicly queryable"), flag(settings.publicly_queryable)],
        [useTranslation("Hierarchical"), flag(settings.hierarchical)],
        [useTranslation("Show in menu"), flag(settings.show_in_menu)],
        [useTranslation("Show in nav menus"), flag(settings.show_in_nav_menus)],
        [useTranslation("Show in REST API"), flag(settings.show_in_rest)],
        [useTranslation("REST API base slug"), settings.rest_base],
        [useTranslation("REST Controller class"), settings.rest_controller_class],
        [useTranslation("Show Tagcloud"), flag(settings.show_tagcloud)],
        [useTranslation("Show in quick edit"), flag(settings.show_in_quick_edit)],
        [useTranslation("Show admin column"), flag(settings.show_admin_column)],
        [useTranslation("Show meta box"), flag(settings.show_meta_box !== false)],
        [useTranslation("Capabilities"), (
            <div className="i-flex-center s-8">
                {settings.capabilities?.map(capability => <Badge key={capability}>{capability}</Badge>)}
            </div>
        )],
        [useTranslation("Rewrite"), flag(settings.rewrite)],
        ...(settings.rewrite ? [
            [useTranslation("Custom rewrite"), settings.custom_rewrite],
            [useTranslation("With front"), flag(settings.with_front)],
            [useTranslation("Rewrite hierarchical"), flag(settings.rewrite_hierarchical)],
        ] : []),
        [useTranslation("Query var"), flag(settings.query_var)],
        [useTranslation("Custom query var"), settings.custom_query_var],
        [useTranslation("Default term"), settings.default_term],
        [useTranslation("Sort"), flag(settings.sort)],
    ];

    return (
        <Card>
            {rows.map(([label, value]) => <CardRow key={label} label={label} value={value} />)}
        </Card>
    );
};

Settings.propTypes = {
    settings: taxonomyProps.settings,
};

export default Settings;
