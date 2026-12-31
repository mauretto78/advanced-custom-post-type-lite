import React from 'react';
import PropTypes from 'prop-types';
import useTranslation from "../../hooks/useTranslation";
import ErrorPage from "./ErrorPage";

const BootError = ({message}) => (
    <ErrorPage title={useTranslation("The application cannot be booted")}>
        {message === "SyntaxError" ? (
            <div className="flex-column s-12">
                <div>A syntax error has occurred during booting the application.</div>
                <div>So solve this issue try do the following:</div>
                <ul className="disc">
                    <li>Open up your <code>wp-config.php</code> file</li>
                    <li>Check if you have WP_DEBUG_DISPLAY enabled: <code>define( 'WP_DEBUG_DISPLAY', true );</code></li>
                    <li>Disable WP_DEBUG_DISPLAY: <code>define( 'WP_DEBUG_DISPLAY', false );</code></li>
                    <li>Refresh the page</li>
                </ul>
                <div>If the problem persists, contact <a href="mailto:info@acpt.io">support</a>.</div>
            </div>
        ) : (
            <div className="flex-column s-12">
                <div>An unexpected error has occurred during booting the application.</div>
                <div>Please try to refresh the page, or contact <a href="mailto:info@acpt.io">support</a>.</div>
            </div>
        )}
    </ErrorPage>
);

BootError.propTypes = {
    message: PropTypes.string.isRequired,
};

export default BootError;
