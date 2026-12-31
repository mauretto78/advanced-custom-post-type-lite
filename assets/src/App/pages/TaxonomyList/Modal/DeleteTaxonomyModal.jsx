import React from "react";
import PropTypes from 'prop-types';
import DeleteRecordModal from "../../../components/Modal/DeleteRecordModal.jsx";
import useTranslation from "../../../hooks/useTranslation";
import {deleteTaxonomy} from "../../../redux/reducers/deleteTaxonomySlice";

const DeleteTaxonomyModal = ({taxonomy}) => (
    <DeleteRecordModal
        title={useTranslation("Delete Taxonomy")}
        message={useTranslation("You are going to delete this taxonomy. Are you sure?")}
        deleteRecord={() => deleteTaxonomy(taxonomy)}
        deletedMessage="Taxonomy successfully deleted."
    />
);

DeleteTaxonomyModal.propTypes = {
    taxonomy: PropTypes.string.isRequired,
};

export default DeleteTaxonomyModal;
