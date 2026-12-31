import React from "react";
import PropTypes from 'prop-types';
import {getPagination} from "../../utils/pagination.jsx";
import useTranslation from "../../hooks/useTranslation.jsx";
import PageLinks from "./PageLinks.jsx";

const Pagination = ({currentPage, totalRows, baseLink}) => {

    const pagination = getPagination(currentPage, totalRows);
    const {start, end} = pagination;

    return (
        <div className="flex-between">
            <span>
                {useTranslation("Showing {{start}}–{{end}} of {{total}} records", {start, end, total: totalRows})}
            </span>
            <div className="i-flex-center s-4">
                <PageLinks pagination={pagination} baseLink={baseLink} />
            </div>
        </div>
    );
};

Pagination.propTypes = {
    currentPage: PropTypes.number.isRequired,
    totalRows: PropTypes.number.isRequired,
    baseLink: PropTypes.string.isRequired,
};

export default Pagination;

