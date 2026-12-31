import React from "react";
import PropTypes from 'prop-types';
import {useDispatch} from "react-redux";
import useTranslation from "../../../hooks/useTranslation";
import {deleteOption} from "../../../redux/reducers/metaStateSlice";
import {DeleteFieldListItemModal} from "./DeleteListItemModal";

const DeleteMetaOptionModal = ({boxId, fieldId, optionId, optionIndex, parentFieldId, trigger}) => {

    const dispatch = useDispatch();

    return (
        <DeleteFieldListItemModal
            title={useTranslation('Confirm deleting option')}
            boxId={boxId}
            fieldId={fieldId}
            list="options"
            onConfirm={remove => {
                dispatch(deleteOption({boxId, fieldId, parentFieldId, optionId}));
                remove(optionIndex);
            }}
            trigger={trigger}
        />
    );
};

DeleteMetaOptionModal.propTypes = {
    boxId: PropTypes.string.isRequired,
    fieldId: PropTypes.string.isRequired,
    optionId: PropTypes.string.isRequired,
    optionIndex: PropTypes.number.isRequired,
    parentFieldId: PropTypes.string,
    trigger: PropTypes.element,
};

export default DeleteMetaOptionModal;
