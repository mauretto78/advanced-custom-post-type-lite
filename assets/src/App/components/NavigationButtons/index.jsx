import React from 'react';
import PropTypes from "prop-types";
import {useFormContext} from "react-hook-form";
import {isEmpty} from "../../utils/objects";
import {useTabsKeyboardNav} from "../../hooks/useTabsKeyboardNav";

const NavigationButtons = ({stepActive, setStepActive, setFormValues = null, steps}) => {

    const { getValues, formState } = useFormContext();

    const activeIndex = parseInt(stepActive);
    const formStateIsValid = isEmpty(formState.errors);

    const goToStep = (index) => {
        if(index === activeIndex || !formStateIsValid){
            return;
        }

        if(setFormValues){
            setFormValues((oldValues) => {
                oldValues[activeIndex+1] = getValues();

                return oldValues;
            });
        }

        setStepActive(index);
    };

    const {getTabProps} = useTabsKeyboardNav(activeIndex, goToStep, steps.length);

    return (
        <div className="acpt-tabs mb-12">
            <ul role="tablist" className={`acpt-tablist mb-12 ${formStateIsValid ? "valid" : "invalid"}`}>
                {steps.map((step, index) => (
                    <li
                        className={`acpt-accordion-tab ${index === activeIndex ? 'active' : ''}`}
                        key={index}
                        role="tab"
                        {...getTabProps(index)}
                        aria-disabled={index !== activeIndex && !formStateIsValid}
                    >
                        <span>
                            {step.title}
                        </span>
                    </li>
                ))}
            </ul>
        </div>
    );
};

NavigationButtons.propTypes = {
    setFormValues: PropTypes.func,
    setStepActive: PropTypes.func.isRequired,
    stepActive: PropTypes.number.isRequired,
    steps: PropTypes.arrayOf(PropTypes.shape({
        title:  PropTypes.string.isRequired,
        description:  PropTypes.string.isRequired,
    })).isRequired,
};

export default NavigationButtons;