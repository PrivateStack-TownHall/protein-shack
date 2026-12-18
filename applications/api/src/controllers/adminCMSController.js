import prisma from '../config/db.js';

export const getOverview = async (req, res) => {
  try {
    const totalOrders = await prisma.order.count();
    const paidOrders = await prisma.order.findMany({
      where: { paymentStatus: 'PAID' },
      select: { total: true },
    });
    const totalRevenue = paidOrders.reduce((sum, o) => sum + o.total, 0);

    const totalProducts = await prisma.product.count();
    const lowStockProducts = await prisma.product.count({
      where: { stock: { lte: 10 } },
    });
    const totalMembers = await prisma.user.count({
      where: { role: 'MEMBER' },
    });

    const recentOrders = await prisma.order.findMany({
      take: 5,
      orderBy: { createdAt: 'desc' },
      include: {
        items: true,
        user: { select: { name: true, email: true } },
      },
    });

    return res.json({
      success: true,
      data: {
        totalRevenue,
        totalOrders,
        totalProducts,
        lowStockProducts,
        totalMembers,
        recentOrders,
      },
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: 'Gagal memuat overview analytics.',
      error: error.message,
    });
  }
};

export const getAdminProducts = async (req, res) => {
  try {
    const products = await prisma.product.findMany({
      orderBy: { createdAt: 'desc' },
      include: { category: true },
    });
    return res.json({ success: true, count: products.length, products });
  } catch (error) {
    return res.status(500).json({ success: false, message: 'Gagal memuat produk CMS.', error: error.message });
  }
};

export const createProduct = async (req, res) => {
  try {
    const {
      name,
      slug,
      brand = 'Protein Shack Labs',
      subCategory,
      description,
      price,
      compareAtPrice,
      stock = 50,
      image,
      gallery = [],
      isFeatured = false,
      isBestSeller = false,
      isNewArrival = false,
      isFreshBatch = false,
      badgeText,
      servingSize,
      servingsPerContainer,
      weight,
      flavor,
      goalCollection,
      protein = 0.0,
      carbs = 0.0,
      fat = 0.0,
      calories = 0,
      sugar = 0.0,
      dietaryTags = '100% Authentic, Lab Tested',
      categoryId,
    } = req.body;

    const formattedSlug = (slug || name)
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)+/g, '');

    const existing = await prisma.product.findUnique({ where: { slug: formattedSlug } });
    if (existing) {
      return res.status(400).json({ success: false, message: 'Slug atau nama produk sudah digunakan.' });
    }

    let finalPrimaryImage = image || '/logo.png';
    let finalGallery = Array.isArray(gallery) ? [...gallery] : gallery ? [gallery] : [];

    // Multer multiple images handling
    if (req.files) {
      if (req.files['image'] && req.files['image'][0]) {
        finalPrimaryImage = `/uploads/${req.files['image'][0].filename}`;
      }
      if (req.files['gallery'] && req.files['gallery'].length > 0) {
        const uploadedGallery = req.files['gallery'].map((f) => `/uploads/${f.filename}`);
        finalGallery = [...finalGallery, ...uploadedGallery];
      }
    }

    const product = await prisma.product.create({
      data: {
        name,
        slug: formattedSlug,
        brand,
        subCategory,
        description,
        price: parseFloat(price),
        compareAtPrice: compareAtPrice ? parseFloat(compareAtPrice) : null,
        stock: parseInt(stock, 10),
        image: finalPrimaryImage,
        gallery: finalGallery,
        isFeatured: Boolean(isFeatured),
        isBestSeller: Boolean(isBestSeller),
        isNewArrival: Boolean(isNewArrival),
        isFreshBatch: Boolean(isFreshBatch),
        badgeText,
        servingSize,
        servingsPerContainer: servingsPerContainer ? parseInt(servingsPerContainer, 10) : null,
        weight,
        flavor,
        goalCollection,
        protein: parseFloat(protein || 0),
        carbs: parseFloat(carbs || 0),
        fat: parseFloat(fat || 0),
        calories: parseInt(calories || 0, 10),
        sugar: parseFloat(sugar || 0),
        dietaryTags,
        categoryId,
      },
      include: { category: true },
    });

    return res.status(201).json({
      success: true,
      message: 'Produk berhasil ditambahkan ke katalog CMS.',
      product,
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: 'Gagal membuat produk.', error: error.message });
  }
};

export const updateProduct = async (req, res) => {
  try {
    const { id } = req.params;
    const body = req.body;
    const data = {};

    if (body.name !== undefined) data.name = body.name;
    if (body.slug !== undefined) data.slug = body.slug.toLowerCase();
    if (body.brand !== undefined) data.brand = body.brand;
    if (body.subCategory !== undefined) data.subCategory = body.subCategory;
    if (body.description !== undefined) data.description = body.description;
    if (body.price !== undefined) data.price = parseFloat(body.price);
    if (body.compareAtPrice !== undefined) data.compareAtPrice = body.compareAtPrice ? parseFloat(body.compareAtPrice) : null;
    if (body.stock !== undefined) data.stock = parseInt(body.stock, 10);
    if (body.image !== undefined) data.image = body.image;
    if (body.gallery !== undefined) data.gallery = Array.isArray(body.gallery) ? body.gallery : [body.gallery];

    // Multer multiple images handling on update
    if (req.files) {
      if (req.files['image'] && req.files['image'][0]) {
        data.image = `/uploads/${req.files['image'][0].filename}`;
      }
      if (req.files['gallery'] && req.files['gallery'].length > 0) {
        const uploadedGallery = req.files['gallery'].map((f) => `/uploads/${f.filename}`);
        data.gallery = data.gallery ? [...data.gallery, ...uploadedGallery] : uploadedGallery;
      }
    }
    if (body.isFeatured !== undefined) data.isFeatured = Boolean(body.isFeatured);
    if (body.isBestSeller !== undefined) data.isBestSeller = Boolean(body.isBestSeller);
    if (body.isNewArrival !== undefined) data.isNewArrival = Boolean(body.isNewArrival);
    if (body.isFreshBatch !== undefined) data.isFreshBatch = Boolean(body.isFreshBatch);
    if (body.badgeText !== undefined) data.badgeText = body.badgeText;
    if (body.servingSize !== undefined) data.servingSize = body.servingSize;
    if (body.servingsPerContainer !== undefined) data.servingsPerContainer = parseInt(body.servingsPerContainer, 10);
    if (body.weight !== undefined) data.weight = body.weight;
    if (body.flavor !== undefined) data.flavor = body.flavor;
    if (body.goalCollection !== undefined) data.goalCollection = body.goalCollection;
    if (body.protein !== undefined) data.protein = parseFloat(body.protein);
    if (body.carbs !== undefined) data.carbs = parseFloat(body.carbs);
    if (body.fat !== undefined) data.fat = parseFloat(body.fat);
    if (body.calories !== undefined) data.calories = parseInt(body.calories, 10);
    if (body.sugar !== undefined) data.sugar = parseFloat(body.sugar);
    if (body.dietaryTags !== undefined) data.dietaryTags = body.dietaryTags;
    if (body.categoryId !== undefined) data.categoryId = body.categoryId;

    const updated = await prisma.product.update({
      where: { id },
      data,
      include: { category: true },
    });

    return res.json({
      success: true,
      message: 'Produk berhasil diperbarui.',
      product: updated,
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: 'Gagal memperbarui produk.', error: error.message });
  }
};

export const updateStock = async (req, res) => {
  try {
    const { id } = req.params;
    const { stock } = req.body;

    const updated = await prisma.product.update({
      where: { id },
      data: { stock: parseInt(stock, 10) },
    });

    return res.json({
      success: true,
      message: `Stok produk '${updated.name}' berhasil diubah menjadi ${updated.stock}.`,
      product: updated,
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: 'Gagal mengubah stok.', error: error.message });
  }
};

export const deleteProduct = async (req, res) => {
  try {
    const { id } = req.params;
    await prisma.product.delete({ where: { id } });
    return res.json({ success: true, message: 'Produk berhasil dihapus dari katalog.' });
  } catch (error) {
    return res.status(500).json({ success: false, message: 'Gagal menghapus produk.', error: error.message });
  }
};

export const getAdminOrders = async (req, res) => {
  try {
    const { status } = req.query;
    const where = {};
    if (status) where.status = status;

    const orders = await prisma.order.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      include: {
        items: true,
        user: { select: { id: true, name: true, email: true, phone: true } },
      },
    });

    return res.json({ success: true, count: orders.length, orders });
  } catch (error) {
    return res.status(500).json({ success: false, message: 'Gagal memuat daftar pesanan.', error: error.message });
  }
};

export const updateOrderStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status, paymentStatus, trackingNumber } = req.body;

    const data = {};
    if (status) data.status = status;
    if (paymentStatus) data.paymentStatus = paymentStatus;
    if (trackingNumber !== undefined) data.trackingNumber = trackingNumber;

    const updated = await prisma.order.update({
      where: { id },
      data,
    });

    return res.json({
      success: true,
      message: `Status pesanan #${updated.orderNumber} berhasil diupdate ke ${updated.status}.`,
      order: updated,
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: 'Gagal mengupdate status pesanan.', error: error.message });
  }
};

export const getCartRules = async (req, res) => {
  try {
    const settings = await prisma.siteSetting.findMany({
      where: {
        key: { in: ['free_shipping_threshold', 'min_order_amount', 'announcement', 'next_batch_time'] },
      },
    });

    const rules = {};
    settings.forEach((s) => {
      rules[s.key] = s.value;
    });

    return res.json({ success: true, rules });
  } catch (error) {
    return res.status(500).json({ success: false, message: 'Gagal memuat aturan keranjang.', error: error.message });
  }
};

export const updateCartRules = async (req, res) => {
  try {
    const { free_shipping_threshold, min_order_amount, announcement, next_batch_time } = req.body;

    const updates = [];
    if (free_shipping_threshold !== undefined) {
      updates.push(
        prisma.siteSetting.upsert({
          where: { key: 'free_shipping_threshold' },
          update: { value: String(free_shipping_threshold) },
          create: { key: 'free_shipping_threshold', value: String(free_shipping_threshold), description: 'Free shipping threshold IDR' },
        })
      );
    }
    if (min_order_amount !== undefined) {
      updates.push(
        prisma.siteSetting.upsert({
          where: { key: 'min_order_amount' },
          update: { value: String(min_order_amount) },
          create: { key: 'min_order_amount', value: String(min_order_amount), description: 'Minimum order amount IDR' },
        })
      );
    }
    if (announcement !== undefined) {
      updates.push(
        prisma.siteSetting.upsert({
          where: { key: 'announcement' },
          update: { value: String(announcement) },
          create: { key: 'announcement', value: String(announcement), description: 'Navbar announcement banner' },
        })
      );
    }
    if (next_batch_time !== undefined) {
      updates.push(
        prisma.siteSetting.upsert({
          where: { key: 'next_batch_time' },
          update: { value: String(next_batch_time) },
          create: { key: 'next_batch_time', value: String(next_batch_time), description: 'Next fresh batch oven countdown' },
        })
      );
    }

    await prisma.$transaction(updates);

    return res.json({ success: true, message: 'Aturan keranjang dan situs berhasil diperbarui!' });
  } catch (error) {
    return res.status(500).json({ success: false, message: 'Gagal memperbarui aturan keranjang.', error: error.message });
  }
};

export const getAdminVouchers = async (req, res) => {
  try {
    const vouchers = await prisma.voucher.findMany({ orderBy: { createdAt: 'desc' } });
    return res.json({ success: true, count: vouchers.length, vouchers });
  } catch (error) {
    return res.status(500).json({ success: false, message: 'Gagal memuat daftar voucher.', error: error.message });
  }
};

export const createVoucher = async (req, res) => {
  try {
    const { code, discountType = 'PERCENT', discountValue, minSpend = 0, maxDiscount, expiryDate } = req.body;

    const voucher = await prisma.voucher.create({
      data: {
        code: code.toUpperCase(),
        discountType,
        discountValue: parseFloat(discountValue),
        minSpend: parseFloat(minSpend),
        maxDiscount: maxDiscount ? parseFloat(maxDiscount) : null,
        expiryDate: expiryDate ? new Date(expiryDate) : null,
        isActive: true,
      },
    });

    return res.status(201).json({ success: true, message: `Voucher '${voucher.code}' berhasil dibuat!`, voucher });
  } catch (error) {
    return res.status(500).json({ success: false, message: 'Gagal membuat voucher.', error: error.message });
  }
};

export const deleteVoucher = async (req, res) => {
  try {
    const { id } = req.params;
    await prisma.voucher.delete({ where: { id } });
    return res.json({ success: true, message: 'Voucher berhasil dihapus.' });
  } catch (error) {
    return res.status(500).json({ success: false, message: 'Gagal menghapus voucher.', error: error.message });
  }
};

export const getCartAnalytics = async (req, res) => {
  try {
    const totalActiveCarts = await prisma.cart.count({
      where: { items: { some: {} } },
    });
    const totalCartItems = await prisma.cartItem.count();

    return res.json({
      success: true,
      analytics: {
        totalActiveCarts,
        totalCartItems,
      },
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: 'Gagal memuat analitik keranjang.', error: error.message });
  }
};
