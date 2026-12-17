export type Line = {
  id: string;
  primaryValue: number;
  volumePrimaryValue: number;
  maxVolumeCurrency: string;
  /** Aantal van dit item per 1 maxVolumeCurrency. */
  maxVolumeRate: number;
  sparkline: { totalChange: number; data: (number | null)[] };
};

export type Core = { primary: string; rates: Record<string, number> };

/** Zet een waarde in de primaire munt (bv. divine) om naar een andere munt. */
export function toUnit(primaryValue: number, unit: string, core: Core): number {
  if (unit === core.primary) return primaryValue;
  const rate = core.rates[unit];
  return rate ? primaryValue * rate : NaN;
}

/**
 * poe.ninja levert de historiek als procentuele verandering tegenover de eerste
 * meting, geprijsd in de munt met het meeste volume. Hier rekenen we terug naar
 * prijzen in diezelfde munt.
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

/** Leest zowel "1,5" als "1.5". */
export function parseNumber(text: string): number {
  const t = text.trim().replace(/\s/g, "").replace(",", ".");
  return t === "" ? NaN : Number(t);
}

export function fmt(n: number): string {
  if (!Number.isFinite(n)) return "–";
  const a = Math.abs(n);
  if (a >= 1000) return n.toLocaleString("nl-BE", { maximumFractionDigits: 0 });
  if (a >= 1) return n.toLocaleString("nl-BE", { maximumFractionDigits: 2 });
  return n.toLocaleString("nl-BE", { maximumSignificantDigits: 3 });
}

export function fmtPct(n: number): string {
  const s = n.toLocaleString("nl-BE", { maximumFractionDigits: 1 });
  return `${n > 0 ? "+" : ""}${s}%`;
}
