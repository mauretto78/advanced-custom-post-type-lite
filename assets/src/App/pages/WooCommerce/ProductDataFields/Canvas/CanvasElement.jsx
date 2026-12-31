import React from 'react';
import PropTypes from 'prop-types';
import {useDispatch, useSelector} from "react-redux";
import {productFieldProps} from "../../../../props/wooCommerceProps.js";
import {
    addField,
    deleteField,
    setActiveElement,
    unsetActiveElement
} from "../../../../redux/reducers/productDataFieldsStateSlice";
import ListCanvasElement from "../../../../components/CanvasLayout/List/ListCanvasElement.jsx";
import CanvasInlineFieldType from "./CanvasInlineFieldType.jsx";
import {cloneWCField} from "../../../../utils/cloners.jsx";
import useTranslation from "../../../../hooks/useTranslation.jsx";

/**
 * Product data fields have no label, only a name
 */
const CanvasElement = ({field, fieldIndex}) => {

    const dispatch = useDispatch();
    const {activeElement} = useSelector(state => state.productDataFieldsState);
    const deselect = () => dispatch(unsetActiveElement());

    return (
        <ListCanvasElement
            kind="field"
            element={field}
            index={fieldIndex}
            isActive={activeElement?.id === field.id}
            nameEditProps={{
                nameOnly: true,
                namePlaceholder: useTranslation("Field slug"),
            }}
            renderType={(type) => <CanvasInlineFieldType field={{...field, type}} fieldIndex={fieldIndex} />}
            deleteTitle={useTranslation('Confirm deleting field')}
            onSelect={() => dispatch(setActiveElement({field}))}
            onDeselect={deselect}
            onDuplicate={(liveField) => dispatch(addField({field: cloneWCField(liveField)}))}
            onDelete={() => {
                dispatch(deleteField({field: {id: field.id}}));
                deselect();
            }}
        />
    );
};

CanvasElement.propTypes = {
    field: PropTypes.shape(productFieldProps).isRequired,
    fieldIndex: PropTypes.number.isRequired,
};

export default CanvasElement;
