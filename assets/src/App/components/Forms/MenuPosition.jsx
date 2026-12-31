import React, {useRef} from 'react';
import PropTypes from 'prop-types';
import useTranslation from "../../hooks/useTranslation";
import InputHidden from "./InputHidden";
import {sizes} from "../../constants/forms.jsx";
import {stripHtml} from "../../utils/strings.jsx";

/**
 * Describe a menu position as "before" or "after" one of the existing menu items.
 *
 * @param {string|number|null} value
 * @return {{position: string|null, menu: string|null}}
 */
const closestMenuItem = (value) => {

    if(value){
        const position = parseInt(value);
        const keys = Object.keys(document.globals.menu);

        for (const key of keys) {
            if(parseInt(key) + 1 === position) return {position: 'after', menu: key};
            if(parseInt(key) - 1 === position) return {position: 'before', menu: key};
        }

        const index = keys.findIndex((key) => parseInt(key) === position);

        if(keys[index + 1]) return {position: 'before', menu: keys[index + 1]};
        if(keys[index - 1]) return {position: 'after', menu: keys[index - 1]};
    }

    return {position: null, menu: null};
};

const MenuPosition = ({id, size = "default", register, setValue, defaultValue, description}) => {

    const positionRef = useRef(null);
    const menuRef = useRef(null);

    const onChangeCapture = () => {
        const position = positionRef.current.value;
        const menu = menuRef.current.value;

        if(position && menu){
            const newPosition = (position === 'after') ? (parseInt(menu) + 1) : (parseInt(menu) - 1);
            setValue(id, newPosition);
        }
    };

    const {position: defaultPosition, menu: defaultMenu} = closestMenuItem(defaultValue);

    return (
        <React.Fragment>
            <InputHidden
                register={register}
                id={id}
                value={defaultValue}
            />
            <div className="i-flex-center s-8 w-100">
                <div className={`acpt-select w-50 ${size}`}>
                    <select
                        ref={positionRef}
                        data-testid={`position-${id}`}
                        className={`form-control ${size}`}
                        onChangeCapture={onChangeCapture}
                        defaultValue={defaultPosition}
                    >
                        <option value="">{useTranslation("Select")}</option>
                        <option value="after">{useTranslation("After")}</option>
                        <option value="before">{useTranslation("Before")}</option>
                    </select>
                </div>
                <div className={`acpt-select w-50 ${size}`}>
                    <select
                        ref={menuRef}
                        data-testid={`menu-${id}`}
                        className={`form-control ${size}`}
                        onChangeCapture={onChangeCapture}
                        defaultValue={defaultMenu}
                    >
                        <option value="">{useTranslation("Select")}</option>
                        {Object.entries(document.globals.menu).map(([key, item]) => (
                            <option key={key} value={key}>
                                {item[0] !== '' ? stripHtml(item[0]) : '----'}
                            </option>
                        ))}
                    </select>
                </div>
            </div>
            {description && (
                <div className="form-description">{description}</div>
            )}
        </React.Fragment>
    );
};

MenuPosition.propTypes = {
    size: PropTypes.oneOf(sizes),
    id: PropTypes.string.isRequired,
    // A round trip through RHF's native hidden <input> (InputHidden below)
    // returns a string even though it was seeded as a number -- comparisons
    // in closestMenuItem() above coerce with parseInt().
    defaultValue: PropTypes.oneOfType([PropTypes.number, PropTypes.string]),
    description: PropTypes.string,
    setValue: PropTypes.func.isRequired,
    register: PropTypes.func.isRequired,
};

export default MenuPosition;