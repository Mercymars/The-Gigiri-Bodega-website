/* =========================================================
   THE GIGIRI BODEGA — CHECKOUT
   Creates the order on the server and sends the customer to
   DPO Pay (M-Pesa / card).
   ========================================================= */
(async function () {
  "use strict";
  const B = window.Bodega;
  await B.ready;
  const { sb, $, money, esc } = B;
  const fee = Number(B.config.deliveryFee || 0), freeOver = Number(B.config.freeDeliveryOver || 0);
  const vatRate = Number(B.config.vatRate ?? 0.16);
  const r2 = (n) => Math.round(n * 100) / 100;
  const notice = (msg) => { const n = $("#notice"); n.innerHTML = msg; n.hidden = !msg; };
  const params = new URLSearchParams(location.search);

  if (!sb) { notice("Online checkout isn't switched on yet. Add the Supabase details in assets/js/config.js (see the setup guide)."); return; }

  const { data: { session } } = await sb.auth.getSession();
  if (!session) { location.replace("account.html?next=checkout"); return; }

  if (params.get("cancelled")) notice("Payment wasn't completed, so you haven't been charged. Your cart is still here. You can try again below.");

  const form = $("#checkout-form");
  $("#checkout").hidden = false;
  $("#delivery-hint").textContent = fee ? `${money(fee)} · free on orders over ${money(freeOver)}` : "Free delivery";

  // Prefill from the profile
  const { data: profile } = await sb.from("profiles").select("full_name, phone, address").eq("id", session.user.id).single();
  if (profile) {
    $("#co-name").value = profile.full_name || "";
    $("#co-phone").value = profile.phone || "";
    $("#co-address").value = profile.address || "";
  }

  const mode = () => form.querySelector('input[name="fulfilment"]:checked').value;
  function draw() {
    const cart = B.getCart();
    if (!cart.length) {
      $("#checkout").hidden = true;
      notice(`Your cart is empty. <a href="shop.html"><b>Browse the shop →</b></a>`);
      return;
    }
    let sub = 0;
    $("#summary-lines").innerHTML = cart.map((l) => {
      const p = B.findProduct(l.id); sub += p.price * l.qty;
      return `<li><span>${l.qty} × ${esc(p.name)} <small class="muted">${esc(p.size)}</small></span><span>${money(p.price * l.qty)}</span></li>`;
    }).join("");
    const del = mode() === "delivery" && sub < freeOver ? fee : 0;
    sub = r2(sub);
    const vat = r2(sub * vatRate);
    $("#sum-sub").textContent = money(sub);
    $("#sum-vat-label").textContent = `VAT (${Math.round(vatRate * 100)}%)`;
    $("#sum-vat").textContent = money(vat);
    $("#sum-del").textContent = mode() === "collect" ? "Collect – free" : del ? money(del) : "Free";
    $("#sum-total").textContent = money(sub + vat + del);
    $("#address-wrap").hidden = mode() === "collect";
    $("#co-address").required = mode() === "delivery";
    $("#pay-btn").textContent = `Pay ${money(sub + vat + del)} securely`;
  }
  form.addEventListener("change", draw);
  $("#edit-cart").onclick = () => B.openCart();
  // Redraw when the cart changes in the drawer
  const items = document.getElementById("cart-items");
  if (items) new MutationObserver(draw).observe(items, { childList: true, subtree: true });
  draw();

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const st = $(".form-status", form); st.className = "form-status";
    if (!form.checkValidity()) { form.reportValidity(); st.textContent = "Please fill in the highlighted fields."; st.classList.add("err"); return; }
    const btn = $("#pay-btn"); btn.disabled = true; const label = btn.textContent; btn.textContent = "Opening secure payment…";

    const { data, error } = await sb.functions.invoke("create-order", {
      body: {
        items: B.getCart().map((l) => ({ id: l.id, qty: l.qty })),
        fulfilment: mode(),
        name: $("#co-name").value.trim(),
        phone: $("#co-phone").value.trim(),
        address: $("#co-address").value.trim(),
        notes: $("#co-notes").value.trim()
      }
    });

    if (error || !data || !data.payUrl) {
      let msg = "Something went wrong. Please try again.";
      try { const j = await error.context.json(); if (j.error) msg = j.error; } catch (_) { /* keep default */ }
      st.textContent = msg; st.classList.add("err");
      btn.disabled = false; btn.textContent = label;
      return;
    }
    B.store.set("bodega_last_order", data.orderId);
    location.href = data.payUrl; // DPO Pay page
  });
})();
