import { NextResponse } from 'next/server';
import crypto from 'crypto';
import prisma from '@/lib/prisma';
import {
  DEFAULT_PUBLIC_RULES,
  normalizePackType,
  evaluateBundleDiscounts,
  resolveBestDiscount,
  calculateShippingCost,
} from '@/services/cartPricing';
import { sendOrderConfirmationEmail } from '@/services/resendEmail';

async function loadCheckoutSettings() {
  const rows = await prisma.siteSetting.findMany({
    where: {
      key: { in: ['free_shipping_threshold', 'standard_shipping_fee', 'min_order_amount'] },
    },
  });

  const rules = {
    free_shipping_threshold: DEFAULT_PUBLIC_RULES.free_shipping_threshold,
    standard_shipping_fee: DEFAULT_PUBLIC_RULES.standard_shipping_fee,
    min_order_amount: DEFAULT_PUBLIC_RULES.min_order_amount,
  };

  for (const row of rows) {
    const parsed = Number(row.value);
    if (Number.isFinite(parsed) && parsed >= 0) {
      rules[row.key] = parsed;
    }
  }
  return rules;
}

export async function POST(request) {
  try {
    const body = await request.json();
    const {
      recipientName,
      recipientPhone,
      recipientEmail,
      shippingAddress,
      district,
      city,
      province,
      postalCode,
      courierName = 'JNE Regular',
      notes,
      items = [],
      userId,
      voucherCode,
    } = body;

    // 1. Address & Cart Validation
    if (!recipientName || !recipientPhone || !recipientEmail || !shippingAddress || !city || !postalCode) {
      return NextResponse.json(
        { error: 'Data pengiriman tidak lengkap (Address Snapshot wajib lengkap)' },
        { status: 400 }
      );
    }

    if (!Array.isArray(items) || items.length === 0) {
      return NextResponse.json({ error: 'Keranjang belanja kosong' }, { status: 400 });
    }

    // 2. Verify Product IDs & Prices from Database (never trust client price)
    const productIds = [...new Set(items.map((i) => i.productId).filter(Boolean))];
    if (productIds.length === 0) {
      return NextResponse.json({ error: 'Produk dalam keranjang tidak valid' }, { status: 400 });
    }

    const dbProducts = await prisma.product.findMany({
      where: { id: { in: productIds } },
    });
    const productMap = new Map(dbProducts.map((p) => [p.id, p]));

    const verifiedInputs = [];
    for (const item of items) {
      const qty = Number(item.quantity || 0);
      if (!item.productId || !Number.isFinite(qty) || qty <= 0) {
        return NextResponse.json({ error: 'Kuantitas produk tidak valid' }, { status: 400 });
      }
      const dbProduct = productMap.get(item.productId);
      if (!dbProduct) {
        return NextResponse.json(
          { error: `Produk dengan ID ${item.productId} tidak ditemukan` },
          { status: 400 }
        );
      }
      verifiedInputs.push({
        product: dbProduct,
        productId: dbProduct.id,
        name: dbProduct.name,
        image: dbProduct.image || '/logo.png',
        unitPrice: dbProduct.price,
        quantity: qty,
        packType: normalizePackType(item.packType),
      });
    }

    // 3. Evaluate Bundles, SiteSettings, Voucher (Non-Stacking) & Shipping
    const rules = await loadCheckoutSettings();
    const { rawSubtotal, bundleDiscount, items: evaluatedItems } =
      evaluateBundleDiscounts(verifiedInputs);

    if (rules.min_order_amount > 0 && rawSubtotal < rules.min_order_amount) {
      return NextResponse.json(
        {
          error: `Minimal belanja adalah Rp ${rules.min_order_amount.toLocaleString('id-ID')}`,
        },
        { status: 400 }
      );
    }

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
    const shippingCost = calculateShippingCost({
      subtotal: rawSubtotal,
      freeShippingThreshold: rules.free_shipping_threshold,
      standardShippingFee: rules.standard_shipping_fee,
    });
    const totalAmount = Math.max(0, rawSubtotal - activeDiscount.amount + shippingCost);

    // 4. Generate Order Number & Tracking Token
    const dateStr = new Date().toISOString().slice(0, 10).replace(/-/g, '');
    const randomHex = crypto.randomBytes(3).toString('hex').toUpperCase();
    const orderNumber = `ORD-${dateStr}-${randomHex}`;
    const trackingToken = `TRK-${crypto.randomBytes(6).toString('hex').toUpperCase()}`;

    // 5. Database Transaction
    const newOrder = await prisma.$transaction(async (tx) => {
      if (activeDiscount.voucherApplied && validVoucher) {
        await tx.voucher.update({
          where: { id: validVoucher.id },
          data: { usageCount: { increment: 1 } },
        });
      }

      const order = await tx.order.create({
        data: {
          orderNumber,
          trackingToken,
          userId: userId || null,
          recipientName,
          recipientPhone,
          recipientEmail,
          shippingAddress,
          district: district || null,
          city,
          province: province || null,
          postalCode,
          courierName: courierName || 'JNE Regular',
          shippingCourier: courierName || 'JNE Regular',
          status: 'PENDING_PAYMENT',
          paymentStatus: 'UNPAID',
          paymentMethod: 'MANUAL_TRANSFER',
          subtotal: Math.round(rawSubtotal),
          discount: Math.round(activeDiscount.amount),
          shippingCost: Math.round(shippingCost),
          total: Math.round(totalAmount),
          totalAmount: Math.round(totalAmount),
          notes: notes || null,
          items: {
            create: evaluatedItems.map((i) => ({
              productId: i.productId,
              productName: i.name,
              productImage: i.image,
              quantity: i.quantity,
              price: i.unitPrice,
              packType: i.effectivePackType,
            })),
          },
          statusLogs: {
            create: {
              status: 'PENDING_PAYMENT',
              notes: 'Pesanan berhasil dibuat. Menunggu pembayaran.',
              changedBy: 'SYSTEM',
            },
          },
        },
      });

      await tx.notification.create({
        data: {
          title: `Pesanan Baru Masuk #${orderNumber}`,
          message: `${recipientName} membuat pesanan senilai Rp ${totalAmount.toLocaleString('id-ID')}.`,
          type: 'ORDER',
          linkUrl: `/admin/orders`,
        },
      });

      return order;
    });

    // 6. Fire confirmation email (async)
    sendOrderConfirmationEmail({
      recipientEmail,
      recipientName,
      orderNumber,
      trackingToken,
      totalAmount,
      items: evaluatedItems,
    }).catch((e) => console.error('Email trigger error:', e));

    return NextResponse.json({
      success: true,
      orderNumber: newOrder.orderNumber,
      trackingToken: newOrder.trackingToken,
      orderId: newOrder.id,
      discount: newOrder.discount,
      discountType: activeDiscount.type,
      totalAmount: newOrder.totalAmount,
      shippingCost: newOrder.shippingCost,
    });
  } catch (error) {
    console.error('Checkout processing error:', error);
    return NextResponse.json({ error: error.message || 'Gagal memproses checkout' }, { status: 500 });
  }
}
