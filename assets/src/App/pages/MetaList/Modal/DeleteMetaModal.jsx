import React from "react";
import PropTypes from 'prop-types';
import {useNavigate} from "react-router-dom";
import DeleteRecordModal from "../../../components/Modal/DeleteRecordModal.jsx";
import useTranslation from "../../../hooks/useTranslation";
import {deleteMeta} from "../../../redux/reducers/deleteMetaSlice";

const DeleteMetaModal = ({id}) => {

    const navigate = useNavigate();

    return (
        <DeleteRecordModal
            title={useTranslation("Delete meta group")}
            message={useTranslation("You are going to delete this meta group. Are you sure?")}
            deleteRecord={() => deleteMeta(id)}
            deletedMessage="Meta group successfully deleted."
            onDeleted={() => navigate('/meta')}
        />
    );
};

DeleteMetaModal.propTypes = {
    id: PropTypes.string.isRequired,
};

export default DeleteMetaModal;
