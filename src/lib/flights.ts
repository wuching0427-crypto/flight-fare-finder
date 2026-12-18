// 前端示範資料：依「出發地＋目的地＋日期」產生固定不變的假航班。
// 之後接上真正的資料來源時，只要換掉 searchFlights 即可。

export type City = {
  code: string;
  name: string;
  airport: string;
  lat: number;
  lon: number;
  tz: number;
};

export const CITIES: City[] = [
  { code: "TPE", name: "台北", airport: "桃園國際機場", lat: 25.08, lon: 121.23, tz: 8 },
  { code: "NRT", name: "東京", airport: "成田國際機場", lat: 35.77, lon: 140.39, tz: 9 },
  { code: "KIX", name: "大阪", airport: "關西國際機場", lat: 34.43, lon: 135.24, tz: 9 },
  { code: "ICN", name: "首爾", airport: "仁川國際機場", lat: 37.46, lon: 126.44, tz: 9 },
  { code: "HKG", name: "香港", airport: "香港國際機場", lat: 22.31, lon: 113.91, tz: 8 },
  { code: "BKK", name: "曼谷", airport: "蘇凡納布機場", lat: 13.69, lon: 100.75, tz: 7 },
  { code: "SIN", name: "新加坡", airport: "樟宜機場", lat: 1.36, lon: 103.99, tz: 8 },
  { code: "FUK", name: "福岡", airport: "福岡機場", lat: 33.59, lon: 130.45, tz: 9 },
  { code: "OKA", name: "沖繩", airport: "那霸機場", lat: 26.2, lon: 127.65, tz: 9 },
  { code: "KUL", name: "吉隆坡", airport: "吉隆坡國際機場", lat: 2.74, lon: 101.7, tz: 8 },
];

export function getCity(code: string | undefined): City | undefined {
  return CITIES.find((c) => c.code === code);
}

type Airline = { code: string; name: string; factor: number; hubs: string[] };

const JAPAN = ["NRT", "KIX", "FUK", "OKA"];

const AIRLINES: Airline[] = [
  { code: "CI", name: "中華航空", factor: 1.1, hubs: ["TPE"] },
  { code: "BR", name: "長榮航空", factor: 1.15, hubs: ["TPE"] },
  { code: "JX", name: "星宇航空", factor: 1.2, hubs: ["TPE"] },
  { code: "IT", name: "台灣虎航", factor: 0.7, hubs: ["TPE"] },
  { code: "JL", name: "日本航空", factor: 1.25, hubs: JAPAN },
  { code: "NH", name: "全日空", factor: 1.25, hubs: JAPAN },
  { code: "MM", name: "樂桃航空", factor: 0.65, hubs: JAPAN },
  { code: "KE", name: "大韓航空", factor: 1.15, hubs: ["ICN"] },
  { code: "OZ", name: "韓亞航空", factor: 1.1, hubs: ["ICN"] },
  { code: "CX", name: "國泰航空", factor: 1.2, hubs: ["HKG"] },
  { code: "UO", name: "香港快運", factor: 0.7, hubs: ["HKG"] },
  { code: "TG", name: "泰國航空", factor: 1.1, hubs: ["BKK"] },
  { code: "SQ", name: "新加坡航空", factor: 1.3, hubs: ["SIN"] },
  { code: "TR", name: "酷航", factor: 0.7, hubs: ["SIN"] },
  { code: "MH", name: "馬來西亞航空", factor: 1.0, hubs: ["KUL"] },
  { code: "AK", name: "亞洲航空", factor: 0.6, hubs: ["KUL", "BKK"] },
];

export type Flight = {
  id: string;
  airline: string;
  airlineCode: string;
  flightNo: string;
  /** 起飛時間（出發地當地時間，從 00:00 起算的分鐘數） */
  departMinutes: number;
  /** 抵達時間（目的地當地時間，可能超過 1440 代表隔日） */
  arriveMinutes: number;
  durationMinutes: number;
  stops: number;
  stopCities: string[];
  /** 每人票價（新台幣） */
  price: number;
};

export type SortKey = "price" | "depart" | "duration";

export const SORT_OPTIONS: { key: SortKey; label: string }[] = [
  { key: "price", label: "價格最低" },
  { key: "depart", label: "最早起飛" },
  { key: "duration", label: "飛行最短" },
];

export function isSortKey(v: unknown): v is SortKey {
  return v === "price" || v === "depart" || v === "duration";
}

function hashString(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function mulberry32(seed: number) {
  let a = seed;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function distanceKm(a: City, b: City): number {
  const rad = (d: number) => (d * Math.PI) / 180;
  const dLat = rad(b.lat - a.lat);
  const dLon = rad(b.lon - a.lon);
  const h =
    Math.sin(dLat / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(dLon / 2) ** 2;
  return 6371 * 2 * Math.asin(Math.sqrt(h));
}

const roundTo = (n: number, step: number) => Math.round(n / step) * step;

/** date 格式為 yyyy-MM-dd */
export function searchFlights(fromCode: string, toCode: string, date: string): Flight[] {
  const from = getCity(fromCode);
  const to = getCity(toCode);
  if (!from || !to || from.code === to.code) return [];

  const rand = mulberry32(hashString(`${from.code}-${to.code}-${date}`));
  const pick = <T,>(list: T[]): T => list[Math.floor(rand() * list.length)] as T;

  const dist = distanceKm(from, to);
  const nonstopDuration = roundTo((dist / 780) * 60 + 35, 5);
  const basePrice = 1800 + dist * 2.4;

  const [y, m, d] = date.split("-").map(Number);
  const weekday = new Date(Date.UTC(y ?? 2026, (m ?? 1) - 1, d ?? 1)).getUTCDay();
  const weekendBump = weekday === 0 || weekday === 5 || weekday === 6 ? 1.12 : 1;

  const local = AIRLINES.filter((a) => a.hubs.includes(from.code) || a.hubs.includes(to.code));
  const pool = local.length >= 3 ? local : AIRLINES;
  const others = CITIES.filter((c) => c.code !== from.code && c.code !== to.code);

  const count = 9 + Math.floor(rand() * 4);
  const flights: Flight[] = [];

  for (let i = 0; i < count; i++) {
    const airline = pick(pool);
    const r = rand();
    const stops = r < 0.6 ? 0 : r < 0.9 ? 1 : 2;

    let duration = nonstopDuration;
    let price = basePrice * airline.factor * (0.85 + rand() * 0.4) * weekendBump;
    const stopCities: string[] = [];

    if (stops >= 1) {
      const first = pick(others);
      stopCities.push(first.name);
      duration = roundTo(nonstopDuration * 1.3 + 150 + rand() * 150, 5);
      price *= 0.8;
      if (stops === 2) {
        const second = pick(others.filter((c) => c.code !== first.code));
        stopCities.push(second.name);
        duration = roundTo(duration + 210 + rand() * 180, 5);
        price *= 0.85;
      }
    }

    const departMinutes = roundTo(6 * 60 + rand() * 16.5 * 60, 5);
    const arriveMinutes = departMinutes + duration + (to.tz - from.tz) * 60;

    flights.push({
      id: `${airline.code}-${i}`,
      airline: airline.name,
      airlineCode: airline.code,
      flightNo: `${airline.code}${100 + Math.floor(rand() * 800)}`,
      departMinutes,
      arriveMinutes,
      durationMinutes: duration,
      stops,
      stopCities,
      price: roundTo(price, 10),
    });
  }

  return flights;
}

export function sortFlights(flights: Flight[], sort: SortKey): Flight[] {
  const key: Record<SortKey, (f: Flight) => number> = {
    price: (f) => f.price,
    depart: (f) => f.departMinutes,
    duration: (f) => f.durationMinutes,
  };
  const get = key[sort];
  return [...flights].sort((a, b) => get(a) - get(b) || a.price - b.price);
}

export function formatClock(minutes: number): string {
  const m = ((minutes % 1440) + 1440) % 1440;
  const hh = String(Math.floor(m / 60)).padStart(2, "0");
  const mm = String(m % 60).padStart(2, "0");
  return `${hh}:${mm}`;
}

/** 抵達日相對出發日的天數差（+1 表示隔日抵達） */
export function dayOffset(minutes: number): number {
  return Math.floor(minutes / 1440);
}

export function formatDuration(minutes: number): string {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return m === 0 ? `${h} 小時` : `${h} 小時 ${m} 分`;
}

export function formatPrice(n: number): string {
  return `NT$ ${n.toLocaleString("en-US")}`;
}

export function stopsLabel(stops: number): string {
  return stops === 0 ? "直飛" : `轉機 ${stops} 次`;
}
