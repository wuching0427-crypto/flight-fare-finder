import { createClient } from "@supabase/supabase-js";

// Supabase is AUTH ONLY in this project (sign up / sign in / sign out via auth.users).
// No app data lives here — subscriptions go to DynamoDB on AWS from M1 on.
// Only the browser-safe publishable key belongs in the front-end; never the service-role key.
const url = import.meta.env["VITE_SUPABASE_URL"];
const publishableKey = import.meta.env["VITE_SUPABASE_PUBLISHABLE_KEY"];

if (!url || !publishableKey) {
  throw new Error(
    "Missing VITE_SUPABASE_URL / VITE_SUPABASE_PUBLISHABLE_KEY. Set them in .env (local) and in Vercel → Settings → Environment Variables.",
  );
}

export const supabase = createClient(url, publishableKey, {
  auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true },
});
