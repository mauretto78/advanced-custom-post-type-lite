import {fieldTypes} from "../../../App/constants/fields";
import TextOrLinkControls from "./InspectorControls/TextOrLinkControls";
import DateFormatControls from "./InspectorControls/DateFormatControls";
import CommonControls from "./InspectorControls/CommonControls";
import {blockProps as blockPropTypes} from "../../props/attributes.js";
import {parseJson} from "../../utils/json";

/**
 * The advanced settings of each field type
 */
const ADVANCED_CONTROLS = {
    [fieldTypes.EMAIL]: TextOrLinkControls,
    [fieldTypes.DATE]: DateFormatControls
};

const ACPTBasicBlock = ({ attributes, setAttributes, context }) => {

    const { __ } = wp.i18n;
    const { useBlockProps, InspectorControls, BlockControls, AlignmentControl } = wp.blockEditor;
    const ServerSideRender = wp.serverSideRender;
    const { Panel, PanelBody } = wp.components;

    const blockProps = useBlockProps();
    const field = parseJson(attributes.field);
    const AdvancedControls = ADVANCED_CONTROLS[field?.type];

    return (
        <div { ...blockProps }>
            <BlockControls>
                <AlignmentControl
                    value={ attributes.align }
                    onChange={ (align) => setAttributes({ ...attributes, align: align }) }
                />
            </BlockControls>
            <InspectorControls>
                <Panel>
                    <PanelBody title={__("General settings", "acpt")} initialOpen={true}>
                        <CommonControls
                            fields={document.metaFields.filter((f) => ['all', 'basic', 'media'].includes(f.group))}
                            attributes={attributes}
                            setAttributes={setAttributes}
                        />
                    </PanelBody>
                    <PanelBody title={__("Advanced settings", "acpt")} initialOpen={true}>
                        {AdvancedControls && (
                            <AdvancedControls
                                attributes={attributes}
                                setAttributes={setAttributes}
                            />
                        )}
                    </PanelBody>
                </Panel>
            </InspectorControls>
            {/* POST, not the default GET: `field` is a JSON-stringified field definition
                (advanced options included) that easily pushes the query string past the
                web server's URI limit — nginx answers 414, which ServerSideRender can only
                show as "Error loading block: [object Object]" (ticket #1322).
                POST sends null attributes as JSON null (GET silently dropped them), so
                BasicBlockGenerator registers every null-defaulted attribute as nullable. */}
            <ServerSideRender
                block="advanced-custom-post-type/basic-block"
                attributes={{...attributes, ...context}}
                httpMethod="POST"
            />
        </div>
    );
};

ACPTBasicBlock.propTypes = blockPropTypes;

export default ACPTBasicBlock;
