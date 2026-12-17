// Pure calculations on GGG's hourly Currency Exchange digests.
export const BASES = ["exalted", "chaos", "divine"] as const;
export type Base = (typeof BASES)[number];

export const BASE_ID: Record<Base, string> = {
  exalted: "Currency/CurrencyAddModToRare",
  chaos: "Currency/CurrencyRerollRare",
  divine: "Currency/CurrencyModValues",
};
export const BASE_NAME: Record<Base, string> = {
  exalted: "Exalted Orb",
  chaos: "Chaos Orb",
  divine: "Divine Orb",
};

/** Value of one base currency in each other one, from their own direct markets. */
export type Rates = Record<Base, Record<Base, number>>;

/** Price of a row in a base currency. Base currencies use their direct market. */
export function priceIn(row: { name: string; value: number }, unit: Base, rates: Rates): number {
  const self = BASES.find((b) => BASE_NAME[b] === row.name);
  return self ? rates[self][unit] : row.value / rates[unit].exalted;
}

/** [league, a, b, volumeA, volumeB, lowA, lowB, highA, highB] */
export type Market = [string, string, string, number, number, number, number, number, number];

type RawMarket = {
  league: string;
  market_id: string;
  market_pair?: [string, string];
  volume_traded: Record<string, number>;
  lowest_ratio: Record<string, number>;
  highest_ratio: Record<string, number>;
};

const short = (id: string) => id.replace("Metadata/Items/", "");

/** Drops untraded markets and shortens ids, so an hour fits in the cache. */
export function compact(raw: RawMarket[]): Market[] {
  return raw.flatMap((m): Market[] => {
    const [a, b] = m.market_pair ?? m.market_id.split("|");
    const va = m.volume_traded?.[a], vb = m.volume_traded?.[b];
    if (!va || !vb) return [];
    const lo = m.lowest_ratio, hi = m.highest_ratio;
    return [[m.league, short(a), short(b), va, vb, lo[a], lo[b], hi[a], hi[b]]];
  });
}

/** Trades of one item against one base currency. Prices are in base per item. */
export type Trade = { avg: number; low: number; high: number; units: number; paid: number };
export type Book = Map<string, Partial<Record<Base, Trade>>>;

const baseOf = new Map(BASES.map((b) => [BASE_ID[b], b]));

export function buildBook(markets: Market[], league: string): Book {
  const book: Book = new Map();
  const add = (item: string, other: string, units: number, paid: number, r1: number, r2: number) => {
    const base = baseOf.get(other);
    if (!base) return;
    const avg = paid / units;
    const ends = [r1, r2, avg].filter((n) => Number.isFinite(n) && n > 0);
    const entry = book.get(item) ?? {};
    entry[base] = { avg, units, paid, low: Math.min(...ends), high: Math.max(...ends) };
    book.set(item, entry);
  };
  for (const [l, a, b, va, vb, la, lb, ha, hb] of markets) {
    if (l !== league) continue;
    add(a, b, va, vb, lb / la, hb / ha);
    add(b, a, vb, va, la / lb, ha / hb);
  }
  return book;
}

/** How many `to` one `from` is worth, directly or through the third base currency. */
export function rate(book: Book, from: Base, to: Base): number {
  if (from === to) return 1;
  const direct = book.get(BASE_ID[from])?.[to];
  if (direct) return direct.avg;
  const via = BASES.find((b) => b !== from && b !== to)!;
  const one = book.get(BASE_ID[from])?.[via], two = book.get(BASE_ID[via])?.[to];
  return one && two ? one.avg * two.avg : NaN;
}

export type Quote = {
  /** Price in exalted, taken from the market where most value changed hands. */
  value: number;
  /** Value traded this hour against all three base currencies, in exalted. */
  volume: number;
  base: Base;
  low: number;
  high: number;
};

export function quote(book: Book, item: string): Quote | null {
  let best: { base: Base; trade: Trade; worth: number } | null = null;
  let volume = 0;
  for (const base of BASES) {
    const trade = book.get(item)?.[base];
    const worth = trade ? trade.paid * rate(book, base, "exalted") : NaN;
    if (!trade || !Number.isFinite(worth)) continue;
    volume += worth;
    if (!best || worth > best.worth) best = { base, trade, worth };
  }
  if (!best) return null;
  const { base, trade } = best;
  // Base currencies use the same rate everywhere, so 1 divine is always exactly 1 divine.
  const self = baseOf.get(item);
  const value = self ? rate(book, self, "exalted") : trade.avg * rate(book, base, "exalted");
  return { value, volume, base, low: trade.low, high: trade.high };
}

export type FlipRoute = {
  item: string;
  buy: Base;
  sell: Base;
  buyPrice: number;
  sellPrice: number;
  /** Percent gained after converting back to the starting currency. */
  margin: number;
  /** Value traded per hour on the quieter side, in exalted. */
  turnover: number;
  /** In how many of the checked hours this route was profitable. */
  held: number;
  hours: number;
  /** Lowest margin in the checked hours in which both sides traded. */
  worst: number;
};

function margin(book: Book, item: string, buy: Base, sell: Base): number {
  const t = book.get(item);
  const b = t?.[buy], s = t?.[sell];
  return b && s ? ((s.avg * rate(book, sell, buy)) / b.avg - 1) * 100 : NaN;
}

/**
 * Finds items that sell for more in one base currency than they cost in another.
 * Books run from newest to oldest. Margins above 100% are nearly always
 * mistaken trades, so they are left out.
 */
export function findFlips(books: Book[], minTurnover: number): FlipRoute[] {
  const [now] = books;
  if (!now) return [];
  const routes: FlipRoute[] = [];
  for (const [item, trades] of now) {
    if (baseOf.has(item)) continue;
    let best: FlipRoute | null = null;
    for (const buy of BASES) {
      for (const sell of BASES) {
        if (buy === sell) continue;
        const m = margin(now, item, buy, sell);
        if (!(m >= 1 && m <= 100) || (best && m <= best.margin)) continue;
        const b = trades[buy]!, s = trades[sell]!;
        const turnover = Math.min(
          b.paid * rate(now, buy, "exalted"),
          s.paid * rate(now, sell, "exalted"),
        );
        if (!(turnover >= minTurnover)) continue;
        const past = books.map((k) => margin(k, item, buy, sell)).filter(Number.isFinite);
        best = {
          item, buy, sell, margin: m, turnover,
          buyPrice: b.avg, sellPrice: s.avg,
          held: past.filter((x) => x >= 1).length,
          worst: Math.min(...past),
          hours: books.length,
        };
      }
    }
    if (best) routes.push(best);
  }
  return routes.sort((a, b) => b.held - a.held || b.turnover - a.turnover);
}

/** Gold paid for one full round that starts with `stake` units of the buy currency. */
export function routeGold(
  r: Pick<FlipRoute, "buy" | "sell" | "buyPrice" | "sellPrice" | "margin">,
  stake: number,
  fees: { item: number; base: Record<Base, number> },
): number {
  const units = stake / r.buyPrice;
  const received = units * r.sellPrice;
  const back = stake * (1 + r.margin / 100);
  return units * fees.item + received * fees.base[r.sell] + back * fees.base[r.buy];
}
