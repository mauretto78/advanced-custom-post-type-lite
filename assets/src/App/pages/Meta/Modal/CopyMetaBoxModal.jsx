import React, {useEffect, useState} from "react";
import PropTypes from 'prop-types';
import Modal from "../../../components/Modal";
import useTranslation from "../../../hooks/useTranslation";
import {primaryColor} from "../../../utils/colors.jsx";
import {wpAjaxRequest} from "../../../utils/ajax";
import {useFormContext} from "react-hook-form";
import {setCookieMessage} from "../../../utils/cookies.jsx";
import {metaBoxProps} from "../../../props/metaProps.js";
import {CopyConfirm, CopyGroupSelect, CopyTrigger, openOnClick} from "./CopyModal";
import useCopyToGroup from "./CopyModal/useCopyToGroup";

const CopyMetaBoxModal = ({box}) => {

    const { getValues } = useFormContext();

    // manage local state
    const [modalOpen, setModalOpen] = useState(false);
    const [group, setGroup] = useState(null);
    const [boxes, setBoxes] = useState([]);
    const [deleteBox, setDeleteBox] = useState(false);
    const [position, setPosition] = useState(null);

    const copyBox = useCopyToGroup({
        action: 'copyMetaBoxAction',
        groupId: box.groupId,
        onSuccess: () => {
            setCookieMessage(`${useTranslation("Meta box was successfully copied")}.`);
            setModalOpen(false);
        },
        onError: err => console.error(err),
    });

    // reset state on open modal
    useEffect(() => {
        setGroup(null);
        setDeleteBox(false);
    }, [modalOpen]);

    const handleGroupChange = (groupId) => {
        setGroup(groupId);

        if(groupId === box.groupId){
            setBoxes(getValues()?.boxes);
            return;
        }

        wpAjaxRequest('fetchMetaAction', {id: groupId})
            .then(res => setBoxes(res.boxes))
            .catch(err => console.error(err));
    };

    return (
        <React.Fragment>
            <Modal
                title={useTranslation('Copy this meta box')}
                visible={modalOpen}
                buttons={[]}
            >
                <div className="flex-column s-24">
                    <CopyGroupSelect onChange={handleGroupChange} />
                    {group && group !== 'Select' && (
                        <CopyConfirm
                            // no id: the chosen position survives a change of group, as `position` does
                            siblings={boxes.map(({label, name}) => ({label, name}))}
                            onPositionChange={setPosition}
                            deleteId="deleteBox"
                            deleteLabel={useTranslation("Delete the meta box after copying")}
                            isDelete={deleteBox}
                            onDeleteChange={setDeleteBox}
                            onSubmit={() => copyBox({boxId: box.id, targetGroupId: group, delete: deleteBox, position})}
                        />
                    )}
                </div>
            </Modal>
            <CopyTrigger
                width={18}
                color={primaryColor()}
                onClick={openOnClick(() => setModalOpen(!modalOpen))}
            />
        </React.Fragment>
    );
};

CopyMetaBoxModal.propTypes = {
    box: PropTypes.shape(metaBoxProps).isRequired,
};

export default CopyMetaBoxModal;
