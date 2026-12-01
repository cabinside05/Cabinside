/* CAB Market public configuration.
 * These two values are PUBLIC by design (Supabase publishable/anon key). Data safety comes from
 * Row Level Security in the database. NEVER put a service_role / secret key in this file. */
window.CAB_MARKET_CONFIG = {
  url: "https://cpboapknzavdelqwmpdz.supabase.co",
  key: "sb_publishable_Gm7bisPZr1MdobDfdXNtUA_lspcyzKs",
  bucket: "Cab market images",   // the existing Storage bucket (its real id contains spaces)
  maxImages: 6,
  maxImageBytes: 5 * 1024 * 1024
};
