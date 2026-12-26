/* CAB INSIDE — Storefront Configuration (v10)
   Edit settings below without any build step.
   - whatsapp: international digits only, no "+" or spaces.
   - instagram / tiktok: full https URLs (empty = hidden / pending).
   - products[slug].status: "available" | "low" | "soldout".
   - products[slug].label: optional i18n key overriding the status badge text (e.g. "status.vlow").
   - products[slug].price: numeric value in DZD.
   - products[slug].max: optional max quantity per order (omit for unlimited). */
window.CAB_CONFIG = {
  storeName: "CAB INSIDE",
  siteUrl: "https://cabinside05.github.io/Cabinside/",
  formEndpoint: "https://formspree.io/f/mvkrzwbk",
  whatsapp: "213669819394",
  phoneDisplay: "0669 81 93 94",
  instagram: "https://www.instagram.com/cab.inside?evlk=NTl3cWd5ZThxdGhh",
  tiktok: "https://www.tiktok.com/@cab.inside?_r=1&_t=ZS-9C69n12kv7l",
  deliveryFeeBatna: 250,
  orderPrefix: "CAB",
  products: {
    "old-school-casual-scarf": { status: "low", label: "status.vlow", price: 1500 },
    "double-sided-scarf": { status: "low", price: 1500 },
    "1932-cab-cap": { status: "low", price: 2000 },
    "les-doyens-des-aures": { status: "soldout" }
  }
};
