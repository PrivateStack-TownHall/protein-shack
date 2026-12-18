/**
 * Transactional Email Service via Resend
 * Supports real Resend REST API with graceful local development simulation.
 */

export async function sendOrderConfirmationEmail({
  recipientEmail,
  recipientName,
  orderNumber,
  trackingToken,
  totalAmount,
  items = [],
  orderType,
  shippingOption,
  batchDate,
}) {
  const apiKey = process.env.RESEND_API_KEY;
  const fromEmail = process.env.EMAIL_FROM || 'Protein Shack <orders@proteinshack.com>';
  const appUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';
  const trackingUrl = `${appUrl}/tracking/${trackingToken}`;

  const emailHtml = `
    <div style="font-family: sans-serif; max-width: 600px; margin: auto; padding: 24px; border: 1px solid #E5DFD7; border-radius: 12px; background-color: #FAF7F2;">
      <h2 style="color: #6F4627; margin-bottom: 8px;">Terima Kasih atas Pesanan Anda, ${recipientName}!</h2>
      <p style="color: #5C4A3C; font-size: 14px;">Pesanan Anda <strong>#${orderNumber}</strong> telah kami terima dan siap diproses.</p>
      
      <div style="background-color: #FFFFFF; padding: 16px; border-radius: 8px; margin: 20px 0;">
        <h4 style="margin: 0 0 12px 0; color: #2E1505;">Ringkasan Pesanan (${orderType}):</h4>
        <ul style="padding-left: 20px; color: #4A3A2C; font-size: 14px;">
          ${items
            .map(
              (item) =>
                `<li>${item.productName} ${item.variantName ? `(${item.variantName})` : ''} x ${item.quantity} — Rp ${(item.price * item.quantity).toLocaleString('id-ID')}</li>`
            )
            .join('')}
        </ul>
        <p style="margin: 12px 0 0 0; font-weight: bold; color: #6F4627;">
          Total Pembayaran: Rp ${Number(totalAmount).toLocaleString('id-ID')}
        </p>
        ${batchDate ? `<p style="font-size: 13px; color: #C46A2A; margin-top: 8px;">🗓️ Jadwal Pengiriman Pre-Order: ${new Date(batchDate).toLocaleDateString('id-ID', { dateStyle: 'long' })} (${shippingOption === 'SPLIT_SHIPMENT' ? 'Split Shipment: Ready Stock dikirim lebih dulu' : 'Ship Together: Dikirim serentak'})</p>` : ''}
      </div>

      <div style="text-align: center; margin-top: 28px;">
        <a href="${trackingUrl}" style="background-color: #6F4627; color: #FFFFFF; text-decoration: none; padding: 12px 24px; border-radius: 8px; font-weight: bold; display: inline-block;">
          Lacak Status Pesanan (Live Tracking)
        </a>
      </div>
      <p style="font-size: 12px; color: #9A897A; text-align: center; margin-top: 20px;">
        Token Pelacakan Anda: <code>${trackingToken}</code>
      </p>
    </div>
  `;

  // Simulation mode if key is mock or missing
  if (!apiKey || apiKey.startsWith('re_mock') || apiKey.includes('YOUR_RESEND_KEY')) {
    console.log(`📧 [Resend Simulated] Order Confirmation sent to ${recipientEmail} for Order #${orderNumber}`);
    console.log(`🔗 Tracking Link: ${trackingUrl}`);
    return { success: true, simulated: true, id: `mock-email-${Date.now()}` };
  }

  try {
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: fromEmail,
        to: recipientEmail,
        subject: `Konfirmasi Pesanan #${orderNumber} — Protein Shack`,
        html: emailHtml,
      }),
    });

    const data = await res.json();
    return { success: res.ok, data };
  } catch (err) {
    console.error('❌ Resend API Error:', err);
    return { success: false, error: err.message };
  }
}
