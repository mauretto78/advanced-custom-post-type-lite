import React from 'react';
import PropTypes from 'prop-types';

const InputHidden = ({id, value, register}) => (
    <input
        id={id}
        name={id}
        type="hidden"
        value={value || ''}
        {...register(id)}
    />
);

InputHidden.propTypes = {
    id: PropTypes.string.isRequired,
    value: PropTypes.oneOfType([
        PropTypes.string,
        PropTypes.number,
    ]),
    register: PropTypes.func.isRequired
};

export default InputHidden;