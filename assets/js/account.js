/* =========================================================
   THE GIGIRI BODEGA — MY ACCOUNT
   Log in, sign up, reset password, order history, re-order.
   ========================================================= */
(async function () {
  "use strict";
  const B = window.Bodega;
  await B.ready;
  const { sb, $, $$, money, esc } = B;
  const params = new URLSearchParams(location.search);
  const next = params.get("next");
  const pageUrl = location.origin + location.pathname;

  const STATUS = {
    pending_payment: ["Awaiting payment", "warn"], payment_failed: ["Payment not completed", "bad"],
    paid: ["Paid – being prepared", "ok"], preparing: ["Being prepared", "ok"], ready: ["Ready for collection", "ok"],
    out_for_delivery: ["Out for delivery", "ok"], completed: ["Completed", "done"], cancelled: ["Cancelled", "bad"]
  };

  const show = (id) => ["auth-view", "account-view", "recovery-view"].forEach((v) => ($("#" + v).hidden = v !== id));
  const status = (form, msg, ok) => { const s = $(".form-status", form); s.textContent = msg; s.className = "form-status " + (ok ? "ok" : "err"); };
  const notice = (msg) => { const n = $("#notice"); n.textContent = msg; n.hidden = !msg; };

  if (!sb) {
    notice("Customer accounts aren't switched on yet. Add the Supabase details in assets/js/config.js (see the setup guide).");
    show("auth-view"); return;
  }
  if (next === "checkout") notice("Please log in or create an account to check out. Your cart is saved.");

  /* ---------- Tabs ---------- */
  const forms = { login: $("#login-form"), signup: $("#signup-form"), forgot: $("#forgot-form") };
  function tab(name) {
    Object.entries(forms).forEach(([k, f]) => (f.hidden = k !== name));
    $$(".tab").forEach((t) => t.classList.toggle("active", t.dataset.tab === name));
  }
  $$(".tab").forEach((t) => t.addEventListener("click", () => tab(t.dataset.tab)));
  $("#show-forgot").onclick = () => tab("forgot");
  $("#back-login").onclick = () => tab("login");
  if (params.get("tab") === "signup") tab("signup");

  /* ---------- Log in ---------- */
  forms.login.addEventListener("submit", async (e) => {
    e.preventDefault();
    const btn = $("button[type=submit]", forms.login); btn.disabled = true;
    const { error } = await sb.auth.signInWithPassword({ email: $("#li-email").value.trim(), password: $("#li-pass").value });
    btn.disabled = false;
    if (error) return status(forms.login, error.message.includes("confirm") ? "Please confirm your email first — check your inbox." : "Wrong email or password.", false);
    if (next === "checkout") location.href = "checkout.html";
  });

  /* ---------- Sign up ---------- */
  forms.signup.addEventListener("submit", async (e) => {
    e.preventDefault();
    const f = forms.signup;
    if (!f.checkValidity()) { f.reportValidity(); return; }
    const btn = $("button[type=submit]", f); btn.disabled = true;
    const { data, error } = await sb.auth.signUp({
      email: $("#su-email").value.trim(),
      password: $("#su-pass").value,
      options: {
        data: { full_name: $("#su-name").value.trim(), phone: $("#su-phone").value.trim(), confirmed_adult: true },
        emailRedirectTo: pageUrl + (next ? "?next=" + encodeURIComponent(next) : "")
      }
    });
    btn.disabled = false;
    if (error) return status(f, error.message, false);
    if (!data.session) status(f, "Almost done! We've sent you an email — click the link in it to confirm your account, then log in.", true);
    else if (next === "checkout") location.href = "checkout.html";
  });

  /* ---------- Forgot password ---------- */
  forms.forgot.addEventListener("submit", async (e) => {
    e.preventDefault();
    const { error } = await sb.auth.resetPasswordForEmail($("#fp-email").value.trim(), { redirectTo: pageUrl });
    status(forms.forgot, error ? error.message : "If that email has an account, a reset link is on its way.", !error);
  });
  $("#recovery-form").addEventListener("submit", async (e) => {
    e.preventDefault();
    const f = e.currentTarget;
    if (!f.checkValidity()) { f.reportValidity(); return; }
    const { error } = await sb.auth.updateUser({ password: $("#rc-pass").value });
    if (error) return status(f, error.message, false);
    status(f, "Password updated. Taking you to your account…", true);
    setTimeout(() => { history.replaceState(null, "", pageUrl); render(); }, 1200);
  });

  $("#logout").onclick = async () => { await sb.auth.signOut(); location.href = "index.html"; };

  /* ---------- Logged-in view ---------- */
  let recovering = false;
  sb.auth.onAuthStateChange((event) => {
    if (event === "PASSWORD_RECOVERY") { recovering = true; show("recovery-view"); }
    else if (event === "SIGNED_IN" || event === "SIGNED_OUT") { if (!recovering) render(); }
  });

  async function render() {
    const { data: { session } } = await sb.auth.getSession();
    if (!session) { show("auth-view"); return; }
    show("account-view");
    $("#hello-email").textContent = session.user.email;

    const { data: profile } = await sb.from("profiles").select("*").eq("id", session.user.id).single();
    if (profile) {
      $("#hello-name").textContent = (profile.full_name || "there").split(" ")[0];
      $("#pf-name").value = profile.full_name || "";
      $("#pf-phone").value = profile.phone || "";
      $("#pf-address").value = profile.address || "";
      $("#staff-link").hidden = !profile.is_staff;
    }
    loadOrders();
  }

  $("#profile-form").addEventListener("submit", async (e) => {
    e.preventDefault();
    const f = e.currentTarget;
    const { data: { session } } = await sb.auth.getSession();
    const { error } = await sb.from("profiles").update({
      full_name: $("#pf-name").value.trim(), phone: $("#pf-phone").value.trim(), address: $("#pf-address").value.trim()
    }).eq("id", session.user.id);
    status(f, error ? "Could not save. Please try again." : "Details saved.", !error);
    if (!error) $("#hello-name").textContent = ($("#pf-name").value.trim() || "there").split(" ")[0];
  });

  async function loadOrders() {
    const box = $("#orders-list");
    const { data, error } = await sb.from("orders")
      .select("id, order_number, created_at, status, total, fulfilment, order_items(product_id, name, size, qty, line_total)")
      .order("created_at", { ascending: false });
    if (error) { box.innerHTML = `<p class="muted">We couldn't load your orders right now.</p>`; return; }
    if (!data.length) {
      box.innerHTML = `<div class="empty-card"><p>You haven't ordered yet.</p><a class="btn btn-purple" href="shop.html">Browse the shop</a></div>`;
      return;
    }
    box.innerHTML = data.map((o) => {
      const [label, tone] = STATUS[o.status] || [o.status, ""];
      const date = new Date(o.created_at).toLocaleDateString("en-KE", { day: "numeric", month: "short", year: "numeric" });
      return `<article class="order-card">
        <div class="order-top">
          <div><b>${esc(o.order_number)}</b><span class="muted"> · ${date} · ${o.fulfilment === "collect" ? "Click &amp; Collect" : "Delivery"}</span></div>
          <span class="pill ${tone}">${label}</span>
        </div>
        <ul class="order-lines">${o.order_items.map((i) => `<li><span>${i.qty} × ${esc(i.name)} <small class="muted">${esc(i.size || "")}</small></span><span>${money(i.line_total)}</span></li>`).join("")}</ul>
        <div class="order-bottom">
          <b>Total ${money(o.total)}</b>
          <div class="btn-row">
            ${o.status === "pending_payment" ? `<button class="btn btn-outline btn-sm" data-check="${o.id}">Check payment</button>` : ""}
            <button class="btn btn-yellow btn-sm" data-again="${o.id}">Order again</button>
          </div>
        </div>
      </article>`;
    }).join("");

    $$("[data-again]", box).forEach((b) => b.onclick = () => {
      const o = data.find((x) => x.id === b.dataset.again);
      let added = 0;
      o.order_items.forEach((i) => { if (i.product_id && B.findProduct(i.product_id)) { B.addToCart(i.product_id, i.qty); added++; } });
      if (!added) B.toast("These products are no longer available.");
      else B.openCart();
    });
    $$("[data-check]", box).forEach((b) => b.onclick = async () => {
      b.disabled = true; b.textContent = "Checking…";
      await sb.functions.invoke("verify-payment", { body: { orderId: b.dataset.check } });
      loadOrders();
    });
  }

  // Wait a moment so a password-reset link can be detected first
  setTimeout(() => { if (!recovering) render(); }, 300);
})();
