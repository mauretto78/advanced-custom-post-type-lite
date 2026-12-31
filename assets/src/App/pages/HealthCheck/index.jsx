import React, {useEffect, useState} from 'react';
import useTranslation from "../../hooks/useTranslation";
import Layout from "../../layout/Layout";
import Card from "../../components/Card";
import CardRow from "../../components/Card/CardRow";
import Button from "../../components/Button";
import {styleVariants} from "../../constants/styles";
import {changeCurrentAdminMenuLink, metaTitle} from "../../utils/misc";
import {wpAjaxRequest} from "../../utils/ajax";
import {toast} from "react-hot-toast";
import Alert from "../../components/Alert";
import {Link} from "react-router-dom";

// what the server checks: each one is "ok" or an error
const CHECKS = [
    "version",
    "db",
    "cache",
];

const HealthCheck = () => {
    // manage local state
    const [healthCheck, setHealthCheck] = useState(null);
    const [fetchingError, setFetchingError] = useState(null);

    /**
     * Run Repair tool
     */
    const runRepair = () => {
        wpAjaxRequest("runRepairAction", {})
            .then(res => {
                if(res.success){
                    toast.success(useTranslation("The repair was carried out successfully."));
                    runHealthCheck();
                } else {
                    toast.error(res.error);
                }
            })
            .catch(err => {
                console.error(err);
                toast.error(useTranslation("Something went wrong, please retry."));
            })
    };

    /**
     * Run Health Check
     */
    const runHealthCheck = () => {
        setHealthCheck(null);
        setFetchingError(null);

        wpAjaxRequest("healthCheckAction", {})
            .then(res => {
                if(!CHECKS.every(check => typeof res?.[check] === 'string')){
                    setFetchingError("Fetching error occurred.");
                    return;
                }

                setHealthCheck(res);
            })
            .catch(err => {
                console.error(err);
                setFetchingError(useTranslation("Something went wrong, please retry."));
                toast.error(useTranslation("Something went wrong, please retry."));
            })
    };

    useEffect(() => {
        metaTitle(useTranslation("Health check"));
        changeCurrentAdminMenuLink('#/tools');
        runHealthCheck();
    }, []);

    const actions = [
        <Button
            testId="run-health-check"
            key="run-health-check"
            style={styleVariants.OUTLINED_PRIMARY}
            size="sm"
            icon="bx:check-circle"
            onClick={(e) => {
                e.preventDefault();
                runHealthCheck();
            }}
        >
            {useTranslation("Run health check")}
        </Button>
    ];

    if(healthCheck && CHECKS.some(check => healthCheck[check] !== 'ok')){
        actions.push(
            <Button
                key="repair"
                testId="repair"
                style={styleVariants.PRIMARY}
                size="sm"
                icon="bx:wrench"
                onClick={(e) => {
                    e.preventDefault();
                    runRepair();
                }}
            >
                {useTranslation("Launch the repair")}
            </Button>
        );
    }

    // Custom Content Tables not on InnoDB: reported only, the repair never converts them (#1455 L4)
    const cctEngines = typeof healthCheck?.cct_engines === 'object' ? healthCheck.cct_engines ?? {} : {};
    const cctEngineNames = Object.keys(cctEngines);
    const tCctEngines = useTranslation("These tables don't use InnoDB, so their records don't roll back and foreign keys can't be added:");
    const tCctEnginesFix = useTranslation("Switch them to InnoDB from the Custom Content Tables list.");

    const renderHealthElement = (element) => (
        <div className={`color-${element === 'ok' ? 'success' : 'danger'}`}>
            {element}
        </div>
    );

    return (
        <Layout
            title={useTranslation("Health check")}
            actions={actions}
            crumbs={[
                {
                    label: useTranslation("ACPT Tools"),
                    link: "/tools"
                },
                {
                    label: useTranslation("Health check")
                }
            ]}
        >
            {fetchingError ? (
                <Alert style={styleVariants.WARNING}>
                    {fetchingError}
                </Alert>
            ) : healthCheck ? (
                <Card title={useTranslation("Health check")}>
                    <CardRow
                        label={useTranslation("Plugin version")}
                        value={renderHealthElement(healthCheck.version)}
                    />
                    <CardRow
                        label={useTranslation("DB status")}
                        value={renderHealthElement(healthCheck.db)}
                    />
                    <CardRow
                        label={useTranslation("Cache")}
                        value={renderHealthElement(healthCheck.cache)}
                    />
                </Card>
            ) : (
                <Alert style={styleVariants.WARNING}>
                    Health check running...
                </Alert>
            )}
        </Layout>
    );
};

export default HealthCheck;
