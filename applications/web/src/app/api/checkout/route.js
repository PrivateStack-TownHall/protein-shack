import { NextResponse } from 'next/server';
import crypto from 'crypto';
import prisma from '@/lib/prisma';
import { calculateShippingCost } from '@/services/hybridCartEngine';
import { sendOrderConfirmationEmail } from '@/services/resendEmail';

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
    } = body;

    // 1. Validation
    if (!recipientName || !recipientPhone || !recipientEmail || !shippingAddress || !city || !postalCode) {
      return NextResponse.json({ error: 'Data pengiriman tidak lengkap (Address Snapshot wajib lengkap)' }, { status: 400 });
    }

    if (!items || items.length === 0) {
      return NextResponse.json({ error: 'Keranjang belanja kosong' }, { status: 400 });
    }

    // 2. Standard Subtotal & Shipping Calculation
    const subtotal = items.reduce((sum, item) => sum + (parseFloat(item.price) * (item.quantity || 1)), 0);
    const shippingCost = calculateShippingCost({ subtotal });
    const totalAmount = subtotal + shippingCost;

    // 3. Generate Order Number & Tracking Token
    const dateStr = new Date().toISOString().slice(0, 10).replace(/-/g, '');
    const randomHex = crypto.randomBytes(3).toString('hex').toUpperCase();
    const orderNumber = `ORD-${dateStr}-${randomHex}`;
    const trackingToken = `TRK-${crypto.randomBytes(6).toString('hex').toUpperCase()}`;

    // 4. Database Transaction
    const newOrder = await prisma.$transaction(async (tx) => {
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
          subtotal,
          shippingCost,
          total: totalAmount,
          totalAmount,
          notes: notes || null,
          items: {
            create: items.map((i) => ({
              productId: i.productId,
              productName: i.name || i.productName || 'Product',
              productImage: i.image || i.imageUrl || i.productImage || '/logo.png',
              quantity: i.quantity || 1,
              price: parseFloat(i.price),
              packType: i.packType || 'single',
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

      // Admin In-App Notification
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

    // 5. Fire confirmation email (async)
    sendOrderConfirmationEmail({
      recipientEmail,
      recipientName,
      orderNumber,
      trackingToken,
      totalAmount,
      items,
    }).catch((e) => console.error('Email trigger error:', e));

    return NextResponse.json({
      success: true,
      orderNumber: newOrder.orderNumber,
      trackingToken: newOrder.trackingToken,
      orderId: newOrder.id,
      totalAmount: newOrder.totalAmount,
      shippingCost: newOrder.shippingCost,
    });
  } catch (error) {
    console.error('Checkout processing error:', error);
    return NextResponse.json({ error: error.message || 'Gagal memproses checkout' }, { status: 500 });
  }
}
