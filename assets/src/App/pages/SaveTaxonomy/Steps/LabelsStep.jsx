import React from 'react';
import {stepPropTypes} from "../../../components/Steps/StepForm.jsx";
import TypeLabelsStep from "../../../components/Steps/TypeLabelsStep.jsx";
import {taxonomyLabels} from "../../../constants/taxonomyLabels";
import useTranslation from "../../../hooks/useTranslation";

const defaultLabels = ({singular_label: singular, plural_label: plural}) => ({
    name: plural,
    singular_name: singular,
    search_items: useTranslation("Search {{r}}", {r: plural}),
    popular_items: useTranslation("Popular {{r}}", {r: plural}),
    all_items: useTranslation("All {{r}}", {r: plural}),
    parent_item: useTranslation("Parent {{r}}", {r: singular}),
    parent_item_colon: useTranslation("Parent item"),
    edit_item: useTranslation("Edit"),
    view_item: useTranslation("View"),
    update_item: useTranslation("Update {{r}}", {r: singular}),
    add_new_item: useTranslation("Add new {{r}}", {r: singular}),
    new_item_name: useTranslation("New {{r}}", {r: singular}),
    separate_items_with_commas: useTranslation("Separate {{r}} with commas", {r: plural}),
    add_or_remove_items: useTranslation("Add or remove {{r}}", {r: plural}),
    choose_from_most_used: useTranslation("Choose from most used {{r}}", {r: singular}),
    not_found: useTranslation("No {{r}} found", {r: singular}),
    no_terms: useTranslation("No {{r}}", {r: plural}),
    filter_by_item: useTranslation("Filter by {{r}}", {r: singular}),
    items_list_navigation: useTranslation("Navigation list {{r}}", {r: plural}),
    items_list: useTranslation("List {{r}}", {r: plural}),
    most_used: useTranslation("Most used {{r}}", {r: plural}),
    back_to_items: useTranslation("Back to {{r}}", {r: plural}),
});

const LabelsStep = (props) => (
    <TypeLabelsStep {...props} labels={taxonomyLabels} defaultLabels={defaultLabels} />
);

LabelsStep.propTypes = stepPropTypes;

export default LabelsStep;
