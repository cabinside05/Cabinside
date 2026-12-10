# CAB INSIDE — static site (GitHub Pages)

Pure HTML/CSS/JS. No build needed to host. Original brand files are in `assets/original/` (untouched); `assets/img/` holds web-optimised WebP copies.

## Edit before launch — `js/config.js`
- `whatsapp`: digits only with country code, e.g. `"213550123456"` (not provided yet).
- `instagram`, `tiktok`: full https URLs (not provided yet).
- `products[slug].status`: `"available"` or `"soldout"`.

## Texts / new pages
Edit `i18n_data.py` (EN/FR/AR) or `build.py`, then run `python3 build.py` to regenerate the HTML and `js/i18n-data.js`.

## Deploy on GitHub Pages
1. Create a GitHub repo and upload the contents of this folder to the repo root (`index.html` at the top level).
2. Repo → Settings → Pages → Source: "Deploy from a branch", Branch: `main`, folder `/ (root)` → Save.
3. Wait ~1 minute; the site is at `https://<user>.github.io/<repo>/`.
4. After the URL is known, make the `og:image` meta tags absolute (so link previews work).
