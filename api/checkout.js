// Starts a Stripe Checkout for the Birdie Dice Clubhouse upgrade (one-off, £4.99 including VAT).
const { stripe } = require("./_stripe");

module.exports = async function (req, res) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ ok: false, error: "Use POST" });
  }
  const site = process.env.SITE_URL || "https://birdie-dice.com";
  try {
    const session = await stripe("POST", "/checkout/sessions", {
      mode: "payment",
      line_items: { 0: { price: process.env.STRIPE_PRICE_ID, quantity: 1 } },
      automatic_tax: { enabled: "true" },
      customer_creation: "always",
      allow_promotion_codes: "true",
      success_url: site + "/?paid={CHECKOUT_SESSION_ID}",
      cancel_url: site + "/?cancelled=1",
      metadata: { product_line: "birdie-dice" },
      payment_intent_data: { metadata: { product_line: "birdie-dice" } },
      custom_text: { submit: { message: "The Clubhouse unlocks on this phone straight away. Refunds within 14 days on request." } }
    });
    return res.status(200).json({ ok: true, url: session.url });
  } catch (e) {
    console.error("checkout failed:", e.message);
    return res.status(502).json({ ok: false, error: "Checkout is not available right now." });
  }
};
