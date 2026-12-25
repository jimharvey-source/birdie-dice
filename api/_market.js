// What each buyer pays, and who sells it to them.
// Stripe Managed Payments ("Sold through Link") is the seller: it adds, collects and pays the VAT or sales tax.
// To go back to selling direct (GBP only, UK VAT), set MANAGED_PAYMENTS=off in Vercel and redeploy.
//
// The amounts below are for display. Stripe charges what is set on the price, so change both together.
// Prices in Stripe cannot be edited: make a new one and put its ID here or in STRIPE_MANAGED_PRICE_ID.
const MANAGED_PRICE = "price_1UqWf0PNGM6yegi0gOihzhvb"; // GBP 4.99 inc VAT, EUR 5.99 inc VAT, USD 5.99 plus tax

const EURO = ["AT", "BE", "BG", "CY", "DE", "EE", "ES", "FI", "FR", "GR", "HR", "IE", "IT", "LT", "LU", "LV", "MT", "NL", "PT", "SI", "SK"];

const PRICES = {
  gbp: { currency: "gbp", value: 4.99, label: "\u00a34.99", tax: "One payment, including VAT." },
  eur: { currency: "eur", value: 5.99, label: "\u20ac5.99", tax: "One payment, including VAT." },
  usd: { currency: "usd", value: 5.99, label: "$5.99", tax: "One payment, plus any sales tax." }
};
// Everyone else: Stripe turns the pound price into their own currency at checkout.
const ELSEWHERE = { currency: "", value: 4.99, label: "\u00a34.99", tax: "One payment, including any tax. Checkout shows it in your own currency where it can." };

function managedPriceId() {
  if (String(process.env.MANAGED_PAYMENTS || "").trim().toLowerCase() === "off") return "";
  return process.env.STRIPE_MANAGED_PRICE_ID || MANAGED_PRICE;
}

// Vercel works out the visitor's country from their internet address. We read it and do not keep it.
function countryOf(req) {
  return String((req.headers && req.headers["x-vercel-ip-country"]) || "").toUpperCase();
}

function priceFor(country) {
  if (!managedPriceId() || country === "GB") return PRICES.gbp;
  if (country === "US") return PRICES.usd;
  if (EURO.indexOf(country) !== -1) return PRICES.eur;
  return ELSEWHERE;
}

module.exports = { managedPriceId, countryOf, priceFor };
