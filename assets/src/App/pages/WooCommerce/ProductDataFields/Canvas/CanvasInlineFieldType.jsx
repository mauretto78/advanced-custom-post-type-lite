import React from 'react';
import PropTypes from 'prop-types';
import {productFieldProps} from "../../../../props/wooCommerceProps.js";
import InlineTypeSelect from "../../../../components/CanvasLayout/List/InlineTypeSelect.jsx";
import {WooCommerceFieldsList} from "../../../../constants/woocommerce_fields.jsx";
import useProductFieldTypeChange from "../../../../hooks/useProductFieldTypeChange.jsx";

const CanvasInlineFieldType = ({field, fieldIndex}) => {

    const formId = (key) => `fields.${fieldIndex}.${key}`;
    const changeType = useProductFieldTypeChange({field, formId});

    return (
        <InlineTypeSelect id={formId("type")} type={field.type} types={WooCommerceFieldsList} onChange={changeType} />
    );
};

CanvasInlineFieldType.propTypes = {
    field: PropTypes.shape(productFieldProps).isRequired,
    fieldIndex: PropTypes.number.isRequired,
};

export default CanvasInlineFieldType;
