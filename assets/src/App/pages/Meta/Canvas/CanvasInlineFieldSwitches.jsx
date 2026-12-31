import React from 'react';
import PropTypes from 'prop-types';
import useTranslation from "../../../hooks/useTranslation.jsx";
import {useFormContext, useWatch} from "react-hook-form";
import Tooltip from "../../../components/Tooltip/index.jsx";
import ButtonSwitch from "../../../components/Forms/ButtonSwitch.jsx";
import {canBeQuickEdited, isFilterable} from "../../../utils/fields.jsx";

// The form's value, or the saved one until the field is in the form
const useSwitchValue = (path, saved) => {
    const {control} = useFormContext();
    const watched = useWatch({control, name: path});

    return typeof watched === "boolean" ? watched : saved;
};

const CanvasInlineFieldSwitches = ({formId, showInArchive, filterableInAdmin, quickEdit, isRequired, isChildField, fieldType}) => {

    const {control, setValue, formState: {errors}} = useFormContext();

    const isInArchive = useSwitchValue(formId("showInArchive"), showInArchive);
    const isFilterableInAdmin = useSwitchValue(formId("filterableInAdmin"), filterableInAdmin);
    const isQuickEdit = useSwitchValue(formId("quickEdit"), quickEdit);
    const isFieldRequired = useSwitchValue(formId("isRequired"), isRequired);

    const archiveOnly = useTranslation("Available only if `show in archive` is enabled");

    const renderSwitch = ({name, label, tip = label, ...props}) => (
        <Tooltip
            label={
                <ButtonSwitch
                    size="xs"
                    id={formId(name)}
                    ariaLabel={label}
                    control={control}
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
        tip: `${label}. ${archiveOnly}`,
        disabled: isInArchive === false,
        ...props
    });

    return (
        <div className="i-flex-center s-4" role="presentation" onClick={e => e.stopPropagation()}>
            {renderSwitch({
                name: "showInArchive",
                label: useTranslation("Show in Wordpress admin post lists page"),
                icon: "bxl:wordpress",
                defaultValue: isInArchive,
                externalOnChange: (el) => {
                    if (el.checked === false) {
                        setValue(formId("filterableInAdmin"), false);
                        setValue(formId("quickEdit"), false);
                    }
                },
            })}
            {!isChildField && isFilterable(fieldType) && renderArchiveSwitch({
                name: "filterableInAdmin",
                label: useTranslation("Filterable in Wordpress admin post lists page"),
                icon: "bx:filter",
                defaultValue: isFilterableInAdmin,
            })}
            {!isChildField && canBeQuickEdited(fieldType) && renderArchiveSwitch({
                name: "quickEdit",
                label: useTranslation("Quick edit in Wordpress admin post lists page"),
                icon: "bx:pencil",
                defaultValue: isQuickEdit,
            })}
            {renderSwitch({
                name: "isRequired",
                label: useTranslation("Field required"),
                icon: "foundation:asterisk",
                defaultValue: isFieldRequired,
            })}
        </div>
    );
};

CanvasInlineFieldSwitches.propTypes = {
    formId: PropTypes.func.isRequired,
    showInArchive: PropTypes.bool.isRequired,
    filterableInAdmin: PropTypes.bool.isRequired,
    quickEdit: PropTypes.bool.isRequired,
    isRequired: PropTypes.bool.isRequired,
    isChildField: PropTypes.bool.isRequired,
    // a newly-added field can briefly have no type selected yet -- isFilterable()/
    // canBeQuickEdited() already tolerate undefined.
    fieldType: PropTypes.string,
};

export default CanvasInlineFieldSwitches;
