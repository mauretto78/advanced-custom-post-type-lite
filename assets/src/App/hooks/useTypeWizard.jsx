import {useEffect, useState} from 'react';
import {useDispatch, useSelector} from "react-redux";
import {useNavigate, useParams} from "react-router-dom";
import {toast} from "react-hot-toast";
import useTranslation from "./useTranslation";
import {setCookieMessage} from "../utils/cookies";
import {getErrorMessage, getPayloadError} from "../utils/errors";
import {changeCurrentAdminMenuLink, metaTitle} from "../utils/misc";
import {scrollToTop} from "../utils/scroll";

/**
 * State of the post type and taxonomy wizards: Basic, Labels and Settings. The values of each
 * step are stored under its number, and everything is saved once there are all three.
 *
 * @param {string|undefined} slug   what is being edited, undefined for a new one
 * @param {string[]} nativeSlugs    can't be edited: back to the first page
 * @param {string} state            name of the Redux state with the record
 * @param {function} fetch          thunk that fetches the record
 * @param {object} query            its argument
 * @param {function} toBasicValues  the values of the first step, from the record
 * @param {function} save           thunk that saves the steps
 * @param {string} savedMessage     shown on the list after saving
 * @param {{label: string, link: string}} list  the page with the list
 * @param {{title: string, metaTitle: string, menuLink: string}} creation  the page of a new one
 * @return {{loading: boolean, fetchError: boolean, stepProps: object}} `stepProps` goes to every step
 */
const useTypeWizard = ({slug, nativeSlugs, state, fetch, query, toBasicValues, save, savedMessage, list, creation}) => {

    const dispatch = useDispatch();
    const navigate = useNavigate();
    const {loading} = useSelector(store => store[state]);

    const {step} = useParams();
    const [edit, setEdit] = useState(false);
    const [fetchError, setFetchError] = useState(false);
    const [formValues, setFormValues] = useState({});

    const headings = [
        {
            title: useTranslation("Basic"),
            description: useTranslation("Minimum configuration")
        },
        {
            title: useTranslation("Labels"),
            description: useTranslation("Additional labels")
        },
        {
            title: useTranslation("Settings"),
            description: useTranslation("Other settings")
        }
    ];

    const [stepActive, setStepActive] = useState(step ? Math.min(Math.max(parseInt(step), 0), headings.length - 1) : 0);

    if(nativeSlugs.includes(slug)){
        navigate('/');
    }

    useEffect(() => {
        if(!slug){
            metaTitle(creation.metaTitle);

            if(creation.menuLink){
                changeCurrentAdminMenuLink(creation.menuLink);
            }

            return;
        }

        setEdit(true);
        dispatch(fetch(query))
            .then(res => {
                if(res.payload?.length !== 1){
                    setFetchError(true);

                    return;
                }

                const [record] = res.payload;

                setFormValues({
                    1: toBasicValues(record),
                    2: record.labels,
                    3: record.settings,
                });

                metaTitle(`${useTranslation("Edit")} ${record.singular}`);
            })
            .catch(err => {
                setFetchError(true);
                console.error(err);
            })
        ;
    }, []);

    const handleSubmit = (data, index) => {

        const updatedValues = {...formValues, [index]: data};
        setFormValues(updatedValues);
        scrollToTop();

        if(Object.keys(updatedValues).length !== headings.length){
            return;
        }

        dispatch(save(updatedValues))
            .then(({payload}) => {
                if(payload.success){
                    setCookieMessage(savedMessage);
                    navigate(list.link);
                } else {
                    toast.error(getPayloadError(payload));
                }
            })
            .catch(err => {
                toast.error(getErrorMessage(err));
            })
        ;
    };

    const title = slug && formValues[1] ? `${useTranslation("Edit")} ${formValues[1].singular_label}` : creation.title;

    return {
        loading: edit && loading,
        fetchError,
        stepProps: {
            edit,
            title,
            headings,
            crumbs: [list, {label: title}],
            stepActive,
            setStepActive,
            handleSubmit,
            formValues,
            setFormValues,
        },
    };
};

export default useTypeWizard;
