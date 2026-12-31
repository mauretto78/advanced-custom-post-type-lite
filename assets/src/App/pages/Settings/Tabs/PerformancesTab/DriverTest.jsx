import React, {useEffect, useState} from 'react';
import PropTypes from 'prop-types';
import useTranslation from "../../../../hooks/useTranslation";
import {wpAjaxRequest} from "../../../../utils/ajax";
import {useFormContext, useWatch} from "react-hook-form";
import {styleVariants} from "../../../../constants/styles.jsx";
import Alert from "../../../../components/Alert/index.jsx";
import DangerousContent from "../../../../components/DangerousContent";

const DriverTest = ({driver}) => {
    // form context
    const {control} = useFormContext();
    const config = useWatch({control, name: "cache_config"});

    const [loading, setLoading] = useState(false);
    const [result, setResult] = useState(null);
    const [success, setSuccess] = useState(null);

    const showResult = (success, result) => {
        setLoading(false);
        setResult(result);
        setSuccess(success);
    };

    useEffect(() => {
        showResult(null, null);
    }, [driver]);

    const testConnection = () => {
        setLoading(!loading);

        wpAjaxRequest("cacheConnectionTestAction", {driver, config})
            .then(res => {
                showResult(!!res.success, res.success ? useTranslation("Driver connection ok") : res.error);
            })
            .catch(err => {
                showResult(false, err.message);
                console.error(err);
            });
    };

    return (
        <div className="mt-12">
            {result && (
                <div className="mb-12">
                    <Alert style={success ? styleVariants.SUCCESS : styleVariants.DANGER}>
                        <DangerousContent element="span" content={result}/>
                    </Alert>
                </div>
            )}
            {!loading && (
                <button
                    type="button"
                    className="btn-reset"
                    onClick={e => {
                        e.preventDefault();
                        testConnection();
                    }}
                >
                    {useTranslation("Test driver connection")}
                </button>
            )}
        </div>
    );
};

DriverTest.propTypes = {
    driver: PropTypes.string,
};

export default DriverTest;
