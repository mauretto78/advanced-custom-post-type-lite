import React from 'react';
import PropTypes from "prop-types";
import {useDroppable} from "@dnd-kit/core";
import useTranslation from "../../../hooks/useTranslation.jsx";

/**
 * The canvas of a flat list of elements (block controls, product data fields)
 */
const ListCanvas = ({emptyText, testId, children}) => {

    const {setNodeRef, isOver} = useDroppable({
        id: 'canvas-drop-area',
        data: {isCanvas: true}
    });

    const isEmpty = React.Children.count(children) === 0;

    return (
        <div
            ref={setNodeRef}
            style={isEmpty ? {position: "relative", height: "calc(100% - 92px)"} : {}}
            className={`p-24 ${isEmpty && isOver ? 'canvas-hover' : ''}`}
        >
            {isEmpty && (
                <div className="flex-absolute-center">
                    <h4>{useTranslation(isOver ? "Release" : "Drop fields here")}</h4>
                </div>
            )}
            <div className="canvas-container flex-column p-12" data-testid={testId}>
                {isEmpty && !isOver && (
                    <div className="flex-absolute-center py-48">
                        <h4 className="color-gray">{emptyText}</h4>
                    </div>
                )}
                {children}
            </div>
        </div>
    );
};

ListCanvas.propTypes = {
    emptyText: PropTypes.string.isRequired,
    testId: PropTypes.string.isRequired,
    children: PropTypes.node,
};

export default ListCanvas;
