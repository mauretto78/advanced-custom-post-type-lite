import React from 'react';
import {Icon} from "@iconify/react";
import PropTypes from 'prop-types';
import useTranslation from "../../hooks/useTranslation";
import Alert from "../Alert";
import {styleVariants} from "../../constants/styles";

/**
 * Full page shown instead of the app, shared by the boot and the crash errors.
 */
const ErrorPage = ({title, children}) => (
    <div className="acpt-main">
        <div className="acpt-main-wrapper">
            <div className="acpt-card with-shadow">
                <div className="acpt-card-header">
                    <h3>{title}</h3>
                </div>
                <div className="acpt-card-body">
                    <div className="responsive">
                        <div className="flex-column p-24 s-24">
                            <Alert style={styleVariants.WARNING}>
                                <span className="i-flex-center s-8">
                                    <Icon icon="ph:warning" width={18} />
                                    <span>{useTranslation("An unexpected error has occurred")}</span>
                                </span>
                            </Alert>
                            {children}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    </div>
);

ErrorPage.propTypes = {
    title: PropTypes.string.isRequired,
    children: PropTypes.node,
};

export default ErrorPage;
