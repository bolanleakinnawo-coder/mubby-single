// /api/initiate-payment.js
// Deploy on Vercel (or Netlify Functions with minor tweaks)

export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const { email, amount, fullName, phone, address, city, state, notes, cart } =
    req.body;

  // ── Validate required fields ──────────────────────────────────────────
  if (!email || !amount || !fullName || !phone || !address || !city || !state) {
    return res.status(400).json({ error: "All fields are required" });
  }

  // ── Validate amount server-side (prevent tampering) ───────────────────
  const PRODUCT_PRICE = 75000; // Valenso Watch price in Naira
  const expectedAmount = cart.reduce(
    (sum, item) => sum + PRODUCT_PRICE * (item.qty || 1),
    0,
  );

  if (Math.abs(amount - expectedAmount) > 1) {
    console.error(`Amount mismatch: expected ${expectedAmount}, got ${amount}`);
    return res.status(400).json({ error: "Invalid amount" });
  }

  // ── Validate cart items ───────────────────────────────────────────────
  for (const item of cart) {
    if (item.id !== 1 && item.name !== "Valenso Watch") {
      return res.status(400).json({ error: "Invalid product in cart" });
    }
  }

  const PAYSTACK_SECRET_KEY = process.env.PAYSTACK_SECRET_KEY;
  if (!PAYSTACK_SECRET_KEY) {
    console.error("PAYSTACK_SECRET_KEY not set in environment variables");
    return res.status(500).json({ error: "Payment configuration error" });
  }

  // ── Build callback URL ────────────────────────────────────────────────
  // Paystack redirects here after payment. Must point to your checkout page.
  // On Vercel: process.env.VERCEL_URL is set automatically.
  // On custom domain: set SITE_URL in your Vercel environment variables.
  const baseUrl =
    process.env.SITE_URL ||
    (process.env.VERCEL_URL
      ? `https://${process.env.VERCEL_URL}`
      : "http://localhost:3000");

  // ✅ Paystack appends ?reference=xxx&trxref=xxx to this URL automatically
  const callbackUrl = `${baseUrl}/checkout.html`;

  const reference = `MUBBY_${Date.now()}_${Math.random().toString(36).substring(2, 8).toUpperCase()}`;

  try {
    const response = await fetch(
      "https://api.paystack.co/transaction/initialize",
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${PAYSTACK_SECRET_KEY}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email,
          amount: Math.round(expectedAmount * 100), // Convert Naira → Kobo
          reference,
          callback_url: callbackUrl,
          metadata: {
            full_name: fullName,
            phone,
            address,
            city,
            state,
            order_notes: notes || "",
            cart: JSON.stringify(cart),
            expected_amount: expectedAmount,
          },
        }),
      },
    );

    const data = await response.json();

    if (data.status && data.data?.authorization_url) {
      return res.status(200).json({
        authorization_url: data.data.authorization_url,
        reference,
      });
    } else {
      console.error("Paystack error response:", data);
      return res
        .status(400)
        .json({ error: data.message || "Payment initialisation failed" });
    }
  } catch (error) {
    console.error("Server error during Paystack call:", error);
    return res.status(500).json({ error: "Internal server error" });
  }
}
