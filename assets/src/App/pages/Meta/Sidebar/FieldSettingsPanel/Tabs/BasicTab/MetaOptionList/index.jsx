import React from "react";
import PropTypes from 'prop-types';
import SortableList from "../../../../../../../components/SortableList";
import useTranslation from "../../../../../../../hooks/useTranslation";
import MetaOption from "./MetaOption";
import {v4 as uuidv4} from "uuid";
import {addOption} from "../../../../../../../redux/reducers/metaStateSlice";
import {useDispatch, useSelector} from "react-redux";
import {useFieldArray, useFormContext} from "react-hook-form";
import {getFormId} from "../../../../../../../utils/fields";
import {useAutoAnimate} from "@formkit/auto-animate/react";

const MetaOptionList = ({boxId, boxIndex, fieldIndex, fieldId, parentFieldId, options, isMulti}) => {

    // manage global state
    const dispatch = useDispatch();
    const {group} = useSelector(state => state.metaState);

    // auto-animate
    const [parent] = useAutoAnimate();

    // manage form state
    const optionsPath = `${getFormId(group.boxes, boxId, fieldId)}.options`;

    const { control, setValue } = useFormContext();
    const { move } = useFieldArray({
        control,
        name: optionsPath,
    });

    const handleDragEnd = (event) => {
        const {active, over} = event;

        if(active.id === over.id){
            return;
        }

        const oldIndex = options.findIndex((field) => field.id === active.id);
        const newIndex = options.findIndex((field) => field.id === over.id);
        move(oldIndex, newIndex);
    };

    const dispatchOption = ({label, value, isDefault}) => {

        const option = {
            id: uuidv4(),
            boxId,
            fieldId,
            label,
            value,
            isDefault,
        };

        dispatch(addOption({boxId, fieldId, parentFieldId, option}));
    };

    const handleIsDefault = ({id, checked}) => {
        if(isMulti){
            return;
        }

        options.forEach((option, index) => {
            const optionId = `${optionsPath}.${index}.isDefault`;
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
                    dispatchOption({label: 'label', value: 'value', isDefault: false});
                }}
            >
                {useTranslation("Add option")}
            </button>

        </React.Fragment>
    );

    return (
        <React.Fragment>
            <label className="form-label m-0">
                {useTranslation("Options")}
            </label>
            {options && options.length > 0 ? (
                <React.Fragment>
                    <div ref={parent} className="flex-column s-12">
                        <SortableList
                            onDragEnd={handleDragEnd}
                            items={options}
                        >
                            {options.map((option, index) => (
                                <MetaOption
                                    key={option.id}
                                    index={index}
                                    boxIndex={boxIndex}
                                    fieldIndex={fieldIndex}
                                    boxId={boxId}
                                    fieldId={fieldId}
                                    parentFieldId={parentFieldId}
                                    option={option}
                                    handleIsDefault={handleIsDefault}
                                />
                            ))}
                        </SortableList>
                    </div>
                    <div className="i-flex-center s-8">
                        {addButtons}
                    </div>
                </React.Fragment>
            ) : (
                <div className="b-maxi bg-white b-rounded p-24 flex-column s-12 text-center">
                    <span>
                        {useTranslation('No options already created. Create the first one now by clicking the button "Add option"!')}
                    </span>
                    <div className="i-flex-center justify-center s-8">
                        {addButtons}
                    </div>
                </div>
            )}
        </React.Fragment>
    );
};

MetaOptionList.propTypes = {
    boxId: PropTypes.string.isRequired,
    fieldId: PropTypes.string.isRequired,
    parentFieldId: PropTypes.string,
    boxIndex: PropTypes.number.isRequired,
    fieldIndex: PropTypes.number.isRequired,
    options: PropTypes.array.isRequired,
    isMulti: PropTypes.bool.isRequired,
};

export default MetaOptionList;