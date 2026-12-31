import React from "react";
import PropTypes from 'prop-types';
import DeleteRecordModal from "../../../components/Modal/DeleteRecordModal.jsx";
import useTranslation from "../../../hooks/useTranslation";
import {deleteWooCommerceProductData} from "../../../redux/reducers/deleteWooCommerceProductDataSlice";

const DeleteWooCommerceProductDataModal = ({id}) => (
    <DeleteRecordModal
        title={useTranslation("Delete WooCommerce product data")}
        message={useTranslation("You are going to delete WooCommerce this product data. Are you sure?")}
        deleteRecord={() => deleteWooCommerceProductData(id)}
        deletedMessage="WooCommerce product data successfully deleted"
    />
);

DeleteWooCommerceProductDataModal.propTypes = {
    id: PropTypes.string.isRequired,
};

export default DeleteWooCommerceProductDataModal;
