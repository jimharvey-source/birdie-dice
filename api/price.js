// Tells the page which Clubhouse price to show this visitor.
const { countryOf, priceFor } = require("./_market");

module.exports = async function (req, res) {
  const p = priceFor(countryOf(req));
  res.setHeader("Cache-Control", "private, no-store");
  return res.status(200).json({ ok: true, currency: (p.currency || "gbp").toUpperCase(), value: p.value, label: p.label, tax: p.tax });
};
