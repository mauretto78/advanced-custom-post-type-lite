import React, {useState} from 'react';
import {DragOverlay, useDndMonitor} from "@dnd-kit/core";
import TypedBadge from "../../components/TypedBadge/index.jsx";
import CanvasPreviewElement from "./Canvas/CanvasPreviewElement.jsx";
import DraggingMetaBox from "./Canvas/DraggingMetaBox.jsx";
import DraggingBlock from "./Canvas/DraggingBlock.jsx";

const renderOverlay = (data) => {
    if (!data) return null;

    if (data.fromSidebar) {
        return <TypedBadge item={data.column} mode="overlay" />;
    }

    // a block also carries fromCanvas: check it before the fields
    if (data.isBlock) {
        return data.block ? <DraggingBlock block={data.block} /> : null;
    }

    if (data.fromCanvas) {
        return data.field ? (
            <CanvasPreviewElement
                field={data.field}
                boxId={data.boxId}
                isActive={false}
                hasErrors={false}
            />
        ) : null;
    }

    if (data.fromCanvasBox && data.box) {
        return <DraggingMetaBox box={data.box} />;
    }

    return null;
};

const DragOverlayWrapper = () => {

    const [draggedItem, setDraggedItem] = useState(null);

    useDndMonitor({
        onDragStart:  (event) => setDraggedItem(event.active),
        onDragCancel: ()      => setDraggedItem(null),
        onDragEnd:    ()      => setDraggedItem(null),
    });

    const overlay = renderOverlay(draggedItem?.data.current);

    if (!overlay) return null;

    return (
        <DragOverlay zIndex={100002} className="acpt-dnd-overlay">
            {overlay}
        </DragOverlay>
    );
};

export default DragOverlayWrapper;
