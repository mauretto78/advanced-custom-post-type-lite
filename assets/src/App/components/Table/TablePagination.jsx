import React from "react";
import PropTypes from 'prop-types';
import {getPagination} from "../../utils/pagination.jsx";
import useTranslation from "../../hooks/useTranslation.jsx";
import PageLinks from "../Pagination/PageLinks.jsx";

const TablePagination = ({currentPage, totalRows, baseLink}) => {

    const pagination = getPagination(currentPage, totalRows);
    const {start, end} = pagination;

    return (
        <div
            data-testid="table-pagination"
            className="flex-between"
        >
            <span data-testid="table-pagination-label">
                {useTranslation("Showing {{start}}–{{end}} of {{total}} records", {start, end, total: totalRows})}
            </span>
            <div
                data-testid="table-pagination-links"
                className="i-flex-center s-4"
                role="navigation"
            >
                <PageLinks pagination={pagination} baseLink={baseLink} disableCurrent />
            </div>
        </div>
    );
};

TablePagination.propTypes = {
    currentPage: PropTypes.number.isRequired,
    totalRows: PropTypes.number.isRequired,
    baseLink: PropTypes.string.isRequired,
};

export default TablePagination;

