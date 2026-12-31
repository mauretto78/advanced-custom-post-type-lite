import React from "react";
import PropTypes from 'prop-types';
import useTranslation from "../../../hooks/useTranslation";
import {useDispatch} from "react-redux";
import {deleteBox, unsetActiveBox, unsetActiveElement} from "../../../redux/reducers/metaStateSlice";
import DeleteListItemModal from "./DeleteListItemModal";

const DeleteMetaBoxModal = ({index, boxId, trigger, onAfterDelete}) => {

    const dispatch = useDispatch();

    return (
        <DeleteListItemModal
            title={useTranslation('Confirm deleting meta box')}
            name="boxes"
            trigger={trigger}
            onConfirm={remove => {
                dispatch(deleteBox(boxId));
                dispatch(unsetActiveElement());
                dispatch(unsetActiveBox());
                remove(index);
                onAfterDelete?.();
            }}
        />
    );
};

DeleteMetaBoxModal.propTypes = {
    index:         PropTypes.number.isRequired,
    boxId:         PropTypes.string.isRequired,
    trigger:       PropTypes.element,
    onAfterDelete: PropTypes.func,
};

export default DeleteMetaBoxModal;
