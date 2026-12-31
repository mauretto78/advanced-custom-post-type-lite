import React from 'react';
import {stepPropTypes} from "../../../components/Steps/StepForm.jsx";
import TypeLabelsStep from "../../../components/Steps/TypeLabelsStep.jsx";
import {postLabels} from "../../../constants/postLabels";
import useTranslation from "../../../hooks/useTranslation";

const defaultLabels = ({singular_label: singular, plural_label: plural}) => ({
    menu_name: plural,
    all_items: useTranslation("All {{r}}", {r: plural}),
    add_new: `${useTranslation("Add")} ${singular}`,
    add_new_item: useTranslation("Add new {{r}}", {r: singular}),
    edit_item: `${useTranslation("Edit")} ${singular}`,
    new_item: `${useTranslation("New")} ${singular}`,
    view_item: `${useTranslation("View")} ${singular}`,
    view_items: `${useTranslation("View")} ${plural}`,
    search_item: `${useTranslation("Search")} ${plural}`,
    not_found: useTranslation("No {{r}} found", {r: singular}),
    not_found_in_trash: useTranslation("No {{r}} found", {r: singular}),
    parent_item_colon: useTranslation("Parent item"),
    featured_image: useTranslation("Featured image"),
    set_featured_image: useTranslation("Set featured image"),
    remove_featured_image: useTranslation("Remove featured image"),
    use_featured_image: useTranslation("Use featured image"),
    archives: useTranslation("Archives"),
    insert_into_item: useTranslation("Insert"),
    uploaded_to_this_item: useTranslation("Upload"),
    filter_items_list: useTranslation("Filter {{r}} list", {r: plural}),
    items_list_navigation: useTranslation("Navigation list {{r}}", {r: plural}),
    items_list: useTranslation("List {{r}}", {r: plural}),
    filter_by_date: useTranslation("Filter by date"),
    item_published: useTranslation("{{r}} published", {r: singular}),
    item_published_privately: useTranslation("{{r}} published privately", {r: singular}),
    item_reverted_to_draft: useTranslation("{{r}} reverted to draft", {r: singular}),
    item_scheduled: useTranslation("{{r}} scheduled", {r: singular}),
    item_updated: useTranslation("{{r}} updated", {r: singular}),
});

const LabelsStep = (props) => (
    <TypeLabelsStep {...props} labels={postLabels} defaultLabels={defaultLabels} />
);

LabelsStep.propTypes = stepPropTypes;

export default LabelsStep;
