import React, {useState} from 'react';
import PropTypes from 'prop-types';
import {DragOverlay, useDndMonitor} from "@dnd-kit/core";
import TypedBadge from "../../TypedBadge/index.jsx";
import CanvasPreviewItem from "../CanvasPreviewItem.jsx";
import {TypeBadge} from "./InlineTypeSelect.jsx";

/**
 * Ghost shown while dragging a type of the sidebar or a card of the canvas.
 * The card comes from the drag data, where ListCanvasElement puts the values typed in the form.
 */
const ListDragOverlay = ({kind}) => {

    const [draggedItem, setDraggedItem] = useState(null);

    useDndMonitor({
        onDragStart: (event) => setDraggedItem(event.active),
        onDragCancel: () => setDraggedItem(null),
        onDragEnd: () => setDraggedItem(null),
    });

    const data = draggedItem?.data.current;
    const element = data?.[kind];
    let node = null;

    if (data?.fromSidebar) {
        node = <TypedBadge item={data.column} mode="overlay" />;
    } else if (data?.fromCanvas && element) {
        node = (
            <CanvasPreviewItem
                name={element.name}
                label={element.label}
                isActive={false}
                hasErrors={false}
                typeSlot={<TypeBadge type={element.type} />}
            />
        );
    }

    if (!node) return null;

    return (
        <DragOverlay zIndex={100002} className="acpt-dnd-overlay">
            {node}
        </DragOverlay>
    );
};

ListDragOverlay.propTypes = {
    kind: PropTypes.oneOf(["control", "field"]).isRequired,
};

export default ListDragOverlay;
