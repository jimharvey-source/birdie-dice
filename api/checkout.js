// Starts a Stripe Checkout for the Birdie Dice Clubhouse upgrade (one-off).
// Buyers go through Stripe Managed Payments, which sells to them and handles the tax in their country.
// With a friends' code our own checkout runs at £0: Stripe takes the email and no payment.
const { stripe } = require("./_stripe");
const { managedPriceId, countryOf, priceFor } = require("./_market");

const MANAGED_VERSION = "2025-03-31.basil"; // The oldest Stripe API version that offers Managed Payments.

function codeMap() {
  try { return JSON.parse(process.env.BIRDIE_CODES || "{}"); } catch (e) { return {}; }
}

// Managed Payments refuses automatic_tax and custom_text on the pay button, so they are left out here.
function managedParams(site, country) {
  const params = {
    mode: "payment",
    line_items: { 0: { price: managedPriceId(), quantity: 1 } },
    managed_payments: { enabled: "true" },
    customer_creation: "always",
    success_url: site + "/play?paid={CHECKOUT_SESSION_ID}",
    cancel_url: site + "/play?cancelled=1",
    metadata: { product_line: "birdie-dice" },
    payment_intent_data: { metadata: { product_line: "birdie-dice" } }
  };
  // Charge in the currency the page showed. With none set, Stripe converts for the buyer's country.
  const currency = priceFor(country).currency;
  if (currency) params.currency = currency;
  return params;
}

// Our own checkout: GBP, with Allcow as the seller and UK VAT through Stripe Tax.
function directParams(site, code, promo) {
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
    params.discounts = { 0: { promotion_code: promo } };
    params.metadata.code = code;
    delete params.payment_intent_data;
    params.custom_text = { submit: { message: "Your code makes the Clubhouse free. We only need your email." } };
  } else {
    params.allow_promotion_codes = "true";
  }
  return params;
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

  const country = countryOf(req);

  try {
    // Friends' codes are free, so there is no tax to handle: they always use our own checkout.
    if (!code && managedPriceId()) {
      try {
        const sold = await stripe("POST", "/checkout/sessions", managedParams(site, country), MANAGED_VERSION);
        return res.status(200).json({ ok: true, url: sold.url });
      } catch (e) {
        console.error("managed checkout failed (country " + (country || "unknown") + "):", e.message);
        // We are registered for VAT in the UK only, so only UK buyers can fall back to buying from us direct.
        if (country !== "GB") throw e;
      }
    }

    let promo = "";
    if (code) {
      promo = codeMap()[code];
      if (!promo) return res.status(400).json({ ok: false, error: "That code is not one we recognise." });
    }
    const session = await stripe("POST", "/checkout/sessions", directParams(site, code, promo));
    return res.status(200).json({ ok: true, url: session.url });
  } catch (e) {
    console.error("checkout failed:", e.message);
    if (code && /redeem|redemption|expired|inactive|not active|maximum/i.test(e.message)) {
      return res.status(400).json({ ok: false, error: "That code has been used up." });
    }
    return res.status(502).json({ ok: false, error: "Checkout is not available right now." });
  }
};
