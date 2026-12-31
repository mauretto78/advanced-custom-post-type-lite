import React from 'react';
import PropTypes from 'prop-types';
import useTranslation from "../../../../hooks/useTranslation";
import CardRow from "../../../../components/Card/CardRow";
import {useFormContext} from "react-hook-form";
import Input from "../../../../components/Forms/Input";
import DriverTest from "./DriverTest";

const DriverConfig = ({driver, config}) => {

    // form context
    const {register, formState: {errors}} = useFormContext();

    const field = (name, defaultValue, description, type) => (
        <Input
            type={type}
            id={`cache_config.${name}`}
            description={description}
            register={register}
            errors={errors}
            isRequired={true}
            defaultValue={config?.[name] ?? defaultValue}
            validate={{
                required: "This field is mandatory"
            }}
        />
    );

    switch (driver) {
        case "files":
            return (
                <CardRow
                    label={useTranslation("Cache folder settings")}
                    value={
                        <React.Fragment>
                            {field("folder", "cache", useTranslation("Set the cache folder"))}
                            <DriverTest driver={driver} />
                        </React.Fragment>
                    }
                />
            );

        case "redis":
            return (
                <CardRow
                    label={useTranslation("Redis settings")}
                    value={
                        <div>
                            <div className="container">
                                <div className="col-4">
                                    {field("redis_host", "127.0.0.1", useTranslation("Set the Redis host"))}
                                </div>
                                <div className="col-4">
                                    {field("redis_port", 6379, useTranslation("Set the Redis port"))}
                                </div>
                                <div className="col-4">
                                    {field("redis_database", 0, useTranslation("Set the Redis database"), "number")}
                                </div>
                            </div>
                            <DriverTest driver={driver} />
                        </div>
                    }
                />
            );

        case "memcached":
            return (
                <CardRow
                    label={useTranslation("Memcached settings")}
                    value={
                        <div>
                            <div className="container">
                                <div className="col-6">
                                    {field("memcached_host", "127.0.0.1", useTranslation("Set the Memcached host"))}
                                </div>
                                <div className="col-6">
                                    {field("memcached_port", 11211, useTranslation("Set the Memcached port"))}
                                </div>
                            </div>
                            <DriverTest driver={driver} />
                        </div>
                    }
                />
            );

        default:
            return null;
    }
};

DriverConfig.propTypes = {
    driver: PropTypes.string,
    config: PropTypes.object,
};

export default DriverConfig;
