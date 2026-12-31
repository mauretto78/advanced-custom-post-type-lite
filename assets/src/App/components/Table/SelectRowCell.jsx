import React from 'react';
import PropTypes from 'prop-types';
import {useFormContext} from "react-hook-form";

/**
 * First cell of the row of an admin list: selects the record for the bulk actions
 */
const SelectRowCell = ({id, testId, onSelect}) => {

    const {register} = useFormContext();
    const formId = `elements.${id}`;

    return (
        <td style={{width: "24px"}}>
            <label
                data-testid={testId}
                className="checkbox"
                htmlFor={formId}
            >
                <input
                    type="checkbox"
                    id={formId}
                    defaultChecked={false}
                    {...register(formId)}
                    onClick={onSelect && (e => onSelect(id, e.currentTarget.checked, e))}
                />
                <span/>
            </label>
        </td>
    );
};

SelectRowCell.propTypes = {
    id: PropTypes.string.isRequired,
    testId: PropTypes.string,
    onSelect: PropTypes.func,
};

export default SelectRowCell;
