import React from 'react';
import PropTypes from 'prop-types';
import {toast} from "react-hot-toast";
import Card from "./index.jsx";
import CardRow from "./CardRow.jsx";
import useTranslation from "../../hooks/useTranslation";
import {wpAjaxRequest} from "../../utils/ajax";
import {setCookieMessage} from "../../utils/cookies";
import {refreshPage} from "../../utils/misc";

/**
 * The labels of a post type or taxonomy, with the button that generates them again.
 *
 * @param {object[]} labels          `postLabels` or `taxonomyLabels`
 * @param {object} values            by id of the label
 * @param {string} regenerateAction  name of the AJAX action
 * @param {object} regenerateData
 */
const LabelsCard = ({labels, values, regenerateAction, regenerateData}) => {

    const handleRegenerate = () => {
        wpAjaxRequest(regenerateAction, regenerateData)
            .then(res => {
                if(res.success) {
                    setCookieMessage("Labels successfully regenerated");
                    refreshPage(50);
                }

                if(res.error){
                    toast.error(res.error);
                }
            })
            .catch(err => {
                console.error(err.message);
            })
        ;
    };

    return (
        <Card>
            <div className="acpt-card-row">
                <span className="label">
                    <button
                        type="button"
                        className="btn-reset"
                        style={{fontWeight: "normal"}}
                        onClick={e => {
                            e.preventDefault();
                            handleRegenerate();
                        }}
                    >
                        {useTranslation("Regenerate")}
                    </button>
                </span>
                <span className="value" />
            </div>
            {labels.map(({id, label}) => (
                <CardRow key={id} label={label} value={values[id]} />
            ))}
        </Card>
    );
};

LabelsCard.propTypes = {
    labels: PropTypes.arrayOf(PropTypes.shape({
        id: PropTypes.string.isRequired,
        label: PropTypes.string.isRequired,
    })).isRequired,
    values: PropTypes.object,
    regenerateAction: PropTypes.string.isRequired,
    regenerateData: PropTypes.object.isRequired,
};

export default LabelsCard;
