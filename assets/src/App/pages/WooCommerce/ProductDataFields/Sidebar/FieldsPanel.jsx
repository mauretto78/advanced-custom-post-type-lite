import React from 'react';
import {useDispatch} from "react-redux";
import useTranslation from "../../../../hooks/useTranslation.jsx";
import TypesPanel from "../../../../components/CanvasLayout/List/TypesPanel.jsx";
import {addField} from "../../../../redux/reducers/productDataFieldsStateSlice";
import {WooCommerceFieldsList} from "../../../../constants/woocommerce_fields.jsx";
import {createField} from "../createField.js";

const FieldsPanel = () => {

    const dispatch = useDispatch();

    return (
        <TypesPanel
            title={useTranslation("Field type")}
            groups={WooCommerceFieldsList}
            onAdd={type => dispatch(addField({field: createField(type)}))}
            hideEmptyGroups={true}
        />
    );
};

export default FieldsPanel;
