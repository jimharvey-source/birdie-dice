// Confirms a finished Checkout so the phone can unlock the Clubhouse.
const { stripe, isOurPaidSession } = require("./_stripe");

module.exports = async function (req, res) {
  const id = String((req.query && req.query.session_id) || "");
  if (!/^cs_(live|test)_[A-Za-z0-9]+$/.test(id)) return res.status(400).json({ ok: false, error: "Bad session" });
  try {
    const s = await stripe("GET", "/checkout/sessions/" + id);
    if (!isOurPaidSession(s)) return res.status(200).json({ ok: false, error: "Payment not complete" });
    const email = (s.customer_details && s.customer_details.email) || "";
    return res.status(200).json({
      ok: true,
      email: email,
      currency: String(s.currency || "gbp").toUpperCase(),
      value: (s.amount_total || 0) / 100
    });
  } catch (e) {
    console.error("verify failed:", e.message);
    return res.status(502).json({ ok: false, error: "Could not check the payment right now." });
  }
};
