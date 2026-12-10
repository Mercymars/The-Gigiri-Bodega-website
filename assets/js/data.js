/* =========================================================
   THE GIGIRI BODEGA — SITE DATA
   ---------------------------------------------------------
   This is the ONE file you edit for everyday changes:
   contact details, products, prices and articles.
   No other file needs to change for these updates.
   ========================================================= */

const SITE = {
  name: "The Gigiri Bodega",

  // ---- Contact details (replace the [placeholders]) ----
  phone: "[Phone number to be confirmed]",          // e.g. "+254 712 345 678"
  email: "[Email address to be confirmed]",         // e.g. "hello@gigiribodega.co.ke"
  whatsapp: "",                                     // digits only, e.g. "254712345678"
  instagram: "",                                    // full link, e.g. "https://instagram.com/gigiribodega"
  facebook: "",
  linkedin: "",
  address: "Gigiri Courtyard Craft Center, Gigiri Lane, Nairobi, Kenya",
  hours: "[Opening hours to be added]",
  mapQuery: "Gigiri Courtyard Craft Center, Nairobi",

  // ---- Forms (free account at https://formspree.io) ----
  // Paste your Formspree form links here. Until then, forms fall back to WhatsApp.
  contactFormEndpoint: "",     // e.g. "https://formspree.io/f/abcdwxyz"
  eventsFormEndpoint: "",
  newsletterEndpoint: "",

  // ---- Shop settings ----
  currency: "KES",
  freeDeliveryOver: 5000
};

/* ---------------------------------------------------------
   PRODUCTS — STARTER LIST ONLY
   Once the shop is connected to Supabase (config.js), products,
   prices, stock and photos come from the STAFF DASHBOARD
   (admin.html) and this list is no longer used.
   category: spirits | wine | beer | mixers | non-alcoholic | gifts
   stock:    "in" | "low" | "out"
   badge:    "Bestseller" | "New" | "Gift idea" | "Low stock" | ""
   collect:  true if available for Click & Collect today
   featured: true to show on the Home page
   --------------------------------------------------------- */
const PRODUCTS = [
  { id: "don-julio-reposado", name: "Don Julio Reposado", type: "Tequila", category: "spirits", size: "750 ml", price: 9800, image: "assets/images/products/don-julio-reposado.jpg", badge: "Bestseller", stock: "in", collect: true, featured: true },
  { id: "hendricks-gin", name: "Hendrick's Gin", type: "Gin", category: "spirits", size: "700 ml", price: 6900, image: "assets/images/products/hendricks-gin.jpg", badge: "", stock: "in", collect: true, featured: true },
  { id: "haig-dimple-15", name: "Haig Dimple 15 Year Old", type: "Blended Scotch", category: "spirits", size: "700 ml", price: 7400, image: "assets/images/products/haig-dimple-15.jpg", badge: "New", stock: "in", collect: false, featured: false },
  { id: "louis-jadot-chardonnay", name: "Louis Jadot Bourgogne Chardonnay", type: "White Wine", category: "wine", size: "750 ml", price: 5400, image: "assets/images/products/louis-jadot-chardonnay.jpg", badge: "", stock: "in", collect: true, featured: false },
  { id: "johnnie-walker-black", name: "Johnnie Walker Black Label", type: "Blended Scotch", category: "spirits", size: "1 L", price: 6500, image: "assets/images/products/johnnie-walker-black.jpg", badge: "", stock: "in", collect: true, featured: true },
  { id: "corte-alle-mura-chianti", name: "Corte alle Mura Chianti", type: "Red Wine", category: "wine", size: "750 ml", price: 7500, image: "assets/images/products/corte-alle-mura-chianti.jpg", badge: "Gift idea", stock: "in", collect: true, featured: false },
  { id: "bordeaux-claret", name: "Bordeaux Claret", type: "Red Wine", category: "wine", size: "750 ml", price: 2900, image: "assets/images/products/bordeaux-claret.jpg", badge: "", stock: "in", collect: true, featured: false },
  { id: "aperol", name: "Aperol", type: "Aperitif", category: "spirits", size: "1 L", price: 3600, image: "assets/images/products/aperol.jpg", badge: "", stock: "in", collect: true, featured: true },
  { id: "amber-lager", name: "Amber Lager", type: "Beer", category: "beer", size: "500 ml", price: 450, image: "assets/images/products/amber-lager.jpg", badge: "Low stock", stock: "low", collect: true, featured: false },
  { id: "stockholms-branneri-gin", name: "Stockholms Bränneri Dry Gin", type: "Gin", category: "spirits", size: "500 ml", price: 4200, image: "assets/images/products/stockholms-branneri-gin.jpg", badge: "", stock: "in", collect: true, featured: false },
  { id: "cloudy-bay-sauvignon", name: "Cloudy Bay Sauvignon Blanc", type: "White Wine", category: "wine", size: "750 ml", price: 5400, image: "assets/images/products/cloudy-bay-sauvignon.jpg", badge: "", stock: "in", collect: true, featured: true },
  { id: "gift-box", name: "Bodega Gift Box", type: "Gift", category: "gifts", size: "1 box", price: 3500, image: "assets/images/products/gift-box.jpg", badge: "Gift idea", stock: "in", collect: true, featured: false }
];

const CATEGORIES = [
  { id: "spirits", name: "Spirits", image: "assets/images/categories/spirits.jpg", color: "#F2B705" },
  { id: "wine", name: "Wine", image: "assets/images/categories/wine.jpg", color: "#E7A6BD" },
  { id: "beer", name: "Beer & Ciders", image: "assets/images/categories/beer.jpg", color: "#C8692B" },
  { id: "mixers", name: "Mixers", image: "assets/images/categories/mixers.jpg", color: "#8DBE6A" },
  { id: "non-alcoholic", name: "Non-Alcoholic", image: "assets/images/categories/non-alcoholic.jpg", color: "#E4553A" },
  { id: "gifts", name: "Gifts & Accessories", image: "assets/images/categories/gifts.jpg", color: "#5B2A6E" }
];

/* ---------------------------------------------------------
   PRODUCT KNOWLEDGE ARTICLES
   url: the link to the full article (your blog/embed page).
   Leave "" until the article is published.
   topic: spirits | wine | beer | cocktails | non-alcoholic
   --------------------------------------------------------- */
const ARTICLES = [
  { id: "beginners-guide-whisky", title: "A Beginner's Guide to Whisky", topic: "spirits", excerpt: "Malt, grain, blends and age statements: the essentials to start exploring whisky with confidence.", image: "assets/images/articles/beginners-guide-whisky.jpg", featured: 1, url: "" },
  { id: "wine-styles", title: "Understanding Different Wine Styles", topic: "wine", excerpt: "Light or full-bodied, crisp or rich: a simple way to find the wine styles you enjoy most.", image: "assets/images/articles/wine-styles.jpg", featured: 2, url: "" },
  { id: "perfect-cocktail", title: "The Art of the Perfect Cocktail", topic: "cocktails", excerpt: "Balance, dilution and the right glass: what turns a good drink into a great one.", image: "assets/images/articles/perfect-cocktail.jpg", featured: 3, url: "" },
  { id: "single-malt-or-blend", title: "Single Malt or Blend? A Simple Guide", topic: "spirits", excerpt: "Two ways of making whisky, two very different characters. Here is how to tell them apart.", image: "assets/images/articles/single-malt-or-blend.jpg", url: "" },
  { id: "read-a-wine-label", title: "How to Read a Wine Label", topic: "wine", excerpt: "Region, grape and vintage: decoding the label helps you choose the right bottle.", image: "assets/images/articles/read-a-wine-label.jpg", url: "" },
  { id: "lager-ale-stout", title: "Lager, Ale and Stout Explained", topic: "beer", excerpt: "From crisp and golden to dark and roasted, a quick tour of the main beer styles.", image: "assets/images/articles/lager-ale-stout.jpg", url: "" },
  { id: "five-classics", title: "Five Classics Every Home Bar Should Know", topic: "cocktails", excerpt: "Timeless recipes that need only a few bottles and a little practice.", image: "assets/images/articles/five-classics.jpg", url: "" },
  { id: "zero-proof", title: "The Rise of Zero-Proof Drinks", topic: "non-alcoholic", excerpt: "Alcohol-free no longer means flavour-free. Why more people are choosing zero-proof.", image: "assets/images/articles/zero-proof.jpg", url: "" },
  { id: "serving-temperatures", title: "Serving Temperatures, Simply Explained", topic: "wine", excerpt: "Too warm or too cold can change everything. A simple guide to serving wine at its best.", image: "assets/images/articles/serving-temperatures.jpg", url: "" },
  { id: "gin-botanicals", title: "Gin Botanicals: What's in Your Glass?", topic: "spirits", excerpt: "Juniper, citrus, spice and flowers: how botanicals shape the gin you love.", image: "assets/images/articles/gin-botanicals.jpg", url: "" },
  { id: "craft-cider", title: "A Quick Guide to Cider", topic: "beer", excerpt: "Dry, sweet or somewhere in between: getting to know cider.", image: "assets/images/articles/craft-cider.jpg", url: "" }
];

const TOPICS = [
  { id: "spirits", name: "Spirits", image: "assets/images/knowledge/spirits.jpg" },
  { id: "wine", name: "Wine", image: "assets/images/knowledge/wine.jpg" },
  { id: "beer", name: "Beer & Ciders", image: "assets/images/knowledge/beer.jpg" },
  { id: "cocktails", name: "Mixers & Cocktails", image: "assets/images/knowledge/cocktails.jpg" },
  { id: "non-alcoholic", name: "Non-Alcoholic Beverages", image: "assets/images/knowledge/non-alcoholic.jpg" }
];
