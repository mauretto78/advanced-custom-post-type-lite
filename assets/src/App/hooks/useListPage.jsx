import {useEffect, useReducer} from 'react';
import {useDispatch, useSelector} from "react-redux";
import {useParams, useSearchParams} from "react-router-dom";
import {flushCookieMessages} from "../utils/cookies";
import {changeCurrentAdminMenuLink, metaTitle} from "../utils/misc";
import {getPageSize} from "../utils/pagination.jsx";

/**
 * What every admin list page does: fetches the page asked by the URL (number, search and sorting)
 * and sets the title and the current menu item.
 *
 * @param {string} state      name of the Redux state with the records
 * @param {function} fetch    thunk that fetches them
 * @param {object} query      other parameters of the request (they can't change)
 * @param {string[]} filters  names of other URL parameters to send with the request (always the same ones)
 * @param {string} title      already translated
 * @param {string} menuLink   e.g. "#/blocks"
 * @return {{data: object, loading: boolean, page: string|undefined, forceUpdate: function}}
 */
const useListPage = ({state, fetch, query, filters = [], title, menuLink}) => {

    // re-renders the list when an element is hidden or restored
    const [, forceUpdate] = useReducer((x) => x + 1, 0);

    const dispatch = useDispatch();
    const {data, loading} = useSelector(store => store[state]);

    const {page} = useParams();
    const [searchParams] = useSearchParams();
    const perPage = getPageSize();
    const sort = searchParams.get('sort');
    const order = searchParams.get('order');
    const search = searchParams.get('search');
    const filterValues = filters.map(filter => searchParams.get(filter));

    useEffect(() => {
        dispatch(fetch({
            page: page ? page : 1,
            perPage,
            sort,
            order,
            search,
            ...Object.fromEntries(filters.map((filter, index) => [filter, filterValues[index]])),
            ...query,
        })).then(() => {
            flushCookieMessages();
        });
    }, [dispatch, page, perPage, sort, order, search, ...filterValues]);

    useEffect(() => {
        metaTitle(title);
        changeCurrentAdminMenuLink(menuLink);
    }, []);

    return {data, loading, page, forceUpdate};
};

export default useListPage;
