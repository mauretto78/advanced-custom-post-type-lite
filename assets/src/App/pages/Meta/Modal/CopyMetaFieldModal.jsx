import React, {useEffect, useState} from "react";
import PropTypes from 'prop-types';
import Modal from "../../../components/Modal";
import useTranslation from "../../../hooks/useTranslation";
import {wpAjaxRequest} from "../../../utils/ajax";
import {toast} from "react-hot-toast";
import {isNestableField} from "../../../utils/fields";
import {metaFieldProps} from "../../../props/metaProps.js";
import {CopyConfirm, CopyGroupSelect, CopySelect, CopyTrigger, openOnClick, toOptions} from "./CopyModal";
import useCopyToGroup from "./CopyModal/useCopyToGroup";

const NO_TARGET = {type: null, id: null};

const CopyMetaFieldModal = ({field}) => {

    // manage local state
    const [modalOpen, setModalOpen] = useState(false);
    const [boxes, setBoxes] = useState([]);
    const [fields, setFields] = useState([]);
    const [nestedFields, setNestedFields] = useState([]);
    const [blocks, setBlocks] = useState([]);
    const [target, setTarget] = useState(NO_TARGET);
    const [deleteField, setDeleteField] = useState(false);
    const [position, setPosition] = useState(null);

    const copyField = useCopyToGroup({
        action: 'copyMetaFieldAction',
        groupId: field.groupId,
        onSuccess: () => {
            // The modal closes in place, so a cookie message would only
            // surface on the next navigation -- toast immediately instead.
            toast.success(`${useTranslation("Meta field was successfully copied")}.`);
            setModalOpen(false);
        },
        onError: () => {
            toast.error(useTranslation("Something went wrong, please retry."));
        },
    });

    const resetSelection = () => {
        setBoxes([]);
        setFields([]);
        setNestedFields([]);
        setBlocks([]);
        setTarget(NO_TARGET);
        setPosition(null);
        setDeleteField(false);
    };

    // reset state on open modal
    useEffect(resetSelection, [modalOpen]);

    const handleGroupChange = (id) => {
        resetSelection();

        wpAjaxRequest('fetchMetaAction', {id})
            .then(res => setBoxes(res.boxes))
            .catch(err => console.error(err));
    };

    const handleBoxChange = (boxId) => {
        setBlocks([]);
        setTarget({type: "box", id: boxId});

        const boxFields = boxes.find(b => b.id === boxId).fields;

        setFields(boxFields);
        setNestedFields((boxFields ?? []).filter(f => isNestableField(f.type)));
    };

    const handleFieldChange = (fieldId) => {
        setTarget({type: "field", id: fieldId});

        const fieldBlocks = nestedFields.find(f => f.id === fieldId).blocks;

        if(fieldBlocks?.length > 0){
            setBlocks(fieldBlocks);
        }
    };

    const handleBlockChange = (blockId) => setTarget({type: "block", id: blockId});

    return (
        <React.Fragment>
            <Modal
                title={useTranslation('Copy this meta field')}
                visible={modalOpen}
                setVisible={setModalOpen}
                buttons={[]}
            >
                <div className="flex-column s-24">
                    <CopyGroupSelect onChange={handleGroupChange} />
                    {boxes?.length > 0 && (
                        <CopySelect
                            id="box"
                            label={useTranslation("Meta box")}
                            options={toOptions(boxes)}
                            onChange={handleBoxChange}
                        />
                    )}
                    {nestedFields.length > 0 && (
                        <CopySelect
                            id="field"
                            label={useTranslation("Meta field")}
                            options={toOptions(nestedFields)}
                            onChange={handleFieldChange}
                        />
                    )}
                    {blocks.length > 0 && (
                        <CopySelect
                            id="block"
                            label={useTranslation("Meta block")}
                            options={toOptions(blocks)}
                            onChange={handleBlockChange}
                        />
                    )}
                    {target.id && (
                        <CopyConfirm
                            siblings={fields}
                            onPositionChange={setPosition}
                            deleteId="deleteField"
                            deleteLabel={useTranslation("Delete the meta field after copying")}
                            isDelete={deleteField}
                            onDeleteChange={setDeleteField}
                            onSubmit={() => copyField({
                                fieldId: field.id,
                                targetEntityType: target.type,
                                targetEntityId: target.id,
                                delete: deleteField,
                                position
                            })}
                        />
                    )}
                </div>
            </Modal>
            <CopyTrigger onClick={openOnClick(() => setModalOpen(!modalOpen))} />
        </React.Fragment>
    );
};

CopyMetaFieldModal.propTypes = {
    field: PropTypes.shape(metaFieldProps).isRequired,
};

export default CopyMetaFieldModal;
