import React, {useState} from 'react';
import PropTypes from 'prop-types';
import useTranslation from "../../../../hooks/useTranslation";
import Card from "../../../../components/Card";
import CardRow from "../../../../components/Card/CardRow";
import StepField from "../../../../components/Steps/StepField.jsx";
import Toggle from "../../../../components/Forms/Toggle";
import Button from "../../../../components/Button";
import {styleVariants} from "../../../../constants/styles";
import {wpAjaxRequest} from "../../../../utils/ajax";
import {toast} from "react-hot-toast";
import Select from "../../../../components/Forms/Select";
import {cacheDriverList} from "../../../../constants/cache";
import DriverConfig from "./DriverConfig";
import CacheStats from "./CacheStats";

const PerformancesTab = ({enable_cache, enable_meta_cache, cache_driver, cache_config, cache_folder}) => {

    // local state
    const [cache, setCache] = useState(enable_cache);
    const [driver, setDriver] = useState(cache_driver);
    const [flushing, setFlushing] = useState(false);
    const [statsRefreshKey, setStatsRefreshKey] = useState(0);

    const handleFlushCache = () => {
        setFlushing(true);
        wpAjaxRequest("flushCacheAction", {})
            .then(res => {
                if(res.success === true){
                    toast.success(res.message ?? useTranslation("Cache was successfully flushed"));
                    setStatsRefreshKey(k => k + 1);
                } else {
                    toast.error(res.error ?? useTranslation("Could not flush the cache"));
                }
            })
            .catch(err => {
                console.error(err);
                toast.error(useTranslation("Could not flush the cache"));
            })
            .finally(() => setFlushing(false))
        ;
    };

    return (
        <Card>
            <StepField
                as={Toggle}
                label={useTranslation("Enable ACPT cache")}
                id="enable_cache"
                description={useTranslation("Enable the ACPT cache. The cache stores the MySQL results in simple textual files to avoid useless DB calls.")}
                defaultValue={enable_cache}
                onChangeCapture={() => setCache(!cache)}
            />
            {cache && (
                <React.Fragment>
                    <StepField
                        as={Toggle}
                        label={useTranslation("Enable cache for meta data")}
                        id="enable_meta_cache"
                        description={useTranslation("Enable cache for meta data")}
                        defaultValue={enable_meta_cache}
                    />
                    <StepField
                        as={Select}
                        label={useTranslation("Cache driver")}
                        id="cache_driver"
                        placeholder={useTranslation("Set the desired cache driver to improve ACPT performances")}
                        description={useTranslation("Set the desired cache driver to improve ACPT performances")}
                        defaultValue={cache_driver}
                        values={cacheDriverList}
                        onChangeCapture={e => setDriver(e.target.value)}
                    />
                    <DriverConfig config={cache_config} driver={driver} />
                    {driver === "files" && (
                        <StepField
                            label={useTranslation("Cache folder (absolute path)")}
                            id="cache_folder"
                            description={useTranslation("Optional: specify an absolute server path for the cache directory (e.g. /var/cache/acpt). Leave empty to use the default plugin directory.")}
                            defaultValue={cache_folder ?? ""}
                        />
                    )}
                    <CardRow
                        label={useTranslation("Cache stats")}
                        value={<CacheStats refreshKey={statsRefreshKey}/>}
                    />
                    <CardRow
                        label={useTranslation("Flush the ACPT cache")}
                        value={
                            <Button
                                style={styleVariants.SECONDARY}
                                disabled={flushing}
                                testId="flush-cache"
                                onClick={e => {
                                    e.preventDefault();
                                    handleFlushCache();
                                }}
                            >
                                {flushing ? useTranslation("Flushing…") : useTranslation("Flush cache")}
                            </Button>
                        }
                    />
                </React.Fragment>
            )}
        </Card>
    );
};

PerformancesTab.propTypes = {
    enable_cache: PropTypes.bool,
    enable_meta_cache: PropTypes.bool,
    cache_driver: PropTypes.string,
    cache_config: PropTypes.object,
    cache_folder: PropTypes.string,
};

export default PerformancesTab;
