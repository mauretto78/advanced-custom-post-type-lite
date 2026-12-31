import React from 'react';
import PropTypes from 'prop-types';
import {CSS} from "@dnd-kit/utilities";
import {useDraggable, useDroppable} from "@dnd-kit/core";
import {useFormContext, useWatch} from "react-hook-form";
import {whiteColor} from "../../../utils/colors.jsx";
import InputHidden from "../../Forms/InputHidden.jsx";
import DeleteListItemModal from "../../../pages/Meta/Modal/DeleteListItemModal.jsx";
import useTranslation from "../../../hooks/useTranslation.jsx";
import useCanvasElementSelection, {INLINE_EDIT_GUARD} from "../../../hooks/useCanvasElementSelection.jsx";
import useUniqueNameValidator from "../../../hooks/useUniqueNameValidator.jsx";
import {alphanumericallyValid} from "../../../utils/validation.jsx";
import CanvasPreviewItem from "../CanvasPreviewItem.jsx";
import NameLabelInlineEdit from "../NameLabelInlineEdit.jsx";
import {CanvasIconButton} from "../CanvasHeaderActions.jsx";

/**
 * A card of <ListCanvas>: draggable, selectable, with its name and type editable in place.
 *
 * @param {string} kind             "control" or "field": the key of the element in the drag data; its plural is the list in the form
 * @param {object} element          the element, from the Redux state
 * @param {object} nameEditProps    props of <NameLabelInlineEdit> that depend on the page
 * @param {function} renderType     draws the type badge; receives the type currently chosen in the form
 * @param {function} onDuplicate    receives the element with the values typed in the form
 */
const ListCanvasElement = ({kind, element, index, isActive, hasLabel = false, nameEditProps, renderType, deleteTitle, onSelect, onDeselect, onDuplicate, onDelete}) => {

    const listName = `${kind}s`;
    const {register, formState: {errors}} = useFormContext();
    const hasErrors = !!errors?.[listName]?.[index];

    // Live values of the form: the drag ghost and the copy need them, the Redux state doesn't have them
    const formId = (key) => `${listName}.${index}.${key}`;
    const name  = useWatch({name: formId("name")}) || element.name;
    const label = useWatch({name: formId("label")}) || element.label;
    const type  = useWatch({name: formId("type")}) || element.type;
    const liveElement = {...element, name, ...(hasLabel ? {label} : {}), type};

    const checkIfNameIsValid = useUniqueNameValidator({listName, index});

    const {setNodeRef, isDragging, transform, listeners, attributes} = useDraggable({
        id: element.id,
        data: {
            fromCanvas: true,
            [kind]: liveElement,
            [`${kind}Index`]: index,
        }
    });

    const topHalf = useDroppable({
        id: `${element.id}-top`,
        data: {isTopHalfElement: true, [kind]: element}
    });
    const bottomHalf = useDroppable({
        id: `${element.id}-bottom`,
        data: {isBottomHalfElement: true, [kind]: element}
    });

    const {onSelectClick, onSelectFocus} = useCanvasElementSelection({
        isActive,
        onSelect,
        preventDefault: true,
        clickGuard: '.handle, ' + INLINE_EDIT_GUARD,
    });

    const handleAction = (callback) => (e) => {
        e.preventDefault();
        e.stopPropagation();
        callback();
    };

    // While dragging, the DragOverlay renders the ghost
    if (isDragging) return null;

    return (
        <div
            ref={setNodeRef}
            id={element.id}
            style={{transform: CSS.Translate.toString(transform)}}
            data-testid={`canvas-${kind}-${element.id}`}
            className={`canvas-element${isActive ? ' active' : ''}`}
        >
            <InputHidden
                id={formId("id")}
                value={element.id}
                register={register}
            />
            <div style={{position: 'relative'}}>
                {topHalf.isOver && <div className="top-half-hover-placeholder" />}
                {bottomHalf.isOver && <div className="bottom-half-hover-placeholder" />}
                <div ref={topHalf.setNodeRef} className="top-half" />
                <div ref={bottomHalf.setNodeRef} className="bottom-half" />

                {isActive && (
                    <div className="actions tight flex s-8">
                        <small className="mr-24">{name}</small>
                        <CanvasIconButton label={useTranslation("Deselect")} icon="bx:x" width={14} color={null} className="top-2 btn-reset" onClick={handleAction(onDeselect)} />
                        <CanvasIconButton label={useTranslation("Duplicate")} icon="bx:duplicate" width={14} color={null} onClick={handleAction(() => onDuplicate(liveElement))} />
                        <DeleteListItemModal
                            testId={`delete-${kind}-${element.id}`}
                            title={deleteTitle}
                            name={listName}
                            onConfirm={(remove) => {
                                onDelete();
                                remove(index);
                            }}
                            trigger={
                                <CanvasIconButton label={useTranslation("Delete")} icon="bx:trash" width={14} color={whiteColor()} className="btn-reset delete-column-action" />
                            }
                        />
                    </div>
                )}

                {/* #1279: this card is a plain <div>, NOT role="button" — a widget role here made it a
                    `nested-interactive` container (drag handle + inline rename + type badge + switches all
                    live inside). Selection now splits: onClick = pointer, onFocus = keyboard
                    selection-follows-focus. onFocus is in neither disabled rule's handler list. */}
                {/* eslint-disable-next-line jsx-a11y/no-static-element-interactions, jsx-a11y/click-events-have-key-events */}
                <div
                    className="p-12 canvas-select-target"
                    onClick={onSelectClick}
                    onFocus={onSelectFocus}
                >
                    <CanvasPreviewItem
                        name={name}
                        isActive={isActive}
                        hasErrors={hasErrors}
                        listeners={listeners}
                        attributes={attributes}
                        nameSlot={
                            <NameLabelInlineEdit
                                formId={formId}
                                name={name}
                                label={hasLabel ? label : undefined}
                                hasErrors={hasErrors}
                                nameValidate={{alphanumericallyValid, checkIfNameIsValid}}
                                {...nameEditProps}
                            />
                        }
                        typeSlot={renderType(type)}
                    />
                </div>
            </div>
        </div>
    );
};

ListCanvasElement.propTypes = {
    kind: PropTypes.oneOf(["control", "field"]).isRequired,
    element: PropTypes.shape({
        id: PropTypes.string.isRequired,
        name: PropTypes.string,
        label: PropTypes.string,
        type: PropTypes.string,
    }).isRequired,
    index: PropTypes.number.isRequired,
    isActive: PropTypes.bool.isRequired,
    hasLabel: PropTypes.bool,
    nameEditProps: PropTypes.object.isRequired,
    renderType: PropTypes.func.isRequired,
    deleteTitle: PropTypes.string.isRequired,
    onSelect: PropTypes.func.isRequired,
    onDeselect: PropTypes.func.isRequired,
    onDuplicate: PropTypes.func.isRequired,
    onDelete: PropTypes.func.isRequired,
};

export default ListCanvasElement;
