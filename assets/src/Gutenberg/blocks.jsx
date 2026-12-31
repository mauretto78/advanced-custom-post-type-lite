import React from "react";
import ACPTBasicBlock from "./components/ACPTBasicBlock";
import {logoIcon} from "./icons/logoIcon";

const NO_POST_ID = 99999999999999999;

const attribute = (type, defaultValue = null) => ({type: type, default: defaultValue});

/**
 * Register the ACPT blocks
 */
export const registerBlocks = () => {
    const { __ } = wp.i18n;
    const { registerBlockType, updateCategory } = wp.blocks;

    const commonSettings = {
        apiVersion: 3,
        category: 'acpt-lite-blocks',
        textdomain: "acpt-lite",
        usesContext: [ 'postId' ],
    };

    // update category logo
    updateCategory( 'acpt-lite-blocks', { icon: logoIcon } );

    // relational and repeater fields are not part of ACPT Lite

    registerBlockType( 'advanced-custom-post-type/basic-block', {
        ...commonSettings,
        title: __('ACPT Basic fields', 'acpt'),
        description: __( 'Include an ACPT basic field.', 'acpt'),
        keywords: ["acpt", "meta field"],
        icon: 'block-default',
        supports: {
            color: {
                gradients: true,
            },
            typography: {
                fontSize: true
            },
            spacing: {
                padding: true,
                margin: true,
            }
        },
        attributes: {
            postId: attribute('integer', NO_POST_ID),
            field: attribute('string'),
            gradient: attribute('string'),
            backgroundColor: attribute('string'),
            prefix: attribute('string'),
            suffix: attribute('string'),
            textColor: attribute('string'),
            style: attribute('object', {}),
            audioStyle: attribute('string'),
            display: attribute('string'),
            color: attribute('string'),
            fontSize: attribute('string'),
            target: attribute('string'),
            width: attribute('string'),
            height: attribute('string'),
            uomFormatDecimalPoints: attribute('string'),
            uomFormatDecimalSeparator: attribute('string'),
            uomFormatThousandsSeparator: attribute('string'),
            uomFormat: attribute('string'),
            uomPosition: attribute('string'),
            phoneFormat: attribute('string'),
            dateFormat: attribute('string'),
            timeFormat: attribute('string'),
            sort: attribute('string'),
            align: attribute('string', 'left'),
            zoom: attribute('integer', 14),
            gap: attribute('integer', 20),
            elements: attribute('integer', 3),
            uniformHeight: attribute('bool', false),
            customHeight: attribute('integer', 250),
            lightbox: attribute('bool', false),
            carouselSpeed: attribute('integer', 5000),
            border: attribute('object', {}),
            borderRadius: attribute('object', {}),
            padding: attribute('object', {}),
        },
        edit: ACPTBasicBlock,
        save: ({ attributes }) => (
            <div { ...wp.blockEditor.useBlockProps.save() }>
                {attributes.content}
            </div>
        ),
    } );
};
