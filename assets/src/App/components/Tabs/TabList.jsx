import React from 'react';
import PropTypes from 'prop-types';
import {useTabsKeyboardNav} from "../../hooks/useTabsKeyboardNav.jsx";

/**
 * The bar of tabs of a page that keeps the active tab itself (<Tabs> keeps it on its own)
 */
const TabList = ({tabs, activeTab, setActiveTab, testId}) => {

    const {getTabProps} = useTabsKeyboardNav(activeTab, setActiveTab, tabs.length);

    return (
        <div className="acpt-tabs">
            <ul
                data-testid={testId}
                role="tablist"
                className="acpt-tablist mb-12"
            >
                {tabs.map((tab, index) => (
                    <li
                        key={index}
                        className={`acpt-accordion-tab ${activeTab === index ? "active" : ""}`}
                        {...getTabProps(index)}
                    >
                        {tab}
                    </li>
                ))}
            </ul>
        </div>
    );
};

TabList.propTypes = {
    tabs: PropTypes.arrayOf(PropTypes.string).isRequired,
    activeTab: PropTypes.number.isRequired,
    setActiveTab: PropTypes.func.isRequired,
    testId: PropTypes.string,
};

export default TabList;
