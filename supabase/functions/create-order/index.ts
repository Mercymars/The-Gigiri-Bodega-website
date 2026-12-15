// =========================================================
// THE GIGIRI BODEGA — create-order
// Checks the cart against the database (real prices + stock),
// saves the order, and asks DPO Pay for a payment page.
//
// Secrets needed (Supabase → Edge Functions → Secrets):
//   DPO_COMPANY_TOKEN   from DPO
//   DPO_SERVICE_TYPE    the Service ID from DPO
//   SITE_URL            e.g. https://mercymars.github.io/The-Gigiri-Bodega-website
// Optional:
//   DPO_API_URL         default https://secure.3gdirectpay.com/API/v6/
//   DPO_PAY_URL         default https://secure.3gdirectpay.com/payv2.php
//   DELIVERY_FEE        default 300 (KSh)
//   FREE_DELIVERY_OVER  default 5000 (KSh, before VAT)
//   VAT_RATE            default 0.16 (16%) — shop prices exclude VAT; this is added here
// =========================================================
import { createClient } from "npm:@supabase/supabase-js@2";

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...cors, "Content-Type": "application/json" } });

function adminKey(): string {
  const keys = Deno.env.get("SUPABASE_SECRET_KEYS");
  if (keys) {
    try { const o = JSON.parse(keys); return o.default ?? Object.values(o)[0]; } catch { /* fall through */ }
  }
  return Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "";
}
const env = (k: string, d = "") => Deno.env.get(k) ?? d;
const xml = (s: unknown) => String(s ?? "").replace(/[<>&'"]/g, (c) =>
  ({ "<": "&lt;", ">": "&gt;", "&": "&amp;", "'": "&apos;", '"': "&quot;" }[c]!));
const tag = (body: string, name: string) => (body.match(new RegExp(`<${name}>([\\s\\S]*?)</${name}>`)) || [])[1]?.trim() ?? "";
const r2 = (n: number) => Math.round(n * 100) / 100;
const clean = (s: unknown, max = 300) => String(s ?? "").trim().slice(0, max);

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "POST") return json({ error: "Method not allowed" }, 405);

  try {
    const db = createClient(env("SUPABASE_URL"), adminKey(), { auth: { persistSession: false } });

    // 1. Who is ordering? (must be logged in)
    const jwt = (req.headers.get("Authorization") ?? "").replace(/^Bearer\s+/i, "");
    const { data: { user } } = await db.auth.getUser(jwt);
    if (!user) return json({ error: "Please log in to check out." }, 401);

    // 2. Read and check the request
    const body = await req.json();
    const items: { id: string; qty: number }[] = Array.isArray(body.items) ? body.items : [];
    if (!items.length || items.length > 50) return json({ error: "Your cart is empty." }, 400);
    for (const i of items) {
      if (typeof i.id !== "string" || !Number.isInteger(i.qty) || i.qty < 1 || i.qty > 50)
        return json({ error: "Something is wrong with your cart. Please refresh and try again." }, 400);
    }
    const fulfilment = body.fulfilment === "collect" ? "collect" : "delivery";
    const name = clean(body.name, 120);
    const phone = clean(body.phone, 30);
    const address = clean(body.address, 400);
    const notes = clean(body.notes, 500);
    if (!name || !phone) return json({ error: "Please add your name and phone number." }, 400);
    if (fulfilment === "delivery" && !address) return json({ error: "Please add a delivery address." }, 400);

    // 3. Real prices and stock from the database (never trust prices from the browser)
    const { data: products, error: pErr } = await db.from("products")
      .select("id,name,size,price,stock_qty,active").in("id", items.map((i) => i.id));
    if (pErr) throw pErr;
    const lines = [];
    for (const i of items) {
      const p = products?.find((x) => x.id === i.id);
      if (!p || !p.active) return json({ error: "One of the products in your cart is no longer available." }, 409);
      if (p.stock_qty < i.qty)
        return json({ error: p.stock_qty > 0 ? `Only ${p.stock_qty} × ${p.name} left in stock.` : `${p.name} is out of stock.` }, 409);
      const unit = Number(p.price);
      lines.push({ product_id: p.id, name: p.name, size: p.size, unit_price: unit, qty: i.qty, line_total: r2(unit * i.qty) });
    }
    const subtotal = r2(lines.reduce((s, l) => s + l.line_total, 0));
    const deliveryFee = fulfilment === "delivery" && subtotal < Number(env("FREE_DELIVERY_OVER", "5000"))
      ? Number(env("DELIVERY_FEE", "300")) : 0;
    const vat = r2(subtotal * Number(env("VAT_RATE", "0.16")));
    const total = r2(subtotal + vat + deliveryFee);

    // 4. Save the order
    const { data: order, error: oErr } = await db.from("orders").insert({
      user_id: user.id, customer_name: name, email: user.email, phone, fulfilment,
      address: fulfilment === "delivery" ? address : null, notes,
      subtotal, vat, delivery_fee: deliveryFee, total,
    }).select("id, order_number").single();
    if (oErr) throw oErr;
    const { error: iErr } = await db.from("order_items").insert(lines.map((l) => ({ ...l, order_id: order.id })));
    if (iErr) throw iErr;

    // Save phone/address to the profile for next time
    await db.from("profiles").update({ full_name: name, phone, ...(address ? { address } : {}) }).eq("id", user.id);

    // 5. Ask DPO for a payment page
    const site = env("SITE_URL").replace(/\/$/, "");
    const now = new Date();
    const pad = (n: number) => String(n).padStart(2, "0");
    const serviceDate = `${now.getFullYear()}/${pad(now.getMonth() + 1)}/${pad(now.getDate())} ${pad(now.getHours())}:${pad(now.getMinutes())}`;
    const [first, ...rest] = name.split(" ");
    const request = `<?xml version="1.0" encoding="utf-8"?>
<API3G>
  <CompanyToken>${xml(env("DPO_COMPANY_TOKEN"))}</CompanyToken>
  <Request>createToken</Request>
  <Transaction>
    <PaymentAmount>${total.toFixed(2)}</PaymentAmount>
    <PaymentCurrency>KES</PaymentCurrency>
    <CompanyRef>${xml(order.order_number)}</CompanyRef>
    <RedirectURL>${xml(`${site}/order-complete.html?order=${order.id}`)}</RedirectURL>
    <BackURL>${xml(`${site}/checkout.html?cancelled=${order.id}`)}</BackURL>
    <CompanyRefUnique>0</CompanyRefUnique>
    <PTL>2</PTL>
    <customerFirstName>${xml(first)}</customerFirstName>
    <customerLastName>${xml(rest.join(" ") || first)}</customerLastName>
    <customerEmail>${xml(user.email)}</customerEmail>
  </Transaction>
  <Services>
    <Service>
      <ServiceType>${xml(env("DPO_SERVICE_TYPE"))}</ServiceType>
      <ServiceDescription>${xml(`Gigiri Bodega order ${order.order_number}`)}</ServiceDescription>
      <ServiceDate>${serviceDate}</ServiceDate>
    </Service>
  </Services>
</API3G>`;

    const res = await fetch(env("DPO_API_URL", "https://secure.3gdirectpay.com/API/v6/"), {
      method: "POST", headers: { "Content-Type": "application/xml" }, body: request,
    });
    const text = await res.text();
    const result = tag(text, "Result");
    const token = tag(text, "TransToken");
    if (result !== "000" || !token) {
      console.error("DPO createToken failed", result, tag(text, "ResultExplanation"));
      await db.from("orders").update({ status: "payment_failed" }).eq("id", order.id);
      return json({ error: "We couldn't open the payment page. Please try again in a moment." }, 502);
    }
    await db.from("orders").update({ dpo_token: token, dpo_ref: tag(text, "TransRef") }).eq("id", order.id);

    return json({
      orderId: order.id,
      orderNumber: order.order_number,
      payUrl: `${env("DPO_PAY_URL", "https://secure.3gdirectpay.com/payv2.php")}?ID=${encodeURIComponent(token)}`,
    });
  } catch (e) {
    console.error(e);
    return json({ error: "Something went wrong while placing your order. Please try again." }, 500);
  }
});
