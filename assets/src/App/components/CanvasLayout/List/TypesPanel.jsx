import React, {useState} from 'react';
import PropTypes from 'prop-types';
import {useDraggable} from "@dnd-kit/core";
import useTranslation from "../../../hooks/useTranslation.jsx";
import {sluggifyString} from "../../../utils/strings.jsx";
import TypedBadge from "../../TypedBadge/index.jsx";

const typeProps = PropTypes.shape({
    value: PropTypes.string.isRequired,
    label: PropTypes.string.isRequired,
});

const TypeElement = ({type: {value, label}, onAdd}) => {

    const {attributes, listeners, setNodeRef, isDragging} = useDraggable({
        id: `sidebar-field-${value}`,
        data: {
            column: {type: value, label},
            fromSidebar: true
        }
    });

    return (
        <div
            data-testid={`field-type-${value}`}
            ref={setNodeRef}
            {...listeners}
            {...attributes}
            onClick={() => onAdd(value)}
            onKeyDown={e => {
                if(e.key === 'Enter' || e.key === ' ') {
                    onAdd(value);
                }
            }}
            role="button"
            tabIndex={0}
        >
            <TypedBadge
                item={{type: value, label}}
                isDragging={isDragging}
            />
        </div>
    );
};

TypeElement.propTypes = {
    type: typeProps.isRequired,
    onAdd: PropTypes.func.isRequired,
};

/**
 * The sidebar panel with the types that can be added to the canvas, by click or by drag
 *
 * @param {function} onAdd           receives the type
 * @param {boolean} hideEmptyGroups  hide a group when the search matches none of its types
 */
const TypesPanel = ({title, groups, onAdd, hideEmptyGroups = false}) => {

    const [search, setSearch] = useState("");

    const shownGroups = groups
        .map(group => ({
            label: group.label,
            types: group.options.filter(({label}) => label.toLowerCase().includes(search.toLowerCase()))
        }))
        .filter(({types}) => !hideEmptyGroups || types.length > 0);

    return (
        <div className="h-100 b-right-1">
            <div className="p-24 b-bottom-1">
                <h2 className="mb-12">
                    {title}
                </h2>
                <input
                    type="text"
                    data-testid="fields-search"
                    className="form-control"
                    placeholder={useTranslation("Search")}
                    onChangeCapture={e => setSearch(e.target.value)}
                />
            </div>
            <div className="p-24 flex-column s-24 with-scrollbar" style={{maxHeight: "calc(100vh - 200px)"}}>
                {shownGroups.map(({label, types}) => (
                    <div key={label}>
                        <h3 className="mb-12">
                            {useTranslation(label)}
                        </h3>
                        <div
                            className="grid grid-2 s-12"
                            data-testid={`field-panel-group-${sluggifyString(label)}`}
                        >
                            {types.map(type => (
                                <TypeElement key={type.label} type={type} onAdd={onAdd} />
                            ))}
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

TypesPanel.propTypes = {
    title: PropTypes.string.isRequired,
    groups: PropTypes.arrayOf(PropTypes.shape({
        label: PropTypes.string.isRequired,
        options: PropTypes.arrayOf(typeProps).isRequired,
    })).isRequired,
    onAdd: PropTypes.func.isRequired,
    hideEmptyGroups: PropTypes.bool,
};

export default TypesPanel;
