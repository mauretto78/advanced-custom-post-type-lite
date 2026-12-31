import React from 'react';
import PropTypes from 'prop-types';

/**
 * Shown in place of a list without records: a message, and usually the button that creates the first one
 */
const EmptyList = ({message, children}) => (
    <div className="p-24 bg-white with-shadow">
        <div className="b-maxi b-rounded p-24 flex-column s-12 text-center">
            <span>
                {message}
            </span>
            {children && (
                <div>
                    {children}
                </div>
            )}
        </div>
    </div>
);

EmptyList.propTypes = {
    message: PropTypes.node.isRequired,
    children: PropTypes.node,
};

export default EmptyList;
