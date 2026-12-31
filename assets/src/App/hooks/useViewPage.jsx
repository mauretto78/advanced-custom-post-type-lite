import {useEffect, useState} from 'react';
import {useDispatch, useSelector} from "react-redux";
import useTranslation from "./useTranslation";
import {flushCookieMessages} from "../utils/cookies";
import {metaTitle} from "../utils/misc";

/**
 * Fetches the post type or taxonomy of a view page, and sets the title of the page.
 *
 * @param {string} state    name of the Redux state with the record
 * @param {function} fetch  thunk that fetches it
 * @param {object} query    its argument, e.g. {postType: "movie"}
 * @return {{record: object|undefined, loading: boolean, fetchError: boolean}}
 */
const useViewPage = ({state, fetch, query}) => {

    const dispatch = useDispatch();
    const {data, loading} = useSelector(store => store[state]);
    const [fetchError, setFetchError] = useState(false);

    useEffect(() => {
        dispatch(fetch(query))
            .then(res => {
                if(res.payload.length !== 1){
                    setFetchError(true);
                }

                metaTitle(`${res.payload[0].singular}: ${useTranslation("global settings")}`);
                flushCookieMessages();
            })
            .catch(err => {
                setFetchError(true);
                console.error(err);
            })
        ;
    }, Object.values(query));

    return {record: data?.[0], loading, fetchError};
};

export default useViewPage;
