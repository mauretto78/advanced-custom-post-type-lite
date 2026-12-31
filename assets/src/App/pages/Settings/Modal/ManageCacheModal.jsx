import React, {useState} from "react";
import PropTypes from 'prop-types';
import useTranslation from "../../../hooks/useTranslation";
import ModalButton from "../../../components/Modal/ModalButton.jsx";
import {wpAjaxRequest} from "../../../utils/ajax";
import {Icon} from "@iconify/react";
import {styleVariants} from "../../../constants/styles";
import Alert from "../../../components/Alert";
import {dangerColor} from "../../../utils/colors.jsx";

const ManageCacheModal = ({items}) => {

    // manage local state
    const [cacheItems, setCacheItems] = useState(items);
    const [search, setSearch] = useState('');

    const foundItems = cacheItems.filter(({data}) => data.includes(search));
    const headClass = "p-8 b-bottom-1";
    const cellClass = (index) => `vertical-top p-8 ${index !== cacheItems.length - 1 ? "b-bottom-1" : ""}`;

    const handleDeleteCacheItem = (key) => {
        wpAjaxRequest("deleteCacheItemAction", {key})
            .then(res => {
                if(res.success){
                    setCacheItems(it => it.filter(i => i.key !== key));
                }
            })
            .catch(err => console.error(err))
        ;
    };

    return (
        <ModalButton
            label={useTranslation("Manage")}
            size="large"
            title={useTranslation('Manage cache items')}
            buttons={[]}
        >
            <input
                type="text"
                placeholder={useTranslation("Search an element saved in cache by its content.")}
                className="form-control mb-24"
                onChangeCapture={e => setSearch(e.target.value)}
            />
            {foundItems.length > 0 ? (
                <table className="no-border-spacing with-border b-rounded w-100">
                    <thead>
                        <tr>
                            <th className={headClass}>
                                {useTranslation('Key')}
                            </th>
                            <th className={headClass}>
                                {useTranslation('Data')}
                            </th>
                            <th className={headClass}>
                                {useTranslation('Actions')}
                            </th>
                        </tr>
                    </thead>
                    <tbody>
                        {foundItems.map((item, index) => (
                            <tr key={index}>
                                <td className={cellClass(index)}>
                                    <code className="with-border b-rounded p-2 font-sm">
                                        {item.key}
                                    </code>
                                </td>
                                <td className={cellClass(index)}>
                                    <code className="break-word font-sm" style={{maxWidth: "300px"}}>
                                        {item.data}
                                    </code>
                                </td>
                                <td className={cellClass(index)}>
                                    <button
                                        type="button"
                                        className="btn-reset"
                                        aria-label={useTranslation("Delete")}
                                        onClick={e => {
                                            e.preventDefault();
                                            handleDeleteCacheItem(item.key);
                                        }}
                                    >
                                        <Icon icon="bx-trash" width={18} color={dangerColor()} />
                                    </button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            ) : (
                <Alert style={styleVariants.SECONDARY}>
                    {useTranslation("No records found.")}
                </Alert>
            )}
        </ModalButton>
    );
};

ManageCacheModal.propTypes = {
    items: PropTypes.array.isRequired,
};

export default ManageCacheModal;
