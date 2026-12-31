import React, {memo} from 'react';
import PropTypes from 'prop-types';
import {productRecordProps} from "../../../props/wooCommerceProps.js";
import useTranslation from "../../../hooks/useTranslation";
import {Link} from "react-router-dom";
import '../../../scss/woocommerce.scss';
import Boolean from "../../../components/Boolean";
import WooCommerceProductDataVisibility from "../../../components/WooCommerceProductDataVisibility";
import DeleteWooCommerceProductDataModal from "../Modal/DeleteWooCommerceProductDataModal";
import ProductDataIcon from "../ProductDataIcon.jsx";
import RowActionsMenu, {RowAction} from "../../../components/Table/RowActionsMenu.jsx";
import SelectRowCell from "../../../components/Table/SelectRowCell.jsx";
import {duplicateRecord} from "../../../utils/records.jsx";

const ProductDataListElement = memo(({record}) => (
    <tr>
        <SelectRowCell id={record.id} />
        <td>
            <ProductDataIcon icon={record.icon} color="#777" />
        </td>
        <td>
            {record.name}
        </td>
        <td>
            <Boolean status={record.showInUI}/>
        </td>
        <td>
            <WooCommerceProductDataVisibility visibility={record.visibility} />
        </td>
        <td>
            <Link to={`/product-data/product/fields/${record.id}`}>
                {record.fields.length > 0 ? useTranslation("Manage") : useTranslation("Create")}
            </Link>
        </td>
        <td>
            <RowActionsMenu
                name="product-data-menu"
                recordName={record.name}
                links={[
                    <Link to={`/product-data/product/view/${record.id}`}>
                        {useTranslation("View")}
                    </Link>,
                    <Link to={`/product-data/product/edit/${record.id}`}>
                        {useTranslation("Edit")}
                    </Link>,
                    <RowAction onClick={() => duplicateRecord("woo_product_data", record.id, "WooCommerce product data successfully duplicated.")}>
                        {useTranslation("Duplicate")}
                    </RowAction>,
                    <DeleteWooCommerceProductDataModal id={record.id} />
                ]}
            />
        </td>
    </tr>
));

ProductDataListElement.propTypes = {
    record: PropTypes.shape(productRecordProps).isRequired
};

export default ProductDataListElement;
