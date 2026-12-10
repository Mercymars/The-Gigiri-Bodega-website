/* =========================================================
   THE GIGIRI BODEGA — CONNECTION SETTINGS
   Paste the two values from Supabase → Project Settings → API Keys.
   Both are SAFE to be public (they only allow what the security
   rules in setup.sql allow). NEVER paste the "secret" key here.
   ========================================================= */
const BODEGA_CONFIG = {
  supabaseUrl: "",            // e.g. "https://abcdefghijk.supabase.co"
  supabaseKey: "",            // the PUBLISHABLE key, starts with "sb_publishable_" (or the legacy "anon" key)

  // Must match DELIVERY_FEE / FREE_DELIVERY_OVER in the create-order function secrets
  deliveryFee: 300,
  freeDeliveryOver: 5000
};
