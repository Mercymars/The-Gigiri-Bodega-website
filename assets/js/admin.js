/* =========================================================
   THE GIGIRI BODEGA — STAFF DASHBOARD
   Orders (live), order status, products, prices, stock, photos.
   Only accounts marked is_staff in the database can use it.
   ========================================================= */
(async function () {
  "use strict";
  const B = window.Bodega;
  await B.ready;
  const { sb, $, $$, money, esc } = B;
  const notice = (msg) => { const n = $("#notice"); n.innerHTML = msg; n.hidden = !msg; };

  const STATUS = {
    pending_payment: "Awaiting payment", paid: "Paid – new", preparing: "Preparing", ready: "Ready for collection",
    out_for_delivery: "Out for delivery", completed: "Completed", cancelled: "Cancelled", payment_failed: "Payment failed"
  };
  const TONE = { pending_payment: "warn", paid: "new", preparing: "ok", ready: "ok", out_for_delivery: "ok", completed: "done", cancelled: "bad", payment_failed: "bad" };
  const ACTIVE = ["paid", "preparing", "ready", "out_for_delivery"];

  if (!sb) { notice("The dashboard isn't connected yet. Add the Supabase details in assets/js/config.js."); return; }

  /* ---------- Access ---------- */
  const login = $("#staff-login");
  login.addEventListener("submit", async (e) => {
    e.preventDefault();
    const { error } = await sb.auth.signInWithPassword({ email: $("#sl-email").value.trim(), password: $("#sl-pass").value });
    const s = $(".form-status", login);
    if (error) { s.textContent = "Wrong email or password."; s.className = "form-status err"; return; }
    start();
  });
  $("#staff-logout").onclick = async () => { await sb.auth.signOut(); location.reload(); };

  let orders = [], prods = [], filter = "active", soundOn = B.store.get("bodega_sound", true), started = false;

  async function start() {
    const { data: { session } } = await sb.auth.getSession();
    if (!session) { login.hidden = false; return; }
    const { data: me } = await sb.from("profiles").select("is_staff").eq("id", session.user.id).single();
    if (!me || !me.is_staff) {
      login.hidden = true;
      notice(`This account (${esc(session.user.email)}) doesn't have staff access. Ask the site owner to tick <b>is_staff</b> for you in Supabase. <button class="linkish" id="lo">Log out</button>`);
      $("#lo").onclick = async () => { await sb.auth.signOut(); location.reload(); };
      return;
    }
    if (started) return; started = true;
    login.hidden = true; notice(""); $("#dash").hidden = false;
    await Promise.all([loadOrders(), loadProducts()]);
    sb.channel("orders-live")
      .on("postgres_changes", { event: "*", schema: "public", table: "orders" }, (payload) => {
        const prev = orders.find((x) => x.id === payload.new.id);
        if (payload.new.status === "paid" && (!prev || prev.status !== "paid")) alertNew(payload.new);
        loadOrders();
      })
      .subscribe();
  }

  /* ---------- Tabs ---------- */
  $$(".tabs.big .tab").forEach((t) => t.addEventListener("click", () => {
    $$(".tabs.big .tab").forEach((x) => x.classList.toggle("active", x === t));
    $("#tab-orders").hidden = t.dataset.tab !== "orders";
    $("#tab-products").hidden = t.dataset.tab !== "products";
  }));

  /* ---------- New-order alert ---------- */
  const soundBtn = $("#sound-toggle");
  const paintSound = () => (soundBtn.textContent = soundOn ? "🔔 Sound on" : "🔕 Sound off");
  paintSound();
  soundBtn.onclick = () => { soundOn = !soundOn; B.store.set("bodega_sound", soundOn); paintSound(); if (soundOn) beep(); };
  function beep() {
    try {
      const ctx = new (window.AudioContext || window.webkitAudioContext)();
      [0, 0.25].forEach((t) => {
        const o = ctx.createOscillator(), g = ctx.createGain();
        o.frequency.value = 880; o.connect(g); g.connect(ctx.destination);
        g.gain.setValueAtTime(0.2, ctx.currentTime + t); g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + t + 0.2);
        o.start(ctx.currentTime + t); o.stop(ctx.currentTime + t + 0.2);
      });
    } catch (_) { /* sound not available */ }
  }
  function alertNew(o) {
    if (soundOn) beep();
    B.toast(`New paid order ${o.order_number} – ${money(o.total)}`);
    document.title = "🟡 New order! | Staff Dashboard";
    setTimeout(() => (document.title = "Staff Dashboard | The Gigiri Bodega"), 15000);
  }

  /* ---------- Orders ---------- */
  async function loadOrders() {
    const since = new Date(Date.now() - 90 * 864e5).toISOString();
    const { data, error } = await sb.from("orders").select("*, order_items(name, size, qty, unit_price, line_total)")
      .gte("created_at", since).order("created_at", { ascending: false }).limit(500);
    if (error) { $("#orders").innerHTML = `<p class="muted">Could not load orders.</p>`; return; }
    orders = data; drawStats(); drawOrders();
  }
  function drawStats() {
    const today = new Date().toDateString();
    const paidToday = orders.filter((o) => o.paid_at && new Date(o.paid_at).toDateString() === today);
    const active = orders.filter((o) => ACTIVE.includes(o.status));
    $("#active-count").textContent = active.length || "";
    $("#stats").innerHTML = `
      <div class="stat"><small>New (paid, not started)</small><b>${orders.filter((o) => o.status === "paid").length}</b></div>
      <div class="stat"><small>To fulfil</small><b>${active.length}</b></div>
      <div class="stat"><small>Paid orders today</small><b>${paidToday.length}</b></div>
      <div class="stat"><small>Sales today</small><b>${money(paidToday.reduce((s, o) => s + o.total, 0))}</b></div>`;
  }
  $$("#order-filters .chip").forEach((c) => c.addEventListener("click", () => {
    $$("#order-filters .chip").forEach((x) => x.classList.toggle("active", x === c)); filter = c.dataset.f; drawOrders();
  }));
  $("#order-search").addEventListener("input", drawOrders);

  function drawOrders() {
    const q = $("#order-search").value.trim().toLowerCase();
    const list = orders.filter((o) => {
      if (filter === "active" && !ACTIVE.includes(o.status)) return false;
      if (filter === "pending_payment" && o.status !== "pending_payment") return false;
      if (filter === "completed" && o.status !== "completed") return false;
      if (filter === "problem" && !["payment_failed", "cancelled"].includes(o.status)) return false;
      if (q && !`${o.order_number} ${o.customer_name} ${o.phone} ${o.email}`.toLowerCase().includes(q)) return false;
      return true;
    });
    if (!list.length) { $("#orders").innerHTML = `<div class="empty-card"><p class="muted">No orders here.</p></div>`; return; }
    $("#orders").innerHTML = list.map((o) => {
      const when = new Date(o.created_at).toLocaleString("en-KE", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });
      const options = Object.entries(STATUS).filter(([k]) => !["pending_payment", "payment_failed"].includes(k) || k === o.status)
        .map(([k, v]) => `<option value="${k}" ${k === o.status ? "selected" : ""}>${v}</option>`).join("");
      return `<details class="admin-order ${o.status === "paid" ? "is-new" : ""}">
        <summary>
          <span class="ao-num"><b>${esc(o.order_number)}</b><small class="muted">${when}</small></span>
          <span class="ao-cust"><b>${esc(o.customer_name)}</b><small><a href="tel:${esc(o.phone)}">${esc(o.phone)}</a></small></span>
          <span class="ao-mode">${o.fulfilment === "collect" ? "🛍️ Collect" : "🚚 Delivery"}</span>
          <span class="ao-total"><b>${money(o.total)}</b></span>
          <span class="pill ${TONE[o.status]}">${STATUS[o.status]}</span>
        </summary>
        <div class="ao-body">
          <div>
            <ul class="order-lines">${o.order_items.map((i) => `<li><span>${i.qty} × ${esc(i.name)} <small class="muted">${esc(i.size || "")}</small></span><span>${money(i.line_total)}</span></li>`).join("")}
              <li><span>Delivery</span><span>${money(o.delivery_fee)}</span></li>
              <li><b>Total</b><b>${money(o.total)}</b></li></ul>
          </div>
          <div class="ao-info">
            <p><b>Email:</b> ${esc(o.email)}</p>
            ${o.fulfilment === "delivery" ? `<p><b>Deliver to:</b> ${esc(o.address || "")}</p>` : `<p><b>Click &amp; Collect</b> at Gigiri</p>`}
            ${o.notes ? `<p><b>Customer notes:</b> ${esc(o.notes)}</p>` : ""}
            ${o.paid_at ? `<p><b>Paid:</b> ${new Date(o.paid_at).toLocaleString("en-KE")} ${o.dpo_ref ? "· Ref " + esc(o.dpo_ref) : ""}</p>` : ""}
            <label>Status</label>
            <select data-status="${o.id}">${options}</select>
            <label style="margin-top:12px">Team note <span class="opt">(only staff see this)</span></label>
            <textarea data-note="${o.id}" rows="2">${esc(o.staff_note || "")}</textarea>
            <div class="btn-row" style="margin-top:10px">
              <button class="btn btn-purple btn-sm" data-save-note="${o.id}">Save note</button>
              ${["pending_payment", "payment_failed"].includes(o.status) ? `<button class="btn btn-outline btn-sm" data-verify="${o.id}">Re-check payment with DPO</button>` : ""}
              <a class="btn btn-outline btn-sm" href="https://wa.me/${esc(o.phone.replace(/\D/g, "").replace(/^0/, "254"))}" target="_blank" rel="noopener">WhatsApp customer</a>
            </div>
          </div>
        </div>
      </details>`;
    }).join("");

    $$("[data-status]").forEach((s) => s.addEventListener("change", async () => {
      const { error } = await sb.from("orders").update({ status: s.value }).eq("id", s.dataset.status);
      B.toast(error ? "Could not update status" : "Status updated");
      loadOrders();
    }));
    $$("[data-save-note]").forEach((b) => b.addEventListener("click", async () => {
      const id = b.dataset.saveNote;
      const { error } = await sb.from("orders").update({ staff_note: $(`[data-note="${id}"]`).value }).eq("id", id);
      B.toast(error ? "Could not save note" : "Note saved");
    }));
    $$("[data-verify]").forEach((b) => b.addEventListener("click", async () => {
      b.disabled = true; b.textContent = "Checking…";
      const { data } = await sb.functions.invoke("verify-payment", { body: { orderId: b.dataset.verify } });
      B.toast(data && data.status === "paid" ? "Payment confirmed" : "Not paid yet");
      loadOrders();
    }));
  }

  /* ---------- Products ---------- */
  async function loadProducts() {
    const { data, error } = await sb.from("products").select("*").order("sort").order("name");
    if (error) { $("#product-rows").innerHTML = `<tr><td colspan="7">Could not load products.</td></tr>`; return; }
    prods = data; drawProducts();
  }
  $("#product-search").addEventListener("input", drawProducts);
  function drawProducts() {
    const q = $("#product-search").value.trim().toLowerCase();
    $("#product-rows").innerHTML = prods.filter((p) => !q || (p.name + p.type + p.category).toLowerCase().includes(q)).map((p) => `
      <tr class="${p.active ? "" : "muted-row"}">
        <td><img src="${esc(p.image_url || "")}" alt=""></td>
        <td><b>${esc(p.name)}</b><br><small class="muted">${esc(p.type)} · ${esc(p.size)}</small></td>
        <td>${esc(p.category)}</td>
        <td><input class="mini" type="number" min="0" value="${p.price}" data-price="${esc(p.id)}"></td>
        <td><input class="mini ${p.stock_qty <= 5 ? "low" : ""}" type="number" min="0" value="${p.stock_qty}" data-stock="${esc(p.id)}"></td>
        <td>${p.active ? "✅" : "Hidden"}${p.featured ? " ⭐" : ""}</td>
        <td><button class="btn btn-outline btn-sm" data-edit="${esc(p.id)}">Edit</button></td>
      </tr>`).join("");
    $$("[data-price]").forEach((i) => i.addEventListener("change", () => quickSave(i.dataset.price, { price: Math.max(0, parseInt(i.value, 10) || 0) })));
    $$("[data-stock]").forEach((i) => i.addEventListener("change", () => quickSave(i.dataset.stock, { stock_qty: Math.max(0, parseInt(i.value, 10) || 0) })));
    $$("[data-edit]").forEach((b) => b.addEventListener("click", () => openEditor(prods.find((p) => p.id === b.dataset.edit))));
  }
  async function quickSave(id, patch) {
    const { error } = await sb.from("products").update(patch).eq("id", id);
    B.toast(error ? "Could not save" : "Saved");
    loadProducts();
  }

  /* ---------- Product editor ---------- */
  let editing = null, newImageUrl = null;
  const pe = $("#pe"), back = $("#pe-backdrop");
  const close = () => { pe.classList.remove("open"); back.classList.remove("open"); pe.setAttribute("aria-hidden", "true"); };
  $("#pe-close").onclick = close; back.onclick = close;
  $("#add-product").onclick = () => openEditor(null);
  const slug = (s) => s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 60);

  function openEditor(p) {
    editing = p; newImageUrl = null;
    $("#pe-title").textContent = p ? "Edit product" : "Add product";
    $("#pe-name").value = p ? p.name : "";
    $("#pe-type").value = p ? p.type : "";
    $("#pe-cat").value = p ? p.category : "spirits";
    $("#pe-size").value = p ? p.size : "750 ml";
    $("#pe-price").value = p ? p.price : "";
    $("#pe-stock").value = p ? p.stock_qty : 0;
    $("#pe-badge").value = p ? p.badge : "";
    $("#pe-sort").value = p ? p.sort : 100;
    $("#pe-collect").checked = p ? p.collect : true;
    $("#pe-featured").checked = p ? p.featured : false;
    $("#pe-active").checked = p ? p.active : true;
    $("#pe-img").src = p && p.image_url ? p.image_url : "assets/images/products/placeholder.jpg";
    $(".form-status", $("#pe-form")).textContent = "";
    pe.classList.add("open"); back.classList.add("open"); pe.setAttribute("aria-hidden", "false");
  }

  $("#pe-file").addEventListener("change", async (e) => {
    const file = e.target.files[0]; if (!file) return;
    const st = $(".form-status", $("#pe-form"));
    if (file.size > 5 * 1024 * 1024) { st.textContent = "That photo is over 5 MB. Please use a smaller one."; st.className = "form-status err"; return; }
    st.textContent = "Uploading photo…"; st.className = "form-status";
    const base = editing ? editing.id : slug($("#pe-name").value || "product");
    const path = `${base}-${Date.now()}.${(file.name.split(".").pop() || "jpg").toLowerCase()}`;
    const { error } = await sb.storage.from("product-images").upload(path, file, { cacheControl: "3600", upsert: false });
    if (error) { st.textContent = "Upload failed: " + error.message; st.className = "form-status err"; return; }
    newImageUrl = sb.storage.from("product-images").getPublicUrl(path).data.publicUrl;
    $("#pe-img").src = newImageUrl;
    st.textContent = "Photo uploaded. Click Save product to keep it."; st.className = "form-status ok";
  });

  $("#pe-form").addEventListener("submit", async (e) => {
    e.preventDefault();
    const f = e.currentTarget, st = $(".form-status", f);
    if (!f.checkValidity()) { f.reportValidity(); return; }
    const row = {
      name: $("#pe-name").value.trim(), type: $("#pe-type").value.trim(), category: $("#pe-cat").value,
      size: $("#pe-size").value.trim(), price: parseInt($("#pe-price").value, 10) || 0,
      stock_qty: parseInt($("#pe-stock").value, 10) || 0, badge: $("#pe-badge").value,
      sort: parseInt($("#pe-sort").value, 10) || 100, collect: $("#pe-collect").checked,
      featured: $("#pe-featured").checked, active: $("#pe-active").checked
    };
    if (newImageUrl) row.image_url = newImageUrl;
    let error;
    if (editing) ({ error } = await sb.from("products").update(row).eq("id", editing.id));
    else {
      row.id = slug(row.name);
      if (prods.some((p) => p.id === row.id)) row.id += "-" + Date.now().toString(36).slice(-4);
      ({ error } = await sb.from("products").insert(row));
    }
    if (error) { st.textContent = "Could not save: " + error.message; st.className = "form-status err"; return; }
    B.toast("Product saved"); close(); loadProducts();
  });

  start();
})();
