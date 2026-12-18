import prisma from '../config/db.js';
import {
  evaluateBundleDiscounts,
  resolveBestDiscount,
  normalizePackType,
} from './cartController.js';
import { loadPublicSettingsMap } from './settingsController.js';

export const createOrder = async (req, res) => {
  try {
    const userId = req.user ? req.user.id : null;
    const {
      guestEmail,
      guestName,
      guestPhone,
      items,
      shippingAddress,
      shippingCourier = 'JNE Regular',
      shippingCost = 15000,
      paymentMethod = 'MANUAL_TRANSFER',
      voucherCode,
      notes,
    } = req.body;

    if (!items || !Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ success: false, message: 'Keranjang belanja kosong.' });
    }

    if (!shippingAddress) {
      return res.status(400).json({ success: false, message: 'Alamat pengiriman diperlukan.' });
    }

    if (!userId && (!guestEmail || !guestName || !guestPhone)) {
      return res.status(400).json({
        success: false,
        message: 'Data pembeli (nama, email, telepon) harus diisi untuk checkout sebagai tamu.',
      });
    }

    const settings = await loadPublicSettingsMap();

    // Calculate subtotal & bundle discounts from database prices for security
    const resolvedInputs = [];
    for (const item of items) {
      const qty = Number(item.quantity || 0);
      if (!item.productId || !Number.isFinite(qty) || qty <= 0) {
        return res.status(400).json({ success: false, message: 'Item atau kuantitas produk tidak valid.' });
      }
      const product = await prisma.product.findUnique({ where: { id: item.productId } });
      if (!product) {
        return res.status(400).json({ success: false, message: `Produk id ${item.productId} tidak ditemukan.` });
      }
      resolvedInputs.push({
        product,
        productId: product.id,
        unitPrice: product.price,
        quantity: qty,
        packType: normalizePackType(item.packType),
      });
    }

    const { rawSubtotal, bundleDiscount, items: evaluatedItems } = evaluateBundleDiscounts(resolvedInputs);

    if (settings.min_order_amount > 0 && rawSubtotal < settings.min_order_amount) {
      return res.status(400).json({
        success: false,
        message: `Minimum belanja adalah Rp ${settings.min_order_amount.toLocaleString('id-ID')}.`,
      });
    }

    const orderItemsData = evaluatedItems.map((item) => ({
      productId: item.product.id,
      productName: item.product.name,
      productImage: item.product.image,
      price: item.unitPrice,
      quantity: item.quantity,
      packType: item.effectivePackType,
    }));

    // Validate voucher & apply non-stacking best discount
    let validVoucher = null;
    if (voucherCode) {
      const voucher = await prisma.voucher.findUnique({
        where: { code: String(voucherCode).trim().toUpperCase() },
      });
      const isNotExpired = !voucher?.expiryDate || new Date(voucher.expiryDate) >= new Date();
      if (voucher && voucher.isActive && isNotExpired && rawSubtotal >= voucher.minSpend) {
        validVoucher = voucher;
      }
    }

    const activeDiscount = resolveBestDiscount(rawSubtotal, bundleDiscount, validVoucher);
    const discount = activeDiscount.amount;

    if (activeDiscount.voucherApplied && validVoucher) {
      await prisma.voucher.update({
        where: { id: validVoucher.id },
        data: { usageCount: { increment: 1 } },
      });
    }

    const finalShippingCost =
      rawSubtotal >= settings.free_shipping_threshold ? 0 : settings.standard_shipping_fee;

    const total = Math.max(0, rawSubtotal - discount + finalShippingCost);

    // Generate unique order number: PS-YYYYMMDD-XXXX
    const dateStr = new Date().toISOString().slice(0, 10).replace(/-/g, '');
    const randomSuffix = Math.floor(1000 + Math.random() * 9000);
    const orderNumber = `PS-${dateStr}-${randomSuffix}`;

    const order = await prisma.order.create({
      data: {
        orderNumber,
        userId,
        guestEmail,
        guestName,
        guestPhone,
        status: 'PENDING_PAYMENT',
        paymentStatus: 'UNPAID',
        paymentMethod,
        subtotal: Math.round(rawSubtotal),
        discount: Math.round(discount),
        shippingCost: Math.round(finalShippingCost),
        total: Math.round(total),
        totalAmount: Math.round(total),
        shippingAddress,
        courierName: shippingCourier || 'JNE Regular',
        shippingCourier: shippingCourier || 'JNE Regular',
        notes,
        items: {
          create: orderItemsData,
        },
      },
      include: {
        items: true,
      },
    });

    // Clear user cart if userId provided
    if (userId) {
      const cart = await prisma.cart.findUnique({ where: { userId } });
      if (cart) {
        await prisma.cartItem.deleteMany({ where: { cartId: cart.id } });
      }
    }

    return res.status(201).json({
      success: true,
      message: 'Pesanan berhasil dibuat! Kami sedang menyiapkan paket Anda.',
      order,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: 'Gagal membuat pesanan.',
      error: error.message,
    });
  }
};

export const getMyOrders = async (req, res) => {
  try {
    const orders = await prisma.order.findMany({
      where: { userId: req.user.id },
      include: { items: true },
      orderBy: { createdAt: 'desc' },
    });

    return res.json({
      success: true,
      count: orders.length,
      orders,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: 'Gagal memuat riwayat pesanan.',
      error: error.message,
    });
  }
};

export const getOrderByIdOrNumber = async (req, res) => {
  try {
    const { identifier } = req.params;

    const order = await prisma.order.findFirst({
      where: {
        OR: [{ id: identifier }, { orderNumber: identifier }],
      },
      include: {
        items: true,
        user: { select: { id: true, name: true, email: true, phone: true } },
      },
    });

    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Pesanan tidak ditemukan.',
      });
    }

    // If order belongs to a user, make sure only that user or ADMIN can see full details
    if (order.userId && req.user && req.user.role !== 'ADMIN' && req.user.id !== order.userId) {
      return res.status(403).json({
        success: false,
        message: 'Akses dilarang untuk melihat pesanan ini.',
      });
    }

    return res.json({
      success: true,
      order,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: 'Gagal memuat informasi pesanan.',
      error: error.message,
    });
  }
};
