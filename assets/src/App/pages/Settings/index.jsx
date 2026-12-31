import { useEffect, useRef } from 'react';
import Layout from "../../layout/Layout";
import useTranslation from "../../hooks/useTranslation";
import Button from "../../components/Button";
import {styleVariants} from "../../constants/styles";
import {FormProvider, useForm} from "react-hook-form";
import {fetchSettingValue} from "../../utils/objects";
import {changeCurrentAdminMenuLink, metaTitle, refreshPage} from "../../utils/misc";
import {useDispatch, useSelector} from "react-redux";
import {saveSettings} from "../../redux/reducers/saveSettingsSlice";
import {toast} from "react-hot-toast";
import {flushCookieMessages, setCookieMessage} from "../../utils/cookies";
import Tab from "../../components/Tabs/Tab";
import Tabs from "../../components/Tabs";
import GeneralSettingsTab from "./Tabs/GeneralSettingsTab";
import ContentSettingsTab from "./Tabs/ContentSettingsTab";
import PerformancesTab from "./Tabs/PerformancesTab";
import DangerZoneTab from "./Tabs/DangerZoneTab";

// the on/off settings, with their defaults
const TOGGLES = {
    sync_language: 1,
    enable_admin_menu: 1,
    enable_cpt: 1,
    enable_tax: 1,
    enable_meta: 1,
    enable_cache: 1,
    enable_meta_cache: 0,
    delete_unused_tables: 0,
    delete_tables_when_deactivate: 0,
    delete_posts: 0,
    delete_metadata: 0,
};

// the other settings, with their defaults (cache_config is apart, it must be an object)
const VALUES = {
    language: 'en_US',
    skin: 'light',
    font: 'Inter',
    records_per_page: 20,
    cache_driver: 'files',
    cache_folder: '',
};

const storedValues = () => {
    const stored = (key, defaultValue) => fetchSettingValue(key, document.globals.settings, defaultValue);
    const cacheConfig = stored("cache_config");

    return {
        ...Object.fromEntries(Object.entries(TOGGLES).map(([key, defaultValue]) => [key, !!stored(key, defaultValue)])),
        ...Object.fromEntries(Object.entries(VALUES).map(([key, defaultValue]) => [key, stored(key, defaultValue)])),
        cache_config: (cacheConfig && typeof cacheConfig === 'object') ? cacheConfig : {folder: "cache"},
    };
};

const Settings = () => {
    // manage global state
    const {error: saveError, success: saveSuccess, loading: saveLoading} = useSelector(state => state.saveSettings);
    const dispatch = useDispatch();

    // tracks whether the previous render was mid-save, so the effect below
    // fires exactly once when a save completes (see saveLoading effect)
    const wasSaving = useRef(false);

    useEffect(() => {
        metaTitle(useTranslation("Settings page"));
        changeCurrentAdminMenuLink('#/settings');
        flushCookieMessages();
    }, []);

    const values = storedValues();

    const methods = useForm({
        mode: 'all',
        defaultValues: values
    });

    useEffect(() => {
        methods.trigger();
    }, []);

    const onSubmit = (data) => {
        dispatch(saveSettings({
            ...Object.fromEntries(Object.keys(VALUES).map(key => [key, data[key]])),
            ...Object.fromEntries(Object.keys(TOGGLES).map(key => [key, data[key] ? 1 : 0])),
            cache_config: data.cache_config,
            cache_folder: data.cache_folder ?? "",
            language: data.language || null,
            skin: data.skin || null,
            font: data.font || null
        }));
    };

    useEffect(()=>{
        // fire only on the loading->settled transition, not on mount or on
        // unrelated re-renders -- see the "saveSettingsAction assertion
        // failure" investigation for why a local "was this submit?" boolean
        // set alongside the dispatch() call is unreliable here: it lands one
        // render behind the redux state it's meant to gate.
        if(wasSaving.current && !saveLoading){
            if(saveSuccess){
                setCookieMessage("Settings saved.");
                refreshPage();
            }

            if(saveError !== null){
                toast.error(saveError);
            }
        }

        wasSaving.current = saveLoading;
    }, [saveLoading, saveSuccess, saveError]);

    const buttons = [
        <Button
            key="save-settings"
            testId="save-settings"
            style={styleVariants.PRIMARY}
            size="sm"
            icon="bx:save"
            disabled={!methods.formState.isValid || saveLoading}
        >
            {useTranslation(saveLoading ? 'Loading...' : 'Save')}
        </Button>
    ];

    return (
        <FormProvider {...methods}>
            <form onSubmit={methods.handleSubmit(onSubmit)}>
                <Layout
                    crumbs={[
                        {
                            label: useTranslation("Settings")
                        }
                    ]}
                    title={useTranslation("Settings")}
                    actions={buttons}
                >
                    <Tabs
                        testId="settings-tabs"
                        halfMargin={true}
                        keepMounted={true}
                    >
                        <Tab title={useTranslation("General settings")}>
                            <GeneralSettingsTab {...values} />
                        </Tab>
                        <Tab title={useTranslation("Content settings")}>
                            <ContentSettingsTab {...values} />
                        </Tab>
                        <Tab title={useTranslation("Performances")}>
                            <PerformancesTab {...values} />
                        </Tab>
                        <Tab style={styleVariants.DANGER} title={useTranslation("Danger zone")}>
                            <DangerZoneTab {...values} />
                        </Tab>
                    </Tabs>
                </Layout>
            </form>
        </FormProvider>
    );
};

export default Settings;
