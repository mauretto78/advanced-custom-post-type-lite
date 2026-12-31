import React, {useState} from "react";
import PropTypes from 'prop-types';
import {useSortable} from "@dnd-kit/sortable";
import {CSS} from "@dnd-kit/utilities";
import {Icon} from "@iconify/react";
import {useFieldArray, useFormContext, useWatch} from "react-hook-form";
import InputHidden from "../../Forms/InputHidden";
import Input from "../../Forms/Input";
import ButtonSwitch from "../../Forms/ButtonSwitch";
import Tooltip from "../../Tooltip";
import useTranslation from "../../../hooks/useTranslation";
import {dangerColor, grayColor} from "../../../utils/colors";
import {CanvasIconButton} from "../CanvasHeaderActions.jsx";

/**
 * A row of <OptionsList>: label and value, linked until one of them is customized
 */
const OptionRow = ({listPath, optionIndex, option, onDelete, handleIsDefault}) => {

    const formId = (key) => `${listPath}.${optionIndex}.${key}`;
    const {register, formState: {errors}, control, setValue, resetField} = useFormContext();
    const {remove} = useFieldArray({control, name: listPath});

    const watched = {
        label: useWatch({control, name: formId("label")}),
        value: useWatch({control, name: formId("value")}),
    };
    const watchedIsDefault = useWatch({control, name: formId("isDefault")});

    const {attributes, listeners, setNodeRef, transform, transition} = useSortable({id: option.id});

    // Label and value of a new option are linked
    const isNew = option.label === 'label' && option.value === 'value';
    const [isLinked, setIsLinked] = useState(isNew || option.label === option.value);

    const renderInput = (key, linkedKey) => (
        <Input
            size="xs"
            id={formId(key)}
            register={register}
            errors={errors}
            defaultValue={watched[key] ?? option[key]}
            onChangeCapture={e => {
                if (isLinked) setValue(formId(linkedKey), e.target.value);
            }}
            onClick={e => {
                // the text of a new option is its key
                if (option[key] && e.target.value === key) resetField(formId(key));
            }}
            validate={{
                required:  useTranslation("This field is mandatory"),
                maxLength: {value: 255, message: "max length is 255"},
            }}
        />
    );

    return (
        <div
            style={{transform: CSS.Transform.toString(transform), transition}}
            ref={setNodeRef}
            className="i-flex-center s-8"
        >
            <span className="cursor-move top-2 handle" {...attributes} {...listeners}>
                <Icon icon="bx:dots-vertical-rounded" color={grayColor()} width={18} />
            </span>
            <InputHidden
                id={formId("id")}
                register={register}
                value={option.id}
            />
            {renderInput("label", "value")}
            {renderInput("value", "label")}
            <div className="i-flex-center s-8">
                <Tooltip
                    label={
                        <button
                            type="button"
                            className={`acpt-btn-switch ${isLinked ? 'active' : ''}`}
                            aria-label={useTranslation("Link label and value")}
                            aria-pressed={isLinked}
                            onClick={e => {
                                e.preventDefault();
                                setIsLinked(!isLinked);
                            }}
                        >
                            <Icon icon="bx:bx-link" width={14} />
                        </button>
                    }
                    tip={useTranslation(isLinked ? "Label and value are linked" : "Label and value are unlinked")}
                    icon={false}
                />
                <Tooltip
                    label={
                        <ButtonSwitch
                            control={control}
                            defaultValue={
                                typeof watchedIsDefault === "boolean"
                                    ? watchedIsDefault
                                    : (option.isDefault ?? false)
                            }
                            errors={errors}
                            icon="bx:check"
                            id={formId("isDefault")}
                            ariaLabel={useTranslation("Default value")}
                            externalOnChange={handleIsDefault}
                        />
                    }
                    tip={useTranslation("Default value")}
                    icon={false}
                />
            </div>
            <CanvasIconButton
                label={useTranslation("Delete")}
                icon="bx:trash"
                width={14}
                color={dangerColor()}
                onClick={e => {
                    e.preventDefault();
                    e.stopPropagation();
                    onDelete(optionIndex);
                    remove(optionIndex);
                }}
            />
        </div>
    );
};

OptionRow.propTypes = {
    listPath: PropTypes.string.isRequired,
    optionIndex: PropTypes.number.isRequired,
    option: PropTypes.shape({
        id: PropTypes.string,
        label: PropTypes.string,
        value: PropTypes.string,
        isDefault: PropTypes.bool,
    }).isRequired,
    onDelete: PropTypes.func.isRequired,
    handleIsDefault: PropTypes.func,
};

export default OptionRow;
