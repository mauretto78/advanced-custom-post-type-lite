import React from 'react';
import PropTypes from 'prop-types';
import {Icon} from "@iconify/react";
import {buttonIconWidth} from "../../utils/ui.jsx";

/**
 * Text and optional icon, shared by <Button> and <ButtonLink>.
 */
const ButtonContent = ({icon, iconPosition, size, children}) => {

    if(!icon){
        return children;
    }

    const iconElement = <Icon icon={icon} width={buttonIconWidth(size)} />;

    return (
        <span className="i-flex-center">
            {iconPosition === 'left' && iconElement}
            {children}
            {iconPosition !== 'left' && iconElement}
        </span>
    );
};

ButtonContent.propTypes = {
    icon: PropTypes.string,
    iconPosition: PropTypes.string,
    size: PropTypes.string,
    children: PropTypes.node,
};

export default ButtonContent;
