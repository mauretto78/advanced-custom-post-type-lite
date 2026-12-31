import React from 'react';
import PropTypes from 'prop-types';
import {useDispatch} from "react-redux";
import {useParams} from "react-router-dom";
import {toast} from "react-hot-toast";
import {getPayloadError} from "../../utils/errors";
import ElementTypeBadge from "../ElementTypeBadge";
import Pagination from "../Pagination";
import Tooltip from "../Tooltip";
import useTranslation from "../../hooks/useTranslation";
import {isRTLOrientation} from "../../utils/misc";
import {getPageSize} from "../../utils/pagination.jsx";

/**
 * The post types that can be associated to a taxonomy, or the taxonomies to a post type: a checkbox for each.
 *
 * @param {object} list              {count, records}, as fetched
 * @param {string} nameKey           key of the name of a record
 * @param {React.ReactNode} nameHeader
 * @param {string} target            name of what they are associated to
 * @param {object[]} associated      the records already associated
 * @param {function} associate       returns the action to dispatch when a checkbox changes, from {id, checked}
 * @param {string} associatedMessage
 * @param {string} baseLink          of the pagination
 */
const AssociationTable = ({list, nameKey, nameHeader, target, associated, associate, associatedMessage, baseLink, testId}) => {

    const dispatch = useDispatch();
    const {page} = useParams();
    const {records, count} = list;

    const handleChange = (id, checked) => {
        dispatch(associate({id, checked}))
            .then(({payload}) => {
                if(payload.success){
                    toast.success(associatedMessage);
                }

                if(payload.error){
                    toast.error(getPayloadError(payload));
                }
            })
            .catch(err => console.error(err))
        ;
    };

    return (
        <div className="responsive with-shadow b-rounded">
            <table data-testid={testId} className={`acpt-table rounded ${isRTLOrientation()}`}>
                <thead>
                    <tr>
                        <th>
                            {nameHeader}
                        </th>
                        <th>
                            {useTranslation("Type")}
                        </th>
                        <th>
                            <Tooltip
                                tip={useTranslation("Singular label. Used when a singular label is needed")}
                                label={useTranslation("Singular")}
                            />
                        </th>
                        <th>
                            <Tooltip
                                tip={useTranslation("Plural label. Used for the taxonomy admin menu item")}
                                label={useTranslation("Plural")}
                            />
                        </th>
                        <th>
                            {useTranslation("Associate")}
                        </th>
                    </tr>
                </thead>
                <tbody>
                    {records.map(record => (
                        <tr key={record.id}>
                            <td>
                                {record[nameKey]}
                            </td>
                            <td>
                                <ElementTypeBadge element={record}/>
                            </td>
                            <td>
                                {record.singular}
                            </td>
                            <td>
                                {record.plural}
                            </td>
                            <td>
                                <label
                                    data-testid={`assoc-${record[nameKey]}-to-${target}`}
                                    className="checkbox"
                                    htmlFor={record.id}
                                    aria-label={`${useTranslation("Select")} ${record[nameKey]}`}
                                >
                                    <input
                                        id={record.id}
                                        type="checkbox"
                                        defaultChecked={associated.some(({id}) => id === record.id)}
                                        onChange={e => handleChange(record.id, e.target.checked)}
                                    />
                                    <span/>
                                </label>
                            </td>
                        </tr>
                    ))}
                </tbody>
                {Math.ceil(count / getPageSize()) > 1 && (
                    <tfoot>
                        <tr>
                            <td colSpan={5}>
                                <Pagination
                                    currentPage={page ? parseInt(page) : 1}
                                    totalRows={count}
                                    baseLink={baseLink}
                                />
                            </td>
                        </tr>
                    </tfoot>
                )}
            </table>
        </div>
    );
};

AssociationTable.propTypes = {
    list: PropTypes.shape({
        count: PropTypes.number,
        records: PropTypes.arrayOf(PropTypes.object).isRequired,
    }).isRequired,
    nameKey: PropTypes.string.isRequired,
    nameHeader: PropTypes.node.isRequired,
    target: PropTypes.string.isRequired,
    associated: PropTypes.arrayOf(PropTypes.object).isRequired,
    associate: PropTypes.func.isRequired,
    associatedMessage: PropTypes.string.isRequired,
    baseLink: PropTypes.string.isRequired,
    testId: PropTypes.string,
};

export default AssociationTable;
