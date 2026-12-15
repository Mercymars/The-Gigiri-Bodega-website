js
/* =========================================================
   THE GIGIRI BODEGA — CONNECTION SETTINGS
   Both values are SAFE to be public (they only allow what the
   security rules in setup.sql allow). NEVER paste the "secret" key here.
   ========================================================= */
const BODEGA_CONFIG = {
  supabaseUrl: "https://yiarivunylbfcawepstn.supabase.co",
  supabaseKey: "sb_publishable_imQiFTUjMLDOWmt5pB0KXw_IvF5AlBl",

  // Must match DELIVERY_FEE / FREE_DELIVERY_OVER in the create-order function secrets
  deliveryFee: 300,
  freeDeliveryOver: 5000,

  // Shop prices are shown WITHOUT VAT; this rate is added at checkout.
  // Must match VAT_RATE in the create-order function secrets (default 0.16).
  vatRate: 0.16
};
