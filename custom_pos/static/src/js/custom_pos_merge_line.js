odoo.define('custom_pos_promotion.orderline', function (require) {
    'use strict';

    const models = require('point_of_sale.models');
    const Registries = require('point_of_sale.Registries');

    const CustomOrderline = (Orderline) =>
        class extends Orderline {

            can_be_merged_with(orderline) {
                if (this.get_discount() !== orderline.get_discount()) {
                    return false;
                }

                const originalGetDiscount = this.get_discount;

                try {
                    this.get_discount = function () {
                        return 0;
                    };

                    return super.can_be_merged_with(orderline);
                } finally {
                    this.get_discount = originalGetDiscount;
                }
            }
        };

    Registries.Model.extend(models.Orderline, CustomOrderline);

    return CustomOrderline;
});