import crypto from 'crypto';

/**
 * Payment Gateway Helper (Midtrans & Xendit)
 */

export function verifyMidtransSignature({ orderId, statusCode, grossAmount, signatureKey, serverKey }) {
  if (!serverKey) {
    serverKey = process.env.MIDTRANS_SERVER_KEY || 'SB-Mid-server-demo-proteinshack-key';
  }

  // Formula: SHA512(order_id + status_code + gross_amount + ServerKey)
  const input = `${orderId}${statusCode}${grossAmount}${serverKey}`;
  const computedHash = crypto.createHash('sha512').update(input).digest('hex');

  return computedHash.toLowerCase() === (signatureKey || '').toLowerCase();
}

export function mapMidtransStatus(transactionStatus, fraudStatus) {
  if (transactionStatus === 'capture') {
    if (fraudStatus === 'challenge') {
      return { paymentStatus: 'UNPAID', orderStatus: 'PENDING_PAYMENT', notes: 'Payment challenged by fraud system' };
    } else if (fraudStatus === 'accept') {
      return { paymentStatus: 'PAID', orderStatus: 'PAYMENT_VERIFIED', notes: 'Payment successfully captured' };
    }
  } else if (transactionStatus === 'settlement') {
    return { paymentStatus: 'PAID', orderStatus: 'PAYMENT_VERIFIED', notes: 'Settlement confirmed by Midtrans' };
  } else if (transactionStatus === 'pending') {
    return { paymentStatus: 'UNPAID', orderStatus: 'PENDING_PAYMENT', notes: 'Awaiting customer payment' };
  } else if (transactionStatus === 'deny') {
    return { paymentStatus: 'FAILED', orderStatus: 'CANCELLED', notes: 'Payment denied by gateway' };
  } else if (transactionStatus === 'expire') {
    return { paymentStatus: 'EXPIRED', orderStatus: 'CANCELLED', notes: 'Payment window expired' };
  } else if (transactionStatus === 'cancel') {
    return { paymentStatus: 'FAILED', orderStatus: 'CANCELLED', notes: 'Payment cancelled' };
  }

  return { paymentStatus: 'UNPAID', orderStatus: 'PENDING_PAYMENT', notes: `Status: ${transactionStatus}` };
}
