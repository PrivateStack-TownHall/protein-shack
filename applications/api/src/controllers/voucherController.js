import prisma from '../config/db.js';

export const applyVoucher = async (req, res) => {
  try {
    const { code, subtotal } = req.body;

    if (!code) {
      return res.status(400).json({ success: false, message: 'Kode voucher diperlukan.' });
    }

    const voucher = await prisma.voucher.findUnique({
      where: { code: code.toUpperCase() },
    });

    if (!voucher || !voucher.isActive) {
      return res.status(404).json({
        success: false,
        message: 'Kode voucher tidak valid atau sudah kedaluwarsa.',
      });
    }

    if (voucher.expiryDate && new Date(voucher.expiryDate) < new Date()) {
      return res.status(400).json({
        success: false,
        message: 'Kode voucher sudah melewati batas masa berlaku.',
      });
    }

    if (subtotal < voucher.minSpend) {
      return res.status(400).json({
        success: false,
        message: `Minimal belanja untuk voucher ini adalah Rp ${voucher.minSpend.toLocaleString('id-ID')}.`,
      });
    }

    let discountAmount = 0;
    if (voucher.discountType === 'PERCENT') {
      discountAmount = (subtotal * voucher.discountValue) / 100;
      if (voucher.maxDiscount && discountAmount > voucher.maxDiscount) {
        discountAmount = voucher.maxDiscount;
      }
    } else {
      discountAmount = voucher.discountValue;
    }

    discountAmount = Math.min(discountAmount, subtotal);

    return res.json({
      success: true,
      message: `Voucher '${voucher.code}' berhasil diterapkan!`,
      voucher: {
        code: voucher.code,
        discountType: voucher.discountType,
        discountValue: voucher.discountValue,
        discountAmount: Math.round(discountAmount),
      },
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: 'Gagal memverifikasi voucher promo.',
      error: error.message,
    });
  }
};
