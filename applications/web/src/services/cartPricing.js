/**
 * Protein Shack — Unified Cart Pricing, Bundle Tiers, Voucher & Shipping Engine
 * Pure ESM module shared across client store, Next.js checkout API, and tests.
 */

export const STANDARD_SHIPPING_FEE = 15000;
export const FREE_SHIPPING_THRESHOLD = 200000;
export const DEFAULT_MIN_ORDER = 0;

export const DEFAULT_PUBLIC_RULES = {
  free_shipping_threshold: FREE_SHIPPING_THRESHOLD,
  standard_shipping_fee: STANDARD_SHIPPING_FEE,
  min_order_amount: DEFAULT_MIN_ORDER,
  announcement: '',
  brand_tagline: 'Fuel Your Gains',
};

export const BUNDLE_TIERS = {
  'bundle-3': {
    minQty: 3,
    rate: 0.08,
    label: 'Starter Stack (3+ item, Hemat 8%)',
  },
  'bundle-5': {
    minQty: 5,
    rate: 0.15,
    label: 'Pro Stack (5+ item, Hemat 15%)',
  },
};

export function normalizePackType(packType) {
  if (packType === 'bundle-3' || packType === 'bundle-5') {
    return packType;
  }
  return 'single';
}

export function evaluateBundleDiscounts(rawItems = []) {
  const normalized = (rawItems || []).map((item) => ({
    ...item,
    packType: normalizePackType(item.packType),
    unitPrice: Number(item.unitPrice ?? item.price ?? item.finalPrice ?? 0),
    quantity: Math.max(1, Number(item.quantity || 1)),
  }));

  const qty3 = normalized
    .filter((i) => i.packType === 'bundle-3')
    .reduce((sum, i) => sum + i.quantity, 0);
  const qty5 = normalized
    .filter((i) => i.packType === 'bundle-5')
    .reduce((sum, i) => sum + i.quantity, 0);

  const hasBundle3 = qty3 >= BUNDLE_TIERS['bundle-3'].minQty;
  const hasBundle5 = qty5 >= BUNDLE_TIERS['bundle-5'].minQty;

  let rawSubtotal = 0;
  let bundleDiscount = 0;

  const items = normalized.map((item) => {
    const effectivePackType =
      item.packType === 'bundle-3'
        ? hasBundle3
          ? 'bundle-3'
          : 'single'
        : item.packType === 'bundle-5'
          ? hasBundle5
            ? 'bundle-5'
            : 'single'
          : 'single';

    const discountRate =
      effectivePackType === 'bundle-5'
        ? BUNDLE_TIERS['bundle-5'].rate
        : effectivePackType === 'bundle-3'
          ? BUNDLE_TIERS['bundle-3'].rate
          : 0;

    const rawLineSubtotal = item.unitPrice * item.quantity;
    const lineDiscount = Math.round(rawLineSubtotal * discountRate);
    const finalUnitPrice = Math.round(item.unitPrice * (1 - discountRate));
    const lineSubtotal = rawLineSubtotal - lineDiscount;

    rawSubtotal += rawLineSubtotal;
    bundleDiscount += lineDiscount;

    return {
      ...item,
      effectivePackType,
      discountRate,
      finalUnitPrice,
      rawLineSubtotal,
      lineDiscount,
      lineSubtotal,
    };
  });

  return {
    rawSubtotal: Math.round(rawSubtotal),
    bundleDiscount: Math.round(bundleDiscount),
    hasBundle3,
    hasBundle5,
    qty3,
    qty5,
    items,
  };
}

export function resolveBestDiscount(rawSubtotal, bundleDiscount = 0, voucher = null) {
  const safeSubtotal = Math.max(0, Math.round(rawSubtotal || 0));
  const safeBundle = Math.min(Math.max(0, Math.round(bundleDiscount || 0)), safeSubtotal);

  let voucherDiscount = 0;
  if (voucher && (!voucher.minSpend || safeSubtotal >= Number(voucher.minSpend))) {
    if (voucher.discountType === 'PERCENT') {
      voucherDiscount = (safeSubtotal * Number(voucher.discountValue || 0)) / 100;
      if (voucher.maxDiscount && voucherDiscount > Number(voucher.maxDiscount)) {
        voucherDiscount = Number(voucher.maxDiscount);
      }
    } else if (voucher.discountType === 'FIXED') {
      voucherDiscount = Number(voucher.discountValue || 0);
    } else if (voucher.discountAmount) {
      voucherDiscount = Number(voucher.discountAmount || 0);
    }
    voucherDiscount = Math.min(Math.round(voucherDiscount), safeSubtotal);
  }

  if (voucherDiscount <= 0 && safeBundle <= 0) {
    return {
      type: 'none',
      amount: 0,
      label: '',
      voucherApplied: false,
      voucherDiscount: 0,
    };
  }

  if (voucherDiscount > safeBundle) {
    return {
      type: 'voucher',
      amount: voucherDiscount,
      label: `Voucher ${voucher.code}`,
      voucherApplied: true,
      voucherDiscount,
    };
  }

  return {
    type: 'bundle',
    amount: safeBundle,
    label: 'Diskon Fitness Stack',
    voucherApplied: false,
    voucherDiscount,
  };
}

export function calculateShippingCost({
  subtotal = 0,
  freeShippingThreshold = FREE_SHIPPING_THRESHOLD,
  standardShippingFee = STANDARD_SHIPPING_FEE,
} = {}) {
  const safeSubtotal = Math.max(0, Number(subtotal || 0));
  if (safeSubtotal === 0) return 0;
  return safeSubtotal >= Number(freeShippingThreshold) ? 0 : Number(standardShippingFee);
}

export function evaluateCartPricing({ items = [], voucher = null, rules = DEFAULT_PUBLIC_RULES } = {}) {
  const freeShippingThreshold = Number(
    rules?.free_shipping_threshold ?? FREE_SHIPPING_THRESHOLD
  );
  const standardShippingFee = Number(
    rules?.standard_shipping_fee ?? STANDARD_SHIPPING_FEE
  );
  const minOrderAmount = Number(rules?.min_order_amount ?? DEFAULT_MIN_ORDER);

  const bundleResult = evaluateBundleDiscounts(items);
  const activeDiscount = resolveBestDiscount(
    bundleResult.rawSubtotal,
    bundleResult.bundleDiscount,
    voucher
  );

  const shippingCost = calculateShippingCost({
    subtotal: bundleResult.rawSubtotal,
    freeShippingThreshold,
    standardShippingFee,
  });

  const isFreeShipping = bundleResult.rawSubtotal > 0 && shippingCost === 0;
  const meetsMinOrder =
    minOrderAmount <= 0 || bundleResult.rawSubtotal >= minOrderAmount;

  const total = Math.max(
    0,
    bundleResult.rawSubtotal - activeDiscount.amount + shippingCost
  );

  return {
    rawSubtotal: bundleResult.rawSubtotal,
    bundleDiscount: bundleResult.bundleDiscount,
    voucherDiscount: activeDiscount.voucherDiscount,
    activeDiscount,
    shippingCost,
    isFreeShipping,
    total,
    freeShippingThreshold,
    standardShippingFee,
    minOrderAmount,
    meetsMinOrder,
    hasBundle3: bundleResult.hasBundle3,
    hasBundle5: bundleResult.hasBundle5,
    qty3: bundleResult.qty3,
    qty5: bundleResult.qty5,
    evaluatedItems: bundleResult.items,
  };
}
