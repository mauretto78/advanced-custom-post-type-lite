import React from "react";
import PropTypes from 'prop-types';
import Alert from "../../../components/Alert";
import DeleteRecordModal from "../../../components/Modal/DeleteRecordModal.jsx";
import {styleVariants} from "../../../constants/styles";
import useTranslation from "../../../hooks/useTranslation";
import {deleteCustomPostType} from "../../../redux/reducers/deleteCustomPostTypeSlice";
import {filterByLabel} from "../../../utils/objects";

const DeleteCustomPostTypeModal = ({postType}) => {

    const deletePosts = filterByLabel(document.globals.settings, 'key', 'delete_posts').value;

    return (
        <DeleteRecordModal
            title={useTranslation("Delete custom post type")}
            message={useTranslation("You are going to delete this custom post type. Are you sure?")}
            deleteRecord={() => deleteCustomPostType({postType, mode: 'all'})}
            deletedMessage="Custom post type successfully deleted."
        >
            {deletePosts !== 0 && (
                <div className="mt-24">
                    <Alert style={styleVariants.WARNING}>
                        {useTranslation("WARNING: This action will delete all posts and metadata for this post type. The action is irreversible.")}
                    </Alert>
                </div>
            )}
        </DeleteRecordModal>
    );
};

DeleteCustomPostTypeModal.propTypes = {
    postType: PropTypes.string.isRequired,
};

export default DeleteCustomPostTypeModal;
