// Unlocks the Clubhouse on a new phone for someone who has already paid, found by their email.
const { stripe, isOurPaidSession } = require("./_stripe");

module.exports = async function (req, res) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ ok: false, error: "Use POST" });
  }
  let body = req.body;
  if (typeof body === "string") { try { body = JSON.parse(body); } catch (e) { body = {}; } }
  const email = String((body && body.email) || "").trim().toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 200) {
    return res.status(400).json({ ok: false, error: "Enter the email you paid with." });
  }
  try {
    const list = await stripe("GET", "/checkout/sessions", { limit: 20, customer_details: { email: email } });
    const found = (list.data || []).some(isOurPaidSession);
    if (!found) return res.status(200).json({ ok: false, error: "We could not find a Clubhouse purchase for that email." });
    return res.status(200).json({ ok: true, email: email });
  } catch (e) {
    console.error("restore failed:", e.message);
    return res.status(502).json({ ok: false, error: "Could not check right now. Try again later." });
  }
};
