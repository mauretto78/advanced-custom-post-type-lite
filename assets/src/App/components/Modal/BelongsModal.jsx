import Modal from "./index";
import PropTypes from 'prop-types';
import React, {useState} from "react";
import useTranslation from "../../hooks/useTranslation";
import {styleVariants} from "../../constants/styles";
import Alert from "../Alert";
import BelongBadge from "../BelongBadge";
import {metaTypes} from "../../constants/metaTypes";
import {isArray} from "../../utils/objects.jsx";
import {belongShape} from "../../constants/propShapes.jsx";
import {isRTLOrientation} from "../../utils/misc";
import {OPERATOR_CLASSES} from "../Forms/OperatorPill.jsx";

const BELONGS_TO_LABELS = {
    [metaTypes.CUSTOM_POST_TYPE]: "Custom post type",
    [metaTypes.TAXONOMY]:         "Taxonomy",
    [metaTypes.USER]:             "All users",
    [metaTypes.COMMENT]:          "All comments",
    [metaTypes.MEDIA]:            "Attachment",
    PARENT_POST_ID:               "Post parent",
    POST_ID:                      "Post",
    POST_TEMPLATE:                "Post template",
    POST_FORMAT:                  "Post format",
    POST_TAX:                     "Post taxonomy",
    POST_CAT:                     "Post category",
    TERM_ID:                      "Term",
    USER_ID:                      "User"
};

const BelongsModal = ({belongs}) => {

    // manage local state
    const [modalOpen, setModalOpen] = useState(false);

    /**
     *
     * @param belong
     * @return {string|*}
     */
    const belongsTo = (belong) => {

        const b = belong.belongsTo ?? belong.rule;

        return b ? useTranslation(BELONGS_TO_LABELS[b] ?? '') : '';
    };

    /**
     *
     * @param belong
     * @return {*}
     */
    const operator = (belong) => {

        if(!belong.operator){
            return '';
        }

        return (
            <span className={`acpt-pill acpt-pill-operator ${OPERATOR_CLASSES[belong.operator] ?? ''}`}>
                {belong.operator}
            </span>
        );
    };

    /**
     *
     * @param belong
     * @return {*}
     */
    const find = (belong) => {

        const f = belong.find ?? belong.value;

        if(!f || f.length === 0){
            return '';
        }

        const finds = isArray(f) ? f : f.split(",");

        return (
            <div className="i-flex-center flex-wrap s-4">
                {finds.map((find) => (
                    <BelongBadge
                        key={find}
                        belongsTo={belong.belongsTo ?? belong.rule}
                        find={find}
                    />
                ))}
            </div>
        );
    };

    return (
        <React.Fragment>
            <Modal title={useTranslation("Location")} visible={modalOpen} textAlign="left">
                {belongs?.length > 0 ? (
                    <div className="responsive">
                        <table className={`acpt-table spaceless ${isRTLOrientation()}`}>
                            <tbody>
                            {belongs.map((belong, index) => {

                                const isLast = (index === (belongs.length-1));

                                return (
                                    <tr key={belong.id ?? index}>
                                        <td>
                                            {belongsTo(belong)}
                                        </td>
                                        <td>
                                            {operator(belong)}
                                        </td>
                                        <td>
                                            {find(belong)}
                                        </td>
                                        <td>
                                            {!isLast && belong.logic && (
                                                <span className={`acpt-pill acpt-pill-${belong.logic.toLowerCase()}`}>
                                                    {belong.logic}
                                                </span>
                                            )}
                                        </td>
                                    </tr>
                                );
                            })}
                            </tbody>
                        </table>
                    </div>
                ) : (
                    <Alert style={styleVariants.SECONDARY}>
                        {useTranslation("No conditions are present.")}
                    </Alert>
                )}
            </Modal>
            <button
                type="button"
                className="btn-reset"
                onClick={e => {
                    e.preventDefault();
                    setModalOpen(!modalOpen);
                }}
            >
                {useTranslation("Show")}
            </button>
        </React.Fragment>
    );
};

BelongsModal.propTypes = {
    belongs: PropTypes.arrayOf(belongShape).isRequired,
};

export default BelongsModal;