// =========================================================
// THE GIGIRI BODEGA — verify-payment
// Asks DPO whether an order has been paid. If yes, marks it
// paid, takes the items out of stock, and (optionally) emails
// the Bodega team.
//
// Uses the same DPO_COMPANY_TOKEN secret as create-order.
// Optional email alerts (free account at https://resend.com):
//   RESEND_API_KEY, TEAM_EMAIL (where alerts go),
//   FROM_EMAIL (default "Gigiri Bodega <onboarding@resend.dev>")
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
const html = (s: unknown) => String(s ?? "").replace(/[<>&"]/g, (c) => ({ "<": "&lt;", ">": "&gt;", "&": "&amp;", '"': "&quot;" }[c]!));
const kes = (n: number) => Number(n).toLocaleString("en-KE", { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + " KSh";

async function emailTeam(db: ReturnType<typeof createClient>, orderId: string) {
  const key = env("RESEND_API_KEY"), to = env("TEAM_EMAIL");
  if (!key || !to) return;
  const { data: o } = await db.from("orders").select("*, order_items(*)").eq("id", orderId).single();
  if (!o) return;
  const rows = (o.order_items ?? []).map((i: any) =>
    `<tr><td>${i.qty} × ${html(i.name)} ${html(i.size ?? "")}</td><td align="right">${kes(i.line_total)}</td></tr>`).join("");
  const body = `<h2>New paid order ${html(o.order_number)}</h2>
    <p><b>${html(o.customer_name)}</b> · ${html(o.phone)} · ${html(o.email)}</p>
    <p><b>${o.fulfilment === "delivery" ? "Delivery to: " + html(o.address) : "Click &amp; Collect at Gigiri"}</b></p>
    ${o.notes ? `<p>Notes: ${html(o.notes)}</p>` : ""}
    <table cellpadding="6" style="border-collapse:collapse">${rows}
      <tr><td>VAT</td><td align="right">${kes(o.vat ?? 0)}</td></tr>
      <tr><td>Delivery</td><td align="right">${kes(o.delivery_fee)}</td></tr>
      <tr><td><b>Total paid</b></td><td align="right"><b>${kes(o.total)}</b></td></tr></table>
    <p>Open the staff dashboard to update the order status.</p>`;
  await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      from: env("FROM_EMAIL", "Gigiri Bodega <onboarding@resend.dev>"),
      to: to.split(",").map((s) => s.trim()),
      subject: `New order ${o.order_number} – ${kes(o.total)}`,
      html: body,
    }),
  }).catch((e) => console.error("email failed", e));
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "POST") return json({ error: "Method not allowed" }, 405);
  try {
    const { orderId } = await req.json();
    if (typeof orderId !== "string" || !/^[0-9a-f-]{36}$/i.test(orderId)) return json({ error: "Unknown order" }, 400);

    const db = createClient(env("SUPABASE_URL"), adminKey(), { auth: { persistSession: false } });
    const { data: order } = await db.from("orders")
      .select("id, order_number, status, total, dpo_token").eq("id", orderId).single();
    if (!order) return json({ error: "Unknown order" }, 404);

    const reply = (status: string) => json({ status, orderNumber: order.order_number, total: order.total });
    if (order.status !== "pending_payment" && order.status !== "payment_failed") return reply(order.status);
    if (!order.dpo_token) return reply(order.status);

    const res = await fetch(env("DPO_API_URL", "https://secure.3gdirectpay.com/API/v6/"), {
      method: "POST",
      headers: { "Content-Type": "application/xml" },
      body: `<?xml version="1.0" encoding="utf-8"?>
<API3G>
  <CompanyToken>${xml(env("DPO_COMPANY_TOKEN"))}</CompanyToken>
  <Request>verifyToken</Request>
  <TransactionToken>${xml(order.dpo_token)}</TransactionToken>
</API3G>`,
    });
    const text = await res.text();
    const result = tag(text, "Result");

    if (result === "000") {
      const paidAmount = Number(tag(text, "TransactionAmount") || "0");
      const currency = tag(text, "TransactionCurrency") || "KES";
      if (currency.toUpperCase() !== "KES" || paidAmount + 0.5 < Number(order.total)) {
        console.error("Amount mismatch", order.order_number, paidAmount, currency, order.total);
        return reply("needs_review");
      }
      const { data: changed } = await db.rpc("mark_order_paid", {
        p_order: order.id, p_ref: tag(text, "TransactionApproval") || tag(text, "TransactionRef") || null,
      });
      if (changed) await emailTeam(db, order.id);
      return reply("paid");
    }
    if (result === "901" || result === "904") {
      await db.from("orders").update({ status: "payment_failed" }).eq("id", order.id).eq("status", "pending_payment");
      return reply("payment_failed");
    }
    return reply("pending_payment"); // 900 = not paid yet, or still processing
  } catch (e) {
    console.error(e);
    return json({ error: "Could not check the payment right now." }, 500);
  }
});
