// /api/paystack-webhook.js
// Register this URL in your Paystack Dashboard → Settings → API Keys & Webhooks
// URL: https://your-site.vercel.app/api/paystack-webhook

import crypto from "crypto";

export default async function handler(req, res) {
  // Paystack only sends POST
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const signature = req.headers["x-paystack-signature"];
  const PAYSTACK_SECRET_KEY = process.env.PAYSTACK_SECRET_KEY;

  if (!PAYSTACK_SECRET_KEY) {
    console.error("PAYSTACK_SECRET_KEY not set");
    return res.status(500).json({ error: "Configuration error" });
  }

  // ── Verify the request is genuinely from Paystack ─────────────────────
  const hash = crypto
    .createHmac("sha512", PAYSTACK_SECRET_KEY)
    .update(JSON.stringify(req.body))
    .digest("hex");

  if (hash !== signature) {
    console.error("Invalid Paystack webhook signature — request rejected");
    return res.status(401).json({ error: "Invalid signature" });
  }

  // ── Only act on successful charges ───────────────────────────────────
  if (req.body.event === "charge.success") {
    const tx = req.body.data;
    const meta = tx.metadata || {};

    console.log(`✅ Payment success: ${tx.reference} — ₦${tx.amount / 100}`);

    // The webhook is a server-side backup.
    // The primary WhatsApp message is sent by checkout.html on the client.
    // You can use this webhook to:
    //   - Save the order to a database
    //   - Send yourself an email notification
    //   - Trigger fulfilment logic
    //
    // If you want a server-side WhatsApp send (e.g. via WhatsApp Business API),
    // add that logic here. For now we log the order details.

    const orderSummary = {
      reference: tx.reference,
      amount: tx.amount / 100,
      customer: {
        email: tx.customer?.email,
        name: meta.full_name,
        phone: meta.phone,
      },
      address: `${meta.address}, ${meta.city}, ${meta.state}`,
      notes: meta.order_notes,
      cart: (() => {
        try {
          return JSON.parse(meta.cart || "[]");
        } catch {
          return [];
        }
      })(),
    };

    console.log("Order details:", JSON.stringify(orderSummary, null, 2));

    // ── Optional: Email notification via Resend (free tier) ──────────────
    // Uncomment and add RESEND_API_KEY to your env variables to enable.
    //
    // try {
    //   await fetch("https://api.resend.com/emails", {
    //     method: "POST",
    //     headers: {
    //       Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
    //       "Content-Type": "application/json",
    //     },
    //     body: JSON.stringify({
    //       from: "orders@yourdomain.com",
    //       to: "your@email.com",
    //       subject: `New Order: ${tx.reference}`,
    //       text: JSON.stringify(orderSummary, null, 2),
    //     }),
    //   });
    // } catch (err) {
    //   console.error("Email notification failed:", err.message);
    // }
  }

  // Always return 200 so Paystack doesn't retry
  return res.status(200).json({ received: true });
}
