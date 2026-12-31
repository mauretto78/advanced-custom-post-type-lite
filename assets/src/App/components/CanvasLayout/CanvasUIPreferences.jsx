import React from 'react';
import PropTypes from 'prop-types';
import useUIPreference from "../../hooks/useUIPreference.jsx";
import useTranslation from "../../hooks/useTranslation.jsx";
import {Icon} from "@iconify/react";
import IconRadioGroup from "../Forms/IconRadioGroup.jsx";
import {extraOptionShape} from "../../constants/propShapes.jsx";

const ToolbarButton = ({icon, label, isActive = false, onClick, ...ariaProps}) => (
    <button
        type="button"
        {...ariaProps}
        className={`cursor-pointer element b-rounded bg-white p-space-btn i-flex-center s-8 ${isActive ? 'with-primary-border color-primary' : 'with-border'}`}
        title={label}
        onClick={onClick}
    >
        <Icon icon={icon} width={18} />
        <span className="canvas-toolbar__label">{label}</span>
    </button>
);

ToolbarButton.propTypes = {
    icon:     PropTypes.string,
    label:    PropTypes.string.isRequired,
    isActive: PropTypes.bool,
    onClick:  PropTypes.func.isRequired,
};

// Renders a single extra toggle option with its own localStorage state
const ExtraOption = ({preferenceId, option}) => {

    const {value, toggle} = useUIPreference(preferenceId, option.preferenceKey, option.defaultValue);
    // active = feature is "on": for defaultValue=true (e.g. simpleMode), active when !value; for defaultValue=false, active when value
    const isActive = option.defaultValue ? !value : value;

    return (
        <ToolbarButton
            icon={option.icon}
            label={option.label}
            isActive={isActive}
            aria-pressed={isActive}
            onClick={() => {
                toggle();
                option.onToggle?.();
            }}
        />
    );
};

ExtraOption.propTypes = {
    preferenceId: PropTypes.string,
    option: extraOptionShape.isRequired,
};

const CanvasUIPreferences = ({preferenceId, toolbarRef, noDistractionMode, onToggleNoDistraction, sidebarPosition, setSidebarPosition, sidebarToggle, extraOptions = []}) => {
    const tNoDistraction = useTranslation("No distraction");
    const tSidebarPosition = useTranslation("Sidebar position");

    return (
        <div ref={toolbarRef} className="canvas-toolbar">
            <div className="i-flex-center s-12">
                {sidebarToggle && (
                    <ToolbarButton
                        icon={sidebarToggle.icon}
                        label={sidebarToggle.label}
                        aria-expanded={!sidebarToggle.isCollapsed}
                        aria-controls={sidebarToggle.controlsId}
                        onClick={sidebarToggle.onToggle}
                    />
                )}
                {extraOptions.map(option => (
                    <ExtraOption
                        key={option.id}
                        preferenceId={preferenceId}
                        option={option}
                    />
                ))}
                <ToolbarButton
                    icon="boxicons:eye"
                    label={tNoDistraction}
                    isActive={noDistractionMode}
                    aria-pressed={noDistractionMode}
                    onClick={onToggleNoDistraction}
                />
            </div>
            <div className="i-flex-center s-8">
                {/* the radio group carries its own aria-label */}
                <div className="canvas-toolbar__label" aria-hidden="true">
                    {tSidebarPosition}
                </div>
                <IconRadioGroup
                    name={`sidebar-position-${preferenceId ?? 'canvas'}`}
                    ariaLabel={tSidebarPosition}
                    value={sidebarPosition}
                    onChange={setSidebarPosition}
                    options={[
                        {value: 'left', icon: 'boxicons:sidebar', label: useTranslation("Sidebar on the left")},
                        {value: 'right', icon: 'boxicons:sidebar-right', label: useTranslation("Sidebar on the right")},
                    ]}
                />
            </div>
        </div>
    );
};

CanvasUIPreferences.propTypes = {
    preferenceId:           PropTypes.string,
    toolbarRef:             PropTypes.object,
    noDistractionMode:      PropTypes.bool.isRequired,
    onToggleNoDistraction:  PropTypes.func.isRequired,
    sidebarPosition:        PropTypes.oneOf(['left', 'right']).isRequired,
    setSidebarPosition:     PropTypes.func.isRequired,
    sidebarToggle:          PropTypes.shape({
        isCollapsed: PropTypes.bool.isRequired,
        onToggle:    PropTypes.func.isRequired,
        controlsId:  PropTypes.string.isRequired,
        label:       PropTypes.string.isRequired,
        icon:        PropTypes.string.isRequired,
    }),
    extraOptions:           PropTypes.arrayOf(extraOptionShape),
};

export default CanvasUIPreferences;
