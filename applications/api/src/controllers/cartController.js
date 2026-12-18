import prisma from '../config/db.js';

// Helper to calculate pack multiplier: single = 1, 4-pack = 4 (with 5% discount), 8-pack = 8 (10% discount), 12-pack = 12 (15% discount)
export const calculatePackPrice = (unitPrice, packType) => {
  switch (packType) {
    case '4-pack':
      return unitPrice * 4 * 0.95;
    case '8-pack':
      return unitPrice * 8 * 0.90;
    case '12-pack':
      return unitPrice * 12 * 0.85;
    default:
      return unitPrice;
  }
};

export const calculatePackUnits = (packType) => {
  switch (packType) {
    case '4-pack': return 4;
    case '8-pack': return 8;
    case '12-pack': return 12;
    default: return 1;
  }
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

    let subtotal = 0;
    let totalProtein = 0;
    let totalItems = 0;

    const formattedItems = cart.items.map((item) => {
      const itemPrice = calculatePackPrice(item.product.price, item.packType);
      const unitsPerPack = calculatePackUnits(item.packType);
      const itemSubtotal = itemPrice * item.quantity;
      const proteinPerPack = item.product.protein * unitsPerPack;
      const itemProtein = proteinPerPack * item.quantity;

      subtotal += itemSubtotal;
      totalProtein += itemProtein;
      totalItems += item.quantity * unitsPerPack;

      return {
        id: item.id,
        productId: item.productId,
        name: item.product.name,
        slug: item.product.slug,
        image: item.product.image,
        packType: item.packType,
        quantity: item.quantity,
        unitPrice: item.product.price,
        finalPrice: itemPrice,
        subtotal: itemSubtotal,
        proteinGrams: itemProtein,
        stock: item.product.stock,
      };
    });

    return res.json({
      success: true,
      cart: {
        id: cart.id,
        items: formattedItems,
        subtotal: Math.round(subtotal),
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
    const { productId, quantity = 1, packType = 'single' } = req.body;

    if (!productId) {
      return res.status(400).json({ success: false, message: 'ProductId diperlukan.' });
    }

    const product = await prisma.product.findUnique({ where: { id: productId } });
    if (!product) {
      return res.status(404).json({ success: false, message: 'Biskuit tidak ditemukan.' });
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
      message: 'Gagal menambahkan biskuit ke keranjang.',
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
      message: 'Gagal mengubah kuantitas biskuit.',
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
      const existing = await prisma.cartItem.findFirst({
        where: {
          cartId: memberCart.id,
          productId: item.productId,
          packType: item.packType || 'single',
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
            packType: item.packType || 'single',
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
