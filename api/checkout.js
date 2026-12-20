// Starts a Stripe Checkout for the Birdie Dice Clubhouse upgrade (one-off, £4.99 including VAT).
// With a friends' code the same checkout runs at £0: Stripe takes the email and no payment.
const { stripe } = require("./_stripe");

function codeMap() {
  try { return JSON.parse(process.env.BIRDIE_CODES || "{}"); } catch (e) { return {}; }
}

module.exports = async function (req, res) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ ok: false, error: "Use POST" });
  }
  let body = req.body;
  if (typeof body === "string") { try { body = JSON.parse(body); } catch (e) { body = {}; } }
  const code = String((body && body.code) || "").trim().toUpperCase().replace(/\s+/g, "");
  const site = process.env.SITE_URL || "https://birdie-dice.com";

  const params = {
    mode: "payment",
    line_items: { 0: { price: process.env.STRIPE_PRICE_ID, quantity: 1 } },
    automatic_tax: { enabled: "true" },
    customer_creation: "always",
    success_url: site + "/play?paid={CHECKOUT_SESSION_ID}",
    cancel_url: site + "/play?cancelled=1",
    metadata: { product_line: "birdie-dice" },
    payment_intent_data: { metadata: { product_line: "birdie-dice" } },
    custom_text: { submit: { message: "The Clubhouse unlocks on this phone straight away. Refunds within 14 days on request." } }
  };

  if (code) {
    const promo = codeMap()[code];
    if (!promo) return res.status(400).json({ ok: false, error: "That code is not one we recognise." });
    params.discounts = { 0: { promotion_code: promo } };
    params.metadata.code = code;
    delete params.payment_intent_data;
    params.custom_text = { submit: { message: "Your code makes the Clubhouse free. We only need your email." } };
  } else {
    params.allow_promotion_codes = "true";
  }

  try {
    const session = await stripe("POST", "/checkout/sessions", params);
    return res.status(200).json({ ok: true, url: session.url });
  } catch (e) {
    console.error("checkout failed:", e.message);
    if (code && /redeem|redemption|expired|inactive|not active|maximum/i.test(e.message)) {
      return res.status(400).json({ ok: false, error: "That code has been used up." });
    }
    return res.status(502).json({ ok: false, error: "Checkout is not available right now." });
  }
};
