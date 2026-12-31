import React, {useState} from 'react';
import {useParams} from "react-router-dom";
import PropTypes from 'prop-types';
import useTranslation from "../../../hooks/useTranslation";
import {useSelector} from "react-redux";
import {useFormContext} from "react-hook-form";
import Label from "../../../components/Forms/Label";
import {primaryColor} from "../../../utils/colors";
import BelongsRules from "./BelongsRules.jsx";
import Select from "../../../components/Forms/Select";
import {contextOptions, displayOptions, fieldGroupsDisplay, priorityOptions} from "../../../constants/fields";
import {useAutoAnimate} from "@formkit/auto-animate/react";
import {Icon} from "@iconify/react";
import DisplayPicker from "../../../components/Forms/DisplayPicker.jsx";
import CardRow from "../../../components/Card/CardRow.jsx";
import Card from "../../../components/Card";

/**
 * A setting of the group that the meta boxes have too: a change is copied to every box,
 * unless the user turns it off.
 */
const BoxesSettingRow = ({id, label, values, defaultValue, applyToBoxes, setApplyToBoxes}) => {

    const {group} = useSelector(state => state.metaState);
    const {register, formState: {errors}, setValue} = useFormContext();
    const toggleLabel = useTranslation(applyToBoxes ? "Apply to meta boxes" : "Don't apply to meta boxes");

    const handleChange = (e) => {
        if(applyToBoxes){
            group.boxes.forEach((box, index) => {
                setValue(`boxes.${index}.settings[0].${id}`, e.target.value);
            });
        }
    };

    return (
        <CardRow
            label={
                <span className="flex-column">
                    <Label id={id} label={label} />
                    <button
                        type="button"
                        className="btn-reset font-size-xs text-normal"
                        aria-label={toggleLabel}
                        onClick={e => {
                            e.preventDefault();
                            setApplyToBoxes(!applyToBoxes);
                        }}
                    >
                        {toggleLabel}
                    </button>
                </span>
            }
            value={
                <Select
                    id={id}
                    register={register}
                    errors={errors}
                    values={values}
                    defaultValue={defaultValue}
                    onChangeCapture={handleChange}
                />
            }
        />
    );
};

BoxesSettingRow.propTypes = {
    id: PropTypes.string.isRequired,
    label: PropTypes.string.isRequired,
    values: PropTypes.array.isRequired,
    defaultValue: PropTypes.string.isRequired,
    applyToBoxes: PropTypes.bool.isRequired,
    setApplyToBoxes: PropTypes.func.isRequired,
};

const MetaGroupSettings = () => {

    // manage global state
    const {group} = useSelector(state => state.metaState);

    // auto-animate
    const [parent] = useAutoAnimate();

    // manage form state
    const { register, formState: {errors}, setValue } = useFormContext();

    // manage local state
    const {id} = useParams();
    const [settingsVisible, setSettingsVisible] = useState(typeof id !== 'string');
    // here and not in the row: the choice survives closing the settings
    const [applyContext, setApplyContext] = useState(true);
    const [applyPriority, setApplyPriority] = useState(true);

    const {display, context, priority} = group;

    return (
        <div ref={parent}>
            <div className="i-flex-center s-8 mb-24">
                <Icon icon="bx:cog" width={24} color={primaryColor()} />
                <h2>
                    {useTranslation("Settings")}
                </h2>
                <button type="button" className="btn-reset" onClick={(e) => {
                    e.preventDefault();
                    setSettingsVisible(!settingsVisible);
                }}>
                    {useTranslation(settingsVisible ? 'Close' : 'Edit')}
                </button>
            </div>
            {settingsVisible && (
                <div className="mb-24">
                    <Card>
                        <CardRow
                            label={useTranslation("Display as")}
                            value={
                                <DisplayPicker
                                    id="display"
                                    register={register}
                                    errors={errors}
                                    setValue={setValue}
                                    defaultValue={display || fieldGroupsDisplay.STANDARD}
                                />
                            }
                        />
                        <BoxesSettingRow
                            id="context"
                            label={useTranslation("Context")}
                            values={contextOptions}
                            defaultValue={context || 'advanced'}
                            applyToBoxes={applyContext}
                            setApplyToBoxes={setApplyContext}
                        />
                        <BoxesSettingRow
                            id="priority"
                            label={useTranslation("Priority")}
                            values={priorityOptions}
                            defaultValue={priority || 'default'}
                            applyToBoxes={applyPriority}
                            setApplyToBoxes={setApplyPriority}
                        />
                        <CardRow
                            label={useTranslation("Location")}
                            value={<BelongsRules />}
                        />
                    </Card>
                </div>
            )}
        </div>
    );
};

export default MetaGroupSettings;