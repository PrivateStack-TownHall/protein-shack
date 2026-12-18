import { create } from 'zustand';
import { persist } from 'zustand/middleware';

const calculatePackPrice = (unitPrice, packType) => {
  switch (packType) {
    case '4-pack': return unitPrice * 4 * 0.95;
    case '8-pack': return unitPrice * 8 * 0.90;
    case '12-pack': return unitPrice * 12 * 0.85;
    default: return unitPrice;
  }
};

const calculatePackUnits = (packType) => {
  switch (packType) {
    case '4-pack': return 4;
    case '8-pack': return 8;
    case '12-pack': return 12;
    default: return 1;
  }
};

export const useCartStore = create(
  persist(
    (set, get) => ({
      items: [],
      isDrawerOpen: false,
      voucher: null, // { code, discountValue, discountType, discountAmount }

      openDrawer: () => set({ isDrawerOpen: true }),
      closeDrawer: () => set({ isDrawerOpen: false }),
      toggleDrawer: () => set((state) => ({ isDrawerOpen: !state.isDrawerOpen })),

      addItem: (product, quantity = 1, packType = 'single') => {
        set((state) => {
          const packPrice = calculatePackPrice(product.price, packType);
          const units = calculatePackUnits(packType);
          const proteinPerItem = product.protein * units;

          const existingIndex = state.items.findIndex(
            (i) => i.productId === product.id && i.packType === packType
          );

          let updatedItems;
          if (existingIndex > -1) {
            updatedItems = [...state.items];
            updatedItems[existingIndex].quantity += quantity;
          } else {
            updatedItems = [
              ...state.items,
              {
                productId: product.id,
                name: product.name,
                slug: product.slug,
                image: product.image,
                unitPrice: product.price,
                finalPrice: packPrice,
                packType,
                quantity,
                proteinPerUnit: proteinPerItem,
              },
            ];
          }

          return { items: updatedItems, isDrawerOpen: true };
        });
      },

      updateQuantity: (productId, packType, newQuantity) => {
        set((state) => {
          if (newQuantity <= 0) {
            return {
              items: state.items.filter(
                (i) => !(i.productId === productId && i.packType === packType)
              ),
            };
          }
          return {
            items: state.items.map((i) =>
              i.productId === productId && i.packType === packType
                ? { ...i, quantity: newQuantity }
                : i
            ),
          };
        });
      },

      removeItem: (productId, packType) => {
        set((state) => ({
          items: state.items.filter(
            (i) => !(i.productId === productId && i.packType === packType)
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

      // Computed totals
      getSubtotal: () => {
        const { items } = get();
        return items.reduce((sum, item) => sum + item.finalPrice * item.quantity, 0);
      },

      getTotalProtein: () => {
        const { items } = get();
        const total = items.reduce(
          (sum, item) => sum + item.proteinPerUnit * item.quantity,
          0
        );
        return Math.round(total * 10) / 10;
      },

      getTotalItemCount: () => {
        const { items } = get();
        return items.reduce((sum, item) => sum + item.quantity * calculatePackUnits(item.packType), 0);
      },

      getDiscountAmount: () => {
        const { voucher } = get();
        const subtotal = get().getSubtotal();
        if (!voucher) return 0;
        if (voucher.discountAmount) return Math.min(voucher.discountAmount, subtotal);
        if (voucher.discountType === 'PERCENT') {
          return Math.round((subtotal * voucher.discountValue) / 100);
        }
        return Math.min(voucher.discountValue, subtotal);
      },

      getTotalAmount: (shippingCost = 15000) => {
        const subtotal = get().getSubtotal();
        const discount = get().getDiscountAmount();
        const finalShipping = subtotal >= 150000 ? 0 : shippingCost;
        return Math.max(0, subtotal - discount + finalShipping);
      },
    }),
    {
      name: 'ps_cart_storage',
    }
  )
);
