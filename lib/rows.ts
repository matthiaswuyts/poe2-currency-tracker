import "server-only";
import { toUnit, type Line } from "./calc";
import { GOLD } from "./gold";
import { itemIds, latestHour, loadHour } from "./ggg";
import { BASES, buildBook, quote, rate, type Base, type Book, type Quote, type Rates } from "./market";
import type { Overview } from "./poe";

export type Row = {
  id: string;
  name: string;
  image?: string;
  /** Item id in GGG's data, when the item traded in the last published hour. */
  gggId: string | null;
  /** Price in exalted. */
  value: number;
  quote: Quote | null;
  gold: number | null;
  line: Line;
  pairName: string;
};

export type MarketData = { rows: Row[]; rates: Rates; hour: number | null };

export async function getMarketData(data: Overview, league: string): Promise<MarketData> {
  let book: Book | null = null;
  let hour: number | null = null;
  try {
    hour = await latestHour();
    book = buildBook(await loadHour(hour), league);
  } catch (e) {
    console.error("Official prices unavailable, using poe.ninja:", e);
  }
  if (!book?.size) hour = null;

  const ninja = (from: Base, to: Base) => toUnit(1, to, data.core) / toUnit(1, from, data.core);
  const rates = Object.fromEntries(
    BASES.map((from) => [
      from,
      Object.fromEntries(
        BASES.map((to) => {
          const official = book ? rate(book, from, to) : NaN;
          return [to, Number.isFinite(official) ? official : ninja(from, to)];
        }),
      ),
    ]),
  ) as Rates;

  const rows = data.lines.map((line): Row => {
    const item = data.items[line.id];
    const name = item?.name ?? line.id;
    // A few names exist twice in the game files; the traded one wins.
    let gggId: string | null = null;
    let q: Quote | null = null;
    for (const id of book ? itemIds(name) : []) {
      const found = quote(book!, id);
      if (found && (!q || found.volume > q.volume)) [gggId, q] = [id, found];
    }
    return {
      id: line.id,
      name,
      image: item?.image,
      gggId,
      value: q?.value ?? toUnit(line.primaryValue, "exalted", data.core),
      quote: q,
      gold: GOLD[name] ?? null,
      line,
      pairName: data.items[line.maxVolumeCurrency]?.name ?? line.maxVolumeCurrency,
    };
  });
  return { rows, rates, hour };
}
