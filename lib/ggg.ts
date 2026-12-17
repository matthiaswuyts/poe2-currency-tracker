import "server-only";
import { unstable_cache } from "next/cache";
import names from "@/data/items.json";
import { compact, type Market } from "./market";

const BASE = process.env.GGG_CDN_BASE ?? "https://web.poecdn.com";
const HOUR = 3600;

export const itemName = (id: string): string | undefined => (names as Record<string, string>)[id];

const idsByName = new Map<string, string[]>();
for (const [id, name] of Object.entries(names)) {
  idsByName.set(name, [...(idsByName.get(name) ?? []), id]);
}
export const itemIds = (name: string): string[] => idsByName.get(name) ?? [];

async function fetchHour(hour: number): Promise<Market[]> {
  const res = await fetch(`${BASE}/api/currency-exchange/poe2/${hour}`, {
    cache: "no-store",
    headers: {
      "User-Agent":
        "poe2-currency-tracker/0.2 (contact: github.com/matthiaswuyts/poe2-currency-tracker)",
    },
    signal: AbortSignal.timeout(20_000),
  });
  if (!res.ok) throw new Error(`GGG returned status ${res.status} for hour ${hour}`);
  const { markets } = await res.json();
  // Throwing keeps an unpublished hour out of the cache.
  if (!markets?.length) throw new Error(`No markets yet for hour ${hour}`);
  return compact(markets);
}

// A finished hour never changes, so it can stay in both caches.
const memory = new Map<number, Promise<Market[]>>();

export function loadHour(hour: number): Promise<Market[]> {
  const known = memory.get(hour);
  if (known) return known;
  const load = unstable_cache(() => fetchHour(hour), ["ggg-poe2-v1", String(hour)], {
    revalidate: 7 * 24 * HOUR,
  })();
  memory.set(hour, load);
  // Retry a failed hour after a minute rather than on every request.
  load.catch(() => setTimeout(() => memory.delete(hour), 60_000).unref?.());
  if (memory.size > 48) memory.delete(Math.min(...memory.keys()));
  return load;
}

/** The newest published hour, as the unix time at which it started. */
export async function latestHour(): Promise<number> {
  const now = Math.floor(Date.now() / 1000 / HOUR) * HOUR;
  for (let back = 1; back <= 3; back++) {
    const hour = now - back * HOUR;
    try {
      await loadHour(hour);
      return hour;
    } catch (e) {
      console.warn(String(e));
    }
  }
  throw new Error("GGG's exchange data is unavailable");
}

/** The last `count` hours, newest first. Missing hours are null. */
export async function recentHours(count: number) {
  const latest = await latestHour();
  const hours = Array.from({ length: count }, (_, i) => latest - i * HOUR);
  const out: { hour: number; markets: Market[] | null }[] = [];
  for (let i = 0; i < hours.length; i += 6) {
    const batch = await Promise.all(
      hours.slice(i, i + 6).map(async (hour) => ({ hour, markets: await loadHour(hour).catch(() => null) })),
    );
    out.push(...batch);
  }
  return out;
}
