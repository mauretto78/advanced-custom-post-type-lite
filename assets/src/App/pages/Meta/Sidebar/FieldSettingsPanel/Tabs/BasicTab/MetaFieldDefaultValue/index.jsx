import { useState } from "react";
import PropTypes from 'prop-types';
import Label from "../../../../../../../components/Forms/Label";
import useTranslation from "../../../../../../../hooks/useTranslation";
import Input from "../../../../../../../components/Forms/Input";
import {useFormContext, useWatch} from "react-hook-form";
import {fieldTypes} from "../../../../../../../constants/fields";
import {isValidJSON} from "../../../../../../../utils/strings";
import Select from "../../../../../../../components/Forms/Select";
import SelectMulti from "../../../../../../../components/Forms/SelectMulti";
import {metaFieldProps} from "../../../../../../../props/metaProps.js";

const maxLength = {
    maxLength: {
        value: 255,
        message: "max length is 255"
    }
};

// where the default value has no editor of its own
const noShowFields = [fieldTypes.SELECT];

const MetaFieldDefaultValue = ({formId, field}) => {
    // manage form state
    const { register, control, formState: {errors}, setValue, clearErrors } = useFormContext();

    const watchedAdvancedOptions = useWatch({
        control,
        name: formId("advancedOptions")
    });

    // re-renders when the default value changes
    useWatch({
        control,
        name: formId("defaultValue")
    });

    const watchedRelations = useWatch({
        control,
        name: formId("relations")
    });

    const id = formId("defaultValue");
    const defaultValue = isValidJSON(field.defaultValue) ? JSON.parse(field.defaultValue) : field.defaultValue;

    // manage local state
    const [mediaValue, setMediaValue] = useState(defaultValue);

    // the values saved together as JSON. The units start from what their <select> shows, or an
    // amount typed without touching the unit was saved with a null unit
    const [parts, setParts] = useState({
        from:          defaultValue?.from || null,
        to:            defaultValue?.to || null,
        url:           defaultValue?.url || null,
        urlLabel:      defaultValue?.urlLabel || null,
        currency:      defaultValue?.currency || "USD",
        currencyValue: defaultValue?.currencyValue || null,
        length:        defaultValue?.length || "KILOMETER",
        lengthValue:   defaultValue?.lengthValue || null,
        weight:        defaultValue?.weight || "KILOGRAM",
        weightValue:   defaultValue?.weightValue || null,
    });

    if(!field.type || noShowFields.includes(field.type)){
        return null;
    }

    const commonProps = {
        size: "xs",
        id,
        register,
        errors,
        placeholder: useTranslation("Default value"),
        defaultValue: typeof defaultValue === 'string' ? defaultValue : null
    };

    const withLabel = (control) => (
        <div className="container align-end">
            <div className="col-12">
                <Label
                    size="xs"
                    id={id}
                    label={useTranslation("The default value for this field")}
                />
                {control}
            </div>
        </div>
    );

    const renderInput = (props = {}) => withLabel(<Input {...commonProps} validate={maxLength} {...props} />);

    const {find} = document.globals.globals;

    switch (field.type) {
    case fieldTypes.EMAIL:
        return renderInput({type: "email"});
    case fieldTypes.DATE:
        return renderInput({type: "date"});
    default:
        return renderInput();
    }
};

MetaFieldDefaultValue.propTypes = {
    formId: PropTypes.func.isRequired,
    field: PropTypes.shape(metaFieldProps).isRequired,
};

export default MetaFieldDefaultValue;