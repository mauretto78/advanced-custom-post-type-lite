import React from "react";
import SyncModal from "../../../components/Modal/SyncModal.jsx";
import useTranslation from "../../../hooks/useTranslation";

const SyncPostsModal = () => (
    <SyncModal
        title={useTranslation("Sync with post types")}
        emptyMessage={useTranslation("No custom post type found.")}
        fetchAction="fetchPostTypesAction"
        syncAction="syncPostsAction"
        selectionKey="postTypes"
        syncedMessage="Successfully post sync."
    />
);

export default SyncPostsModal;
