import React, {useState} from "react";
import PropTypes from 'prop-types';
import Modal from "./index";

/**
 * A text button that opens a modal. The other props go to the modal.
 *
 * @param {function} onToggle receives the new state of the modal, at every click on the button
 */
const ModalButton = ({label, onToggle, children, ...modalProps}) => {

    const [modalOpen, setModalOpen] = useState(false);

    return (
        <React.Fragment>
            <Modal visible={modalOpen} {...modalProps}>
                {children}
            </Modal>
            <button
                type="button"
                className="btn-reset"
                onClick={e => {
                    e.preventDefault();
                    setModalOpen(!modalOpen);
                    onToggle?.(!modalOpen);
                }}
            >
                {label}
            </button>
        </React.Fragment>
    );
};

ModalButton.propTypes = {
    label: PropTypes.string.isRequired,
    onToggle: PropTypes.func,
    children: PropTypes.node,
};

export default ModalButton;
