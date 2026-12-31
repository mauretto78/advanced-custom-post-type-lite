import React from 'react';
import {useSelector} from "react-redux";
import FieldsPanel from "./FieldsPanel.jsx";
import FieldSettingsPanel from "./FieldSettingsPanel.jsx";

const Sidebar = () => {

    const {activeElement} = useSelector(state => state.productDataFieldsState);

    return (
        <aside className="sidebar">
            {activeElement ? (
                <FieldSettingsPanel key={activeElement.id} />
            ) : (
                <FieldsPanel />
            )}
        </aside>
    );
};

export default Sidebar;
