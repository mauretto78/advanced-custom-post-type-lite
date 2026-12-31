import React, {useEffect, useState} from "react";
import PropTypes from 'prop-types';
import {toast} from "react-hot-toast";
import Modal from "./index";
import Alert from "../Alert";
import Button from "../Button";
import {styleVariants} from "../../constants/styles";
import useTranslation from "../../hooks/useTranslation";
import {wpAjaxRequest} from "../../utils/ajax";
import {setCookieMessage} from "../../utils/cookies";
import {refreshPage, isRTLOrientation} from "../../utils/misc";

/**
 * A button that opens the list of what is registered outside ACPT (post types or taxonomies), to import the selected ones.
 *
 * @param {string} title          also the text of the button
 * @param {string} emptyMessage
 * @param {string} fetchAction    AJAX action that returns the list
 * @param {string} syncAction     AJAX action that imports the selected ones
 * @param {string} selectionKey   name of their list in its data
 * @param {string} syncedMessage  shown after the reload
 */
const SyncModal = ({title, emptyMessage, fetchAction, syncAction, selectionKey, syncedMessage}) => {

    // manage local state
    const [modalOpen, setModalOpen] = useState(false);
    const [items, setItems] = useState([]);
    const [fetching, setFetching] = useState(false);
    const [selected, setSelected] = useState([]);

    useEffect(() => {
        if(modalOpen){
            setFetching(true);
            wpAjaxRequest(fetchAction, {})
                .then(res => {
                    setItems(res);
                    setFetching(false);
                })
                .catch(err => {
                    console.error(err.message);
                    setFetching(false);
                })
            ;
        }
    }, [modalOpen]);

    const handleSync = () => {
        wpAjaxRequest(syncAction, {[selectionKey]: selected})
            .then(res => {
                if(res.success){
                    setCookieMessage(syncedMessage);
                    refreshPage();
                }

                if(res.error){
                    toast.error(res.error);
                }

                setModalOpen(!modalOpen);
            })
            .catch(err => {
                console.error(err.message);
            })
        ;
    };

    const handleSelect = (name, checked) => {
        setSelected(selected => checked ? [...selected, name] : selected.filter(item => item !== name));
    };

    const renderList = () => {
        if(fetching){
            return <div>Loading...</div>;
        }

        if(!items?.length){
            return (
                <Alert style={styleVariants.SECONDARY}>
                    {emptyMessage}
                </Alert>
            );
        }

        return (
            <div className="responsive">
                <table className={`acpt-table spaceless ${isRTLOrientation()}`}>
                    <tbody>
                    {items.map(({name, label}) => (
                        <tr key={name}>
                            <td>
                                <label className="checkbox" htmlFor={`select_${name}`}>
                                    <input
                                        name={`select_${name}`}
                                        defaultChecked={false}
                                        type="checkbox"
                                        id={`select_${name}`}
                                        onChange={e => handleSelect(name, e.target.checked)}
                                    />
                                    <span>{label}</span>
                                </label>
                            </td>
                        </tr>
                    ))}
                    </tbody>
                </table>
            </div>
        );
    };

    const buttons = [
        <Button
            style={styleVariants.PRIMARY}
            size="sm"
            icon="bx:refresh"
            disabled={selected.length === 0}
            onClick={handleSync}
        >
            {useTranslation("Sync")}
        </Button>,
        <Button
            style={styleVariants.OUTLINED_SECONDARY}
            size="sm"
            icon="bx:arrow-back"
            onClick={() => setModalOpen(!modalOpen)}
        >
            {useTranslation("Return back to list")}
        </Button>,
    ];

    return (
        <React.Fragment>
            <Modal title={title} buttons={buttons} visible={modalOpen}>
                {renderList()}
            </Modal>
            <Button
                type="button"
                style={styleVariants.OUTLINED_PRIMARY}
                size="sm"
                icon="bx:refresh"
                onClick={e => {
                    e.preventDefault();
                    setModalOpen(!modalOpen);
                }}
            >
                {title}
            </Button>
        </React.Fragment>
    );
};

SyncModal.propTypes = {
    title: PropTypes.string.isRequired,
    emptyMessage: PropTypes.string.isRequired,
    fetchAction: PropTypes.string.isRequired,
    syncAction: PropTypes.string.isRequired,
    selectionKey: PropTypes.string.isRequired,
    syncedMessage: PropTypes.string.isRequired,
};

export default SyncModal;
