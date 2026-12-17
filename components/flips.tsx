"use client";
import { useState } from "react";
import { NumberField, SelectField } from "@/components/field";
import { HourLabel } from "@/components/hour-label";
import { Card } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { fmt, fmtPct, parseNumber } from "@/lib/calc";
import type { FlipRoute } from "@/lib/market";

export type FlipRow = FlipRoute & {
  name: string;
  /** Gold for one full round that starts with 1 Divine Orb of value. */
  gold: number;
  goldComplete: boolean;
};

const SHORT = { exalted: "Exalted", chaos: "Chaos", divine: "Divine" } as const;
type Sort = "held" | "margin" | "turnover";

export function Flips({ rows, hour }: { rows: FlipRow[]; hour: number }) {
  const [sort, setSort] = useState<Sort>("held");
  const [minText, setMinText] = useState("5");
  const min = parseNumber(minText) || 0;
  const shown = rows
    .filter((r) => r.turnover >= min)
    .sort((a, b) => b[sort] - a[sort] || b.turnover - a.turnover);

  return (
    <>
      <div className="grid grid-cols-2 gap-3 lg:w-[460px]">
        <SelectField
          label="Sort by"
          value={sort}
          options={[["held", "Most reliable"], ["margin", "Margin"], ["turnover", "Traded per hour"]]}
          onChange={(v) => setSort(v as Sort)}
        />
        <NumberField label="Min. divine per hour" value={minText} onChange={setMinText} />
      </div>

      <Card className="overflow-hidden py-0">
        <Table className="tabular-nums">
          <TableHeader>
            <TableRow>
              <TableHead className="pl-4">Route</TableHead>
              <TableHead className="pr-4 text-right sm:pr-2">Margin</TableHead>
              <TableHead className="hidden text-right sm:table-cell">Profitable</TableHead>
              <TableHead className="hidden text-right md:table-cell">Traded per hour</TableHead>
              <TableHead className="hidden pr-4 text-right md:table-cell">Gold per divine</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {shown.slice(0, 100).map((r) => (
              <TableRow key={r.item}>
                <TableCell className="py-3 pl-4 whitespace-normal">
                  <p className="font-medium">{r.name}</p>
                  <p className="text-muted-foreground">
                    Buy at {fmt(r.buyPrice)} {SHORT[r.buy]}, sell at {fmt(r.sellPrice)} {SHORT[r.sell]}
                  </p>
                  <p className="text-muted-foreground md:hidden">
                    <span className="sm:hidden">Profitable {r.held} of {r.hours} h, lowest {fmtPct(r.worst)}. </span>
                    {fmt(r.turnover)} div/h, {gold(r)} gold per div
                  </p>
                </TableCell>
                <TableCell className="pr-4 text-right align-top font-medium text-up sm:pr-2 md:align-middle">
                  {fmtPct(r.margin)}
                </TableCell>
                <TableCell className="hidden text-right sm:table-cell">
                  {r.held} of {r.hours} hours
                  <p className="text-muted-foreground">lowest {fmtPct(r.worst)}</p>
                </TableCell>
                <TableCell className="hidden text-right md:table-cell">{fmt(r.turnover)} div</TableCell>
                <TableCell className="hidden pr-4 text-right md:table-cell">{gold(r)}</TableCell>
              </TableRow>
            ))}
            {shown.length === 0 && (
              <TableRow>
                <TableCell colSpan={5} className="px-4 py-8 whitespace-normal text-muted-foreground">
                  No flips at this volume. Lower the minimum.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </Card>

      <section className="max-w-2xl space-y-2 text-sm text-muted-foreground">
        <h2 className="text-base font-semibold text-foreground">How to read this</h2>
        <p>
          Based on trades from <HourLabel hour={hour} />. Other players see the same gaps, so a margin
          can be gone by the time you place an order. Very high margins often come from players who
          accept a bad rate on small trades, so test a route with a small order first.
        </p>
        <p>
          “Profitable” counts how many recent hours the same route made at least 1%, and “lowest” is its
          weakest hour. “Traded per hour”
          is the quieter side of the route. “Gold per divine” is the exchange fee for a full round with
          1 Divine Orb of value. A “+” means the fee of the item itself is unknown and comes on top.
        </p>
        <p>Margins above 100% are left out, because they are nearly always mistaken trades.</p>
      </section>
    </>
  );
}

const gold = (r: FlipRow) => `${fmt(Math.round(r.gold))}${r.goldComplete ? "" : "+"}`;
