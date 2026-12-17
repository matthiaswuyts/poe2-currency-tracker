"use client";
import { useState } from "react";
import { NumberField } from "@/components/field";
import { PriceHistory } from "@/components/price-history";
import { flip, fmt, fmtPct, parseNumber } from "@/lib/calc";
import { GOLD } from "@/lib/gold";
import { BASE_NAME, priceIn, type Base, type Rates } from "@/lib/market";
import type { Row } from "@/lib/rows";

type Props = { row: Row; league: string; rates: Rates; unit: Base; official: boolean };

const prefill = (n: number) => (Number.isFinite(n) ? String(Number(n.toPrecision(4))) : "");

export function Detail({ row, league, rates, unit, official }: Props) {
  const unitName = BASE_NAME[unit];
  const price = priceIn(row, unit, rates);
  // The hour's range is quoted in the item's busiest market; show it in the chosen currency.
  const range = row.quote && row.name !== unitName
    ? [row.quote.low, row.quote.high].map((n) => n * rates[row.quote!.base][unit])
    : null;
  const [amount, setAmount] = useState("100");
  const [buy, setBuy] = useState(prefill(price));
  const [sell, setSell] = useState(prefill(price * 1.05));
  const r = flip(parseNumber(amount), parseNumber(buy), parseNumber(sell));
  const tone = !r || r.profit === 0 ? "" : r.profit > 0 ? "text-up" : "text-down";
  const gold = r && row.gold !== null ? parseNumber(amount) * row.gold + r.revenue * GOLD[unitName] : null;

  return (
    <>
      <div>
        <p><span className="text-3xl font-semibold tracking-tight">{fmt(price)}</span> {unitName}</p>
        {price < 1 && price > 0 && (
          <p className="text-sm text-muted-foreground">1 {unitName} = {fmt(1 / price)} {row.name}</p>
        )}
        {range && (
          <p className="text-sm text-muted-foreground">Trades ranged from {fmt(range[0])} to {fmt(range[1])}</p>
        )}
        {official && !row.quote && (
          <p className="text-sm text-muted-foreground">No trades in the last hour. This is a poe.ninja average.</p>
        )}
      </div>

      <PriceHistory row={row} league={league} unit={unit} />

      <section className="space-y-4 border-t pt-5">
        <h3 className="font-semibold">Flip calculator</h3>
        <div className="grid grid-cols-2 gap-3 [&>:first-child]:col-span-2">
          <NumberField label="Quantity" value={amount} onChange={setAmount} />
          <NumberField label="Buy price each" value={buy} onChange={setBuy} />
          <NumberField label="Sell price each" value={sell} onChange={setSell} />
        </div>
        {r ? (
          <dl aria-live="polite" className="space-y-1.5 tabular-nums">
            <Line label="Cost" value={fmt(r.cost)} />
            <Line label="Revenue" value={fmt(r.revenue)} />
            <Line label="Gold fee" value={gold === null ? "Unknown" : `${fmt(Math.round(gold))} gold`} />
            <div className="flex justify-between gap-3 border-t pt-2 text-lg font-semibold">
              <dt>{r.profit < 0 ? "Loss" : "Profit"}</dt>
              <dd className={tone}>{fmt(Math.abs(r.profit))} ({fmtPct(r.roi)})</dd>
            </div>
          </dl>
        ) : (
          <p className="text-sm text-muted-foreground">Enter a quantity and a buy price above 0.</p>
        )}
        <p className="text-sm text-muted-foreground">
          Amounts in {unitName}. The sell price starts 5% above the current price as an
          example. The gold fee covers one buy and one sell order.
        </p>
      </section>
    </>
  );
}

function Line({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between gap-3">
      <dt className="text-muted-foreground">{label}</dt>
      <dd>{value}</dd>
    </div>
  );
}
