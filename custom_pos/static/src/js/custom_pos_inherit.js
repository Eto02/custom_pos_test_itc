
odoo.define('custom_pos_promotion.product_screen', function (require) {
    'use strict';

    const ProductScreen = require('point_of_sale.ProductScreen');
    const Registries = require('point_of_sale.Registries');

    const CustomProductScreen = (ProductScreen) =>
        class extends ProductScreen {

            async _getAddProductOptions(product) {
                const options = await super._getAddProductOptions(...arguments);

                if (!options || !this.currentOrder) {
                    return options;
                }

                const productCode = product.default_code;

                if (['E-COM12', 'E-COM13'].includes(productCode)) {
                    const orderlines = this.currentOrder.get_orderlines().filter(
                        line =>
                            line.product.id === product.id &&
                            !line.is_promo_free
                    );

                    const currentQty = orderlines.reduce(
                        (total, line) => total + line.get_quantity(),
                        0
                    );

                    const nextQty = currentQty + (options.quantity || 1);

                    let discount = 0;

                    if (productCode === 'E-COM12' && nextQty > 3) {
                        discount = 5;
                    } else if (productCode === 'E-COM13' && nextQty > 10) {
                        discount = 10;
                    }

                    orderlines.forEach(line => {
                        if (line.get_discount() !== discount) {
                            line.set_discount(discount);
                        }
                    });

                    options.discount = discount;
                }

                return options;
            }

            async _clickProduct(event) {
                await super._clickProduct(...arguments);

                const orderline = this.currentOrder.get_selected_orderline();

                this._applyPromotion(orderline);
            }

            _setValue(val) {
                const orderline = this.currentOrder.get_selected_orderline();

                super._setValue(val);

                if (this.env.pos.numpadMode !== 'quantity') {
                    return;
                }

                if (orderline && orderline.is_promo_free) {
                    return;
                }


                this._applyPromotion(orderline);
            }

            _applyPromotion(orderline) {
                if (!orderline || orderline.is_promo_free) {
                    return;
                }

                const order = this.currentOrder;

                if (!order.get_orderlines().includes(orderline)) {
                    return;
                }

                const product = orderline.product;
                const productCode = product.default_code;
                const qty = orderline.get_quantity();

                if (productCode === 'E-COM12') {
                    const discount = qty > 3 ? 5 : 0;

                    if (orderline.get_discount() !== discount) {
                        orderline.set_discount(discount);
                    }
                }

                else if (productCode === 'E-COM13') {
                    const discount = qty > 10 ? 10 : 0;

                    if (orderline.get_discount() !== discount) {
                        orderline.set_discount(discount);
                    }
                }

                else if (productCode === 'FURN_0269') {
                    orderline.set_discount(0);

                    const freeLine = order.get_orderlines().find(line =>
                        line.is_promo_free &&
                        line.product.id === product.id
                    );

                    if (qty > 12 && !freeLine) {
                        order.add_product(product, {
                            quantity: 1,
                            price: 0,
                            discount: 0,
                            merge: false,
                        });

                        const newLines = order.get_orderlines();
                        const addedLine = newLines[newLines.length - 1];

                        addedLine.is_promo_free = true;

                        order.select_orderline(orderline);

                    } else if (qty <= 12 && freeLine) {
                        order.remove_orderline(freeLine);
                        order.select_orderline(orderline);
                    }
                }
            }
        };

    Registries.Component.extend(ProductScreen, CustomProductScreen);

    return CustomProductScreen;
});
