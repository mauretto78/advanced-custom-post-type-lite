import { useState } from 'react';
import PropTypes from 'prop-types';
import {metaTypes} from "../../constants/metaTypes.jsx";
import CopyElement from "../CopyElement/index.jsx";
import IconRadioGroup from "../Forms/IconRadioGroup.jsx";
import useTranslation from "../../hooks/useTranslation.jsx";

const MODE_META = {
    base:      {icon: 'bxl:wordpress', label: () => useTranslation("WordPress native snippet")},
    acpt:      {icon: 'bx:customize',  label: () => useTranslation("ACPT function snippet")},
    shortcode: {icon: 'bx:code-alt',   label: () => useTranslation("Shortcode")},
};

// `native` receives the meta key (`box_field`) and the context's `find`.
const metaContext = (label, idKey, getter, shortcode) => ({
    label,
    idArg:     () => `'${idKey}' => 123`,
    native:    (key) => `${getter}(123, '${key}', true)`,
    shortcode: () => shortcode,
});

const CONTEXTS = {
    [metaTypes.CUSTOM_POST_TYPE]: metaContext(() => useTranslation("Post"), 'post_id', 'get_post_meta', 'acpt pid="123"'),
    [metaTypes.MEDIA]:            metaContext(() => useTranslation("Media"), 'post_id', 'get_post_meta', 'acpt_media pid="123"'),
    [metaTypes.TAXONOMY]:         metaContext(() => useTranslation("Term"), 'term_id', 'get_term_meta', 'acpt_tax tid="123"'),
    [metaTypes.USER]:             metaContext(() => useTranslation("User"), 'user_id', 'get_user_meta', 'acpt_user uid="123"'),
    [metaTypes.COMMENT]:          metaContext(() => useTranslation("Comment"), 'comment_id', 'get_comment_meta', 'acpt_comm cid="123"')
};

const isFilledString = (value) => typeof value === 'string' && value !== '';

const indexOrZero = (index) => (index === undefined || index === null || index === '') ? 0 : index;

const MetaFieldSnippet = ({box, field, parentField, contexts = [], isCct = false, index, blockName, blockIndex}) => {

    // Hook first, unconditionally -- box/field can be transiently falsy on an
    // already-mounted instance (watched form values), and React requires a
    // stable hook count across renders.
    const [mode, setMode] = useState(null);

    if(!isFilledString(box) || !isFilledString(field)) return null;

    const isChildField = isFilledString(parentField);
    const isBlockChildField = isChildField && isFilledString(blockName);

    const contextOf = (context) => CONTEXTS[context.belongsTo] ?? CONTEXTS[metaTypes.CUSTOM_POST_TYPE];

    const nativeFunc = (context) => {
        if(isCct) return null; // CCT values are not stored in the WP meta tables

        return contextOf(context).native(`${box}_${field}`, context.find);
    };

    const acptFunc = (context) => {

        const args = `${contextOf(context).idArg(context.find)}, 'box_name' => '${box}', 'field_name' => '${field}'`;

        if(isBlockChildField){
            return `get_acpt_block_child_field([${args}, 'parent_field_name' => '${parentField}', 'block_name' => '${blockName}', 'block_index' => '${indexOrZero(blockIndex)}', 'index' => '${indexOrZero(index)}'])`;
        }

        if(isChildField){
            return `get_acpt_child_field([${args}, 'parent_field_name' => '${parentField}', 'index' => '${indexOrZero(index)}'])`;
        }

        if(context.belongsTo === metaTypes.MEDIA){
            // get_acpt_field() has no media/attachment id key — the only documented
            // ACPT path for a flat media field is the [acpt_media] shortcode.
            return `do_shortcode('${shortcodeFunc(context)}')`;
        }

        return `get_acpt_field([${args}])`;
    };

    // Raw shortcode form — only offered for flat (non-child) fields, so no
    // parent/index/block_* handling. Each WP-entity context has its own registered
    // tag (there is no universal [acpt_field]); pointing `box` at a CCT table slug
    // is fine — AbstractACPTShortcode::renderShortcode() routes it to renderCctField().
    const shortcodeFunc = (context) => `[${contextOf(context).shortcode(context.find)} box="${box}" field="${field}"]`;

    const snippetBuilders = {base: nativeFunc, acpt: acptFunc, shortcode: shortcodeFunc};

    // Which format modes apply. Child fields only have get_acpt_child_field (no
    // switch); CCT has no WP-native form; flat meta fields have all three.
    const modeKeys = isChildField
        ? ['acpt']
        : (isCct ? ['acpt', 'shortcode'] : ['base', 'acpt', 'shortcode']);

    const effectiveMode = modeKeys.includes(mode) ? mode : modeKeys[0];

    // No location rule resolves to a snippet context.
    if(contexts.length === 0){
        if(!isCct){
            return null;
        }
        return (
            <div className="flex-column s-4 w-100">
                <CopyElement
                    text={`GET /wp-json/acpt/v1/${box}/{id}`}
                    size="sm"
                    testId="meta-snippet-selector"
                />
                <span className="color-medium-gray font-size-xs">
                    {useTranslation('Requires "Expose via REST API" on the table.')}
                </span>
            </div>
        );
    }

    return (
        <div className="flex-column s-8 w-100">
            {modeKeys.length > 1 && (
                <IconRadioGroup
                    name={`meta-snippet-mode-${box}-${field}`}
                    ariaLabel={useTranslation("Snippet format")}
                    value={effectiveMode}
                    onChange={setMode}
                    testId="meta-snippet-mode-switch"
                    options={modeKeys.map(key => ({
                        value: key,
                        icon: MODE_META[key].icon,
                        label: MODE_META[key].label(),
                    }))}
                />
            )}
            {contexts.map(context => (
                <div key={context.belongsTo + context.find} className="i-flex-center s-8 w-100">
                    {contexts.length > 1 && (
                        <span className="color-medium-gray font-size-xs">
                            {contextOf(context).label(context.find)}
                        </span>
                    )}
                    <CopyElement
                        text={snippetBuilders[effectiveMode](context)}
                        size="sm"
                        testId={contexts.length > 1 ? `meta-snippet-selector-${context.belongsTo}` : 'meta-snippet-selector'}
                    />
                </div>
            ))}
        </div>
    );
};

MetaFieldSnippet.propTypes = {
    box: PropTypes.string.isRequired,
    field: PropTypes.string.isRequired,
    parentField: PropTypes.string,
    contexts: PropTypes.arrayOf(PropTypes.shape({
        belongsTo: PropTypes.string.isRequired,
        find: PropTypes.string,
    })),
    isCct: PropTypes.bool,
    index: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
    blockName: PropTypes.string,
    blockIndex: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
};

export default MetaFieldSnippet;
