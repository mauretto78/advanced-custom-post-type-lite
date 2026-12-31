import PropTypes from 'prop-types';
import {Icon} from "@iconify/react";
import {styleVariants} from "../../constants/styles";
import {fieldTypes} from "../../constants/fields.jsx";

// The first group containing the type wins; every other type is DEFAULT.
const STYLE_GROUPS = [
    // Form standard types
    [styleVariants.SECONDARY, []],
    // Specialized types
    [styleVariants.ACCENT, [fieldTypes.EMAIL]],
    // Unit of measure types
    [styleVariants.INFO, []],
    // Numeric / range types
    [styleVariants.INFO, []],
    // Boolean / choice types
    [styleVariants.SECONDARY, [fieldTypes.SELECT]],
    // Date & time types
    [styleVariants.WARNING, [fieldTypes.DATE]],
    // Media types
    [styleVariants.SUCCESS, []],
    // Grouped / structural types
    [styleVariants.DANGER, []],
    // Relation types
    [styleVariants.INFO, []],
    // MySQL numeric types
    [styleVariants.INFO, []],
    // MySQL date & time types
    [styleVariants.WARNING, []],
    // MySQL blob types
    [styleVariants.SECONDARY, []],
];

const FIELD_ICONS = {
    [fieldTypes.TEXT]:                 'mdi:format-text',
    [fieldTypes.TEXTAREA]:             'mdi:text-box-outline',
    [fieldTypes.SELECT]:               'mdi:chevron-down-box-outline',
    [fieldTypes.DATE]:                 'mdi:calendar-outline',
    [fieldTypes.EMAIL]:                'mdi:email-outline'
};

const COLUMN_ICONS = {};

const resolveStyle = (type) => STYLE_GROUPS.find(([, types]) => types.includes(type))?.[0] ?? styleVariants.DEFAULT;

const resolveIcon = (type) => COLUMN_ICONS[type] ?? FIELD_ICONS[type] ?? 'mdi:form-textbox';

const TypedBadge = ({item, hidden = false, isDragging = false, mode}) => {

    const {type, label} = item;

    if (mode === 'overlay' || mode === 'dragging') {
        return (
            <div
                className={`acpt-badge acpt-badge-${resolveStyle(type)} m-0 z-index-top cursor-move with-shadow`}
                style={{width: "150px"}}
            >
                <span className="flex-between">
                    <span className="text-ellipsis">{label}</span>
                    <Icon icon={resolveIcon(type)} width={18} />
                </span>
            </div>
        );
    }

    return (
        <div className={`acpt-badge acpt-badge-${resolveStyle(type)} m-0 z-index-top ${hidden ? "hidden" : "block"} cursor-move ${isDragging ? 'with-border' : ''}`}>
            <div className="flex-between">
                <span className="text-ellipsis">{label}</span>
                <Icon icon={resolveIcon(type)} width={18} />
            </div>
        </div>
    );
};

TypedBadge.propTypes = {
    item: PropTypes.shape({
        type:  PropTypes.oneOf([...Object.values(fieldTypes)]).isRequired,
        label: PropTypes.string.isRequired,
    }).isRequired,
    hidden:     PropTypes.bool,
    isDragging: PropTypes.bool,
    mode: PropTypes.oneOf(['overlay', 'dragging']),
};

export default TypedBadge;