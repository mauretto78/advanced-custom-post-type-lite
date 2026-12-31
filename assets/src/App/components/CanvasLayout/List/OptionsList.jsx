import React from 'react';
import PropTypes from 'prop-types';
import {arrayMove} from "@dnd-kit/sortable";
import {useFieldArray, useFormContext} from "react-hook-form";
import {v4 as uuidv4} from "uuid";
import {useAutoAnimate} from "@formkit/auto-animate/react";
import useTranslation from "../../../hooks/useTranslation";
import SortableList from "../../SortableList";
import OptionRow from "./OptionRow.jsx";

/**
 * The options of a select, radio, ... : added by hand or from a dataset, and sorted by drag.
 * It edits the list in the form; the callbacks keep the Redux state in sync.
 *
 * @param {string} listPath   path of the options in the form
 * @param {object} owner      what an option stores to know its element, e.g. {controlId}
 * @param {boolean} isMulti   more than one option can be the default one
 */
const OptionsList = ({listPath, options, owner, isMulti = false, onAdd, onSort, onDelete}) => {

    const [parent] = useAutoAnimate();

    const {setValue, control} = useFormContext();
    const {move} = useFieldArray({control, name: listPath});

    const handleDragEnd = ({active, over}) => {
        if (!over || active.id === over.id) return;

        const oldIndex = options.findIndex(o => o.id === active.id);
        const newIndex = options.findIndex(o => o.id === over.id);

        move(oldIndex, newIndex);
        onSort(arrayMove(options, oldIndex, newIndex));
    };

    const addOption = ({label, value}) => {
        onAdd({id: uuidv4(), ...owner, label, value, isDefault: false});
    };

    const handleIsDefault = ({id, checked}) => {
        if (isMulti) return;

        options.forEach((_, i) => {
            const optionId = `${listPath}.${i}.isDefault`;
            setValue(optionId, optionId === id ? checked : false);
        });
    };

    const addButtons = (
        <React.Fragment>
            <button
                type="button"
                className="btn-reset"
                onClick={e => {
                    e.preventDefault();
                    addOption({label: 'label', value: 'value'});
                }}
            >
                {useTranslation("Add option")}
            </button>

        </React.Fragment>
    );

    return (
        <div>
            <label className="form-label">
                {useTranslation("Options")}
            </label>
            {options.length > 0 ? (
                <React.Fragment>
                    <div ref={parent} className="flex-column s-12">
                        <SortableList onDragEnd={handleDragEnd} items={options}>
                            {options.map((option, optionIndex) => (
                                <OptionRow
                                    key={option.id}
                                    listPath={listPath}
                                    optionIndex={optionIndex}
                                    option={option}
                                    onDelete={onDelete}
                                    handleIsDefault={handleIsDefault}
                                />
                            ))}
                        </SortableList>
                    </div>
                    <div className="p-24 i-flex-center s-8">
                        {addButtons}
                    </div>
                </React.Fragment>
            ) : (
                <div className="mt-8 b-maxi bg-white b-rounded p-24 flex-column s-12 text-center">
                    <span>
                        {useTranslation('No options already created. Create the first one now by clicking the button "Add option"!')}
                    </span>
                    <div className="bg-white i-flex-center justify-center s-8">
                        {addButtons}
                    </div>
                </div>
            )}
        </div>
    );
};

OptionsList.propTypes = {
    listPath: PropTypes.string.isRequired,
    options: PropTypes.array.isRequired,
    owner: PropTypes.object.isRequired,
    isMulti: PropTypes.bool,
    onAdd: PropTypes.func.isRequired,
    onSort: PropTypes.func.isRequired,
    onDelete: PropTypes.func.isRequired,
};

export default OptionsList;
