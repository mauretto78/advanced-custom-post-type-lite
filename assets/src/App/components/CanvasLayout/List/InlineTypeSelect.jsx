import React, {useState} from 'react';
import PropTypes from 'prop-types';
import {useFormContext} from "react-hook-form";
import MetaFieldType from "../../MetaFieldType/index.jsx";
import Select from "../../Forms/Select.jsx";
import CanvasTypeTrigger from "../CanvasTypeTrigger.jsx";

export const TypeBadge = ({type}) => (
    <MetaFieldType
        fieldType={type}
        css="font-size-xs with-primary-border color-primary b-rounded py-4 px-8"
    />
);

TypeBadge.propTypes = {
    type: PropTypes.string,
};

/**
 * The type badge of a canvas card, that turns into a select when activated
 */
const InlineTypeSelect = ({id, type, types, onChange}) => {

    const [isEditing, setIsEditing] = useState(false);
    const {register, formState: {errors}} = useFormContext();

    if (!isEditing) {
        return (
            <CanvasTypeTrigger onActivate={() => setIsEditing(true)}>
                <TypeBadge type={type} />
            </CanvasTypeTrigger>
        );
    }

    return (
        <div
            role="presentation"
            onClick={e => e.stopPropagation()}
            onBlur={() => setIsEditing(false)}
            style={{minWidth: "160px"}}
        >
            <Select
                size="xs"
                // eslint-disable-next-line jsx-a11y/no-autofocus -- deliberate: focuses the type select only after the user's own click/keyboard activation opened this edit group, not on page load
                autoFocus
                register={register}
                id={id}
                errors={errors}
                defaultValue={type}
                values={types}
                onChangeCapture={e => {
                    onChange(e.target.value);
                    setIsEditing(false);
                }}
            />
        </div>
    );
};

InlineTypeSelect.propTypes = {
    id: PropTypes.string.isRequired,
    type: PropTypes.string,
    types: PropTypes.array.isRequired,
    onChange: PropTypes.func.isRequired,
};

export default InlineTypeSelect;
