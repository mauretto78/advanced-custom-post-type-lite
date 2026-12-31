import React from 'react';
import {useSelector} from "react-redux";
import CanvasElement from "./CanvasElement.jsx";
import ListCanvas from "../../../../components/CanvasLayout/List/ListCanvas.jsx";
import useTranslation from "../../../../hooks/useTranslation.jsx";

const Canvas = () => {

    const {fields} = useSelector(state => state.productDataFieldsState);

    return (
        <ListCanvas
            emptyText={useTranslation("Drag a field type from the sidebar to get started")}
            testId="product-data-fields-canvas-container"
        >
            {fields.map((field, index) => (
                <CanvasElement key={field.id} field={field} fieldIndex={index} />
            ))}
        </ListCanvas>
    );
};

export default Canvas;
