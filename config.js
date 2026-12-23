/* CAB INSIDE — editable settings. No rebuild needed.
   whatsapp: international digits only, no "+" or spaces. instagram / tiktok: full https URLs (empty = "Link coming soon").
   products[slug].status: "available" | "low" | "soldout"; price in the currency shown by the "cur" text (DA). */
window.CAB_CONFIG = {
  formEndpoint: "https://formspree.io/f/mvkrzwbk",
  whatsapp: "213669819394",
  instagram: "https://www.instagram.com/cab.inside?evlk=NTl3cWd5ZThxdGhh",
  tiktok: "https://www.tiktok.com/@cab.inside?_r=1&_t=ZS-9C69n12kv7l",
  products: {
    "old-school-casual-scarf": { status: "low", label: "status.vlow", price: 1500, max: 1 },
    "double-sided-scarf": { status: "low", price: 1500 },
    "1932-cab-cap": { status: "low", price: 2000 },
    "les-doyens-des-aures": { status: "soldout" }
  }
};
