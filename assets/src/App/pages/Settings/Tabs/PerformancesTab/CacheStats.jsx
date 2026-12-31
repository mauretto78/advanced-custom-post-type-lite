import React, {useEffect, useState} from 'react';
import PropTypes from 'prop-types';
import {wpAjaxRequest} from "../../../../utils/ajax";
import useTranslation from "../../../../hooks/useTranslation";
import ManageCacheModal from "../../Modal/ManageCacheModal";

const CacheStats = ({refreshKey = 0}) => {

    const [stats, setStats] = useState(null);

    useEffect(() => {
        wpAjaxRequest("cacheStatsAction", {})
            .then(setStats)
            .catch(err => console.error(err))
        ;
    }, [refreshKey]);

    if(!stats){
        return (
            <div>
                {useTranslation("Loading...")}
            </div>
        );
    }

    const rows = [
        [useTranslation("INFO"), stats.info ?? "--"],
        [useTranslation("SIZE"), stats.size ?? "--"],
        [
            useTranslation("ITEMS"),
            <div className="i-flex-center s-4">
                <span>{stats.itemsCount ?? 0}</span>
                {stats.items?.length > 0 && <ManageCacheModal items={stats.items} />}
            </div>
        ],
    ];

    return (
        <table>
            <tbody>
                {rows.map(([label, value], index) => (
                    <tr key={index} align="left">
                        <th className="p-4 pl-0">
                            {label}
                        </th>
                        <td>
                            {value}
                        </td>
                    </tr>
                ))}
            </tbody>
        </table>
    );
};

CacheStats.propTypes = {
    refreshKey: PropTypes.number,
};

export default CacheStats;
