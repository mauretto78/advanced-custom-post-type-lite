import {toast} from "react-hot-toast";
import useTranslation from "../hooks/useTranslation";
import {wpAjaxRequest} from "./ajax";
import {setCookieMessage} from "./cookies";
import {hideElement} from "./localStorage";
import {refreshPage} from "./misc";
import {scrollToTop} from "./scroll";

/**
 * Runs an action on the records of an admin list, then reloads the page. The message is shown after the reload.
 *
 * @param {string} action   name of the AJAX action
 * @param {object} data
 * @param {string} message  shown on success
 * @return {Promise<void>}
 */
export const runListAction = (action, data, message) => (
    wpAjaxRequest(action, data)
        .then(res => {
            if(res.success === true){
                setCookieMessage(message);
                scrollToTop();
                refreshPage();
            } else {
                toast.error(res.error);
            }
        })
        .catch(err => {
            console.error(err);
            toast.error(useTranslation("Unknown error, please retry later"));
        })
);

export const duplicateRecord = (belongsTo, id, message) => (
    runListAction('duplicateAction', {belongsTo, find: id}, message)
);

/**
 * Hides a record from its admin list, in this browser only
 */
export const hideRecord = (id, belongsTo) => {
    hideElement(id, belongsTo);
    document.dispatchEvent(new Event('hideElement'));
};
