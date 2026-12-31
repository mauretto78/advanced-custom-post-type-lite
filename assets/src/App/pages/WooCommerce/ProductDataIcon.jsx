import React from 'react';
import PropTypes from 'prop-types';
import {woocommerceIconsMap} from "../../constants/woocommerce_icons";

const ProductDataIcon = ({icon, color}) => (
    <span
        className={`wcicon-${typeof icon === 'object' ? icon.icon : woocommerceIconsMap[icon]}`}
        style={{color, fontSize: "18px"}}
    />
);

ProductDataIcon.propTypes = {
    icon: PropTypes.oneOfType([PropTypes.string, PropTypes.object]),
    color: PropTypes.string.isRequired,
};

export default ProductDataIcon;
