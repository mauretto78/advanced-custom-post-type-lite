import React from "react";
import PropTypes from 'prop-types';
import {useSelector} from "react-redux";
import {useFieldArray, useFormContext} from "react-hook-form";
import useTranslation from "../../../hooks/useTranslation";
import DeleteModal from "../../../components/Modal/DeleteModal";
import {getFormId} from "../../../utils/fields";

/**
 * Asks to confirm before deleting an item of a list in the form (boxes, options, rules, ...).
 *
 * `onConfirm` receives the `remove(index)` function of the list, to call next to the
 * dispatch that deletes the same item from the Redux state.
 */
const DeleteListItemModal = ({title, name, onConfirm, trigger, testId}) => {

    const { control } = useFormContext();
    const { remove } = useFieldArray({control, name});

    return (
        <DeleteModal
            testId={testId}
            title={title}
            trigger={trigger}
            onConfirm={() => onConfirm(remove)}
            onCancel={() => {}}
        >
            {useTranslation("Are you sure?")}
        </DeleteModal>
    );
};

DeleteListItemModal.propTypes = {
    title:     PropTypes.string.isRequired,
    name:      PropTypes.string.isRequired,
    onConfirm: PropTypes.func.isRequired,
    trigger:   PropTypes.element,
    testId:    PropTypes.string,
};

/**
 * The same for a list of a field: `list` is "options", "validationRules", ...
 */
export const DeleteFieldListItemModal = ({boxId, fieldId, list, ...props}) => {

    const {group} = useSelector(state => state.metaState);

    return <DeleteListItemModal name={`${getFormId(group.boxes, boxId, fieldId)}.${list}`} {...props} />;
};

DeleteFieldListItemModal.propTypes = {
    boxId:   PropTypes.string.isRequired,
    fieldId: PropTypes.string.isRequired,
    list:    PropTypes.string.isRequired,
};

export default DeleteListItemModal;
