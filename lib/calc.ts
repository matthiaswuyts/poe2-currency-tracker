export type Line = {
  id: string;
  primaryValue: number;
  volumePrimaryValue: number;
  maxVolumeCurrency: string;
  /** Amount of this item per 1 maxVolumeCurrency. */
  maxVolumeRate: number;
  sparkline: { totalChange: number; data: (number | null)[] };
};

export type Core = { primary: string; rates: Record<string, number> };

/** Converts a value in the primary currency (e.g. divine) to another currency. */
export function toUnit(primaryValue: number, unit: string, core: Core): number {
  if (unit === core.primary) return primaryValue;
  const rate = core.rates[unit];
  return rate ? primaryValue * rate : NaN;
}

/**
 * poe.ninja returns history as percentage change from the first sample, priced in
 * the highest-volume currency. This converts it back to prices in that currency.
 */
export function history(line: Line): (number | null)[] {
  const now = 1 / line.maxVolumeRate;
  const last = line.sparkline.data.findLast((d) => d !== null);
  if (!Number.isFinite(now) || last == null || last <= -100) return [];
  return line.sparkline.data.map((d) =>
    d === null ? null : (now * (1 + d / 100)) / (1 + last / 100),
  );
}

export type Flip = { cost: number; revenue: number; profit: number; roi: number };

export function flip(amount: number, buy: number, sell: number): Flip | null {
  if (![amount, buy, sell].every((n) => Number.isFinite(n) && n >= 0)) return null;
  const cost = amount * buy;
  if (cost === 0) return null;
  const revenue = amount * sell;
  return { cost, revenue, profit: revenue - cost, roi: (revenue / cost - 1) * 100 };
}

/** Accepts "1.5", "1,5" and thousands separators such as "1,500". */
export function parseNumber(text: string): number {
  const raw = text.trim().replace(/\s/g, "");
  const grouped = /^[1-9]\d{0,2}(,\d{3})+(\.\d+)?$/.test(raw);
  const t = grouped ? raw.replaceAll(",", "") : raw.replace(",", ".");
  return t === "" ? NaN : Number(t);
}

export function fmt(n: number): string {
  if (!Number.isFinite(n)) return "–";
  const a = Math.abs(n);
  if (a >= 1000) return n.toLocaleString("en-US", { maximumFractionDigits: 0 });
  if (a >= 1) return n.toLocaleString("en-US", { maximumFractionDigits: 2 });
  return n.toLocaleString("en-US", { maximumSignificantDigits: 3 });
}

export function fmtPct(n: number): string {
  const s = n.toLocaleString("en-US", { maximumFractionDigits: 1 });
  return `${n > 0 ? "+" : ""}${s}%`;
}
