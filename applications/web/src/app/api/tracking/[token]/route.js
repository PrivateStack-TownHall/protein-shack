import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';

export const dynamic = 'force-dynamic';

export async function GET(request, { params }) {
  try {
    const { token } = params;

    if (!token) {
      return NextResponse.json({ error: 'Tracking token is required' }, { status: 400 });
    }

    const order = await prisma.order.findUnique({
      where: { trackingToken: token },
      include: {
        items: true,
        statusLogs: {
          orderBy: { createdAt: 'asc' },
        },
        transactions: {
          select: {
            gateway: true,
            paymentType: true,
            status: true,
            paidAt: true,
            amount: true,
          },
        },
      },
    });

    if (!order) {
      return NextResponse.json({ error: 'Order not found with this tracking token' }, { status: 404 });
    }

    return NextResponse.json({
      orderNumber: order.orderNumber,
      trackingToken: order.trackingToken,
      status: order.status,
      courierName: order.courierName,
      shippingCourier: order.shippingCourier || order.courierName,
      trackingNumber: order.trackingNumber,
      createdAt: order.createdAt,
      // Frozen Address Snapshot
      recipientName: order.recipientName,
      recipientPhone: order.recipientPhone,
      recipientEmail: order.recipientEmail,
      shippingAddress: order.shippingAddress,
      district: order.district,
      city: order.city,
      province: order.province,
      postalCode: order.postalCode,
      // Financials
      subtotal: order.subtotal,
      shippingCost: order.shippingCost,
      discount: order.discount,
      totalAmount: order.totalAmount,
      // Items
      items: order.items,
      // Audit Trail
      statusLogs: order.statusLogs,
      transactions: order.transactions,
    });
  } catch (error) {
    console.error('Tracking fetch error:', error);
    return NextResponse.json({ error: 'Failed to retrieve tracking info' }, { status: 500 });
  }
}
