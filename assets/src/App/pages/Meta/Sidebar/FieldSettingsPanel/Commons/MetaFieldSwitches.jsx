import React from "react";
import PropTypes from 'prop-types';
import useTranslation from "../../../../../hooks/useTranslation";
import {useFormContext, useWatch} from "react-hook-form";
import {canBeQuickEdited, getFormId, isFilterable} from "../../../../../utils/fields";
import {useSelector} from "react-redux";
import Tooltip from "../../../../../components/Tooltip";
import ButtonSwitch from "../../../../../components/Forms/ButtonSwitch";
import {metaFieldProps} from "../../../../../props/metaProps.js";

const MetaFieldSwitches = ({boxId, field}) => {

    // manage global state
    const {group} = useSelector(state => state.metaState);

    // manage form state
    const { formState: {errors}, setValue, control } = useFormContext();

    const formId = (value) => `${getFormId(group.boxes, boxId, field.id)}.${value}`;

    const watchedType = useWatch({control, name: formId("type")});
    const watched = {
        showInArchive:     useWatch({control, name: formId("showInArchive")}),
        filterableInAdmin: useWatch({control, name: formId("filterableInAdmin")}),
        quickEdit:         useWatch({control, name: formId("quickEdit")}),
        isRequired:        useWatch({control, name: formId("isRequired")}),
    };

    const type = watchedType ? watchedType : field.type;
    const isNotNestableField = true;
    const isRootField = !field.parentId && !field.blockId;

    const renderSwitch = ({name, label, tip = label, ...props}) => (
        <Tooltip
            label={
                <ButtonSwitch
                    id={formId(name)}
                    ariaLabel={label}
                    control={control}
                    defaultValue={typeof watched[name] === "boolean" ? watched[name] : field[name]}
                    errors={errors}
                    {...props}
                />
            }
            tip={tip}
            icon={false}
        />
    );

    const renderArchiveSwitch = ({label, ...props}) => renderSwitch({
        label,
        tip: `${label}. ${useTranslation("Available only if `show in archive` is enabled")}`,
        disabled: watched.showInArchive === false,
        ...props
    });

    return (
        <div className="i-flex-center s-4">
            {renderSwitch({
                name: "showInArchive",
                label: useTranslation("Show in Wordpress admin post lists page"),
                icon: "bxl:wordpress",
                externalOnChange: (el) => {
                    if(el.checked === false) {
                        setValue(formId("filterableInAdmin"), false);
                        setValue(formId("quickEdit"), false);
                    }
                }
            })}
            {isNotNestableField && (
                <React.Fragment>
                    {isRootField && isFilterable(field.type) && renderArchiveSwitch({
                        name: "filterableInAdmin",
                        label: useTranslation("Filterable in Wordpress admin post lists page"),
                        icon: "bx:filter"
                    })}
                    {isRootField && canBeQuickEdited(field.type) && renderArchiveSwitch({
                        name: "quickEdit",
                        label: useTranslation("Quick edit in Wordpress admin post lists page"),
                        icon: "bx:pencil"
                    })}
                    {renderSwitch({
                        name: "isRequired",
                        label: useTranslation("Field required"),
                        icon: "foundation:asterisk"
                    })}
                </React.Fragment>
            )}
        </div>
    );
};

MetaFieldSwitches.propTypes = {
    boxId: PropTypes.string.isRequired,
    field: PropTypes.shape(metaFieldProps).isRequired
};

export default MetaFieldSwitches;
