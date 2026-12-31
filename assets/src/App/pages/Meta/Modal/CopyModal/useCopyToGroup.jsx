import {useDispatch} from "react-redux";
import {useParams} from "react-router-dom";
import {useFormContext} from "react-hook-form";
import {toast} from "react-hot-toast";
import {wpAjaxRequest} from "../../../../utils/ajax";
import {fetchMeta} from "../../../../redux/reducers/fetchMetaSlice";
import {hydrateState} from "../../../../redux/reducers/metaStateSlice";
import {hydrateFormBoxes} from "../../../../utils/flattenFields.jsx";
import {fillMetaGroupForm} from "../../../../utils/metaGroupForm.jsx";

/**
 * Returns the function that sends a copy request. When the copied element belongs to the
 * group open in the editor, the group is loaded again afterwards.
 *
 * @param {object} args
 * @param {string} args.action      AJAX action
 * @param {string} args.groupId     group of the copied element
 * @param {function} args.onSuccess
 * @param {function} args.onError   receives a network error
 * @return {function(object): void}
 */
const useCopyToGroup = ({action, groupId, onSuccess, onError}) => {

    const dispatch = useDispatch();
    const {id} = useParams();
    const {setValue} = useFormContext();

    const reloadGroup = () => {
        dispatch(fetchMeta({id}))
            .then(({payload}) => {
                dispatch(hydrateState(payload));
                fillMetaGroupForm(setValue, id, payload, payload.boxes && hydrateFormBoxes(payload.boxes));
            })
            .catch(onError);
    };

    return (data) => {
        wpAjaxRequest(action, data)
            .then(res => {
                if(!res.success){
                    toast.error(res.error);
                    return;
                }

                onSuccess();

                if(id === groupId){
                    reloadGroup();
                }
            })
            .catch(onError);
    };
};

export default useCopyToGroup;
