import React from 'react';
import PropTypes from 'prop-types';
import LockedExportCode from "../../lite/LockedExportCode.jsx";
import {metaTypes} from "../../constants/metaTypes";
import useTranslation from "../../hooks/useTranslation";
import ElementTypeBadge from "../../components/ElementTypeBadge";
import {Link} from "react-router-dom";
import DeleteTaxonomyModal from "./Modal/DeleteTaxonomyModal";
import FieldGroupsModal from "../../components/Modal/FieldGroupsModal";
import RowActionsMenu, {RowAction} from "../../components/Table/RowActionsMenu.jsx";
import SelectRowCell from "../../components/Table/SelectRowCell.jsx";
import {duplicateRecord, hideRecord} from "../../utils/records.jsx";
import {taxonomyProps} from "../../props/cptTaxonomyProps.js";

const TaxonomyListElement = ({record, handleSelect}) => {
    const {id, slug, isNative, customPostTypes} = record;

    return (
        <tr>
            {isNative ? <td style={{width: "24px"}} /> : (
                <SelectRowCell id={slug} testId={`select-${slug}`} onSelect={handleSelect} />
            )}
            <td>
                {slug}
            </td>
            <td>
                <ElementTypeBadge element={record}/>
            </td>
            <td>
                <Link to={`/assoc-post-taxonomy/${slug}`}>
                    {useTranslation(customPostTypes?.length > 0 ? "Manage" : "Associate")}
                </Link>
            </td>
            <td>
                <div className="i-flex-center s-8">
                    <Link to={`/register_meta?belongsTo=${metaTypes.TAXONOMY}&find=${slug}`}>
                        {useTranslation("Create")}
                    </Link>
                    <FieldGroupsModal
                        find={slug}
                        belongsTo={metaTypes.TAXONOMY}
                    />
                </div>
            </td>
            <td>
                {!isNative && (
                    <RowActionsMenu
                        name="block-menu"
                        recordName={slug}
                        links={[
                            <Link to={`/view_taxonomy/${slug}`}>
                                {useTranslation("View")}
                            </Link>,
                            <Link to={`/edit_taxonomy/${slug}`}>
                                {useTranslation("Edit")}
                            </Link>,
                            <RowAction onClick={() => duplicateRecord(metaTypes.TAXONOMY, slug, "Taxonomy successfully duplicated.")}>
                                {useTranslation("Duplicate")}
                            </RowAction>,
                            <DeleteTaxonomyModal taxonomy={slug} />,
                            <LockedExportCode feature="taxonomy" />,
                            <RowAction onClick={() => hideRecord(slug, metaTypes.TAXONOMY)}>
                                {useTranslation("Hide")}
                            </RowAction>,
                        ]}
                    />
                )}
            </td>
        </tr>
    );
};

TaxonomyListElement.propTypes = {
    record: PropTypes.shape(taxonomyProps).isRequired,
    handleSelect: PropTypes.func.isRequired,
};

export default TaxonomyListElement;
