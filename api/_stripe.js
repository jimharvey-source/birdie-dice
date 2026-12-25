// Small helper for Stripe's REST API. No packages: plain fetch with the secret key from Vercel.
const API = "https://api.stripe.com/v1";

function form(params, prefix, out) {
  out = out || [];
  Object.keys(params).forEach(function (key) {
    const value = params[key];
    const name = prefix ? prefix + "[" + key + "]" : key;
    if (value === undefined || value === null) return;
    if (typeof value === "object") form(value, name, out);
    else out.push(encodeURIComponent(name) + "=" + encodeURIComponent(String(value)));
  });
  return out.join("&");
}

async function stripe(method, path, params, version) {
  const key = process.env.STRIPE_SECRET_KEY;
  if (!key) throw new Error("STRIPE_SECRET_KEY is not set");
  const query = params && method === "GET" ? "?" + form(params) : "";
  const headers = {
    Authorization: "Bearer " + key,
    "Content-Type": "application/x-www-form-urlencoded"
  };
  if (version) headers["Stripe-Version"] = version;
  const res = await fetch(API + path + query, {
    method: method,
    headers: headers,
    body: method === "GET" ? undefined : form(params || {})
  });
  const data = await res.json();
  if (!res.ok) {
    const message = data && data.error && data.error.message ? data.error.message : "Stripe error " + res.status;
    throw new Error(message);
  }
  return data;
}

function isOurPaidSession(s) {
  // A friends' code makes the order free: Stripe then reports "no_payment_required".
  return !!(s && s.status === "complete" && (s.payment_status === "paid" || s.payment_status === "no_payment_required") &&
    s.metadata && s.metadata.product_line === "birdie-dice");
}

module.exports = { stripe, isOurPaidSession };
