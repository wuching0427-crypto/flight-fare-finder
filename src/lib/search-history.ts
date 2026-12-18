import { supabase } from "@/lib/supabase";
import { getCity } from "@/lib/flights";

// 搜尋紀錄存在 Supabase 的 public.search_history 資料表。
// 寫入失敗不影響查詢結果，只是熱門航線不會更新。

export type PopularRoute = { from: string; to: string; count: number };

export async function logSearch(values: {
  from: string;
  to: string;
  date: string;
  pax: number;
}): Promise<void> {
  const { error } = await supabase.from("search_history").insert({
    from_code: values.from,
    to_code: values.to,
    travel_date: values.date,
    pax: values.pax,
  });
  if (error) console.warn("[search_history] insert failed:", error.message);
}

export async function fetchPopularRoutes(limit = 5): Promise<PopularRoute[]> {
  const { data, error } = await supabase
    .from("search_history")
    .select("from_code,to_code")
    .order("created_at", { ascending: false })
    .limit(500);
  if (error) {
    console.warn("[search_history] select failed:", error.message);
    return [];
  }
  return rankRoutes(data ?? [], limit);
}

export function rankRoutes(
  rows: { from_code: string; to_code: string }[],
  limit: number,
): PopularRoute[] {
  const counts = new Map<string, PopularRoute>();
  for (const r of rows) {
    if (!getCity(r.from_code) || !getCity(r.to_code) || r.from_code === r.to_code) continue;
    const key = `${r.from_code}-${r.to_code}`;
    const cur = counts.get(key) ?? { from: r.from_code, to: r.to_code, count: 0 };
    cur.count += 1;
    counts.set(key, cur);
  }
  return [...counts.values()].sort((a, b) => b.count - a.count).slice(0, limit);
}
