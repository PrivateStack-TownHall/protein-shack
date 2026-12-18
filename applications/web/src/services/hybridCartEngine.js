/**
 * Protein Shack — Standard E-Commerce Cart Engine
 * Direct ready-stock cart with standard flat-rate shipping and free shipping threshold.
 */

export const STANDARD_SHIPPING_FEE = 15000;
export const FREE_SHIPPING_THRESHOLD = 200000;

export function evaluateCartComposition(cartItems = []) {
  const count = (cartItems || []).reduce((acc, item) => acc + (item.quantity || 1), 0);
  const subtotal = (cartItems || []).reduce(
    (acc, item) => acc + (parseFloat(item.price) || 0) * (item.quantity || 1),
    0
  );

  return {
    itemCount: count,
    subtotal,
    shippingCost: subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : STANDARD_SHIPPING_FEE,
    isFreeShipping: subtotal >= FREE_SHIPPING_THRESHOLD,
  };
}

export function calculateShippingCost({ subtotal = 0 }) {
  if (subtotal >= FREE_SHIPPING_THRESHOLD) {
    return 0;
  }
  return STANDARD_SHIPPING_FEE;
}
