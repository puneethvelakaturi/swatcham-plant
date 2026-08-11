/* Runtime configuration.
   Left empty on purpose: with no database configured the app saves in the
   browser, so you can open index.html locally and it just works.

   GitHub Actions overwrites this file on every deploy using the repository
   variable SUPABASE_URL and the secret SUPABASE_ANON_KEY. To point your local
   copy at the database too, fill these in — but do not commit real values if
   the repository is public and requireAuth is false. */
window.SWATCHAM_CONFIG = {
  supabaseUrl: "",
  supabaseAnonKey: "",
  requireAuth: false
};
