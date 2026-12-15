/* =========================================================
   THE GIGIRI BODEGA — SITE DATA
   ---------------------------------------------------------
   This is the ONE file you edit for everyday changes:
   contact details, products, prices and articles.
   No other file needs to change for these updates.
   ========================================================= */

const SITE = {
  name: "The Gigiri Bodega",

  // ---- Contact details ----
  phone: "+254 113 112 158",
  email: "gigiribodega@gmail.com",
  whatsapp: "254113112158",                         // digits only
  instagram: "",                                    // full link, e.g. "https://instagram.com/gigiribodega"
  facebook: "",
  linkedin: "",
  address: "Gigiri Courtyard Craft Center, Gigiri Lane, Nairobi, Kenya",
  hours: "To be confirmed",
  mapQuery: "The Gigiri Bodega, Gigiri Courtyard Craft Center, Nairobi",

  // ---- Forms (free account at https://formspree.io) ----
  // Paste your Formspree form links here. Until then, forms fall back to WhatsApp.
  contactFormEndpoint: "",
  eventsFormEndpoint: "",
  newsletterEndpoint: "",

  // ---- Shop settings ----
  currency: "KSh",
  freeDeliveryOver: 5000,
  productsPerPage: 20
};

/* ---------------------------------------------------------
   STARTER PRODUCTS — used only until the shop is connected to
   Supabase. After that, products come from the Staff dashboard
   (where you can also import your whole Odoo product list).
   category: one or more categories, separated by commas,
             e.g. "Spirits, Spirits / Gin"
   --------------------------------------------------------- */
const PRODUCTS = [
  { id: "4th-street-1-litre", name: "4TH STREET 1 LITRE", category: "Wine", price: 2155.17, image: "assets/images/products/4th-street-1-litre.jpg", stock: "in", featured: true },
  { id: "hendricks-gin-750ml", name: "Hendrick's Gin - 750ml", category: "Spirits, Spirits / Gin", price: 9310.34, image: "assets/images/products/hendricks-gin-750ml.jpg", stock: "in", featured: true },
  { id: "beefeater-london-dry-gin-750ml", name: "Beefeater London Dry Gin - 750ml", category: "Spirits, Spirits / Gin", price: 3879.31, image: "assets/images/products/beefeater-london-dry-gin-750ml.jpg", stock: "in", featured: true },
  { id: "4th-street-sweet-white-750ml", name: "4th Street Sweet White Wine - 750ml", category: "Wine", price: 1896.55, image: "assets/images/products/4th-street-sweet-white-750ml.jpg", stock: "in", featured: true },
  { id: "4th-street-sweet-red-750ml", name: "4th Street Sweet Red - 750ml", category: "Wine", price: 2155.17, image: "assets/images/products/4th-street-sweet-red-750ml.jpg", stock: "in", featured: true },
  { id: "manyatta-pineapple-mint-cider-330ml", name: "Manyatta Pineapple & Mint Cider Can - 330ml", category: "Beer & Ciders", price: 344.83, image: "assets/images/products/manyatta-pineapple-mint-cider-330ml.jpg", stock: "in" },
  { id: "smirnoff-pineapple-punch-330ml", name: "Smirnoff Pineapple Punch - 330ml", category: "Ready-to-Drink", price: 344.83, image: "assets/images/products/smirnoff-pineapple-punch-330ml.jpg", stock: "in" },
  { id: "smirnoff-guarana-330ml", name: "Smirnoff Guarana - 330ml", category: "Ready-to-Drink", price: 344.83, image: "assets/images/products/smirnoff-guarana-330ml.jpg", stock: "in" },
  { id: "tusker-malt-can-500ml", name: "Tusker Malt Can - 500ml", category: "Beer & Ciders", price: 387.93, image: "assets/images/products/tusker-malt-can-500ml.jpg", stock: "in" },
  { id: "poison-rouge-red-wine-750ml", name: "Poison Rouge Red Wine - 750ml", category: "Wine", price: 9913.79, image: "", stock: "in" },
  { id: "charlies-semi-sweet-red-750ml", name: "Charlie's Semi-Sweet Red Wine - 750ml", category: "Wine", price: 3965.52, image: "", stock: "in" },
  { id: "charlies-medium-dry-wine-750ml", name: "CHARLIE'S MEDIUM DRY WINE 750ML", category: "Wine", price: 2327.59, image: "", stock: "in" },
  { id: "charlies-medium-dry-white-750ml", name: "Charlie's Medium Dry White Wine - 750ml", category: "Wine", price: 4137.93, image: "", stock: "in" },
  { id: "don-julio-anejo-700ml", name: "Don Julio Añejo Tequila - 700ml", category: "Spirits, Spirits / Tequila", price: 14224.14, image: "", stock: "in" }
];

/* Home page "Shop by Category" tiles (filter = the shop category it opens) */
const HOME_CATEGORIES = [
  { name: "Whisky", filter: "Spirits / Whiskey", image: "assets/images/categories/whisky.jpg" },
  { name: "Tequila", filter: "Spirits / Tequila", image: "assets/images/categories/tequila.jpg" },
  { name: "Wine", filter: "Wine", image: "assets/images/categories/wine.jpg" },
  { name: "Beer & Ciders", filter: "Beer & Ciders", image: "assets/images/categories/beer.jpg" },
  { name: "Cocktails", filter: "Ready-to-Drink", image: "assets/images/categories/cocktails.jpg" },
  { name: "Rum", filter: "Spirits / Rum", image: "assets/images/categories/rum.jpg" },
  { name: "Non-Alcoholic", filter: "Non-Alcoholic", image: "assets/images/categories/non-alcoholic.jpg" },
  { name: "Gifts & Accessories", filter: "Gifts & Accessories", image: "assets/images/categories/gifts.jpg" }
];

/* Shop page tiles across the top */
const SHOP_TILES = [
  { name: "Spirits", filter: "Spirits", image: "assets/images/categories/whisky.jpg" },
  { name: "Tequila", filter: "Spirits / Tequila", image: "assets/images/categories/tequila.jpg" },
  { name: "Rum", filter: "Spirits / Rum", image: "assets/images/categories/rum.jpg" },
  { name: "Beers & Ciders", filter: "Beer & Ciders", image: "assets/images/categories/beer.jpg" },
  { name: "Wine", filter: "Wine", image: "assets/images/categories/wine.jpg" },
  { name: "Non - Alcoholic", filter: "Non-Alcoholic", image: "assets/images/categories/non-alcoholic.jpg" }
];

/* Shop sidebar category list, in this order (any other categories found on products are added after) */
const SHOP_CATEGORIES = [
  "Spirits", "Mixers", "Featured", "Wine", "Beer & Ciders", "Non-Alcoholic", "Gifts & Accessories",
  "Liqueurs", "Craft Beer", "Jaba Juice", "Tobacco & Nicotine", "Spirits / Vodka", "Spirits / Tequila",
  "Spirits / Rum", "Spirits / Whiskey", "Spirits / Brandy & Cognac", "Spirits / Gin",
  "Snacks & Confectionery", "Ready-to-Drink", "Vapes & Shisha"
];

/* Footer "Shop" links */
const CATEGORIES = [
  { id: "Spirits", name: "Spirits" }, { id: "Wine", name: "Wine" }, { id: "Beer & Ciders", name: "Beer & Ciders" },
  { id: "Mixers", name: "Mixers" }, { id: "Non-Alcoholic", name: "Non-Alcoholic" }, { id: "Gifts & Accessories", name: "Gifts & Accessories" }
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
  { id: "serving-temperatures", title: "Serving Temperatures, Simply Explained", topic: "wine", excerpt: "Too warm or too cold can change everything. A simple guide to serving wine at its best.", image: "assets/images/articles/serving-temperatures.jpg", url: "" }
];

const TOPICS = [
  { id: "spirits", name: "Spirits", image: "assets/images/knowledge/spirits.jpg" },
  { id: "wine", name: "Wine", image: "assets/images/knowledge/wine.jpg" },
  { id: "beer", name: "Beer & Ciders", image: "assets/images/knowledge/beer.jpg" },
  { id: "cocktails", name: "Mixers & Cocktails", image: "assets/images/knowledge/cocktails.jpg" },
  { id: "non-alcoholic", name: "Non-Alcoholic Beverages", image: "assets/images/knowledge/non-alcoholic.jpg" }
];
