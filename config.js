/*
 * SUPABASE CONFIG
 * ---------------------------------------------------------------
 * 1. Create a free project at https://supabase.com
 * 2. Run the SQL from README.md in the SQL editor.
 * 3. Paste the project URL and publishable (anon) key below.
 * 4. For protected voting, create an Invisible Cloudflare Turnstile widget
 *    and paste its SITE KEY into turnstileSiteKey. The SECRET key belongs
 *    only in Supabase Auth settings, never in this file.
 *
 * The publishable key and the Turnstile site key are public by design.
 * Access is controlled by RLS. Never use a secret/service_role key here.
 */

window.SITE_CONFIG = {
  supabaseUrl: "https://hhqgozekxocuwzblsspb.supabase.co",
  supabaseAnonKey: "sb_publishable_TJ2m9T_IQQ6FI1DWTcSb2g_sTUgmje9",
  turnstileSiteKey: "0x4AAAAAAGXwDQsK0LBTVgxz"
};