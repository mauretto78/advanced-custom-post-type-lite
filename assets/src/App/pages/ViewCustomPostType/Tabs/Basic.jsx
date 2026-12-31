import React from 'react';
import PropTypes from 'prop-types';
import Badge from "../../../components/Badge";
import Card from "../../../components/Card";
import CardRow from "../../../components/Card/CardRow";
import ElementIcon from "../../../components/ElementIcon";
import useTranslation from "../../../hooks/useTranslation";
import {customPostTypeProps} from "../../../props/cptTaxonomyProps.js";

const Basic = ({postType}) => (
    <Card>
        <CardRow label={useTranslation("Name")} value={postType.name} />
        <CardRow label={useTranslation("Singular")} value={postType.singular} />
        <CardRow label={useTranslation("Plural")} value={postType.plural} />
        <CardRow label={useTranslation("Icon")} value={<ElementIcon value={postType.icon}/>} />
        <CardRow
            label={useTranslation("Supports")}
            value={
                <div className="i-flex-center s-8">
                    {postType.supports.map(support => <Badge key={support}>{support}</Badge>)}
                </div>
            }
        />
    </Card>
);

Basic.propTypes = {
    postType: PropTypes.shape(customPostTypeProps).isRequired,
};

export default Basic;
