"use client";
import { useEffect, useState } from "react";
import { PriceChart, type Point } from "@/components/price-chart";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { history } from "@/lib/calc";
import { BASE_NAME, type Base } from "@/lib/market";
import type { Row } from "@/lib/rows";

type Hour = { hour: number } & Record<Base, number | null>;

const clock = (s: number) =>
  new Date(s * 1000).toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" });
const ago = (n: number) => (n === 0 ? "Now" : n === 1 ? "1 day ago" : `${n} days ago`);

export function PriceHistory({ row, league, unit }: { row: Row; league: string; unit: Base }) {
  const isUnit = row.name === BASE_NAME[unit];
  const hourly = row.gggId !== null && !isUnit;
  const [view, setView] = useState(hourly ? "24h" : "7d");
  const [hours, setHours] = useState<Hour[] | "error" | null>(null);

  useEffect(() => {
    if (view !== "24h" || !row.gggId) return;
    const stop = new AbortController();
    fetch(`/api/history?${new URLSearchParams({ league, item: row.gggId })}`, { signal: stop.signal })
      .then((res) => (res.ok ? res.json() : Promise.reject(res.status)))
      .then((json) => setHours(json.points))
      .catch(() => !stop.signal.aborted && setHours("error"));
    return () => stop.abort();
  }, [view, league, row.gggId]);

  const days = history(row.line);
  const points: Point[] =
    view === "7d"
      ? days.flatMap((price, i) => {
          const d = days.length - 1 - i;
          return price === null ? [] : [{ price, tick: d ? `-${d}d` : "now", label: ago(d) }];
        })
      : Array.isArray(hours)
        ? hours.flatMap((h) =>
            h[unit] === null ? [] : [{ price: h[unit], tick: clock(h.hour), label: `${clock(h.hour)}–${clock(h.hour + 3600)}` }],
          )
        : [];
  const unitName = view === "7d" ? row.pairName : BASE_NAME[unit];

  return (
    <figure className="space-y-2">
      <div className="flex items-center justify-between gap-3">
        <figcaption className="text-sm text-muted-foreground">Price in {unitName}</figcaption>
        {hourly && (
          <ToggleGroup type="single" variant="outline" value={view} onValueChange={(v) => v && setView(v)} aria-label="Period">
            <ToggleGroupItem value="24h" className="h-11 px-3 lg:h-8">24 hours</ToggleGroupItem>
            <ToggleGroupItem value="7d" className="h-11 px-3 lg:h-8">7 days</ToggleGroupItem>
          </ToggleGroup>
        )}
      </div>
      <div className="h-44">
        {view === "24h" && hours === null ? (
          <Message>Loading the last 24 hours…</Message>
        ) : view === "24h" && hours === "error" ? (
          <Message>The hourly history could not be loaded. Try the 7-day view.</Message>
        ) : points.length < 2 ? (
          <Message>Not enough history for a chart yet.</Message>
        ) : (
          <PriceChart data={points} unit={unitName} />
        )}
      </div>
    </figure>
  );
}

function Message({ children }: { children: React.ReactNode }) {
  return (
    <p role="status" className="grid h-full place-items-center rounded-md bg-muted px-4 text-center text-sm text-muted-foreground">
      {children}
    </p>
  );
}
