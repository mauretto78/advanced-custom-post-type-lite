import React from 'react';
import {useDispatch, useSelector} from "react-redux";
import {get, useFormContext, useWatch} from "react-hook-form";
import {slugify, transliterate} from "transliteration";
import useTranslation from "../../../../hooks/useTranslation.jsx";
import {addOption, deleteOption, setOptions, unsetActiveElement} from "../../../../redux/reducers/productDataFieldsStateSlice";
import {SELECT_MULTI, WooCommerceFieldsList, canFieldHaveOptions} from "../../../../constants/woocommerce_fields.jsx";
import Input from "../../../../components/Forms/Input";
import Select from "../../../../components/Forms/Select";
import Textarea from "../../../../components/Forms/Textarea";
import Toggle from "../../../../components/Forms/Toggle";
import InputHidden from "../../../../components/Forms/InputHidden";
import OptionsList from "../../../../components/CanvasLayout/List/OptionsList.jsx";
import SettingField from "../../../../components/CanvasLayout/SettingField.jsx";
import DeselectIcon from "../../../Meta/Sidebar/Commons/DeselectIcon.jsx";
import {debounce} from "../../../../utils/debounce";
import {alphanumericallyValid} from "../../../../utils/validation";
import useProductFieldTypeChange from "../../../../hooks/useProductFieldTypeChange.jsx";
import {maxWidthClassName} from "../../../../utils/ui.jsx";
import useUniqueNameValidator from "../../../../hooks/useUniqueNameValidator.jsx";

const maxLength = {value: 255, message: 'max length is 255'};

const FieldSettingsPanel = () => {

    const dispatch = useDispatch();
    const {activeElement, fields} = useSelector(state => state.productDataFieldsState);

    // Derive field from the live fields array so any Redux mutation
    // (addOption, deleteOption, setOptions, updateField) is reflected
    // immediately without needing to re-open the settings panel.
    const index = fields.findIndex(f => f.id === activeElement?.id);
    const field = fields[index];

    // manage form state
    const {
        formState: {errors},
        register,
        setValue,
        clearErrors,
        setError,
        resetField,
    } = useFormContext();

    const formId = (key) => `fields.${index}.${key}`;

    const watchedName = useWatch({name: formId('name')});
    const watchedType = useWatch({name: formId('type')});

    // ── Shared hooks (must run unconditionally, before the early return) ──
    const changeType         = useProductFieldTypeChange({field: field ?? {type: null}, formId});
    const checkIfNameIsValid = useUniqueNameValidator({listName: 'fields', index});

    if (!field) return null;

    // ── Derived display values ────────────────────────────────────────────
    const name      = watchedName || field.name;
    const nameError = get(errors, formId('name'));
    const type      = watchedType || field.type;

    // the name is always kept as a slug
    const onChangeName = (rawName) => {
        const slugified = slugify(transliterate(rawName));
        setValue(formId('name'), slugified);
        if (checkIfNameIsValid(slugified)) {
            setError(formId('name'), {message: useTranslation('Name is already taken')});
        } else {
            clearErrors(formId('name'));
        }
    };

    return (
        <div className="h-100 b-right-1">
            {/* ── Panel header ── */}
            <div className="flex-between b-bottom-1 p-24">
                <div className="i-flex-center s-8 w-100">
                    <strong className={maxWidthClassName(name)}>
                        {nameError ? <span className="invalid-feedback">{useTranslation(nameError.message)}</span> : name}
                    </strong>
                    <span className="color-medium-gray font-size-sm">{type}</span>
                </div>
                <DeselectIcon onDeselect={() => dispatch(unsetActiveElement())} />
            </div>

            {/* ── Form body ── */}
            <div
                className="p-24 font-sm flex-column s-12 with-scrollbar"
                style={{maxHeight: 'calc(100vh - 160px)', overflowY: 'auto'}}
            >
                <InputHidden
                    id={formId('id')}
                    value={field.id}
                    register={register}
                />
                <SettingField
                    as={Input}
                    id={formId('name')}
                    label={useTranslation('Field name')}
                    isRequired={true}
                    defaultValue={field.name}
                    placeholder={useTranslation('Field slug (e.g. my_field)')}
                    onClick={e => { if (e.target.value === 'field') resetField(formId('name')); }}
                    onChangeCapture={debounce(e => { onChangeName(e.target.value); }, 300)}
                    validate={{
                        validate: {alphanumericallyValid, checkIfNameIsValid},
                        required: useTranslation('This field is mandatory'),
                        maxLength,
                    }}
                />
                <SettingField
                    as={Select}
                    id={formId('type')}
                    label={useTranslation('Field type')}
                    isRequired={true}
                    defaultValue={field.type}
                    values={WooCommerceFieldsList}
                    onChangeCapture={e => { changeType(e.target.value); }}
                />
                <SettingField
                    as={Toggle}
                    id={formId('isRequired')}
                    label={useTranslation('Required')}
                    defaultValue={field.isRequired}
                />
                <SettingField
                    as={Input}
                    id={formId('defaultValue')}
                    label={useTranslation('Default value')}
                    placeholder={useTranslation('Default value')}
                    defaultValue={field.defaultValue}
                    validate={{maxLength}}
                />
                <SettingField
                    as={Textarea}
                    id={formId('description')}
                    label={useTranslation('Description')}
                    defaultValue={field.description || ''}
                    placeholder={useTranslation('A brief description (shown only in the admin panel)')}
                    characterLimit={255}
                    rows={3}
                    validate={{maxLength}}
                />
                {canFieldHaveOptions(type) && (
                    <OptionsList
                        listPath={formId('options')}
                        options={field.options ?? []}
                        owner={{fieldId: field.id}}
                        isMulti={type === SELECT_MULTI}
                        onAdd={option => dispatch(addOption({fieldIndex: index, option}))}
                        onSort={sortedOptions => dispatch(setOptions({fieldIndex: index, sortedOptions}))}
                        onDelete={optionIndex => dispatch(deleteOption({fieldIndex: index, optionIndex}))}
                    />
                )}
            </div>
        </div>
    );
};

export default FieldSettingsPanel;
