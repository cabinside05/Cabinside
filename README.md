# CAB INSIDE — Static Storefront (v10)

Pure HTML/CSS/JS static storefront for GitHub Pages (`https://cabinside05.github.io/Cabinside/`). No build step required.

## What's New in v10
- **Refactored Design System (`style.css`)**: Token-based, zero conflicting legacy overrides, crisp inline SVG cart button with numeric badge, logical RTL/LTR properties, animated slide-in cart drawer, compact editorial Hero keeping drops visible immediately.
- **69 Algerian Wilayas (2026 Official Law 26-06 / Decree 26-206)**: Grouped `<optgroup>` selector in `cart.js` covering Historic 01–58 and New 2026 Wilayas 59–69 (including `60 - بريكة / Barika (باتنة 05)`).
- **Baymard-Standard Checkout CRO (`cart.js`)**:
  - Adaptive inline validation on blur & submit (distinguishes empty phone, incomplete digits, and invalid Algerian prefix).
  - Auto-generated **Order Reference ID** (`CAB-XXXX`) included in Formspree payload, WhatsApp copy, and saved `localStorage` recent-order receipt.
  - Non-intrusive 1-tap cross-sell available in both Cart and Buy Now modes (`250 DZD` flat per order inside Batna).
- **Interactive Review Carousel Lightbox (`main.js`)**: Prev/Next buttons, touch swipe left/right, ArrowLeft/ArrowRight/Escape, live counter (`1 / 8`), focus restoration.
- **Performance & Assets**: Header/footer switched from `cab-inside-logo-r.png` (155 KB) to `cab-inside-logo-r.webp` (30 KB), `loading="lazy"` added to all review screenshots, `fetchpriority="high"` on product hero images.
- **SEO & PWA**: Full `Product` + `BreadcrumbList` JSON-LD on all 4 PDPs, `ClothingStore` + `FAQPage` JSON-LD on `index.html`, `canonical` links, `robots.txt`, `sitemap.xml`, and `manifest.webmanifest`.
- **Populated Insiders Wall (`insiders.html`)**: Live gallery featuring the 8 real customer photos with carousel lightbox.
- **Unified Product Pages**: Interactive gallery on `product-old-school-casual-scarf.html`, dynamic `label: "status.vlow"` support in `main.js`, distinct non-duplicated FAQ answers, and symmetric related products across every PDP.

## Key Files
- `config.js` — editable settings (`formEndpoint`, `whatsapp`, `instagram`, `tiktok`, `deliveryFeeBatna`, `orderPrefix`, product `status`, `label`, `price`, optional `max`).
- `i18n-data.js` — clean single-object AR / FR / EN translations.
- `main.js` — language switching, config-driven badges/prices, mobile menu, gallery sync, carousel lightbox.
- `cart.js` — shopping cart drawer, 69-wilaya selector, adaptive validation, Formspree + WhatsApp checkout.
- `style.css` — unified v10 design system.

## Deploy on GitHub Pages
1. Upload the contents of this folder to the repository root (`index.html` at top level).
2. Repo → Settings → Pages → Source: **Deploy from a branch**, Branch: `main`, folder `/ (root)` → Save.
