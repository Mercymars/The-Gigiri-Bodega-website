# The Gigiri Bodega Website — Setup & Care Guide

The full Bodega website with a working online shop:

- **Customers** create an account, shop, check out and pay with **M-Pesa or card through DPO Pay**. They can see their order history and click **Order again**.
- **The Bodega team** sees every paid order instantly in the **Staff dashboard**, with a sound alert and optional email. From the same dashboard the team updates order status, prices, stock and product photos.
- Stock goes down automatically when an order is paid.

## How it fits together

| Part | What it does | Cost |
|---|---|---|
| **GitHub Pages** | Hosts the website pages | Free |
| **Supabase** | Customer accounts, orders, products, photos, and the secure payment code | Free to start (see section 9) |
| **DPO Pay** | Takes the payment (M-Pesa, cards) | DPO's fees per transaction |

```
gigiri-bodega/
├── index.html, shop.html, hospitality.html, events.html,
│   product-knowledge.html, about.html, contact.html   ← website pages
├── account.html          ← customer log in / sign up / order history
├── checkout.html         ← checkout
├── order-complete.html   ← "thank you" page after paying
├── admin.html            ← STAFF DASHBOARD (orders, products, photos)
├── assets/js/config.js   ← paste your 2 Supabase keys here (step 3)
├── assets/js/data.js     ← contact details, articles
└── supabase/
    ├── setup.sql                         ← database (step 2)
    └── functions/create-order/index.ts   ← payment code (step 5)
        functions/verify-payment/index.ts ← payment check (step 5)
```

Do the steps in order. Steps 1–6 can all be done **now**, before the DPO details arrive. Step 7 is for when DPO sends them.

---

## Step 1 — Put the new code on GitHub

1. Unzip `gigiri-bodega.zip` on your computer.
2. Open your repository on GitHub (`github.com/Mercymars/The-Gigiri-Bodega-website`).
3. Click **Add file → Upload files**.
4. Open the unzipped `gigiri-bodega` folder, select **everything inside** (Ctrl + A or Cmd + A) and drag it onto the upload box. Include the new `supabase` folder.
5. Type `Add online shop` as the message, then click **Commit changes**. Files with the same name are replaced automatically.
6. Wait for the green tick under **Actions**. The site is updated.

> The shop keeps working in "display mode" until Step 3 is done.

---

## Step 2 — Create the Supabase project and database

1. Go to **https://supabase.com** and click **Start your project**. Sign up with GitHub (easiest) or an email address.
2. Click **New project**:
   - **Name:** `gigiri-bodega`
   - **Database password:** click **Generate a password** and **save it somewhere safe**.
   - **Region:** pick the one closest to Kenya that's offered (for example a Europe region).
   - Click **Create new project** and wait 1–2 minutes.
3. In the left menu click **SQL Editor**, then **New query**.
4. On GitHub (or on your computer), open `supabase/setup.sql`, copy **all** of it, and paste it into the SQL Editor.
5. Click **Run**. You should see **Success. No rows returned.**

This creates the tables for customers, products, orders and photos, plus the security rules. It also adds the 12 starter products.

---

## Step 3 — Connect the website to Supabase

1. In Supabase, go to **Project Settings** (gear icon, bottom left) → **API Keys**.
2. Copy two things:
   - **Project URL**, which looks like `https://abcdefghijk.supabase.co`. You'll also find it under **Project Settings → Data API**.
   - The **Publishable key**, which starts with `sb_publishable_`. If you only see a **Create new API keys** button, click it first. If your project only shows the older keys, the `anon` `public` key works too.
   - ⚠️ **Never** copy the **secret** / `service_role` key into the website.
3. On GitHub, open `assets/js/config.js` and click the **pencil ✏️ (Edit)**.
4. Paste them between the quotes:
   ```js
   supabaseUrl: "https://abcdefghijk.supabase.co",
   supabaseKey: "sb_publishable_xxxxxxxxxxxx",
   ```
5. Click **Commit changes**.

---

## Step 4 — Set up customer log-in emails

1. In Supabase, go to **Authentication → URL Configuration**.
2. **Site URL:** `https://mercymars.github.io/The-Gigiri-Bodega-website`
3. Under **Redirect URLs**, click **Add URL** and add:
   `https://mercymars.github.io/The-Gigiri-Bodega-website/**`
4. Click **Save**.

These make the "confirm your email" and "reset password" links bring customers back to your site. If you later move to your own domain, add that domain here too.

---

## Step 5 — Add the payment code (two server functions)

Do this twice, once for each function.

**Function 1: `create-order`**
1. In Supabase, click **Edge Functions** (left menu), then **Deploy a new function → Via Editor**.
2. Name it exactly `create-order`.
3. Delete the sample code. Open `supabase/functions/create-order/index.ts` from the zip, copy all of it and paste it in.
4. Click **Deploy function**.
5. Open the function's **Details** (or **Settings**) and switch **off** the JWT verification setting ("Verify JWT" / "Enforce JWT verification"). Click **Save**. The code checks who is logging in by itself, and this switch must be off for the payment return from DPO to work.

**Function 2: `verify-payment`**
Repeat steps 1–5 with the name `verify-payment` and the file `supabase/functions/verify-payment/index.ts`.

**Add the settings ("secrets")**
1. Go to **Edge Functions → Secrets**.
2. Add the following now (name on the left, value on the right). Click **Save** after each.

| Name | Value | When |
|---|---|---|
| `SITE_URL` | `https://mercymars.github.io/The-Gigiri-Bodega-website` | **Now** |
| `DELIVERY_FEE` | `300` (or the real fee in KES) | **Now** |
| `FREE_DELIVERY_OVER` | `5000` | **Now** |
| `DPO_COMPANY_TOKEN` | from DPO | **Step 7** |
| `DPO_SERVICE_TYPE` | the Service ID from DPO | **Step 7** |

> If you change the delivery fee, also change `deliveryFee` / `freeDeliveryOver` in `assets/js/config.js` so customers see the same numbers.

---

## Step 6 — Create the staff account(s)

1. Open the website and click the **person icon** (top right) → **Create account**. Sign up with the staff email, then click the link in the confirmation email.
2. In Supabase, go to **Table Editor → profiles**.
3. Find that person's row (look in the **email** column), double-click the **is_staff** box, set it to **TRUE**, and click **Save**.
4. That person can now open the **Staff dashboard** at
   `https://mercymars.github.io/The-Gigiri-Bodega-website/admin.html`
   (bookmark it). There's also a **Staff dashboard** button on their My Account page.

Repeat for each team member. To remove someone's access, set **is_staff** back to **FALSE**.

✅ At this point accounts, the cart and the dashboard all work. Checkout shows *"We couldn't open the payment page"* until Step 7.

---

## Step 7 — When the DPO details arrive (leave room for this)

DPO usually sends **test** details first, then **live** details once they've approved the documents.

**A. Test first**
1. In Supabase → **Edge Functions → Secrets**, add:
   - `DPO_COMPANY_TOKEN` = the test **Company Token**
   - `DPO_SERVICE_TYPE` = the test **Service ID / Service Type**
2. If DPO gives you **different web addresses** for testing, also add:
   - `DPO_API_URL` (default is `https://secure.3gdirectpay.com/API/v6/`)
   - `DPO_PAY_URL` (default is `https://secure.3gdirectpay.com/payv2.php`)
3. Place a test order on the website using DPO's test card or test M-Pesa details.
4. Check that:
   - you land on the **"Thank you, your order is confirmed!"** page,
   - the order appears in the **Staff dashboard** as **Paid – new**, with a sound,
   - the product's stock went down.

**B. Go live**
1. Replace `DPO_COMPANY_TOKEN` and `DPO_SERVICE_TYPE` with the **live** values. Remove `DPO_API_URL` / `DPO_PAY_URL` if DPO says the live addresses are the defaults.
2. Ask DPO support to make sure **M-Pesa** is switched on for the account. DPO controls which payment options appear on its page.
3. Place one small real order and refund it through DPO.

No code changes are needed for any of this. The functions read the new secrets straight away.

**Optional: email the team for every paid order**
1. Create a free account at **https://resend.com** and create an API key.
2. Add these secrets: `RESEND_API_KEY`, `TEAM_EMAIL` (e.g. `orders@gigiribodega.co.ke`; separate several with commas).
3. Once the Bodega's own domain is verified in Resend, add `FROM_EMAIL`, e.g. `Gigiri Bodega <orders@gigiribodega.co.ke>`.

---

---

## NEW: Load your whole Odoo product list (Staff dashboard)

The shop starts with 14 sample products from your Odoo site. To bring in the full catalogue:

1. In **Odoo**, go to **Website → eCommerce → Products** and switch to the **list view** (the ☰ icon).
2. Tick the box at the top of the list to select every product. When Odoo offers **"Select all"**, click it.
3. Click **Action (⚙) → Export**.
4. Make sure these fields are on the right-hand side (search and add any that are missing): **Name, Sales Price, Quantity On Hand, Website Product Category, Internal Reference, Is Published**. Keep the format as **XLSX**, then click **Export**.
5. Open the **Staff dashboard** (`admin.html`) → **Products & stock** → **⬆ Import from Odoo (Excel / CSV)**.
6. Choose the file you exported. The dashboard shows how many products it found.
7. **VAT:** Odoo's "Sales Price" here is *before* 16% VAT (e.g. 2,155.17 + 16% = 2,500.00). If you want customers to see VAT-inclusive prices, tick **"The prices in this file exclude 16% VAT"**.
8. Click **Import**. You can re-import later and it updates prices and stock without creating duplicates.

After importing:
- **Featured products on the Home page:** open a product → **Edit** → tick **Show on the Home page**.
- **Photos:** **Edit → Upload photo → Save product**. Odoo can't export photos, so each product's photo is added here once.
- **Remove the 14 sample products** if they're now duplicated: in Supabase go to **SQL Editor**, run `delete from products where odoo_id is null;` and click **Run**.

## Step 8 — Day-to-day: handling orders

Open **admin.html** and keep it open on the shop computer or tablet. Click **🔔 Sound on** once so the browser allows the alert sound.

1. A new paid order appears with a **yellow border**, a beep and a pop-up message.
2. Click the order to see the items, phone number, address and notes.
3. Change **Status** as you work: **Preparing → Ready for collection / Out for delivery → Completed**. The customer sees the same status in My Account.
4. Use **WhatsApp customer** to contact them, and **Team note** for internal notes.
5. **Awaiting payment** lists people who started checkout but haven't finished. If a customer says they paid, open the order and click **Re-check payment with DPO**.

---

## Step 9 — Making changes later

### Products, prices, stock and product photos → Staff dashboard (no GitHub)
1. Open **admin.html** → **Products & stock**.
2. **Change a price or stock:** type the new number in the box and click anywhere else. It saves by itself.
3. **Change a product photo:** click **Edit → Upload photo**, choose the photo, then click **Save product**.
4. **Add a product:** click **+ Add product**, fill it in, upload a photo, then click **Save product**.
5. **Hide a product:** click **Edit**, untick **Visible in the shop**, then **Save**.
6. **Feature it on the Home page:** tick **Show on the Home page**.

Photo tips: portrait (4:5), light or white background, under 1 MB. Shrink big photos for free at https://squoosh.app.

### Page photos (hero banners, spaces, events, about) → GitHub
Every placeholder image shows its file name, e.g. *Replace: hospitality/gardens.jpg*.
1. Rename your photo to **exactly** that name (lower case, `.jpg`).
2. On GitHub, open the folder (e.g. `assets` → `images` → `hospitality`).
3. Click **Add file → Upload files**, drag the photo in, then **Commit changes**. It replaces the placeholder.
4. The site updates in about a minute. Press **Ctrl + F5** to see it.

### Page text (headings, descriptions, opening hours) → GitHub
1. On GitHub, click the page file, e.g. `hospitality.html`.
2. Click the **pencil ✏️**.
3. Press **Ctrl + F** to find the words you want to change. Change **only the words** between the `>` and `<` symbols.
4. Click **Commit changes**.

### Contact details, WhatsApp, social links, articles → `assets/js/data.js`
Edit it on GitHub with the pencil, the same way. Every page updates automatically.

### The logo
Upload it as `assets/images/logo.png`. Then in `assets/js/main.js`, follow the note just under `const LOGO`.

> **Tip:** if a change breaks something, open the file on GitHub, click **History**, and look at the earlier version. You can copy it back.

---

## 10. Before going live: checklist

- [ ] Real contact details, WhatsApp number and opening hours in `data.js`
- [ ] Real products, prices, stock and photos in the Staff dashboard
- [ ] DPO **live** details added (Step 7B), with one real test order done
- [ ] Delivery fee confirmed (secrets + `config.js`)
- [ ] Staff accounts created (Step 6)
- [ ] **Upgrade Supabase to the paid plan.** Free projects are paused after about a week with no activity, which would switch the shop off.
- [ ] **Set up custom email sending in Supabase** (Authentication → Emails → SMTP settings, for example using Resend). The built-in sender only sends a handful of emails per hour, which is fine for testing but not for real customers.
- [ ] Privacy policy and terms pages (the footer links currently go nowhere)
- [ ] Optional: your own domain (GitHub **Settings → Pages → Custom domain**). Then update `SITE_URL` and the Supabase **URL Configuration** to the new address.

---

## Security notes (for whoever maintains this)

- Prices and stock are always re-checked on the server (`create-order`). A customer can't change the price in their browser.
- An order is only marked paid after the server asks DPO directly (`verifyToken`) and the amount matches.
- Customers can only see their own orders. Only `is_staff` accounts can change products or order statuses, and nobody can make themselves staff.
- The DPO Company Token lives only in Supabase secrets, never in the website code.
