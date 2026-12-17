"use client";
import { useState } from "react";
import { NumberField } from "@/components/field";
import { PriceChart } from "@/components/price-chart";
import { flip, fmt, fmtPct, history, parseNumber, type Line } from "@/lib/calc";

type Props = {
  line: Line;
  name: string;
  pairName: string;
  unitName: string;
  price: number;
  volume: number;
};

const prefill = (n: number) =>
  Number.isFinite(n) ? String(Number(n.toPrecision(4))) : "";

export function Detail({ line, name, pairName, unitName, price, volume }: Props) {
  const [amount, setAmount] = useState("100");
  const [buy, setBuy] = useState(prefill(price));
  const [sell, setSell] = useState(prefill(price * 1.05));
  const r = flip(parseNumber(amount), parseNumber(buy), parseNumber(sell));
  const tone = !r || r.profit === 0 ? "" : r.profit > 0 ? "text-up" : "text-down";

  return (
    <>
      <div>
        <p>
          <span className="text-3xl font-semibold tracking-tight">{fmt(price)}</span> {unitName}
        </p>
        {price < 1 && price > 0 && (
          <p className="text-sm text-muted-foreground">1 {unitName} = {fmt(1 / price)} {name}</p>
        )}
      </div>

      <PriceChart values={history(line)} unit={pairName} />

      <section className="space-y-4 border-t pt-5">
        <h3 className="font-semibold">Flip calculator</h3>
        <div className="grid grid-cols-2 gap-3 [&>:first-child]:col-span-2">
          <NumberField label="Quantity" value={amount} onChange={setAmount} />
          <NumberField label="Buy price each" value={buy} onChange={setBuy} />
          <NumberField label="Sell price each" value={sell} onChange={setSell} />
        </div>
        {r ? (
          <dl aria-live="polite" className="space-y-1.5 tabular-nums">
            <Row label="Cost" value={fmt(r.cost)} />
            <Row label="Revenue" value={fmt(r.revenue)} />
            {volume > 0 && <Row label="Share of volume" value={`${fmt((r.cost / volume) * 100)}%`} />}
            <div className="flex justify-between gap-3 border-t pt-2 text-lg font-semibold">
              <dt>{r.profit < 0 ? "Loss" : "Profit"}</dt>
              <dd className={tone}>{fmt(Math.abs(r.profit))} ({fmtPct(r.roi)})</dd>
            </div>
          </dl>
        ) : (
          <p className="text-sm text-muted-foreground">Enter a quantity and a buy price above 0.</p>
        )}
        <p className="text-sm text-muted-foreground">
          Amounts in {unitName}. The sell price starts 5% above the current rate as an example. In-game
          gold costs are not included.
        </p>
      </section>
    </>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between gap-3">
      <dt className="text-muted-foreground">{label}</dt>
      <dd>{value}</dd>
    </div>
  );
}
