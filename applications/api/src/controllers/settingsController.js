import prisma from '../config/db.js';

export const DEFAULT_PUBLIC_SETTINGS = {
  free_shipping_threshold: 200000,
  standard_shipping_fee: 15000,
  min_order_amount: 0,
  announcement: '',
  brand_tagline: 'Fuel Your Gains',
};

const PUBLIC_KEYS = Object.keys(DEFAULT_PUBLIC_SETTINGS);

export async function loadPublicSettingsMap() {
  const rows = await prisma.siteSetting.findMany({
    where: { key: { in: PUBLIC_KEYS } },
  });

  const map = { ...DEFAULT_PUBLIC_SETTINGS };
  for (const row of rows) {
    if (
      row.key === 'free_shipping_threshold' ||
      row.key === 'standard_shipping_fee' ||
      row.key === 'min_order_amount'
    ) {
      const parsed = Number(row.value);
      if (Number.isFinite(parsed) && parsed >= 0) {
        map[row.key] = parsed;
      }
    } else if (row.value !== null && row.value !== undefined) {
      map[row.key] = String(row.value);
    }
  }
  return map;
}

export const getPublicSettings = async (req, res) => {
  try {
    const settings = await loadPublicSettingsMap();
    return res.json({ success: true, settings });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: 'Gagal memuat pengaturan toko.',
      error: error.message,
    });
  }
};
