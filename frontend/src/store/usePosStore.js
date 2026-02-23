import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { authFetch } from '../utils/api';

const usePosStore = create(
    persist(
        (set, get) => ({
            items: [],
            customer: null,
            cartDiscount: { type: 'fixed', value: 0 },
            taxRate: 0.1, // 10% example
            notes: '',
            heldSales: [],
            isOffline: false,
            loyaltyPointsToRedeem: 0,
            promoCode: '',
            automatedDiscounts: [],

            // Actions
            setCustomer: (customer) => set({
                customer,
                loyaltyPointsToRedeem: 0
            }),

            setPromoCode: async (code) => {
                const { items } = get();
                if (!items.length) return;

                try {
                    const response = await authFetch('/api/admin/pos/apply-promo-code', {
                        method: 'POST',
                        body: JSON.stringify({ code, items })
                    });
                    const result = await response.json();
                    set({
                        promoCode: code,
                        items: result.items,
                        automatedDiscounts: result.applied_discounts
                    });
                } catch (e) {
                    console.error("Promo code error", e);
                }
            },

            addItem: (product, variant = null, qty = 1) => {
                const { items, customer } = get();
                const itemId = variant ? `v-${variant.id}` : `p-${product.id}`;

                const existingItem = items.find(i => i.id === itemId);

                // Calculate Base Price applying Customer Group Discount if any
                let effectivePrice = variant?.price || product.price;
                if (customer && customer.discount) {
                    const discValue = parseFloat(customer.discount);
                    if (customer.discount.includes('%')) {
                        effectivePrice -= (effectivePrice * (discValue / 100));
                    } else {
                        effectivePrice -= discValue;
                    }
                }

                if (existingItem) {
                    set({
                        items: items.map(i => i.id === itemId
                            ? { ...i, qty: i.qty + qty }
                            : i
                        )
                    });
                } else {
                    set({
                        items: [...items, {
                            id: itemId,
                            product_id: product.id,
                            category_id: product.category_id,
                            variant_id: variant?.id || null,
                            name: product.name,
                            variant_name: variant?.name || '',
                            unit_price: variant?.price || product.price, // renamed for backend consistency
                            price: effectivePrice,
                            original_price: variant?.price || product.price,
                            cost: variant?.cost || product.cost,
                            qty: qty,
                            discount: { type: 'fixed', value: 0 },
                            tax_percent: product.tax_percent || 0,
                            image: product.image,
                            automated_discount: 0
                        }]
                    });
                }
            },

            removeItem: (itemId) => set({
                items: get().items.filter(i => i.id !== itemId)
            }),

            updateQty: (itemId, qty) => set({
                items: get().items.map(i => i.id === itemId ? { ...i, qty: Math.max(1, qty) } : i)
            }),

            setItemDiscount: (itemId, type, value) => set({
                items: get().items.map(i => i.id === itemId ? { ...i, discount: { type, value } } : i)
            }),

            setCartDiscount: (type, value) => set({ cartDiscount: { type, value } }),

            setLoyaltyRedemption: (points) => set({ loyaltyPointsToRedeem: points }),

            clearCart: () => set({
                items: [],
                customer: null,
                cartDiscount: { type: 'fixed', value: 0 },
                notes: '',
                loyaltyPointsToRedeem: 0,
                promoCode: '',
                automatedDiscounts: []
            }),

            holdSale: (label) => {
                const sale = {
                    id: Date.now(),
                    label,
                    items: get().items,
                    customer: get().customer,
                    total: get().getTotals().total,
                    timestamp: new Date().toISOString()
                };
                set({ heldSales: [...get().heldSales, sale] });
                get().clearCart();
            },

            getTotals: () => {
                const { items, cartDiscount, loyaltyPointsToRedeem } = get();

                const subtotal = items.reduce((acc, item) => {
                    const lineBase = item.qty * item.price;
                    const lineDiscount = (item.discount.type === 'percent'
                        ? lineBase * (item.discount.value / 100)
                        : item.discount.value) + (item.automated_discount || 0);
                    return acc + (lineBase - lineDiscount);
                }, 0);

                const manualDiscountValue = cartDiscount.type === 'percent'
                    ? subtotal * (cartDiscount.value / 100)
                    : cartDiscount.value;

                const redemptionValue = loyaltyPointsToRedeem / 100;

                const taxableAmount = Math.max(0, subtotal - manualDiscountValue - redemptionValue);
                const tax = taxableAmount * get().taxRate;
                const total = taxableAmount + tax;

                return {
                    subtotal,
                    discountValue: manualDiscountValue,
                    tax,
                    total,
                    redemptionValue,
                    automatedDiscountTotal: items.reduce((sum, i) => sum + (i.automated_discount || 0), 0)
                };
            }
        }),
        {
            name: 'pos-store',
            storage: createJSONStorage(() => localStorage)
        }
    )
);

export default usePosStore;
