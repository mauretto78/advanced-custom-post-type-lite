import React from 'react';
import PropTypes from 'prop-types';
import {Link} from "react-router-dom";
import useTranslation from "../../hooks/useTranslation";
import DeleteMetaModal from "./Modal/DeleteMetaModal";
import BelongsModal from "../../components/Modal/BelongsModal";
import {styleVariants} from "../../constants/styles";
import Badge from "../../components/Badge";
import {metaTypes} from "../../constants/metaTypes";
import LockedExportCode from "../../lite/LockedExportCode.jsx";
import DisplayBadge from "../../components/DisplayBadge/index.jsx";
import RowActionsMenu, {RowAction} from "../../components/Table/RowActionsMenu.jsx";
import SelectRowCell from "../../components/Table/SelectRowCell.jsx";
import {duplicateRecord, hideRecord} from "../../utils/records.jsx";

const contextVariants = {
    advanced: styleVariants.SUCCESS,
    normal: styleVariants.INFO,
    side: styleVariants.DANGER,
};

const priorityVariants = {
    default: styleVariants.SUCCESS,
    core: styleVariants.INFO,
    high: styleVariants.WARNING,
    low: styleVariants.DANGER,
};

const renderBadge = (variants, value) => variants[value] && (
    <Badge style={variants[value]}>
        {value}
    </Badge>
);

const MetaListElement = ({record, handleSelect}) => (
    <tr>
        <SelectRowCell id={record.id} testId={`select-${record.name}`} onSelect={handleSelect} />
        <td>
            {record.name}
        </td>
        <td>
            {record.label}
        </td>
        <td>
            <DisplayBadge display={record.display} />
        </td>
        <td>
            {renderBadge(contextVariants, record.context)}
        </td>
        <td>
            {renderBadge(priorityVariants, record.priority)}
        </td>
        <td>
            <BelongsModal belongs={record.belongs} />
        </td>
        <td>
            {record.fieldsCount}
        </td>
        <td>
            <RowActionsMenu
                name="meta-field-menu"
                recordName={record.label || record.name}
                links={[
                    <Link to={`/edit_meta/${record.id}`}>
                        {useTranslation("Edit")}
                    </Link>,
                    <RowAction onClick={() => duplicateRecord(metaTypes.META, record.id, "Meta group successfully duplicated.")}>
                        {useTranslation("Duplicate")}
                    </RowAction>,
                    <DeleteMetaModal id={record.id} />,
                    <LockedExportCode feature="field-group" />,
                    <RowAction onClick={() => hideRecord(record.id, metaTypes.META)}>
                        {useTranslation("Hide")}
                    </RowAction>,
                ]}
            />
        </td>
    </tr>
);

MetaListElement.propTypes = {
    record: PropTypes.object.isRequired,
    handleSelect: PropTypes.func.isRequired,
};

export default MetaListElement;
