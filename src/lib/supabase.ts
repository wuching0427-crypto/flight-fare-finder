import { createClient } from "@supabase/supabase-js";

// Supabase 專案：flight-fare-finder（https://supabase.com/dashboard/project/ausdorumngxnyzhjodgw）
// publishable key 本來就是公開給瀏覽器用的，資料表靠 RLS 保護。
// 部署時可用 VITE_SUPABASE_URL / VITE_SUPABASE_PUBLISHABLE_KEY 覆蓋。
const SUPABASE_URL =
  import.meta.env["VITE_SUPABASE_URL"] || "https://ausdorumngxnyzhjodgw.supabase.co";
const SUPABASE_PUBLISHABLE_KEY =
  import.meta.env["VITE_SUPABASE_PUBLISHABLE_KEY"] || "sb_publishable_IZi0p3M3oK2uTPF83sD2qQ_2MQP4pZZ";

export const supabase = createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, {
  auth: { persistSession: false, autoRefreshToken: false },
});
