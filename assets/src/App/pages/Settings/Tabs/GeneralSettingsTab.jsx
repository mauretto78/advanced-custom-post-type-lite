import React, {useState} from 'react';
import PropTypes from 'prop-types';
import useTranslation from "../../../hooks/useTranslation";
import Card from "../../../components/Card";
import CardRow from "../../../components/Card/CardRow";
import StepField from "../../../components/Steps/StepField.jsx";
import {useFormContext} from "react-hook-form";
import Select from "../../../components/Forms/Select";
import {fontList} from "../../../constants/fonts";
import Toggle from "../../../components/Forms/Toggle";
import {skinList} from "../../../constants/skins";

const GeneralSettingsTab = ({language, font, skin, records_per_page, enable_admin_menu, sync_language}) => {
    const {globals} = document.globals;
    const {register, formState: {errors}} = useFormContext();

    const [languageDisabled, setLanguageDisabled] = useState(sync_language);

    const siteLanguage = globals.available_languages.find(l => l?.value === globals.language) ?? {value: "en_US", label: "English US"};

    return (
        <Card>
            <CardRow
                label={useTranslation("Language")}
                value={languageDisabled ? (
                    <React.Fragment>
                        <div className="acpt-select">
                            <select className="form-control" disabled={true}>
                                <option value={siteLanguage.value}>
                                    {siteLanguage.label}
                                </option>
                            </select>
                        </div>
                        <div className="form-description">
                            {useTranslation("Set the language of the plug-in")}
                        </div>
                    </React.Fragment>
                ) : (
                    <Select
                        id="language"
                        placeholder={useTranslation("Set the language of the plug-in")}
                        description={useTranslation("Set the language of the plug-in")}
                        register={register}
                        defaultValue={sync_language ? globals.language : language}
                        values={globals.available_languages}
                        isRequired={true}
                        errors={errors}
                        validate={{
                            required: "This field is mandatory"
                        }}
                    />
                )}
            />
            <StepField
                as={Toggle}
                label={useTranslation("Sync language with locale")}
                id="sync_language"
                description={useTranslation("Automatically synchronize the application language with the selected locale settings, if applicable.")}
                defaultValue={sync_language}
                onChangeCapture={e => setLanguageDisabled(e.target.checked)}
            />
            <StepField
                as={Select}
                label={useTranslation("Skin")}
                id="skin"
                placeholder={useTranslation("Set the desired skin to be applied to the UI interface")}
                description={useTranslation("Set the desired skin to be applied to the UI interface")}
                defaultValue={skin}
                values={skinList}
                isRequired={true}
                validate={{
                    required: "This field is mandatory"
                }}
            />
            <StepField
                as={Select}
                label={useTranslation("Font")}
                id="font"
                placeholder={useTranslation("Set the font of the plug-in")}
                description={useTranslation("Set the font of the plug-in")}
                defaultValue={font}
                values={fontList}
                isRequired={true}
                validate={{
                    required: "This field is mandatory"
                }}
            />
            <StepField
                label={useTranslation("Records per page")}
                type="number"
                id="records_per_page"
                description={useTranslation("Set the number of records per page in your ACPT dashboards.")}
                isRequired={true}
                defaultValue={records_per_page}
                min={1}
                max={200}
                validate={{
                    required: "This field is mandatory"
                }}
            />
            <StepField
                as={Toggle}
                label={useTranslation("Enable Admin menu")}
                id="enable_admin_menu"
                description={useTranslation("Enable the WordPress admin menu for faster, easier dashboard navigation.")}
                defaultValue={enable_admin_menu}
            />
        </Card>
    );
};

GeneralSettingsTab.propTypes = {
    language: PropTypes.string,
    font: PropTypes.string,
    skin: PropTypes.string,
    enable_admin_menu: PropTypes.bool,
    sync_language: PropTypes.bool,
    records_per_page: PropTypes.number
};

export default GeneralSettingsTab;
