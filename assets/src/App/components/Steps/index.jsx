import React from "react";
import PropTypes from 'prop-types';

const Steps = ({steps, activeStep = 0}) => {

    const step = steps[Math.max(0, Math.min(activeStep, steps.length - 1))];

    return step ? <div>{step}</div> : null;
};

Steps.propTypes = {
    activeStep: PropTypes.number,
    steps: PropTypes.arrayOf(PropTypes.element).isRequired
};

export default Steps;