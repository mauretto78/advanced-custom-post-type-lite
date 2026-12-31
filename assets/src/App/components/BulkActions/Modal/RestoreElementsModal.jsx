import React, {useReducer, useState} from "react";
import PropTypes from 'prop-types';
import Modal from "../../../components/Modal";
import useTranslation from "../../../hooks/useTranslation";
import {hiddenElements, restoreHiddenElement} from "../../../utils/localStorage";
import {metaTypes} from "../../../constants/metaTypes";
import {isRTLOrientation} from "../../../utils/misc";

const RestoreElementsModal = ({belongsTo}) => {
    const hiddenElms = hiddenElements(belongsTo);

    // mange local state
    const [modalOpen, setModalOpen] = useState(false);

    // re-render component
    const [_, forceUpdate] = useReducer((x) => x + 1, 0);

    /**
     * Get element label
     *
     * @param elm
     * @return {*}
     */
    const getElement = (elm) => {
        const elements = document.globals.globals.find[belongsTo];

        if(!elements){
            return;
        }

        const labelBy = (key) => {
            const matches = elements.filter(el => el[key] === elm);

            return matches.length === 1 ? matches[0].label : undefined;
        };

        switch (belongsTo) {
        case "woo_product_data":
        case metaTypes.META:
            return labelBy('value');
        default:
            return elm;
        }
    };

    if(hiddenElms.length === 0){
        return null;
    }

    return (
        <React.Fragment>
            <Modal
                title={useTranslation('Restore elements')}
                visible={modalOpen}
                buttons={[]}
            >
                <table className={`acpt-table with-border ${isRTLOrientation()}`}>
                    <thead>
                        <tr>
                            <th>
                                {useTranslation('Name')}
                            </th>
                            <th>
                                {useTranslation('Action')}
                            </th>
                        </tr>
                    </thead>
                    <tbody>
                        {hiddenElms.map((elm) => (
                            <tr key={elm}>
                                <td>
                                    {getElement(elm)}
                                </td>
                                <td>
                                    <button
                                        type="button"
                                        className="btn-reset"
                                        onClick={e => {
                                            e.preventDefault();
                                            restoreHiddenElement(elm, belongsTo);
                                            forceUpdate();

                                            document.dispatchEvent(new Event('restoredElement'));
                                        }}
                                    >
                                        {useTranslation("Restore")}
                                    </button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </Modal>
            <div className="flex s-8 mb-24">
                <span>
                    {hiddenElms.length} {useTranslation("hidden elements")}
                </span>
                <button
                    type="button"
                    className="btn-reset"
                    onClick={e => {
                        e.preventDefault();
                        setModalOpen(!modalOpen);
                    }}
                >
                    {useTranslation("Restore elements")}
                </button>
            </div>
        </React.Fragment>
    );
};

RestoreElementsModal.propTypes = {
    belongsTo: PropTypes.string.isRequired,
};

export default RestoreElementsModal;