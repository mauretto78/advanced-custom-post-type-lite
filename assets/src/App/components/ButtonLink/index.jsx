import React from 'react';
import PropTypes from 'prop-types';
import {Link} from 'react-router-dom';
import ButtonContent from "../Button/ButtonContent.jsx";
import {styleVariants} from "../../constants/styles";
import {sizes} from "../../constants/forms.jsx";

const ButtonLink = ({style = 'default', size = 'default', to, target, icon, iconPosition = 'left', children, testId, ariaLabel}) => {
    return (
        <Link
            to={to || '#'}
            target={target}
            className={`acpt-btn acpt-btn-${style} acpt-btn-${size}`}
            data-testid={testId ? "button-"+testId : null}
            aria-label={ariaLabel}
        >
            <ButtonContent icon={icon} iconPosition={iconPosition} size={size}>
                {children}
            </ButtonContent>
        </Link>
    );
};

ButtonLink.propTypes = {
    style: PropTypes.oneOf(Object.values(styleVariants)).isRequired,
    size: PropTypes.oneOf(sizes),
    to: PropTypes.string.isRequired,
    target: PropTypes.oneOf([
        '_blank',
        '_self',
        '_parent',
        '_top',
    ]),
    icon: PropTypes.string,
    iconPosition: PropTypes.oneOf([
        'left',
        'right'
    ]),
    testId: PropTypes.string,
    ariaLabel: PropTypes.string,
};

export default ButtonLink;