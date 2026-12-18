import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import {
  DEFAULT_PUBLIC_RULES,
  normalizePackType,
  evaluateCartPricing,
} from '@/services/cartPricing';

export const useCartStore = create(
  persist(
    (set, get) => ({
      items: [],
      isDrawerOpen: false,
      voucher: null, // { code, discountValue, discountType, discountAmount, minSpend, maxDiscount }
      rules: { ...DEFAULT_PUBLIC_RULES },

      openDrawer: () => set({ isDrawerOpen: true }),
      closeDrawer: () => set({ isDrawerOpen: false }),
      toggleDrawer: () => set((state) => ({ isDrawerOpen: !state.isDrawerOpen })),

      setRules: (newRules) =>
        set((state) => ({
          rules: {
            ...state.rules,
            ...(newRules || {}),
          },
        })),

      addItem: (product, quantity = 1, packType = 'single') => {
        set((state) => {
          const normalizedPack = normalizePackType(packType);
          const unitPrice = Number(product.price || 0);
          const proteinPerUnit = Number(product.protein || 0);
          const qty = Math.max(1, Number(quantity || 1));

          const existingIndex = state.items.findIndex(
            (i) => i.productId === product.id && normalizePackType(i.packType) === normalizedPack
          );

          let updatedItems;
          if (existingIndex > -1) {
            updatedItems = state.items.map((item, idx) =>
              idx === existingIndex
                ? { ...item, quantity: item.quantity + qty }
                : item
            );
          } else {
            updatedItems = [
              ...state.items,
              {
                productId: product.id,
                name: product.name,
                slug: product.slug,
                image: product.image,
                unitPrice,
                finalPrice: unitPrice,
                packType: normalizedPack,
                quantity: qty,
                proteinPerUnit,
              },
            ];
          }

          return { items: updatedItems, isDrawerOpen: true };
        });
      },

      updateQuantity: (productId, packType, newQuantity) => {
        const targetPack = normalizePackType(packType);
        set((state) => {
          if (newQuantity <= 0) {
            return {
              items: state.items.filter(
                (i) => !(i.productId === productId && normalizePackType(i.packType) === targetPack)
              ),
            };
          }
          return {
            items: state.items.map((i) =>
              i.productId === productId && normalizePackType(i.packType) === targetPack
                ? { ...i, quantity: newQuantity }
                : i
            ),
          };
        });
      },

      removeItem: (productId, packType) => {
        const targetPack = normalizePackType(packType);
        set((state) => ({
          items: state.items.filter(
            (i) => !(i.productId === productId && normalizePackType(i.packType) === targetPack)
          ),
        }));
      },

      applyVoucher: (voucherData) => {
        set({ voucher: voucherData });
      },

      removeVoucher: () => {
        set({ voucher: null });
      },

      clearCart: () => {
        set({ items: [], voucher: null });
      },

      getPricingSummary: () => {
        const { items, voucher, rules } = get();
        return evaluateCartPricing({ items, voucher, rules });
      },

      getSubtotal: () => {
        return get().getPricingSummary().rawSubtotal;
      },

      getTotalProtein: () => {
        const { items } = get();
        const total = items.reduce(
          (sum, item) => sum + Number(item.proteinPerUnit || 0) * Number(item.quantity || 1),
          0
        );
        return Math.round(total * 10) / 10;
      },

      getTotalItemCount: () => {
        const { items } = get();
        return items.reduce((sum, item) => sum + Number(item.quantity || 1), 0);
      },

      getDiscountAmount: () => {
        return get().getPricingSummary().activeDiscount.amount;
      },

      getTotalAmount: () => {
        return get().getPricingSummary().total;
      },
    }),
    {
      name: 'ps_cart_storage',
      partialize: (state) => ({
        items: state.items,
        voucher: state.voucher,
      }),
    }
  )
);
