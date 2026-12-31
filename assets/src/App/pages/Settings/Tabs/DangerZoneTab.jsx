import React from 'react';
import PropTypes from 'prop-types';
import useTranslation from "../../../hooks/useTranslation";
import Card from "../../../components/Card";
import StepField from "../../../components/Steps/StepField.jsx";
import Toggle from "../../../components/Forms/Toggle";

const DangerZoneTab = ({delete_unused_tables, delete_tables_when_deactivate, delete_posts, delete_metadata}) => {

    return (
        <Card>
            <StepField
                as={Toggle}
                label={useTranslation("Delete unused MySQL tables")}
                id="delete_unused_tables"
                description={useTranslation("If this option is enabled, all MySQL tables that are not in use — such as forms and dynamic blocks — will be deleted. Enable this option only if you are sure of what you are doing!")}
                defaultValue={delete_unused_tables}
            />
            <StepField
                as={Toggle}
                label={useTranslation("Delete ACPT definitions when deactivate the plug-in")}
                id="delete_tables_when_deactivate"
                description={useTranslation("Delete all saved ACPT definitions when you deactivate the plug-in. This means that if you select NO when you deactivate and then reactivate the plug-in you will find all the previously saved ACPT definitions (meta fields, options etc.)")}
                defaultValue={delete_tables_when_deactivate}
            />
            <StepField
                as={Toggle}
                label={useTranslation("Delete posts when delete an ACPT post definition")}
                id="delete_posts"
                description={useTranslation("Delete posts when delete an ACPT post type definition. This means that if you select YES, when you delete an ACPT post type definition all the saved posts will be deleted")}
                defaultValue={delete_posts}
            />
            <StepField
                as={Toggle}
                label={useTranslation("Delete metadata when delete an ACPT field")}
                id="delete_metadata"
                description={useTranslation("Delete post metadata when deleting an ACPT field. This means that if you select YES, when you delete an ACPT meta field all the saved metadata will be deleted")}
                defaultValue={delete_metadata}
            />
        </Card>
    );
};

DangerZoneTab.propTypes = {
    delete_unused_tables: PropTypes.bool,
    delete_tables_when_deactivate: PropTypes.bool,
    delete_posts: PropTypes.bool,
    delete_metadata: PropTypes.bool
};

export default DangerZoneTab;
