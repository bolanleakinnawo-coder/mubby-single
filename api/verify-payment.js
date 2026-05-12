// /api/verify-payment.js
// Called by checkout.html after Paystack redirects back with ?reference=xxx

export default async function handler(req, res) {
  if (req.method !== "GET") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const { reference } = req.query;

  if (!reference) {
    return res.status(400).json({ error: "Payment reference is required" });
  }

  const PAYSTACK_SECRET_KEY = process.env.PAYSTACK_SECRET_KEY;
  if (!PAYSTACK_SECRET_KEY) {
    return res.status(500).json({ error: "Payment configuration error" });
  }

  try {
    const response = await fetch(
      `https://api.paystack.co/transaction/verify/${encodeURIComponent(reference)}`,
      {
        headers: { Authorization: `Bearer ${PAYSTACK_SECRET_KEY}` },
      },
    );

    const data = await response.json();

    if (data.status && data.data?.status === "success") {
      return res.status(200).json({
        status: "success",
        data: data.data,
      });
    } else {
      return res.status(400).json({
        status: "failed",
        message: data.message || "Payment not confirmed",
      });
    }
  } catch (error) {
    console.error("Verification error:", error);
    return res.status(500).json({ error: "Verification failed" });
  }
}
