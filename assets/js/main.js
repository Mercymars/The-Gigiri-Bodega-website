/* =========================================================
   THE GIGIRI BODEGA — SITE SCRIPT
   Builds the shared header/footer, cart, age check, forms,
   and the Shop + Product Knowledge listings.
   Everyday content lives in data.js, not here.
   ========================================================= */
(function () {
  "use strict";

  /* ---------- Icons (simple line icons) ---------- */
  const P = 'fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"';
  const ICONS = {
    truck: '<path d="M3 6h11v10H3zM14 9h4l3 3v4h-7"/><circle cx="7" cy="17.5" r="1.8"/><circle cx="17" cy="17.5" r="1.8"/>',
    bag: '<path d="M5 8h14l-1 12H6z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/>',
    pin: '<path d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/>',
    glass: '<path d="M5 4h14l-7 8zM12 12v7M8 20h8"/>',
    calendar: '<rect x="3.5" y="5" width="17" height="15" rx="2"/><path d="M3.5 10h17M8 3v4M16 3v4"/>',
    shield: '<path d="M12 3l8 3v6c0 4.5-3.4 8-8 9-4.6-1-8-4.5-8-9V6z"/><path d="M8.5 12l2.5 2.5 4.5-5"/>',
    bottles: '<path d="M7 3h3v4l1.5 2.5V21h-6V9.5L7 7zM15 6h3v3l1.5 2V21h-6V11L15 9z"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/>',
    user: '<circle cx="12" cy="8" r="4"/><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6"/>',
    cart: '<path d="M6 7h13l-1.5 9H7.5z"/><path d="M6 7L5 3H2"/><circle cx="9" cy="20" r="1.3"/><circle cx="17" cy="20" r="1.3"/>',
    arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
    heart: '<path d="M12 20s-8-4.8-8-10.5A4.5 4.5 0 0 1 12 7a4.5 4.5 0 0 1 8 2.5C20 15.2 12 20 12 20z"/>',
    phone: '<path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z"/>',
    mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/>',
    whatsapp: '<path d="M4 20l1.3-4A8 8 0 1 1 8 18.7z"/><path d="M9 9c0 3 3 6 6 6l1-1.5-2-1-1 1c-1-.5-2-1.5-2.5-2.5l1-1-1-2z"/>',
    instagram: '<rect x="3.5" y="3.5" width="17" height="17" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17" cy="7" r=".8"/>',
    facebook: '<path d="M14 21v-8h3l.5-3.5H14V7.5c0-1 .4-1.7 1.8-1.7H18V2.7A22 22 0 0 0 15.3 2.5C12.6 2.5 11 4 11 7v2.5H8V13h3v8"/>',
    users: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c.8-3.5 3.4-5.5 6.5-5.5s5.7 2 6.5 5.5"/><path d="M16 4.5a3.5 3.5 0 0 1 0 7M18 14.8c1.8.7 3 2.5 3.5 5.2"/>',
    briefcase: '<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M9 7V5h6v2M3 12h18"/>',
    star: '<path d="M12 3.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.9l-5.2 2.7 1-5.8L3.5 9.7l5.9-.9z"/>',
    van: '<path d="M2 7h12v9H2zM14 10h4l4 3v3h-8"/><circle cx="6" cy="17.5" r="1.8"/><circle cx="17.5" cy="17.5" r="1.8"/>',
    close: '<path d="M6 6l12 12M18 6L6 18"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    minus: '<path d="M5 12h14"/>',
    menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
    filter: '<path d="M4 6h16M7 12h10M10 18h4"/>',
    external: '<path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/>',
    down: '<path d="M12 5v14M6 13l6 6 6-6"/>'
  };
  const icon = (name) => `<svg viewBox="0 0 24 24" ${P} aria-hidden="true">${ICONS[name] || ""}</svg>`;
  function paintIcons(root) {
    (root || document).querySelectorAll("[data-icon]").forEach((el) => {
      if (!el.dataset.painted) { el.innerHTML = icon(el.dataset.icon); el.dataset.painted = "1"; }
    });
  }

  /* ---------- Helpers ---------- */
  const $ = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
  const money = (n) => `${Number(n || 0).toLocaleString("en-KE", { minimumFractionDigits: 2, maximumFractionDigits: 2 })} ${SITE.currency}`;
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const isSet = (v) => v && !/^\[.*\]$/.test(v.trim());
  const store = {
    get(k, d) { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* storage unavailable */ } }
  };
  const page = document.body.dataset.page || "";

  /* ---------- Online shop connection (Supabase) ---------- */
  let CFG = {};
  try { CFG = BODEGA_CONFIG || {}; } catch (e) { console.error("config.js has a mistake — the shop runs in display mode until it is fixed.", e); }
  const sb = (CFG.supabaseUrl && CFG.supabaseKey && window.supabase)
    ? window.supabase.createClient(CFG.supabaseUrl, CFG.supabaseKey) : null;
  if (CFG.freeDeliveryOver) SITE.freeDeliveryOver = CFG.freeDeliveryOver;
  const PLACEHOLDER = "assets/images/products/placeholder.jpg";
  const catsOf = (p) => String(p.category || "").split(",").map((c) => c.trim()).filter(Boolean);
  // A product is in a category if it has that category or a sub-category of it ("Spirits" includes "Spirits / Gin")
  const inCat = (p, cat) => catsOf(p).some((c) => c === cat || c.startsWith(cat + " /"));
  let products = PRODUCTS.map((p) => ({ ...p, image: p.image || PLACEHOLDER, stock_qty: p.stock === "out" ? 0 : 99 }));

  // Turns a database row into the shape the site uses
  const fromRow = (r) => ({
    id: r.id, name: r.name, type: r.type || "", category: r.category || "", size: r.size || "", price: Number(r.price),
    image: r.image_url || PLACEHOLDER, badge: r.badge || "",
    stock_qty: r.stock_qty, stock: r.stock_qty <= 0 ? "out" : r.stock_qty <= 5 ? "low" : "in",
    collect: r.collect, featured: r.featured, sort: r.sort
  });
  async function loadProducts() {
    if (!sb) return;
    const all = []; const size = 1000;
    for (let from = 0; from < 20000; from += size) {   // loads the catalogue 1,000 at a time
      const { data, error } = await sb.from("products").select("*").eq("active", true)
        .order("sort").order("name").range(from, from + size - 1);
      if (error) { console.error("Could not load products", error); return; }
      all.push(...data);
      if (data.length < size) break;
    }
    products = all.map(fromRow);
  }
  const waLink = (text) => SITE.whatsapp ? `https://wa.me/${SITE.whatsapp}${text ? "?text=" + encodeURIComponent(text) : ""}` : "";

  function toast(msg) {
    let t = $(".toast");
    if (!t) { t = document.createElement("div"); t.className = "toast"; t.setAttribute("role", "status"); document.body.appendChild(t); }
    t.textContent = msg; t.classList.add("show");
    clearTimeout(t._h); t._h = setTimeout(() => t.classList.remove("show"), 2400);
  }

  /* ---------- Header ---------- */
  const NAV = [
    ["shop", "Shop", "shop.html"],
    ["hospitality", "Hospitality", "hospitality.html"],
    ["events", "Events", "events.html"],
    ["knowledge", "Product Knowledge", "product-knowledge.html"],
    ["about", "About", "about.html"],
    ["contact", "Contact", "contact.html"]
  ];
  const LOGO = `<a href="index.html" class="logo" aria-label="The Gigiri Bodega home">
      <span class="logo-mark">♠</span><span><small>THE</small>GIGIRI<br>BODEGA</span>
    </a>`;
  // To use your real logo, replace LOGO above with:
  // const LOGO = `<a href="index.html" class="logo-img"><img src="assets/images/logo.png" alt="The Gigiri Bodega" height="48"></a>`;

  function renderHeader() {
    const slot = $('[data-include="header"]');
    if (!slot) return;
    slot.outerHTML = `
    <div class="topbar"><div class="container">
      <span><i data-icon="truck"></i> Free delivery in Nairobi on orders over KES ${Number(SITE.freeDeliveryOver).toLocaleString("en-KE")}</span>
      <span class="hide-xs">Click &amp; Collect at Gigiri <span class="sep">|</span> 18+ only · Drink responsibly</span>
    </div></div>
    <header class="site-header">
      <div class="container nav">
        ${LOGO}
        <ul class="nav-links" id="nav-links">
          ${NAV.map(([k, t, h]) => `<li><a href="${h}" class="${page === k ? "active" : ""}">${t}</a></li>`).join("")}
        </ul>
        <div class="nav-icons">
          <button class="icon-btn" id="search-toggle" aria-label="Search"><i data-icon="search"></i></button>
          <a class="icon-btn" href="account.html" id="account-link" aria-label="My account" title="My account"><i data-icon="user"></i></a>
          <button class="icon-btn" id="cart-open" aria-label="Open cart"><i data-icon="bag"></i><span class="cart-count" id="cart-count">0</span></button>
          <button class="icon-btn menu-toggle" id="menu-toggle" aria-label="Menu" aria-expanded="false"><i data-icon="menu"></i></button>
        </div>
      </div>
      <div class="search-bar" id="search-bar"><div class="container">
        <form action="shop.html" method="get" role="search">
          <input type="search" name="q" placeholder="Search drinks, e.g. gin, Chianti, Aperol…" aria-label="Search products">
          <button class="btn btn-purple" type="submit">Search</button>
        </form>
      </div></div>
    </header>`;

    $("#menu-toggle").addEventListener("click", (e) => {
      const nav = $("#nav-links"); const open = nav.classList.toggle("open");
      e.currentTarget.setAttribute("aria-expanded", open);
      e.currentTarget.innerHTML = icon(open ? "close" : "menu");
    });
    $("#search-toggle").addEventListener("click", () => {
      const bar = $("#search-bar"); bar.classList.toggle("open");
      if (bar.classList.contains("open")) $("input", bar).focus();
    });
  }

  /* ---------- Footer (with newsletter) ---------- */
  function renderFooter() {
    const slot = $('[data-include="footer"]');
    if (!slot) return;
    const social = [["Instagram", SITE.instagram], ["Facebook", SITE.facebook], ["LinkedIn", SITE.linkedin]];
    slot.outerHTML = `
    <footer class="site-footer">
      <div class="newsletter"><div class="container">
        <div><h3>Stay in the loop</h3><p>New arrivals, tastings and news from our spaces, straight to your inbox.</p></div>
        <form data-form="newsletter" novalidate>
          <label class="sr-only" for="nl-email">Email address</label>
          <input id="nl-email" type="email" name="email" placeholder="Your email address" required>
          <button class="btn btn-yellow" type="submit">Subscribe</button>
          <div class="form-status" aria-live="polite"></div>
        </form>
      </div></div>
      <div class="container footer-main">
        <div class="footer-about">
          ${LOGO}
          <p>Premium drinks, unique hospitality spaces and bespoke event experiences in Gigiri, Nairobi.</p>
          <ul class="footer-contact">
            <li><i data-icon="pin"></i> Gigiri, Nairobi, Kenya</li>
            <li><i data-icon="phone"></i> <span data-site="phone"></span></li>
            <li><i data-icon="mail"></i> <span data-site="email"></span></li>
          </ul>
          <div class="socials">${social.map(([n, u]) => `<a href="${u || "#"}" ${u ? 'target="_blank" rel="noopener"' : ""}>${n}</a>`).join("")}</div>
        </div>
        <div><h5>Shop</h5><ul>
          ${CATEGORIES.map((c) => `<li><a href="shop.html?cat=${encodeURIComponent(c.id)}">${c.name}</a></li>`).join("")}
        </ul></div>
        <div><h5>Hospitality</h5><ul>
          <li><a href="hospitality.html#bodega-tavern">Bodega Tavern</a></li>
          <li><a href="hospitality.html#speakeasy">Speakeasy</a></li>
          <li><a href="hospitality.html#gardens">Gardens</a></li>
          <li><a href="hospitality.html#la-costra-nostra">La Costra Nostra</a></li>
          <li><a href="hospitality.html">See all spaces</a></li>
        </ul></div>
        <div><h5>Events</h5><ul>
          <li><a href="events.html?type=Private%20Event#plan">Private Events</a></li>
          <li><a href="events.html?type=Corporate%20Event#plan">Corporate Events</a></li>
          <li><a href="events.html#bespoke">Bespoke Experiences</a></li>
          <li><a href="events.html?type=Mobile%20Bodega#plan">Mobile Bodega</a></li>
          <li><a href="events.html#plan">Plan your event</a></li>
        </ul></div>
        <div><h5>The Bodega</h5><ul>
          <li><a href="about.html">About</a></li>
          <li><a href="product-knowledge.html">Product Knowledge</a></li>
          <li><a href="contact.html">Contact</a></li>
          <li><a href="contact.html?type=Shop%20%26%20Orders#message">Delivery in Nairobi</a></li>
          <li><a href="contact.html?type=Shop%20%26%20Orders#message">Click &amp; Collect</a></li>
          <li><a href="contact.html#message">FAQs</a></li>
        </ul></div>
      </div>
      <div class="footer-bottom"><div class="container">
        <span>© ${new Date().getFullYear()} The Gigiri Bodega. All rights reserved.</span>
        <span>Not for sale to persons under the age of 18. Please drink responsibly.</span>
        <nav><a href="#">Privacy</a><a href="#">Terms</a><a href="#">Cookies</a></nav>
      </div></div>
    </footer>`;
  }

  /* ---------- Fill contact details from data.js ---------- */
  function fillSiteDetails() {
    $$("[data-site]").forEach((el) => { el.textContent = SITE[el.dataset.site] || ""; });
    $$("[data-site-link]").forEach((el) => {
      const key = el.dataset.siteLink; const v = SITE[key];
      let href = "";
      if (key === "phone" && isSet(v)) href = "tel:" + v.replace(/\s/g, "");
      if (key === "email" && isSet(v)) href = "mailto:" + v;
      if (key === "whatsapp" && v) href = waLink("Hello Gigiri Bodega!");
      if (["instagram", "facebook", "linkedin"].includes(key) && v) href = v;
      if (href) { el.href = href; if (/^http/.test(href)) { el.target = "_blank"; el.rel = "noopener"; } }
      else el.removeAttribute("href");
    });
    $$("[data-placeholder-for]").forEach((el) => {
      const v = SITE[el.dataset.placeholderFor];
      if (v && isSet(v)) el.remove();
    });
    const map = $("#map-frame");
    if (map) map.src = "https://www.google.com/maps?q=" + encodeURIComponent(SITE.mapQuery) + "&output=embed";
    const dir = $("#directions");
    if (dir) dir.href = "https://www.google.com/maps/dir/?api=1&destination=" + encodeURIComponent(SITE.mapQuery);
  }

  /* =========================================================
     CART (saved in the visitor's browser)
     Checkout sends the order to WhatsApp until the shop is
     connected to Odoo / Shopify.
     ========================================================= */
  let cart = store.get("bodega_cart", []);
  const findProduct = (id) => products.find((p) => p.id === id);

  function renderCartShell() {
    const wrap = document.createElement("div");
    wrap.innerHTML = `
      <div class="drawer-backdrop" id="cart-backdrop"></div>
      <aside class="cart-drawer" id="cart-drawer" aria-label="Your cart" aria-hidden="true">
        <div class="cart-head"><h3>Your Cart</h3><button class="icon-btn" id="cart-close" aria-label="Close cart"><i data-icon="close"></i></button></div>
        <div class="cart-items" id="cart-items"></div>
        <div class="cart-foot" id="cart-foot"></div>
      </aside>`;
    document.body.append(...wrap.children);
    $("#cart-open").addEventListener("click", openCart);
    $("#cart-close").addEventListener("click", closeCart);
    $("#cart-backdrop").addEventListener("click", closeCart);
    document.addEventListener("keydown", (e) => { if (e.key === "Escape") closeCart(); });
  }
  function openCart() { $("#cart-drawer").classList.add("open"); $("#cart-drawer").setAttribute("aria-hidden", "false"); $("#cart-backdrop").classList.add("open"); }
  function closeCart() { const d = $("#cart-drawer"); if (!d) return; d.classList.remove("open"); d.setAttribute("aria-hidden", "true"); $("#cart-backdrop").classList.remove("open"); }

  function addToCart(id, qty) {
    const p = findProduct(id); if (!p) return;
    const line = cart.find((l) => l.id === id);
    const want = (line ? line.qty : 0) + (qty || 1);
    if (want > p.stock_qty) { toast(p.stock_qty > 0 ? `Only ${p.stock_qty} left in stock` : `${p.name} is out of stock`); return; }
    if (line) line.qty = want; else cart.push({ id, qty: qty || 1 });
    saveCart(); toast(`${p.name} added to cart`);
  }
  function changeQty(id, d) {
    const line = cart.find((l) => l.id === id); if (!line) return;
    const p = findProduct(id);
    if (d > 0 && p && line.qty + d > p.stock_qty) { toast(`Only ${p.stock_qty} left in stock`); return; }
    line.qty += d; if (line.qty <= 0) cart = cart.filter((l) => l.id !== id);
    saveCart();
  }
  function saveCart() { cart = cart.filter((l) => findProduct(l.id)); store.set("bodega_cart", cart); updateCart(); }

  function updateCart() {
    const count = cart.reduce((s, l) => s + l.qty, 0);
    const badge = $("#cart-count");
    if (badge) { badge.textContent = count; badge.classList.toggle("show", count > 0); }
    const items = $("#cart-items"), foot = $("#cart-foot");
    if (!items) return;
    if (!cart.length) {
      items.innerHTML = `<div class="cart-empty"><p>Your cart is empty.</p><a class="btn btn-purple" href="shop.html">Browse the shop</a></div>`;
      foot.innerHTML = ""; return;
    }
    let total = 0;
    items.innerHTML = cart.filter((l) => findProduct(l.id)).map((l) => {
      const p = findProduct(l.id); total += p.price * l.qty;
      return `<div class="cart-item">
        <img src="${p.image}" alt="">
        <div><h4>${esc(p.name)}</h4><div class="p">${money(p.price)}</div>
          <div class="qty"><button data-dec="${p.id}" aria-label="Decrease">${icon("minus")}</button><span>${l.qty}</span><button data-inc="${p.id}" aria-label="Increase">${icon("plus")}</button></div>
        </div>
        <button class="remove" data-rm="${p.id}">Remove</button>
      </div>`;
    }).join("");
    const left = SITE.freeDeliveryOver - total;
    if (sb) {
      foot.innerHTML = `
        <div class="cart-row"><span>Subtotal <small class="muted">(excl. VAT)</small></span><span>${money(total)}</span></div>
        <div class="cart-note">16% VAT is added at checkout. ${left > 0 ? `Add ${money(left)} more for free delivery in Nairobi.` : "You qualify for free delivery in Nairobi."}</div>
        <a class="btn btn-yellow btn-block" href="checkout.html">Proceed to checkout <i data-icon="arrow"></i></a>
        <p class="cart-note" style="margin:10px 0 0;text-align:center">Pay securely with M-Pesa or card via DPO Pay. 18+ only.</p>`;
      paintIcons(foot); bindCartButtons(items); return;
    }
    foot.innerHTML = `
      <div class="cart-row"><span>Subtotal <small class="muted">(excl. VAT)</small></span><span>${money(total)}</span></div>
      <div class="cart-row"><span>VAT ${Math.round((CFG.vatRate ?? 0.16) * 100)}%</span><span>${money(total * (CFG.vatRate ?? 0.16))}</span></div>
      <div class="cart-note">${left > 0 ? `Add ${money(left)} more for free delivery in Nairobi.` : "You qualify for free delivery in Nairobi."}</div>
      <div class="delivery-choice">
        <label><input type="radio" name="fulfil" value="Delivery in Nairobi" checked> Delivery</label>
        <label><input type="radio" name="fulfil" value="Click & Collect at Gigiri"> Click &amp; Collect</label>
      </div>
      <button class="btn btn-yellow btn-block" id="checkout"><i data-icon="whatsapp"></i> Order on WhatsApp</button>
      <p class="cart-note" style="margin:10px 0 0;text-align:center">You must be 18+ to order. ID may be checked on delivery or collection.</p>`;
    paintIcons(foot); bindCartButtons(items);
    $("#checkout").onclick = () => {
      const mode = ($('input[name="fulfil"]:checked') || {}).value || "";
      const lines = cart.map((l) => { const p = findProduct(l.id); return `• ${l.qty} × ${p.name} (${p.size}) – ${money(p.price * l.qty)}`; });
      const msg = `Hello Gigiri Bodega, I'd like to order:\n${lines.join("\n")}\n\nSubtotal (excl. VAT): ${money(total)}\nVAT: ${money(total * (CFG.vatRate ?? 0.16))}\nTotal: ${money(total * (1 + (CFG.vatRate ?? 0.16)))}\nOption: ${mode}\n\nName:\nDelivery address (if delivery):`;
      const link = waLink(msg);
      if (link) window.open(link, "_blank", "noopener");
      else toast("WhatsApp number not set yet — add it in data.js");
    };
  }

  function bindCartButtons(items) {
    $$("[data-inc]", items).forEach((b) => b.onclick = () => changeQty(b.dataset.inc, 1));
    $$("[data-dec]", items).forEach((b) => b.onclick = () => changeQty(b.dataset.dec, -1));
    $$("[data-rm]", items).forEach((b) => b.onclick = () => { cart = cart.filter((l) => l.id !== b.dataset.rm); saveCart(); });
  }

  /* ---------- Show the customer's name on the account icon ---------- */
  async function initAuthState() {
    if (!sb) return;
    const setLink = (session) => {
      const a = $("#account-link"); if (!a) return;
      a.title = session ? "My account (" + session.user.email + ")" : "Log in or create an account";
      a.classList.toggle("logged-in", !!session);
    };
    const { data } = await sb.auth.getSession();
    setLink(data.session);
    sb.auth.onAuthStateChange((_e, session) => setLink(session));
  }

  /* ---------- Product card ---------- */
  function productCard(p) {
    const out = p.stock === "out";
    return `<article class="product-card">
      ${p.badge ? `<span class="badge">${esc(p.badge)}</span>` : ""}
      <div class="img"><img src="${esc(p.image)}" alt="${esc(p.name)}" loading="lazy" onerror="this.onerror=null;this.src='${PLACEHOLDER}'"></div>
      <div class="body">
        <h4>${esc(p.name)}</h4>
        <div class="price">${money(p.price)}</div>
        <button class="btn btn-purple btn-sm btn-block add-btn" data-add="${esc(p.id)}" ${out ? "disabled" : ""}>${icon("cart")} ${out ? "Out of stock" : "Add to Cart"}</button>
      </div>
    </article>`;
  }
  document.addEventListener("click", (e) => {
    const add = e.target.closest("[data-add]");
    if (add) addToCart(add.dataset.add);
  });

  /* ---------- Home: categories + featured products ---------- */
  function initHome() {
    const cats = $("#home-cats");
    if (cats) cats.innerHTML = HOME_CATEGORIES.map((c) => `
      <a class="cat-tile" href="shop.html?cat=${encodeURIComponent(c.filter)}">
        <div class="img"><img src="${c.image}" alt="${esc(c.name)}" loading="lazy"></div><h4>${esc(c.name)}</h4></a>`).join("");
    const grid = $("#featured-grid"); if (!grid) return;
    const draw = (f) => {
      const pool = products.filter((p) => p.featured);
      const list = (f === "all" ? pool : pool.filter((p) => inCat(p, f) || (p.type || "").toLowerCase() === f.toLowerCase() || p.name.toLowerCase().includes(f.toLowerCase()))).slice(0, 10);
      grid.innerHTML = list.map(productCard).join("") || `<p class="no-results">No featured products in this group yet.</p>`;
      paintIcons(grid);
    };
    $$("#featured-chips .chip").forEach((c) => c.addEventListener("click", () => {
      $$("#featured-chips .chip").forEach((x) => x.classList.remove("active")); c.classList.add("active"); draw(c.dataset.filter);
    }));
    draw("all");
  }

  /* ---------- Shop page ---------- */
  function initShop() {
    const grid = $("#shop-grid"); if (!grid) return;
    const params = new URLSearchParams(location.search);
    const per = SITE.productsPerPage || 20;
    const maxPrice = Math.max(500, Math.ceil(Math.max(0, ...products.map((p) => p.price)) / 500) * 500);
    const state = { cats: params.get("cat") ? [params.get("cat")] : [], min: 0, max: maxPrice, sort: "featured",
      q: (params.get("q") || "").toLowerCase(), page: 1 };

    // Category tiles + sidebar list
    $("#shop-cats").innerHTML = SHOP_TILES.map((c) => `
      <a class="cat-tile" href="shop.html?cat=${encodeURIComponent(c.filter)}" data-cat="${esc(c.filter)}">
        <div class="img"><img src="${c.image}" alt="" loading="lazy"></div><h4>${esc(c.name)}</h4></a>`).join("");
    const found = [...new Set(products.flatMap(catsOf))];
    const list = SHOP_CATEGORIES.concat(found.filter((c) => !SHOP_CATEGORIES.includes(c)).sort());
    $("#cat-filters").innerHTML = list.map((c) => `<label><input type="checkbox" value="${esc(c)}"> ${esc(c)}</label>`).join("");

    // Price slider
    const lo = $("#price-min"), hi = $("#price-max");
    [lo, hi].forEach((r) => { r.max = maxPrice; r.step = maxPrice > 5000 ? 100 : 10; });
    lo.value = 0; hi.value = maxPrice;
    const paintPrice = () => {
      $("#price-min-label").textContent = money(state.min); $("#price-max-label").textContent = money(state.max);
      const a = (state.min / maxPrice) * 100, b = (state.max / maxPrice) * 100;
      $(".range-track").style.background = `linear-gradient(90deg, var(--line) ${a}%, var(--yellow) ${a}%, var(--yellow) ${b}%, var(--line) ${b}%)`;
    };
    const onRange = () => {
      let a = Number(lo.value), b = Number(hi.value);
      if (a > b) [a, b] = [b, a];
      state.min = a; state.max = b; state.page = 1; paintPrice(); draw();
    };
    lo.addEventListener("input", () => { clearBand(); onRange(); }); hi.addEventListener("input", () => { clearBand(); onRange(); });
    // Price bands (All / Under 5,000 / 5,000–8,000 / Over 8,000) move the slider
    const bands = $$('input[name="price-band"]');
    const clearBand = () => bands.forEach((b) => (b.checked = false));
    bands.forEach((b) => b.addEventListener("change", () => {
      const [a, z] = b.value === "all" ? [0, maxPrice] : b.value.split("-").map((v, i) => (v === "" ? (i ? maxPrice : 0) : Number(v)));
      lo.value = Math.min(a, maxPrice); hi.value = Math.min(z, maxPrice); onRange();
    }));
    $("#price-toggle").addEventListener("click", (e) => { $(".price-body").hidden = !$(".price-body").hidden; e.currentTarget.classList.toggle("closed"); });

    // Search
    const sInput = $("#shop-search"); sInput.value = params.get("q") || "";
    $("#shop-search-form").addEventListener("submit", (e) => { e.preventDefault(); state.q = sInput.value.trim().toLowerCase(); state.page = 1; draw(); });
    sInput.addEventListener("input", () => { state.q = sInput.value.trim().toLowerCase(); state.page = 1; draw(); });

    $$("#shop-cats .cat-tile").forEach((t) => t.addEventListener("click", (e) => {
      e.preventDefault(); const id = t.dataset.cat;
      state.cats = state.cats.length === 1 && state.cats[0] === id ? [] : [id]; state.page = 1;
      sync(); draw(); $("#shop-results").scrollIntoView({ behavior: "smooth" });
    }));
    $("#cat-filters").addEventListener("change", () => { state.cats = $$("#cat-filters input:checked").map((x) => x.value); state.page = 1; sync(); draw(); });
    $("#sort").addEventListener("change", (e) => { state.sort = e.target.value; state.page = 1; draw(); });
    $("#clear-filters").addEventListener("click", (e) => {
      e.preventDefault();
      Object.assign(state, { cats: [], min: 0, max: maxPrice, q: "", page: 1 });
      lo.value = 0; hi.value = maxPrice; sInput.value = ""; bands.forEach((b) => (b.checked = b.value === "all")); paintPrice(); sync(); draw();
    });
    $("#filters-toggle").addEventListener("click", () => $(".filters").classList.toggle("open"));
    $("#pager").addEventListener("click", (e) => {
      const b = e.target.closest("[data-page]"); if (!b || b.disabled) return;
      state.page = Number(b.dataset.page); draw(); $("#shop-results").scrollIntoView({ behavior: "smooth" });
    });

    function sync() {
      $$("#cat-filters input").forEach((i) => (i.checked = state.cats.includes(i.value)));
      $$("#shop-cats .cat-tile").forEach((t) => t.classList.toggle("active", state.cats.includes(t.dataset.cat)));
    }
    function pager(pages) {
      if (pages <= 1) return "";
      const p = state.page, nums = [];
      for (let i = 1; i <= pages; i++) if (i === 1 || i === pages || Math.abs(i - p) <= 1 || (p <= 3 && i <= 4)) nums.push(i);
      let html = `<button class="pg-arrow" data-page="${p - 1}" ${p === 1 ? "disabled" : ""} aria-label="Previous page">‹</button>`, last = 0;
      nums.forEach((n) => { if (n - last > 1) html += `<span class="pg-gap">…</span>`; html += `<button class="pg ${n === p ? "on" : ""}" data-page="${n}">${n}</button>`; last = n; });
      return html + `<button class="pg-arrow" data-page="${p + 1}" ${p === pages ? "disabled" : ""} aria-label="Next page">›</button>`;
    }
    function draw() {
      let list = products.filter((p) => {
        if (state.cats.length && !state.cats.some((c) => inCat(p, c))) return false;
        if (p.price < state.min || p.price > state.max) return false;
        if (state.q && !(p.name + " " + p.category + " " + (p.type || "")).toLowerCase().includes(state.q)) return false;
        return true;
      });
      if (state.sort === "low") list.sort((a, b) => a.price - b.price);
      if (state.sort === "high") list.sort((a, b) => b.price - a.price);
      if (state.sort === "name") list.sort((a, b) => a.name.localeCompare(b.name));
      if (state.sort === "newest") list.reverse();
      const pages = Math.max(1, Math.ceil(list.length / per));
      if (state.page > pages) state.page = pages;
      const pageItems = list.slice((state.page - 1) * per, state.page * per);
      const request = `<div class="request-card">
          <span class="eyebrow">On request</span>
          <h3><span class="hl">Looking for a specific bottle?</span></h3>
          <p>Tell us what you are after and our team will help you find it, from rare whiskies to the perfect wine for your table.</p>
          <a class="btn btn-purple" href="contact.html?type=Shop%20%26%20Orders#message" style="align-self:flex-start">Ask the team</a>
        </div>`;
      grid.innerHTML = (pageItems.length ? pageItems.map(productCard).join("")
        : `<div class="no-results"><p>No products match these filters${state.q ? ` for “${esc(state.q)}”` : ""}.</p></div>`)
        + (state.page === pages ? request : "");
      paintIcons(grid);
      $("#result-count").textContent = `${list.length} product${list.length === 1 ? "" : "s"}`;
      $("#pager").innerHTML = pager(pages);
    }
    paintPrice(); sync(); draw();
  }

  /* ---------- Product Knowledge page ---------- */
  function initKnowledge() {
    const grid = $("#article-grid"); if (!grid) return;
    const topicName = (id) => (TOPICS.find((t) => t.id === id) || {}).name || id;
    const n = (id) => ARTICLES.filter((a) => a.topic === id).length;
    const link = (a, cls, text) => a.url
      ? `<a class="${cls}" href="${a.url}" target="_blank" rel="noopener">${text}</a>`
      : `<span class="${cls}" title="Article coming soon" style="opacity:.55;cursor:default">${text}</span>`;

    $("#topic-grid").innerHTML = TOPICS.map((t) => `
      <button class="topic-card" data-topic="${t.id}">
        <img src="${t.image}" alt="" loading="lazy">
        <div class="info"><small>${n(t.id)} article${n(t.id) === 1 ? "" : "s"}</small><h4>${t.name}</h4></div>
        <span class="round-arrow">${icon("arrow")}</span>
      </button>`).join("");

    const f = ARTICLES.filter((a) => a.featured).sort((a, b) => a.featured - b.featured);
    if (f.length >= 3) {
      $("#featured-stories").innerHTML = `
        <div class="story-main">
          <img src="${f[0].image}" alt="">
          <span class="topic-label">${topicName(f[0].topic)}</span>
          <h3>${esc(f[0].title)}</h3><p class="muted">${esc(f[0].excerpt)}</p>
          ${link(f[0], "read-more", "Read More " + icon("arrow"))}
        </div>
        <div class="story-side">
          <div class="s1"><img src="${f[1].image}" alt=""><span class="topic-label">${topicName(f[1].topic)}</span>
            <h3>${esc(f[1].title)}</h3><p class="muted">${esc(f[1].excerpt)}</p>${link(f[1], "read-more", "Read More " + icon("arrow"))}</div>
          <div class="s2"><img src="${f[2].image}" alt=""><div><span class="topic-label">${topicName(f[2].topic)}</span>
            <h4>${esc(f[2].title)}</h4><p class="muted" style="font-size:.85rem">${esc(f[2].excerpt)}</p>${link(f[2], "read-more", "Read More " + icon("arrow"))}</div></div>
        </div>`;
    }

    let topic = "all", shown = 6;
    const chips = $("#library-chips");
    if (chips) chips.innerHTML = `<button class="chip active" data-t="all">All</button>` +
      TOPICS.map((t) => `<button class="chip" data-t="${t.id}">${t.name.replace(" Beverages", "")}</button>`).join("");
    if ($("#article-total")) $("#article-total").textContent = `${ARTICLES.length} articles`;

    function draw() {
      const list = ARTICLES.filter((a) => topic === "all" || a.topic === topic);
      grid.innerHTML = list.slice(0, shown).map((a) => `
        <article class="article-card">
          <img src="${a.image}" alt="" loading="lazy">
          <div class="body"><span class="topic-label">${topicName(a.topic)}</span>
            <h4>${esc(a.title)}</h4><p>${esc(a.excerpt)}</p>
            ${link(a, "btn btn-outline btn-sm", "Read Article")}
          </div>
        </article>`).join("") || `<p class="no-results">Articles for this topic are coming soon.</p>`;
      $("#load-more").style.display = list.length > shown ? "" : "none";
      $("#article-showing").textContent = `Showing ${Math.min(shown, list.length)} of ${list.length}`;
    }
    function setTopic(t) {
      topic = t; shown = 6;
      $$("#library-chips .chip").forEach((c) => c.classList.toggle("active", c.dataset.t === t)); draw();
    }
    $$("#library-chips .chip").forEach((c) => c.addEventListener("click", () => setTopic(c.dataset.t)));
    $$("#topic-grid .topic-card").forEach((c) => c.addEventListener("click", () => { setTopic(c.dataset.topic); $("#library").scrollIntoView({ behavior: "smooth" }); }));
    $("#load-more").addEventListener("click", () => { shown += 6; draw(); });
    draw();
  }

  /* =========================================================
     FORMS — Formspree when connected, otherwise WhatsApp
     ========================================================= */
  function initForms() {
    // Pre-select enquiry type from links like contact.html?type=Events
    const t = new URLSearchParams(location.search).get("type");
    if (t) $$("select[data-preselect]").forEach((s) => { const o = [...s.options].find((x) => x.value === t); if (o) s.value = t; });
    $$("[data-enquiry]").forEach((b) => b.addEventListener("click", () => {
      const s = $("select[data-preselect]"); if (s) s.value = b.dataset.enquiry;
    }));

    $$("form[data-form]").forEach((form) => {
      form.addEventListener("submit", async (e) => {
        e.preventDefault();
        const status = $(".form-status", form);
        status.className = "form-status";
        if (!form.checkValidity()) { status.textContent = "Please fill in the required fields."; status.classList.add("err"); form.reportValidity(); return; }
        const kind = form.dataset.form;
        const endpoint = { contact: SITE.contactFormEndpoint, events: SITE.eventsFormEndpoint, newsletter: SITE.newsletterEndpoint }[kind];
        const data = new FormData(form);
        data.append("_subject", { contact: "New website message", events: "New event enquiry", newsletter: "New newsletter sign-up" }[kind]);
        const btn = $("button[type=submit]", form);

        if (endpoint) {
          btn.disabled = true;
          try {
            const res = await fetch(endpoint, { method: "POST", body: data, headers: { Accept: "application/json" } });
            if (!res.ok) throw new Error();
            form.reset();
            status.textContent = kind === "newsletter" ? "Thank you — you're on the list!" : "Thank you! We've received your message and will be in touch soon.";
            status.classList.add("ok");
          } catch (err) {
            status.textContent = "Sorry, something went wrong. Please try again or reach us on WhatsApp."; status.classList.add("err");
          }
          btn.disabled = false; return;
        }
        // Not connected yet → send via WhatsApp so no enquiry is lost
        const text = [...data.entries()].filter(([k, v]) => k !== "_subject" && v).map(([k, v]) => `${k}: ${v}`).join("\n");
        const link = waLink(`${data.get("_subject")}\n\n${text}`);
        if (link) { window.open(link, "_blank", "noopener"); status.textContent = "Opening WhatsApp to send your message…"; status.classList.add("ok"); }
        else { status.textContent = "This form is not connected yet. Please contact us by phone or email."; status.classList.add("err"); }
      });
    });
  }

  /* ---------- 18+ age check ---------- */
  function initAgeGate() {
    if (store.get("bodega_age_ok", false)) return;
    const gate = document.createElement("div");
    gate.className = "age-gate open"; gate.setAttribute("role", "dialog"); gate.setAttribute("aria-modal", "true");
    gate.innerHTML = `<div class="age-box">${LOGO}
      <h2>Are you 18 or older?</h2>
      <p>You must be of legal drinking age to enter The Gigiri Bodega website.</p>
      <div class="btn-row"><button class="btn btn-purple" id="age-yes">Yes, I am 18+</button><button class="btn btn-outline" id="age-no">No</button></div>
      <p id="age-msg" style="margin-top:16px;font-size:.85rem"></p></div>`;
    document.body.appendChild(gate);
    $("#age-yes").onclick = () => { store.set("bodega_age_ok", true); gate.remove(); };
    $("#age-no").onclick = () => { $("#age-msg").textContent = "Sorry, you must be 18 or older to visit this site. Please drink responsibly."; };
  }

  /* ---------- Scroll reveal ---------- */
  function initReveal() {
    const els = $$(".reveal");
    if (!("IntersectionObserver" in window)) { els.forEach((e) => e.classList.add("in")); return; }
    const io = new IntersectionObserver((entries) => entries.forEach((en) => {
      if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); }
    }), { threshold: 0.12 });
    els.forEach((e) => io.observe(e));
  }

  /* ---------- Shared tools for account / checkout / staff pages ---------- */
  let readyResolve;
  window.Bodega = {
    sb, money, esc, icon, paintIcons, toast, $, $$, store,
    ready: new Promise((r) => (readyResolve = r)),
    get products() { return products; },
    findProduct,
    getCart: () => cart.filter((l) => findProduct(l.id)),
    clearCart: () => { cart = []; saveCart(); },
    addToCart,
    openCart,
    config: CFG
  };

  /* ---------- Start ---------- */
  renderHeader();
  renderFooter();
  renderCartShell();
  fillSiteDetails();
  initKnowledge();
  initForms();
  paintIcons();
  initReveal();
  initAgeGate();
  initAuthState();
  loadProducts().finally(() => {
    initHome();
    initShop();
    updateCart();
    paintIcons();
    readyResolve();
  });
})();
