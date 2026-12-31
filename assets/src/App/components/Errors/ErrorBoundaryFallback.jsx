import React from 'react';
import PropTypes from 'prop-types';
import useTranslation from "../../hooks/useTranslation";
import {styleVariants} from "../../constants/styles";
import Button from "../Button";
import ErrorPage from "./ErrorPage";

const ErrorBoundaryFallback = ({error, resetErrorBoundary}) => (
    <ErrorPage title={useTranslation("The application has crashed")}>
        <div>
            {useTranslation("Something went wrong. Try clicking the reload the application button to reload the application.")}
        </div>
        {error?.message && (
            <div className="acpt-code">
                <code className="i-flex-center p-8">
                    Error message: {error.message}
                </code>
            </div>
        )}
        <div>
            <Button
                type="button"
                style={styleVariants.PRIMARY}
                onClick={resetErrorBoundary}
            >
                {useTranslation("Reload the application")}
            </Button>
        </div>
    </ErrorPage>
);

ErrorBoundaryFallback.propTypes = {
    error: PropTypes.shape({
        message: PropTypes.string
    }).isRequired,
    resetErrorBoundary: PropTypes.func.isRequired,
};

export default ErrorBoundaryFallback;
