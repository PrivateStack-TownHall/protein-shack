import prisma from '../config/db.js';

export const getCategories = async (req, res) => {
  try {
    const categories = await prisma.category.findMany({
      include: {
        _count: {
          select: { products: true },
        },
      },
      orderBy: { name: 'asc' },
    });

    return res.json({
      success: true,
      categories: categories.map((c) => ({
        id: c.id,
        name: c.name,
        slug: c.slug,
        description: c.description,
        icon: c.icon,
        productCount: c._count.products,
      })),
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: 'Gagal memuat kategori biskuit.',
      error: error.message,
    });
  }
};
