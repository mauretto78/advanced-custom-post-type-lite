import React from "react";
import SyncModal from "../../../components/Modal/SyncModal.jsx";
import useTranslation from "../../../hooks/useTranslation";

const SyncTaxonomiesModal = () => (
    <SyncModal
        title={useTranslation("Sync with taxonomies")}
        emptyMessage={useTranslation("No taxonomy found.")}
        fetchAction="fetchRegisteredTaxonomiesAction"
        syncAction="syncTaxonomiesAction"
        selectionKey="taxonomies"
        syncedMessage="Successfully taxonomy sync."
    />
);

export default SyncTaxonomiesModal;
