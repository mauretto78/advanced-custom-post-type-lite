import React from "react";
import {Link} from "react-router-dom";
import PropTypes from 'prop-types';
import {getPageItems} from "../../utils/pagination.jsx";

const ArrowLink = ({page, baseLink, children}) => (
    <Link
        aria-disabled={page === null}
        to={`${baseLink}/${page}`}
    >
        <button
            className="acpt-btn acpt-btn-outlined-primary acpt-btn-xs"
            disabled={page === null}
        >
            {children}
        </button>
    </Link>
);

ArrowLink.propTypes = {
    page: PropTypes.number,
    baseLink: PropTypes.string.isRequired,
    children: PropTypes.node.isRequired,
};

/**
 * Previous, page numbers and next, shared by <Pagination> and <TablePagination>.
 *
 * `pagination` is the result of getPagination().
 */
const PageLinks = ({pagination, baseLink, disableCurrent = false}) => {

    const {prevPage, nextPage, totalPages, pageIndex} = pagination;

    return (
        <React.Fragment>
            <ArrowLink page={prevPage} baseLink={baseLink}>&lt;</ArrowLink>
            {getPageItems(pageIndex, totalPages).map((p, idx) =>
                p === "..." ? (
                    <span key={idx} className="px-1">...</span>
                ) : (
                    <Link
                        key={p}
                        to={`${baseLink}/${p+1}`}
                        aria-disabled={disableCurrent ? p === pageIndex : undefined}
                    >
                        <button className={`acpt-btn ${p === pageIndex ? 'acpt-btn-primary' : 'acpt-btn-outlined-primary'} acpt-btn-xs`}>
                            {p + 1}
                        </button>
                    </Link>
                )
            )}
            <ArrowLink page={nextPage} baseLink={baseLink}>&gt;</ArrowLink>
        </React.Fragment>
    );
};

PageLinks.propTypes = {
    pagination: PropTypes.shape({
        prevPage: PropTypes.number,
        nextPage: PropTypes.number,
        totalPages: PropTypes.number,
        pageIndex: PropTypes.number,
    }).isRequired,
    baseLink: PropTypes.string.isRequired,
    // mark the link of the current page as aria-disabled
    disableCurrent: PropTypes.bool,
};

export default PageLinks;
