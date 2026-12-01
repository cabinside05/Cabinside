# CAB Market — deployment notes

## Files
index.html (original + 5 additive edits), config.js, cabapi.js, market.js, market.css, admin.html, admin.js.
Upload them all to the same folder of your GitHub Pages site (index.html and admin.html side by side).

## Configuration (config.js — public values only)
- `url`  : https://cpboapknzavdelqwmpdz.supabase.co
- `key`  : the publishable key (sb_publishable_...). Public by design; protected by RLS.
- `bucket`: "Cab market images"  (the existing bucket's real id)
Never put service_role / secret keys / DB password in any site file.

## First administrator (one-time, done by you in Supabase)
1. Open the site → السوق → "دخول / حساب جديد" and create your account.
2. Supabase Dashboard → SQL Editor:
   `insert into public.admin_users(user_id) select id from auth.users where email = 'YOUR_EMAIL';`
3. Open /admin.html and sign in. Admin rights live only in the `admin_users` table, which the API cannot read or write.

## Supabase Auth settings to check (Dashboard → Authentication)
- Site URL / Redirect URLs: your GitHub Pages URL (https://cabinside05.github.io/Cabinside/).
- Email confirmation: on = safer but the built-in mailer is rate-limited (a few emails/hour on the free tier);
  configure a custom SMTP before a big launch, or turn confirmation off for a soft launch.
