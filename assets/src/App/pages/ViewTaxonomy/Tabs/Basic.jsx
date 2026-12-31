import React from 'react';
import PropTypes from 'prop-types';
import Card from "../../../components/Card";
import CardRow from "../../../components/Card/CardRow";
import useTranslation from "../../../hooks/useTranslation";
import {taxonomyProps} from "../../../props/cptTaxonomyProps.js";

const Basic = ({taxonomy}) => (
    <Card>
        <CardRow label={useTranslation("Slug")} value={taxonomy.slug} />
        <CardRow label={useTranslation("Singular")} value={taxonomy.singular} />
        <CardRow label={useTranslation("Plural")} value={taxonomy.plural} />
    </Card>
);

Basic.propTypes = {
    taxonomy: PropTypes.shape(taxonomyProps).isRequired,
};

export default Basic;
