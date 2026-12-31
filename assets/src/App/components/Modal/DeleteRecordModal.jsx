import React from "react";
import PropTypes from 'prop-types';
import {useDispatch} from "react-redux";
import {useFormContext} from "react-hook-form";
import {toast} from "react-hot-toast";
import DeleteModal from "./DeleteModal";
import {setCookieMessage} from "../../utils/cookies";
import {getErrorMessage, getPayloadError} from "../../utils/errors";
import {refreshPage} from "../../utils/misc";

/**
 * "Delete" in the menu of an admin list: deletes the record and reloads the page, where the message is shown.
 *
 * @param {string} title
 * @param {string} message            the question
 * @param {function} deleteRecord     returns the action to dispatch
 * @param {string} deletedMessage
 * @param {function} onDeleted        runs before the reload
 * @param {React.ReactNode} children  shown below the question
 */
const DeleteRecordModal = ({title, message, deleteRecord, deletedMessage, onDeleted, children}) => {

    // the selected rows of the list
    const {reset} = useFormContext();
    const dispatch = useDispatch();

    const handleDelete = () => {
        dispatch(deleteRecord())
            .then(({payload}) => {
                if(payload.success){
                    reset();
                    onDeleted?.();
                    setCookieMessage(deletedMessage);
                    refreshPage();
                } else {
                    toast.error(getPayloadError(payload));
                }
            })
            .catch(err => {
                toast.error(getErrorMessage(err));
            });
    };

    return (
        <DeleteModal
            title={title}
            onConfirm={handleDelete}
            onCancel={() => {}}
        >
            <div>{message}</div>
            {children}
        </DeleteModal>
    );
};

DeleteRecordModal.propTypes = {
    title: PropTypes.string.isRequired,
    message: PropTypes.string.isRequired,
    deleteRecord: PropTypes.func.isRequired,
    deletedMessage: PropTypes.string.isRequired,
    onDeleted: PropTypes.func,
    children: PropTypes.node,
};

export default DeleteRecordModal;
