import prisma from '../config/db.js';

export const normalizePackType = (packType) => {
  if (packType === 'bundle-3' || packType === 'bundle-5') {
    return packType;
  }
  return 'single';
};

export const calculatePackPrice = (unitPrice) => Number(unitPrice) || 0;

export const calculatePackUnits = () => 1;

export const evaluateBundleDiscounts = (rawItems = []) => {
  const normalized = (rawItems || []).map((item) => ({
    ...item,
    packType: normalizePackType(item.packType),
    unitPrice: Number(item.unitPrice ?? item.price ?? 0),
    quantity: Math.max(1, Number(item.quantity || 1)),
  }));

  const qty3 = normalized
    .filter((i) => i.packType === 'bundle-3')
    .reduce((sum, i) => sum + i.quantity, 0);
  const qty5 = normalized
    .filter((i) => i.packType === 'bundle-5')
    .reduce((sum, i) => sum + i.quantity, 0);

  const hasBundle3 = qty3 >= 3;
  const hasBundle5 = qty5 >= 5;

  let rawSubtotal = 0;
  let bundleDiscount = 0;

  const evaluatedItems = normalized.map((item) => {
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
      effectivePackType === 'bundle-5' ? 0.15 : effectivePackType === 'bundle-3' ? 0.08 : 0;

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
    items: evaluatedItems,
  };
};

export const resolveBestDiscount = (rawSubtotal, bundleDiscount = 0, voucher = null) => {
  const safeSubtotal = Math.max(0, Math.round(rawSubtotal || 0));
  const safeBundle = Math.min(Math.max(0, Math.round(bundleDiscount || 0)), safeSubtotal);

  let voucherDiscount = 0;
  if (voucher && (!voucher.minSpend || safeSubtotal >= Number(voucher.minSpend))) {
    if (voucher.discountType === 'PERCENT') {
      voucherDiscount = (safeSubtotal * Number(voucher.discountValue || 0)) / 100;
      if (voucher.maxDiscount && voucherDiscount > Number(voucher.maxDiscount)) {
        voucherDiscount = Number(voucher.maxDiscount);
      }
    } else {
      voucherDiscount = Number(voucher.discountValue || 0);
    }
    voucherDiscount = Math.min(Math.round(voucherDiscount), safeSubtotal);
  }

  if (voucherDiscount <= 0 && safeBundle <= 0) {
    return { type: 'none', amount: 0, label: '', voucherApplied: false };
  }

  if (voucherDiscount > safeBundle) {
    return {
      type: 'voucher',
      amount: voucherDiscount,
      label: `Voucher ${voucher.code}`,
      voucherApplied: true,
    };
  }

  return {
    type: 'bundle',
    amount: safeBundle,
    label: 'Diskon Fitness Stack',
    voucherApplied: false,
  };
};

const findOrCreateCart = async (userId, guestSessionId) => {
  if (userId) {
    let cart = await prisma.cart.findUnique({
      where: { userId },
      include: {
        items: {
          include: { product: true },
          orderBy: { createdAt: 'desc' },
        },
      },
    });
    if (!cart) {
      cart = await prisma.cart.create({
        data: { userId },
        include: { items: { include: { product: true } } },
      });
    }
    return cart;
  }

  if (guestSessionId) {
    let cart = await prisma.cart.findUnique({
      where: { guestSessionId },
      include: {
        items: {
          include: { product: true },
          orderBy: { createdAt: 'desc' },
        },
      },
    });
    if (!cart) {
      cart = await prisma.cart.create({
        data: { guestSessionId },
        include: { items: { include: { product: true } } },
      });
    }
    return cart;
  }

  return null;
};

export const getCart = async (req, res) => {
  try {
    const userId = req.user ? req.user.id : null;
    const guestSessionId = req.headers['x-guest-session'] || req.query.guestSessionId;

    if (!userId && !guestSessionId) {
      return res.json({
        success: true,
        cart: { items: [], subtotal: 0, totalProtein: 0, totalItems: 0 },
      });
    }

    const cart = await findOrCreateCart(userId, guestSessionId);
    if (!cart) {
      return res.json({
        success: true,
        cart: { items: [], subtotal: 0, totalProtein: 0, totalItems: 0 },
      });
    }

    const evaluated = evaluateBundleDiscounts(
      cart.items.map((item) => ({
        id: item.id,
        productId: item.productId,
        name: item.product.name,
        slug: item.product.slug,
        image: item.product.image,
        packType: item.packType,
        quantity: item.quantity,
        unitPrice: item.product.price,
        protein: item.product.protein,
        stock: item.product.stock,
      }))
    );

    let totalProtein = 0;
    let totalItems = 0;

    const formattedItems = evaluated.items.map((item) => {
      const itemProtein = (item.protein || 0) * item.quantity;
      totalProtein += itemProtein;
      totalItems += item.quantity;

      return {
        id: item.id,
        productId: item.productId,
        name: item.name,
        slug: item.slug,
        image: item.image,
        packType: item.packType,
        effectivePackType: item.effectivePackType,
        quantity: item.quantity,
        unitPrice: item.unitPrice,
        finalPrice: item.finalUnitPrice,
        subtotal: item.lineSubtotal,
        proteinGrams: itemProtein,
        stock: item.stock,
      };
    });

    return res.json({
      success: true,
      cart: {
        id: cart.id,
        items: formattedItems,
        subtotal: evaluated.rawSubtotal,
        bundleDiscount: evaluated.bundleDiscount,
        hasBundle3: evaluated.hasBundle3,
        hasBundle5: evaluated.hasBundle5,
        totalProtein: Math.round(totalProtein * 10) / 10,
        totalItems,
      },
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: 'Gagal memuat keranjang belanja.',
      error: error.message,
    });
  }
};

export const addItem = async (req, res) => {
  try {
    const userId = req.user ? req.user.id : null;
    const guestSessionId = req.headers['x-guest-session'] || req.body.guestSessionId;
    const { productId, quantity = 1 } = req.body;
    const packType = normalizePackType(req.body.packType);

    if (!productId) {
      return res.status(400).json({ success: false, message: 'ProductId diperlukan.' });
    }

    const product = await prisma.product.findUnique({ where: { id: productId } });
    if (!product) {
      return res.status(404).json({ success: false, message: 'Produk tidak ditemukan.' });
    }

    const cart = await findOrCreateCart(userId, guestSessionId);

    // Check if item already exists with the same packType
    const existing = await prisma.cartItem.findFirst({
      where: {
        cartId: cart.id,
        productId,
        packType,
      },
    });

    if (existing) {
      await prisma.cartItem.update({
        where: { id: existing.id },
        data: { quantity: existing.quantity + Number(quantity) },
      });
    } else {
      await prisma.cartItem.create({
        data: {
          cartId: cart.id,
          productId,
          quantity: Number(quantity),
          packType,
        },
      });
    }

    return getCart(req, res);
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: 'Gagal menambahkan produk ke keranjang.',
      error: error.message,
    });
  }
};

export const updateItem = async (req, res) => {
  try {
    const { itemId } = req.params;
    const { quantity } = req.body;

    if (quantity <= 0) {
      await prisma.cartItem.delete({ where: { id: itemId } });
    } else {
      await prisma.cartItem.update({
        where: { id: itemId },
        data: { quantity: Number(quantity) },
      });
    }

    return getCart(req, res);
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: 'Gagal mengubah kuantitas produk.',
      error: error.message,
    });
  }
};

export const removeItem = async (req, res) => {
  try {
    const { itemId } = req.params;
    await prisma.cartItem.delete({ where: { id: itemId } });
    return getCart(req, res);
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: 'Gagal menghapus item dari keranjang.',
      error: error.message,
    });
  }
};

export const syncGuestCart = async (req, res) => {
  try {
    if (!req.user) {
      return res.status(401).json({ success: false, message: 'Autentikasi diperlukan untuk sinkronisasi.' });
    }

    const { guestItems } = req.body;
    if (!Array.isArray(guestItems) || guestItems.length === 0) {
      return getCart(req, res);
    }

    const memberCart = await findOrCreateCart(req.user.id, null);

    for (const item of guestItems) {
      const packType = normalizePackType(item.packType);
      const existing = await prisma.cartItem.findFirst({
        where: {
          cartId: memberCart.id,
          productId: item.productId,
          packType,
        },
      });

      if (existing) {
        await prisma.cartItem.update({
          where: { id: existing.id },
          data: { quantity: existing.quantity + Number(item.quantity || 1) },
        });
      } else {
        await prisma.cartItem.create({
          data: {
            cartId: memberCart.id,
            productId: item.productId,
            quantity: Number(item.quantity || 1),
            packType,
          },
        });
      }
    }

    return getCart(req, res);
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: 'Gagal mensinkronisasi keranjang belanja.',
      error: error.message,
    });
  }
};
