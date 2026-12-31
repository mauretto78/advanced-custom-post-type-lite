import React from 'react';
import PropTypes from 'prop-types';
import ElementIcon from "../../components/ElementIcon";
import useTranslation from "../../hooks/useTranslation";
import {Link} from "react-router-dom";
import ElementTypeBadge from "../../components/ElementTypeBadge";
import LockedExportCode from "../../lite/LockedExportCode.jsx";
import {metaTypes} from "../../constants/metaTypes";
import DeleteCustomPostTypeModal from "./Modal/DeleteCustomPostTypeModal";
import FieldGroupsModal from "../../components/Modal/FieldGroupsModal";
import RowActionsMenu, {RowAction} from "../../components/Table/RowActionsMenu.jsx";
import SelectRowCell from "../../components/Table/SelectRowCell.jsx";
import {duplicateRecord, hideRecord} from "../../utils/records.jsx";
import {customPostTypeProps} from "../../props/cptTaxonomyProps.js";

const CustomPostTypeElement = ({record, showWooCommerceColumn, handleSelect}) => {
    const {id, name, icon, isNative, isWooCommerce, taxonomies, woocommerceProductData} = record;

    const createFieldsLink = name === 'attachment'
        ? "/register_meta?belongsTo=media&find=All%20formats"
        : `/register_meta?belongsTo=${metaTypes.CUSTOM_POST_TYPE}&find=${name}`;

    return (
        <tr>
            {isNative ? <td style={{width: "24px"}} /> : (
                <SelectRowCell id={name} testId={`select-${name}`} onSelect={handleSelect} />
            )}
            <td>
                <ElementIcon value={icon} />
            </td>
            <td>
                {name}
            </td>
            <td>
                <ElementTypeBadge element={record} />
            </td>
            <td>
                <Link to={`/assoc-taxonomy-post/${name}`}>
                    {useTranslation(taxonomies?.length > 0 ? "Manage" : "Associate")}
                </Link>
            </td>
            {showWooCommerceColumn && (
                <td>
                    {isWooCommerce === true && (
                        <Link to={`/product-data/${name}`}>
                            {useTranslation(woocommerceProductData?.length > 0 ? "Manage" : "Create")}
                        </Link>
                    )}
                </td>
            )}
            <td>
                <div className="i-flex-center s-8">
                    <Link to={createFieldsLink}>
                        {useTranslation("Create")}
                    </Link>
                    <FieldGroupsModal
                        find={name}
                        belongsTo={metaTypes.CUSTOM_POST_TYPE}
                    />
                </div>
            </td>
            <td>
                {!isNative && (
                    <RowActionsMenu
                        name="custom-post-type-menu"
                        recordName={name}
                        links={[
                            <Link to={`view/${name}`}>
                                {useTranslation("View")}
                            </Link>,
                            <Link to={`edit/${name}`}>
                                {useTranslation("Edit")}
                            </Link>,
                            <RowAction onClick={() => duplicateRecord(metaTypes.CUSTOM_POST_TYPE, name, "Custom post type successfully duplicated.")}>
                                {useTranslation("Duplicate")}
                            </RowAction>,
                            <DeleteCustomPostTypeModal postType={name} />,
                            <LockedExportCode feature="post-type" />,
                            <RowAction onClick={() => hideRecord(name, metaTypes.CUSTOM_POST_TYPE)}>
                                {useTranslation("Hide")}
                            </RowAction>,
                        ]}
                    />
                )}
            </td>
        </tr>
    );
};

CustomPostTypeElement.propTypes = {
    record: PropTypes.shape(customPostTypeProps).isRequired,
    showWooCommerceColumn: PropTypes.bool.isRequired,
    handleSelect: PropTypes.func.isRequired,
};

export default CustomPostTypeElement;
