import "server-only";
import type { Core, Line } from "./calc";

const BASE = process.env.POE_NINJA_BASE ?? "https://poe.ninja";
const HEADERS = {
  "User-Agent":
    "poe2-currency-tracker/0.1 (contact: github.com/matthiaswuyts)",
};
// PoE2 data refreshes about hourly, so there is no point in fetching more often.
const REVALIDATE = 900;

export type Item = { id: string; name: string; image?: string };
export type League = { id: string; name: string };
export type Overview = { core: Core; lines: Line[]; items: Record<string, Item> };

export const CATEGORIES: Record<string, string> = {
  Currency: "Currency",
  Fragments: "Fragments",
  Essences: "Essences",
  Runes: "Runes",
  SoulCores: "Soul Cores",
  Idols: "Idols",
  UncutGems: "Uncut Gems",
  LineageSupportGems: "Lineage Gems",
  Abyss: "Abyss",
  Ritual: "Ritual",
  Expedition: "Expedition",
  Delirium: "Delirium",
  Breach: "Breach",
  Verisium: "Verisium",
  Forgemarks: "Forgemarks",
};

async function get<T>(path: string): Promise<T> {
  const res = await fetch(BASE + path, {
    headers: HEADERS,
    next: { revalidate: REVALIDATE },
    signal: AbortSignal.timeout(10_000),
  });
  if (!res.ok) throw new Error(`poe.ninja returned status ${res.status}`);
  return res.json() as Promise<T>;
}

export const getLeagues = () => get<League[]>("/poe2/api/economy/leagues");

export async function getOverview(league: string, type: string): Promise<Overview> {
  const q = new URLSearchParams({ league, type });
  const raw = await get<{
    core: Core & { items?: Item[] };
    lines: Line[];
    items?: Item[];
  }>(`/poe2/api/economy/exchange/current/overview?${q}`);

  const items: Record<string, Item> = {};
  for (const i of [...(raw.core.items ?? []), ...(raw.items ?? [])]) {
    items[i.id] = {
      id: i.id,
      name: i.name,
      image: i.image?.startsWith("https://") ? i.image : undefined,
    };
  }
  return {
    core: { primary: raw.core.primary, rates: raw.core.rates },
    lines: raw.lines.filter((l) => l.primaryValue > 0),
    items,
  };
}
