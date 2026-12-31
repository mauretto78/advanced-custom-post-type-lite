import React from 'react';
import PropTypes from 'prop-types';
import {FormProvider} from "react-hook-form";
import Layout from "../../layout/Layout.jsx";
import Button from "../Button/index.jsx";
import Card from "../Card/index.jsx";
import NavigationButtons from "../NavigationButtons";
import StepsHeader from "./StepsHeader.jsx";
import {styleVariants} from "../../constants/styles.jsx";
import useTranslation from "../../hooks/useTranslation.jsx";

/**
 * The page of a wizard step (tables, dynamic blocks). A new item goes through the steps one by one,
 * and is saved at the last one; while editing, each step is a tab with its own Save button.
 *
 * @param {number} index       position of the step; its values are stored under `index + 1`
 * @param {object} methods     the form of the step, from useForm()
 * @param {function} toValues  turns the form data into the values to save
 * @param {boolean} disabled  disables the button that submits the step
 * @param {string} cardStyle  style of the card around the step
 * @param {boolean} isCanvas  the step is a canvas: no card and no steps header around it
 * @param {React.ReactNode} extraAction  one more button, before the one that submits the step
 */
const StepForm = ({index, methods, toValues = data => data, disabled, cardStyle, isCanvas = false, extraAction, title, crumbs, headings, stepActive, setStepActive, handleSubmit, edit = false, setFormValues = null, children}) => {

    const isLast = index === headings.length - 1;
    const isSave = edit || isLast;

    const onSubmit = (data) => {
        handleSubmit(toValues(data), index + 1);

        if(!isSave){
            setStepActive(index + 1);
        }
    };

    const actions = [];

    if(!edit && index > 0){
        actions.push(
            <Button key="prev-step" testId="prev-step" type="button" size="sm" icon="bx:chevron-left" onClick={() => setStepActive(index - 1)} style={styleVariants.OUTLINED_PRIMARY}>
                {useTranslation("Previous Step")}
            </Button>
        );
    }

    if(extraAction){
        actions.push(extraAction);
    }

    actions.push(
        <Button
            key="next-step"
            testId="next-step"
            style={isSave ? styleVariants.PRIMARY : styleVariants.OUTLINED_PRIMARY}
            size="sm"
            icon={isSave ? "bx:save" : "bx:chevron-right"}
            iconPosition={isSave ? "left" : "right"}
            disabled={disabled}
        >
            {isSave ? useTranslation("Save") : useTranslation("Next Step")}
        </Button>
    );

    return (
        <FormProvider {...methods}>
            <form onSubmit={methods.handleSubmit(onSubmit)}>
                <Layout title={title} actions={actions} crumbs={crumbs}>
                    {edit && (
                        <NavigationButtons
                            setFormValues={setFormValues}
                            stepActive={stepActive}
                            setStepActive={setStepActive}
                            steps={headings}
                        />
                    )}
                    {isCanvas ? children : (
                        <Card style={cardStyle}>
                            {!edit && (
                                <StepsHeader
                                    stepActive={stepActive}
                                    headings={headings}
                                />
                            )}
                            {children}
                        </Card>
                    )}
                </Layout>
            </form>
        </FormProvider>
    );
};

// what a wizard passes to every step
export const stepPropTypes = {
    headings: PropTypes.arrayOf(PropTypes.shape({
        title:  PropTypes.string.isRequired,
        description:  PropTypes.string.isRequired,
    })).isRequired,
    title: PropTypes.string.isRequired,
    crumbs: PropTypes.arrayOf(PropTypes.object).isRequired,
    stepActive: PropTypes.number.isRequired,
    setStepActive: PropTypes.func.isRequired,
    handleSubmit: PropTypes.func.isRequired,
    formValues: PropTypes.object.isRequired,
    setFormValues: PropTypes.func,
    edit: PropTypes.bool,
};

StepForm.propTypes = {
    ...stepPropTypes,
    index: PropTypes.number.isRequired,
    methods: PropTypes.object.isRequired,
    toValues: PropTypes.func,
    disabled: PropTypes.bool,
    cardStyle: PropTypes.string,
    isCanvas: PropTypes.bool,
    extraAction: PropTypes.element,
    children: PropTypes.node,
};

export default StepForm;
