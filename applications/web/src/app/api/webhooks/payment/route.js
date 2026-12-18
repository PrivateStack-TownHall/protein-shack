import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { verifyMidtransSignature, mapMidtransStatus } from '@/services/paymentGateway';
import { sendOrderConfirmationEmail } from '@/services/resendEmail';

export async function POST(request) {
  try {
    const payload = await request.json();
    console.log('🔔 Payment Webhook Received:', payload.order_id, payload.transaction_status);

    const {
      order_id,
      status_code,
      gross_amount,
      signature_key,
      transaction_status,
      fraud_status,
      payment_type,
      transaction_id,
    } = payload;

    if (!order_id) {
      return NextResponse.json({ error: 'Missing order_id' }, { status: 400 });
    }

    const isDev = process.env.NODE_ENV !== 'production';
    if (signature_key && !isDev) {
      const isValid = verifyMidtransSignature({
        orderId: order_id,
        statusCode: status_code,
        grossAmount: gross_amount,
        signatureKey: signature_key,
      });

      if (!isValid) {
        console.warn('⚠️ Invalid Webhook Signature for Order:', order_id);
        return NextResponse.json({ error: 'Invalid signature' }, { status: 403 });
      }
    }

    const { paymentStatus, orderStatus, notes } = mapMidtransStatus(transaction_status, fraud_status);

    const order = await prisma.order.findUnique({
      where: { orderNumber: order_id },
      include: {
        items: true,
      },
    });

    if (!order) {
      console.warn(`Order #${order_id} not found in database.`);
      return NextResponse.json({ error: 'Order not found' }, { status: 404 });
    }

    await prisma.$transaction(async (tx) => {
      // 1. Update Order status
      await tx.order.update({
        where: { id: order.id },
        data: {
          status: orderStatus,
        },
      });

      // 2. Record Transaction
      await tx.transaction.create({
        data: {
          orderId: order.id,
          gateway: 'MIDTRANS',
          gatewayRefId: transaction_id || `TX-${Date.now()}`,
          paymentType: payment_type || 'online',
          amount: parseFloat(gross_amount) || order.totalAmount,
          status: paymentStatus,
          rawWebhookData: payload,
          paidAt: paymentStatus === 'PAID' ? new Date() : null,
        },
      });

      // 3. Log Audit Trail
      await tx.orderStatusLog.create({
        data: {
          orderId: order.id,
          status: orderStatus,
          notes: `Webhook Midtrans: ${notes} (Tipe: ${payment_type || 'N/A'})`,
          changedBy: 'PAYMENT_WEBHOOK',
        },
      });

      // 4. Create In-App Notification for Admin
      await tx.notification.create({
        data: {
          title: `Pembayaran Pesanan #${order.orderNumber} ${paymentStatus}`,
          message: `Transaksi Rp ${order.totalAmount.toLocaleString('id-ID')} via ${payment_type || 'Gateway'} telah berstatus ${paymentStatus}.`,
          type: 'ORDER',
          linkUrl: `/admin/orders`,
        },
      });
    });

    // 5. Trigger Email Confirmation via Resend if PAID
    if (paymentStatus === 'PAID') {
      sendOrderConfirmationEmail({
        recipientEmail: order.recipientEmail,
        recipientName: order.recipientName,
        orderNumber: order.orderNumber,
        trackingToken: order.trackingToken,
        totalAmount: order.totalAmount,
        items: order.items,
      }).catch((e) => console.error('Failed to send confirmation email:', e));
    }

    return NextResponse.json({
      status: 'success',
      orderNumber: order.orderNumber,
      orderStatus,
      paymentStatus,
    });
  } catch (error) {
    console.error('❌ Webhook Processing Error:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
