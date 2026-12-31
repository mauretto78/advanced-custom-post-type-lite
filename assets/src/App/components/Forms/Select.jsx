import React from 'react';
import PropTypes from 'prop-types';
import {get} from 'react-hook-form';
import {sizes} from "../../constants/forms.jsx";
import {selectValuesPropType, inlineStyleShape} from "../../constants/propShapes.jsx";

const renderOption = (option) => (
    <option key={option.value} value={option.value === null ? "" : option.value}>{option.label}</option>
);

const Select = ({size= 'default', placeholder, id, defaultValue, description, values, onChangeCapture, onBlur, validate, register, errors, disabled, muted, style}) => {

    const error = get(errors, id);
    const {onBlur: registerOnBlur, ...registerRest} = register(id, validate);

    // Remount the <select> once both the defaultValue and the options are there: React applies
    // defaultValue only on mount, and options that arrive later (fetched in an effect) left it
    // showing the placeholder. Without distinct keys React reuses the same <div> and <select>
    // and only swaps the class, so nothing remounts (#1455).
    const hasValues = defaultValue && values.length > 0;

    return (
        <div
            key={hasValues ? "with-values" : "without-values"}
            className={`acpt-select-wrapper-${hasValues ? "with" : "without"}-values`}
            data-current-value={hasValues ? defaultValue : null}
        >
            <div
                style={style}
                className={muted ? '' : `acpt-select ${size} ${disabled ? 'disabled' : ''}`}
            >
                <select
                    id={id}
                    name={id}
                    data-testid={`select-${id}`}
                    defaultValue={hasValues ? defaultValue : null}
                    placeholder={placeholder}
                    onChangeCapture={onChangeCapture}
                    onBlur={(e) => {
                        registerOnBlur(e);
                        onBlur?.(e);
                    }}
                    disabled={disabled}
                    aria-invalid={error ? "true" : "false"}
                    className={muted ? 'muted' :`form-control ${size} ${error ? 'has-errors': ''}`}
                    {...registerRest}
                >
                    {values.map((value) => value.options ? (
                        <optgroup key={value.label} label={value.label} data-original={value.originalLabel || value.label}>
                            {value.options.map(renderOption)}
                        </optgroup>
                    ) : renderOption(value))}
                </select>
            </div>
            {error && <div data-testid={`select-error-${id}`} className="invalid-feedback">{error.message}</div>}
            {description && (
                <div className="form-description">{description}</div>
            )}
        </div>
    );
};

Select.propTypes = {
    id: PropTypes.string.isRequired,
    size: PropTypes.oneOf(sizes),
    style: inlineStyleShape,
    placeholder: PropTypes.string,
    defaultValue: PropTypes.string,
    description: PropTypes.string,
    isMulti: PropTypes.bool,
    disabled: PropTypes.bool,
    muted: PropTypes.bool,
    values: selectValuesPropType.isRequired,
    validate: PropTypes.object,
    register: PropTypes.func.isRequired,
    errors: PropTypes.object.isRequired,
    onChangeCapture: PropTypes.func,
    onBlur: PropTypes.func,
};

export default Select;