import prisma from '../config/db.js';

export const getProducts = async (req, res) => {
  try {
    const {
      category,
      collection,
      subCategory,
      brand,
      search,
      minProtein,
      isFeatured,
      isBestSeller,
      isNewArrival,
      sort,
    } = req.query;

    const where = {};

    if (category) {
      if (category.includes(',')) {
        where.category = { slug: { in: category.split(',') } };
      } else {
        where.category = { slug: category };
      }
    }

    if (collection) {
      where.goalCollection = { contains: collection, mode: 'insensitive' };
    }

    if (subCategory) {
      where.subCategory = { contains: subCategory, mode: 'insensitive' };
    }

    if (brand) {
      where.brand = { contains: brand, mode: 'insensitive' };
    }

    if (search) {
      where.OR = [
        { name: { contains: search, mode: 'insensitive' } },
        { brand: { contains: search, mode: 'insensitive' } },
        { subCategory: { contains: search, mode: 'insensitive' } },
        { description: { contains: search, mode: 'insensitive' } },
        { dietaryTags: { contains: search, mode: 'insensitive' } },
        { flavor: { contains: search, mode: 'insensitive' } },
      ];
    }

    if (minProtein) {
      where.protein = { gte: parseFloat(minProtein) };
    }

    if (isFeatured === 'true') {
      where.isFeatured = true;
    }

    if (isBestSeller === 'true') {
      where.isBestSeller = true;
    }

    if (isNewArrival === 'true') {
      where.isNewArrival = true;
    }

    let orderBy = { createdAt: 'desc' };
    if (sort === 'price_asc') orderBy = { price: 'asc' };
    if (sort === 'price_desc') orderBy = { price: 'desc' };
    if (sort === 'protein_desc') orderBy = { protein: 'desc' };

    const products = await prisma.product.findMany({
      where,
      orderBy,
      include: {
        category: {
          select: { id: true, name: true, slug: true, icon: true },
        },
      },
    });

    return res.json({
      success: true,
      count: products.length,
      products,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: 'Gagal memuat katalog suplemen & nutrisi olahraga.',
      error: error.message,
    });
  }
};

export const getProductBySlug = async (req, res) => {
  try {
    const { slug } = req.params;

    const product = await prisma.product.findUnique({
      where: { slug },
      include: {
        category: true,
      },
    });

    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Produk tidak ditemukan.',
      });
    }

    // Get related products from the same category or same goalCollection
    const related = await prisma.product.findMany({
      where: {
        OR: [
          { categoryId: product.categoryId },
          { goalCollection: product.goalCollection },
        ],
        id: { not: product.id },
      },
      take: 4,
    });

    return res.json({
      success: true,
      product,
      related,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: 'Gagal memuat detail produk.',
      error: error.message,
    });
  }
};

export const getFeatured = async (req, res) => {
  try {
    const products = await prisma.product.findMany({
      where: { isFeatured: true },
      include: { category: true },
      take: 8,
    });

    return res.json({
      success: true,
      products,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: 'Gagal memuat produk unggulan.',
      error: error.message,
    });
  }
};

export const getFreshBatch = async (req, res) => {
  try {
    const products = await prisma.product.findMany({
      where: {
        OR: [
          { isFreshBatch: true },
          { isNewArrival: true },
        ],
      },
      include: { category: true },
    });

    const nextBatchSetting = await prisma.siteSetting.findUnique({
      where: { key: 'next_batch_time' },
    });

    return res.json({
      success: true,
      nextBatchTime: nextBatchSetting ? nextBatchSetting.value : null,
      products,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: 'Gagal memuat jadwal pengiriman dan new arrivals.',
      error: error.message,
    });
  }
};
