import React, {useRef, useState} from 'react';
import PropTypes from 'prop-types';
import {get} from 'react-hook-form';
import {isArray} from '../../utils/objects';
import useTranslation from "../../hooks/useTranslation";
import {useEscapeToClose} from "../../hooks/useEscapeToClose";
import {onActivationKey} from "../../utils/keyboard.jsx";
import {likeThat} from "../../utils/strings";
import {sizes} from "../../constants/forms.jsx";
import {selectValuesPropType} from "../../constants/propShapes.jsx";

const SelectMulti = ({size= 'default', placeholder, id, disabled = false, defaultValue, description, values, validate, register, errors, setValue, clearErrors, maxItems}) => {

    const error = get(errors, id);

    const [currentValues, setCurrentValues] = useState(isArray(defaultValue) ? defaultValue : []);
    const [dropdownOpen, setDropdownOpen] = useState(false);
    const [searchTerm, setSearchTerm] = useState('');
    const triggerRef = useRef();

    useEscapeToClose(dropdownOpen, () => setDropdownOpen(false), triggerRef);

    const toggleDropdown = () => setDropdownOpen(!dropdownOpen);

    /**
     * Change the selection and close the dropdown.
     *
     * @param {function} update receives the current values, returns the new ones
     * @param {boolean} clear clear the field error (default: only when there is one)
     */
    const updateValues = (update, clear = !!error) => {
        setCurrentValues((current) => {
            const newValues = update(current);
            setValue(id, newValues);
            setDropdownOpen(false);

            if(clear){
                clearErrors(id);
            }

            return newValues;
        });
    };

    /**
     * The label of a selected value, or the value itself when it doesn't match exactly one option.
     *
     * @param {*} value
     * @return {*}
     */
    const labelOf = (value) => {
        const matches = values.flatMap((element) => {
            if(element.options){
                const options = element.options.filter(o => o.value.toString() === value.toString());

                return options.length === 1 ? options : [];
            }

            return element.value === value ? [element] : [];
        });

        return matches.length === 1 ? matches[0].label : value;
    };

    const renderPlaceholder = () => <span>{placeholder || useTranslation('Select items')}</span>;

    /**
     *
     * @return {*}
     */
    const renderItems = () => {

        if(currentValues.length === 0){
            return renderPlaceholder();
        }

        // labelOf() throws on options without a value
        try {
            return currentValues.map((value) => (
                <span key={value} className="item">
                    <span className={`label font-size-${size}`}>
                        {labelOf(value)}
                    </span>
                    <button
                        type="button"
                        className="btn-reset close-item"
                        aria-label={useTranslation("Remove item")}
                        onClick={e => {
                            e.preventDefault();
                            e.stopPropagation();

                            if(!disabled){
                                updateValues(current => current.filter(v => v !== value));
                            }
                        }}
                    >
                        &times;
                    </button>
                </span>
            ));
        } catch (e) {
            return renderPlaceholder();
        }
    };

    /**
     *
     * @return {*}
     */
    const renderClearAll = () => (
        <button
            type="button"
            className="btn-reset close"
            data-testid={`select-multi-clear-all-${id}`}
            aria-label={useTranslation("Clear all")}
            onClick={e => {
                e.preventDefault();
                e.stopPropagation();

                if(!disabled){
                    updateValues(() => [], true);
                }
            }}
        >
            &times;
        </button>
    );

    const flattenValues = (items) => items.flatMap(
        item => item.options ? flattenValues(item.options) : item.value
    );

    /**
     *
     * @return {*}
     */
    const renderDropdown = () => {

        if(maxItems && currentValues.length >= maxItems){
            return null;
        }

        const elements = renderListElements(values);

        if(elements.length === 0){
            return (
                <div
                    data-testid={`select-multi-no-items-${id}`}
                    className="select-items"
                >
                    <div className="p-24">
                        {useTranslation("No items")}
                    </div>
                </div>
            );
        }

        return (
            <div
                data-testid={`select-multi-items-${id}`}
                className="select-items"
            >
                <div className="search-box">
                    <input
                        type="text"
                        className={`form-control ${size}`}
                        placeholder={useTranslation("Filter items")}
                        defaultValue={searchTerm}
                        onChange={e => setSearchTerm(e.target.value)}
                    />
                </div>
                <ul
                    role="listbox"
                    className={`select-items-list font-size-${size}`}
                >
                    {elements}
                </ul>
                {!maxItems && (
                    <div className={`select-all font-size-${size}`}>
                        <button
                            type="button"
                            className="btn-reset"
                            onClick={e => {
                                e.preventDefault();
                                updateValues(() => flattenValues(values), true);
                            }}
                        >
                            {useTranslation("Select all")}
                        </button>
                    </div>
                )}
            </div>
        );
    };

    /**
     *
     * @param elements
     */
    const renderListElements = (elements) => {
        return elements
            .filter((element) => {
                if(searchTerm !== '' && element.value && element.label){
                    return (
                        likeThat(element.value, searchTerm) ||
                        likeThat(element.label, searchTerm)
                    );
                }

                return true;
            })
            .filter((element) => {
                if(element.value){
                    return !currentValues.includes(element.value);
                }

                return true;
            })
            .map((element, index) => {

                if(element.options){
                    return (
                        <React.Fragment key={element.label ?? index}>
                            <li className="optgroup">
                                {element.label}
                            </li>
                            {renderListElements(element.options)}
                        </React.Fragment>
                    );
                }

                const selectItem = () => updateValues(current => [...current, element.value]);

                return (
                    <li
                        key={index}
                        role="option"
                        aria-selected={false}
                        tabIndex={0}
                        className="select-item"
                        onClick={e => {
                            // CardRow wraps this in a native <label> for a11y; without
                            // preventDefault the browser also fires a synthetic click on
                            // the first labelable descendant (e.g. the search input),
                            // corrupting this selection. See SelectMulti's other button
                            // handlers (clear-all, select-all, chip-remove) for the same
                            // pattern.
                            e.preventDefault();
                            e.stopPropagation();
                            selectItem();
                        }}
                        onKeyDown={onActivationKey(selectItem)}
                    >
                        {element.label}
                    </li>
                );
            })
    };

    return (
        <React.Fragment>
            <div
                className="acpt-select-multi"
                data-testid={`select-multi-${id}`}
            >
                <input
                    id={id}
                    name={id}
                    type="hidden"
                    defaultValue={currentValues}
                    data-testid={`select-multi-${id}-input`}
                    {...register(id, validate)}
                />
                <div
                    ref={triggerRef}
                    className={`placeholder ${size} ${error ? 'has-errors': ''} ${disabled ? 'disabled' : ''}`}
                    role="button"
                    tabIndex={disabled ? -1 : 0}
                    aria-haspopup="listbox"
                    aria-expanded={dropdownOpen}
                    onClick={e => {
                        // See the item onClick below: CardRow's native <label> wrapper
                        // forwards an extra synthetic click to the first labelable
                        // descendant (e.g. the "Clear all" button) unless prevented.
                        e.preventDefault();
                        e.stopPropagation();

                        if(!disabled){
                            toggleDropdown();
                        }
                    }}
                    onKeyDown={disabled ? undefined : onActivationKey(toggleDropdown)}
                >
                    <div data-testid={`select-multi-${id}-items`} className="items">{renderItems()}</div>
                    {!dropdownOpen && currentValues.length > 0 && renderClearAll()}
                    <div className="divider"/>
                    <div className="caret"/>
                </div>
                {dropdownOpen && renderDropdown()}
            </div>
            {error && <div className="invalid-feedback">{error.message}</div>}
            {description && (
                <div className="form-description">{description}</div>
            )}
        </React.Fragment>
    );
};

SelectMulti.propTypes = {
    id: PropTypes.string.isRequired,
    size: PropTypes.oneOf(sizes),
    placeholder: PropTypes.string,
    // a caller may still hold a legacy single-string value (e.g. a
    // ConditionalRenderingElement value before it's normalized to an
    // array) -- isArray() above already falls back to [] for that case.
    defaultValue: PropTypes.oneOfType([PropTypes.array, PropTypes.string]),
    description: PropTypes.string,
    disabled: PropTypes.bool,
    values: selectValuesPropType.isRequired,
    validate: PropTypes.object,
    register: PropTypes.func.isRequired,
    setValue: PropTypes.func.isRequired,
    clearErrors: PropTypes.func.isRequired,
    errors: PropTypes.object.isRequired,
    maxItems: PropTypes.number
};

export default SelectMulti;