import React from "react";
import PropTypes from 'prop-types';
import {Icon} from "@iconify/react";
import Button from "../../../../components/Button";
import {styleVariants} from "../../../../constants/styles";
import useTranslation from "../../../../hooks/useTranslation";

/**
 * Pieces shared by the "copy this meta box/field/block" modals
 */
export const CopySelect = ({id, label, options, hasPlaceholder = true, onChange}) => (
    <div>
        <label
            className="form-label i-flex-center s-4"
            htmlFor={id}
        >
            {label}
        </label>
        <div className="acpt-select">
            <select
                id={id}
                className="form-control default"
                onChangeCapture={e => onChange(e.target.value)}
            >
                {hasPlaceholder && <option value={null}>{useTranslation("Select")}</option>}
                {options.map(({key, value, label}) => (
                    <option key={key ?? value} value={value}>
                        {label}
                    </option>
                ))}
            </select>
        </div>
    </div>
);

CopySelect.propTypes = {
    id: PropTypes.string.isRequired,
    label: PropTypes.string.isRequired,
    options: PropTypes.arrayOf(PropTypes.shape({
        key: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
        value: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
        label: PropTypes.string,
    })).isRequired,
    hasPlaceholder: PropTypes.bool,
    onChange: PropTypes.func.isRequired,
};

// the list comes from the server with its own "Select" item
export const CopyGroupSelect = ({onChange}) => (
    <CopySelect
        id="group"
        label={useTranslation("Meta group")}
        options={document.globals.globals.find.meta}
        hasPlaceholder={false}
        onChange={onChange}
    />
);

CopyGroupSelect.propTypes = {
    onChange: PropTypes.func.isRequired,
};

/**
 * Last step: the position in the target, "delete the original" and the Copy button
 */
export const CopyConfirm = ({siblings, onPositionChange, deleteId, deleteLabel, isDelete, onDeleteChange, onSubmit}) => (
    <React.Fragment>
        <CopySelect
            id="position"
            label={useTranslation("Copy after")}
            options={siblings.map((sibling, index) => ({
                key: sibling.id ?? index,
                value: index,
                label: sibling.label ?? sibling.name,
            }))}
            onChange={onPositionChange}
        />
        <div>
            <div className="w-100 i-flex-center s-4 mb-8">
                <input type="checkbox" defaultValue={isDelete} onClick={() => onDeleteChange(!isDelete)} id={deleteId} />
                <label htmlFor={deleteId}>
                    {deleteLabel}
                </label>
            </div>
            <Button
                onClick={() => onSubmit()}
                style={styleVariants.PRIMARY}
            >
                {useTranslation("Copy")}
            </Button>
        </div>
    </React.Fragment>
);

CopyConfirm.propTypes = {
    siblings: PropTypes.array.isRequired,
    onPositionChange: PropTypes.func.isRequired,
    deleteId: PropTypes.string.isRequired,
    deleteLabel: PropTypes.string.isRequired,
    isDelete: PropTypes.bool.isRequired,
    onDeleteChange: PropTypes.func.isRequired,
    onSubmit: PropTypes.func.isRequired,
};

export const CopyTrigger = ({onClick, width = 14, color}) => (
    <button
        type="button"
        className="btn-reset"
        aria-label={useTranslation("Copy")}
        onClick={onClick}
    >
        <Icon icon="bx:copy" width={width} color={color} />
    </button>
);

CopyTrigger.propTypes = {
    onClick: PropTypes.func,
    width: PropTypes.number,
    color: PropTypes.string,
};

/**
 * Click handler for a trigger. Without stopPropagation() the click bubbles to the canvas
 * root (Canvas/index.jsx), which unsets the active element and unmounts the modal before
 * it can open.
 */
export const openOnClick = (open) => (e) => {
    e.preventDefault();
    e.stopPropagation();
    open();
};

export const toOptions = (items) => items.map(({id, name}) => ({value: id, label: name}));
