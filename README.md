# CAB INSIDE — Static Storefront (GitHub Pages)

Pure HTML/CSS/JS. No build step required. All files live in the root directory.

## Key files
- `config.js` — editable settings: `formEndpoint` (Formspree), `whatsapp`, `instagram`, `tiktok`, product `status`, `price`, and optional `max` quantity per order.
- `cart.js` — shopping cart drawer with:
  - Flat **250 DZD** delivery fee per entire order inside Batna wilaya (free pickup at Allées Ben Boulaïd).
  - **58-wilaya selector** shown automatically when shipping outside Batna.
  - **Buy** (`شراء`) + **Add to cart** (`أضف للسلة`) buttons with toast notification.
  - **Formspree** checkout directly inside the cart (with optional WhatsApp copy).
- `reserve.html` / `reserve.js` — standalone reservation form backed by Formspree.
- `style.css` — layout, RTL/LTR styles, and cart drawer styling.

## Deploy on GitHub Pages
1. Upload the contents of this folder to the repository root (`index.html` at top level).
2. Repo → Settings → Pages → Source: **Deploy from a branch**, Branch: `main`, folder `/ (root)` → Save.
3. Live site: `https://cabinside05.github.io/Cabinside/`.
