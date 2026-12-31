import React from 'react';
import PropTypes from 'prop-types';
import useTranslation from "../../../hooks/useTranslation";
import Card from "../../../components/Card";
import StepField from "../../../components/Steps/StepField.jsx";
import Toggle from "../../../components/Forms/Toggle";
import LockedSettingRow from "../../../lite/LockedSettingRow.jsx";

const ContentSettingsTab = ({enable_cpt, enable_tax, enable_meta}) => {
    return (
        <Card>
            <StepField
                as={Toggle}
                label={useTranslation("Enable custom post types")}
                id="enable_cpt"
                description={useTranslation("Enable the custom post types manager.")}
                defaultValue={enable_cpt}
            />
            <StepField
                as={Toggle}
                label={useTranslation("Enable taxonomies")}
                id="enable_tax"
                description={useTranslation("Enable the taxonomies manager.")}
                defaultValue={enable_tax}
            />
            <LockedSettingRow
                feature="option-pages"
                label={useTranslation("Enable Option Pages")}
                description={useTranslation("Enable the Option Pages manager.")}
            />
            <StepField
                as={Toggle}
                label={useTranslation("Enable meta fields")}
                id="enable_meta"
                description={useTranslation("Enable the meta fields manager.")}
                defaultValue={enable_meta}
            />
            <LockedSettingRow
                feature="forms"
                label={useTranslation("Enable forms")}
                description={useTranslation("Enable the form builder.")}
            />
            <LockedSettingRow
                feature="cct"
                label={useTranslation("Enable custom content type")}
                description={useTranslation("Enable the custom content type manager.")}
            />
            <LockedSettingRow
                feature="dynamic-blocks"
                label={useTranslation("Enable dynamic blocks")}
                description={useTranslation("Enable the dynamic blocks manager.")}
            />
            <LockedSettingRow
                feature="abilities-api"
                label={useTranslation("Enable Abilities API")}
                description={useTranslation("Expose ACPT post types, taxonomies and fields as WordPress Abilities API abilities.")}
            />
        </Card>
    );
};

ContentSettingsTab.propTypes = {
    enable_cpt: PropTypes.bool,
    enable_tax: PropTypes.bool,
    enable_meta: PropTypes.bool,
};

export default ContentSettingsTab;
