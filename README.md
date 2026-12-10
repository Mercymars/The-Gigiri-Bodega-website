# The Gigiri Bodega Website

A 7-page website for The Gigiri Bodega, built in plain HTML, CSS and JavaScript.
It needs no database and no build step, so it can run on GitHub Pages for free and move to any other host later without a redesign.

**Pages:** Home · Shop · Hospitality · Events · Product Knowledge · About · Contact

---

## 1. What's in the folder

```
gigiri-bodega/
├── index.html               Home
├── shop.html                Shop (filters, sorting, cart)
├── hospitality.html         The four spaces
├── events.html              Event services + enquiry form
├── product-knowledge.html   Articles library
├── about.html               Our story, logo meaning, values
├── contact.html             Contact form, details, map
├── assets/
│   ├── css/style.css        All styling (brand colours at the top)
│   ├── js/data.js           ← EDIT THIS: contact details, products, prices, articles
│   ├── js/main.js           Header, footer, cart, forms (no need to edit)
│   └── images/              Placeholder images, to be replaced with real photos
└── README.md                This guide
```

---

## 2. Put the website on GitHub (no coding tools needed)

### Step 1: Create a GitHub account
Go to **https://github.com** and sign up (free). Choose a username such as `gigiribodega`.

### Step 2: Create a repository
1. Click the **+** at the top right, then **New repository**.
2. Repository name: `gigiri-bodega`
3. Set it to **Public** (free GitHub Pages hosting needs a public repository).
4. Tick **Add a README file**.
5. Click **Create repository**.

### Step 3: Upload the files
1. Unzip `gigiri-bodega.zip` on your computer.
2. In your new repository, click **Add file → Upload files**.
3. Open the unzipped `gigiri-bodega` folder, select **everything inside it** (the `.html` files, the `assets` folder and `README.md`), and drag it into the upload area.
   - Drag the *contents* of the folder, not the folder itself, so that `index.html` sits at the top level of the repository.
   - Use Chrome or Edge, which keep the folder structure when you drag folders in.
4. Write a short message, e.g. `First version of the website`, and click **Commit changes**.
5. When GitHub asks whether to replace the existing README, say yes.

### Step 4: Turn on GitHub Pages (makes the site live)
1. In the repository, go to **Settings → Pages** (left menu).
2. Under **Build and deployment → Source**, choose **Deploy from a branch**.
3. Branch: **main**, folder: **/ (root)**, then click **Save**.
4. Wait 1–2 minutes and refresh. A link appears at the top:
   `https://YOUR-USERNAME.github.io/gigiri-bodega/`

That link is the live website.

### Step 5 (optional): Use your own domain, e.g. www.gigiribodega.co.ke
1. In **Settings → Pages → Custom domain**, type the domain and click **Save**.
2. At your domain provider, add a **CNAME** record:
   `www` → `YOUR-USERNAME.github.io`
3. For the bare domain (`gigiribodega.co.ke`), add four **A** records pointing to:
   `185.199.108.153`, `185.199.109.153`, `185.199.110.153`, `185.199.111.153`
4. Back on GitHub, tick **Enforce HTTPS** once it becomes available. This can take up to 24 hours.

---

## 3. Make changes later

Every change follows the same pattern: open the file on GitHub, click the **pencil icon (Edit)**, make the change and click **Commit changes**. The live site updates in about a minute.

### Contact details, WhatsApp, social links
Open `assets/js/data.js` and fill in the `SITE` section at the top:

```js
phone: "+254 712 345 678",
email: "hello@gigiribodega.co.ke",
whatsapp: "254712345678",      // digits only, no + or spaces
instagram: "https://instagram.com/gigiribodega",
hours: "Mon–Sun, 10:00 – 23:00",
```
These update automatically on every page (footer, contact page, WhatsApp buttons).

### Add or change a product
In `data.js`, find `PRODUCTS` and copy one line, then change the details:

```js
{ id: "tanqueray-gin", name: "Tanqueray London Dry Gin", type: "Gin", category: "spirits",
  size: "750 ml", price: 4800, image: "assets/images/products/tanqueray-gin.jpg",
  badge: "", stock: "in", collect: true, featured: false },
```
- `category`: `spirits`, `wine`, `beer`, `mixers`, `non-alcoholic` or `gifts`
- `stock`: `in`, `low` or `out`
- `featured: true` shows it on the Home page
- Make sure each line ends with a comma.

Then upload the bottle photo to `assets/images/products/` with the same file name.

### Add an article (Product Knowledge)
In `data.js`, find `ARTICLES` and add a line the same way. Put the link to the full article in `url`. While `url` is empty, the "Read Article" button shows as "coming soon".

### Replace the placeholder images
Every placeholder image shows its own file path (e.g. *Replace: hospitality/gardens.jpg*).
1. Rename your real photo to **exactly** that name (lower case, `.jpg`).
2. On GitHub, open that folder (e.g. `assets/images/hospitality`), click **Add file → Upload files**, drop the photo in and commit. It replaces the placeholder.

Tips: product photos work best portrait (4:5) on a white or light background; keep each image under about 400 KB (use https://squoosh.app to shrink them).

### Use the real logo
Upload the logo as `assets/images/logo.png`, then in `assets/js/main.js` follow the comment under `const LOGO` (one line to swap). Upload a small square version as `assets/images/favicon.png` for the browser tab icon.

---

## 4. Connect the forms (so enquiries reach your email)

GitHub Pages can't send emails by itself, so the forms use **Formspree** (free for up to 50 submissions a month).

1. Sign up at **https://formspree.io** with the email that should receive enquiries.
2. Create three forms: *Contact*, *Events* and *Newsletter*. Each gives you a link like `https://formspree.io/f/abcdwxyz`.
3. Paste them into `data.js`:
   ```js
   contactFormEndpoint: "https://formspree.io/f/xxxx",
   eventsFormEndpoint:  "https://formspree.io/f/yyyy",
   newsletterEndpoint:  "https://formspree.io/f/zzzz",
   ```
Until this is done, the forms open WhatsApp with the message filled in (once the WhatsApp number is set), so no enquiry is lost.

---

## 5. How the shop works today, and next step

- Visitors browse, filter, add to cart and choose **Delivery** or **Click & Collect**.
- **Order on WhatsApp** sends the full order (items, quantities, total) to the Bodega WhatsApp number.
- Stock and prices are edited by hand in `data.js`.

**To take card/M-Pesa payments and deduct stock automatically**, the shop needs to be linked to a store system (Odoo eCommerce or Shopify). The design and every other page stay the same; only the "Add to cart" and checkout buttons get pointed at the store. That can be the next phase.

---

## 6. Already built in

- Mobile-friendly on phones, tablets and desktop
- 18+ age check on first visit, and responsible-drinking notices
- Search, category filters, price filters and sorting in the shop
- Cart saved in the visitor's browser, with free-delivery progress (over KES 5,000)
- Google Map and "Get Directions" for Gigiri Courtyard Craft Center
- Page titles and descriptions set for Google search
