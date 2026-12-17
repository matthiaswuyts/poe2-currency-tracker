"use client";
import { SearchIcon, StarIcon } from "lucide-react";
import { useMemo, useState } from "react";
import { Detail } from "@/components/detail";
import { useFavorites } from "@/components/favorites";
import { SelectField } from "@/components/field";
import { HourLabel } from "@/components/hour-label";
import { Card, CardContent, CardDescription, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { fmt, fmtPct } from "@/lib/calc";
import { BASES, BASE_NAME, priceIn, type Base } from "@/lib/market";
import type { MarketData, Row } from "@/lib/rows";
import { cn } from "@/lib/utils";

type Sort = "value" | "change" | "volume" | "name";

const hasHistory = (r: Row) => r.line.sparkline.data.some((d) => d !== null);
const volume = (r: Row) => r.quote?.volume ?? 0;

const COMPARE: Record<Sort, (a: Row, b: Row) => number> = {
  value: (a, b) => b.value - a.value,
  change: (a, b) => b.line.sparkline.totalChange - a.line.sparkline.totalChange,
  volume: (a, b) => volume(b) - volume(a) || b.value - a.value,
  name: (a, b) => a.name.localeCompare(b.name),
};

export function Market({ data, league }: { data: MarketData; league: string }) {
  const { rows: all, rates, hour } = data;
  const [unit, setUnit] = useState<Base>("exalted");
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState<Sort>("volume");
  const [selected, setSelected] = useState<string | null>(null);
  const [sheetOpen, setSheetOpen] = useState(false);
  const { favorites, toggle } = useFavorites();

  const inUnit = (exalted: number) => exalted / rates[unit].exalted;
  const rows = useMemo(() => {
    const q = query.trim().toLowerCase();
    const starred = new Set(favorites);
    return all
      .filter((r) => r.name.toLowerCase().includes(q))
      .sort((a, b) => +starred.has(b.id) - +starred.has(a.id) || COMPARE[sort](a, b));
  }, [all, favorites, query, sort]);

  const active = all.find((r) => r.id === selected) ?? rows[0] ?? all[0];
  const riser = all
    .filter((r) => hasHistory(r) && (!hour || r.quote))
    .reduce<Row | null>((best, r) => (!best || COMPARE.change(r, best) < 0 ? r : best), null);

  const select = (id: string) => {
    setSelected(id);
    // On narrow screens the side panel is hidden, so open a sheet instead.
    if (!window.matchMedia("(min-width: 1024px)").matches) setSheetOpen(true);
  };

  const detail = (
    <Detail key={`${active.id}|${unit}`} row={active} league={league} rates={rates} unit={unit} official={hour !== null} />
  );

  return (
    <>
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-3">
        <Stat label="1 Divine Orb" value={fmt(rates.divine.exalted)} note="Exalted Orb" />
        <Stat label="1 Divine Orb" value={fmt(rates.divine.chaos)} note="Chaos Orb" />
        {riser && (
          <Stat
            className="col-span-2 lg:col-span-1"
            label="Top gainer, 7 days"
            value={riser.name}
            note={`${fmtPct(riser.line.sparkline.totalChange)} vs. ${riser.pairName}`}
          />
        )}
      </div>

      <div className="grid grid-cols-2 items-end gap-3 lg:grid-cols-[1fr_180px_180px]">
        <div className="relative col-span-2 lg:col-span-1">
          <SearchIcon className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            type="search"
            aria-label="Search items"
            placeholder="Search items"
            className="h-11 pl-9 lg:h-9"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>
        <SelectField
          label="Sort by"
          value={sort}
          options={[["volume", "Traded per hour"], ["value", "Price"], ["change", "7-day change"], ["name", "Name"]]}
          onChange={(v) => setSort(v as Sort)}
        />
        <SelectField
          label="Price in"
          value={unit}
          options={BASES.map((b) => [b, BASE_NAME[b]])}
          onChange={(v) => setUnit(v as Base)}
        />
      </div>

      <p className="text-sm text-muted-foreground">
        {hour ? (
          <>Average trade prices from <HourLabel hour={hour} />. Star an item to keep it on top.</>
        ) : (
          <>No official trades for this league right now, so these are poe.ninja averages.</>
        )}
      </p>

      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_380px]">
        <Card className="overflow-hidden py-0">
          <Table className="tabular-nums">
            <TableHeader>
              <TableRow>
                <TableHead className="pl-14">Item</TableHead>
                <TableHead className="text-right">Price</TableHead>
                <TableHead className="pr-4 text-right">7 days</TableHead>
                <TableHead className="hidden pr-4 text-right sm:table-cell">Traded per hour</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {rows.map((r) => {
                const starred = favorites.includes(r.id);
                return (
                  <TableRow
                    key={r.id}
                    className="cursor-pointer data-[state=selected]:bg-transparent lg:data-[state=selected]:bg-muted"
                    data-state={r.id === active.id ? "selected" : undefined}
                    onClick={() => select(r.id)}
                  >
                    <TableCell className="py-1 pl-1 whitespace-normal">
                      <div className="flex items-center">
                        <button
                          type="button"
                          aria-pressed={starred}
                          aria-label={`Favorite ${r.name}`}
                          className="grid size-11 shrink-0 cursor-pointer place-items-center rounded-md text-muted-foreground hover:text-foreground focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-none"
                          onClick={(e) => {
                            e.stopPropagation();
                            toggle(r.id);
                          }}
                        >
                          <StarIcon className={cn("size-4", starred && "fill-current text-foreground")} />
                        </button>
                        <button
                          type="button"
                          className="flex min-h-11 w-full cursor-pointer items-center gap-3 rounded-sm text-left font-medium focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-none"
                        >
                          {r.image && (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img className="hidden size-7 shrink-0 object-contain min-[360px]:block" src={r.image} alt="" loading="lazy" />
                          )}
                          {r.name}
                        </button>
                      </div>
                    </TableCell>
                    <TableCell className="text-right">{fmt(priceIn(r, unit, rates))}</TableCell>
                    <TableCell className="pr-4 text-right"><Change row={r} /></TableCell>
                    <TableCell className="hidden pr-4 text-right sm:table-cell">
                      {r.quote ? fmt(inUnit(r.quote.volume)) : "–"}
                    </TableCell>
                  </TableRow>
                );
              })}
              {rows.length === 0 && (
                <TableRow>
                  <TableCell colSpan={4} className="px-4 py-8 whitespace-normal text-muted-foreground">
                    No items found for “{query}”.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </Card>

        <Card className="sticky top-4 hidden max-h-[calc(100dvh-2rem)] overflow-y-auto lg:flex">
          <CardContent className="space-y-5">
            <CardTitle className="text-lg">{active.name}</CardTitle>
            {detail}
          </CardContent>
        </Card>
      </div>

      <Sheet open={sheetOpen} onOpenChange={setSheetOpen}>
        <SheetContent side="bottom" className="max-h-[90dvh] gap-0 overflow-y-auto rounded-t-xl">
          <SheetHeader>
            <SheetTitle className="pr-8 text-lg">{active.name}</SheetTitle>
            <SheetDescription className="sr-only">Price and flip calculator</SheetDescription>
          </SheetHeader>
          <div className="space-y-5 px-4 pb-[calc(1.5rem+env(safe-area-inset-bottom))]">{detail}</div>
        </SheetContent>
      </Sheet>
    </>
  );
}

function Stat(p: { label: string; value: string; note: string; className?: string }) {
  return (
    <Card className={cn("py-4", p.className)}>
      <CardContent className="px-4">
        <CardDescription>{p.label}</CardDescription>
        <p className="mt-1 text-xl font-semibold tracking-tight">{p.value}</p>
        <p className="text-sm text-muted-foreground">{p.note}</p>
      </CardContent>
    </Card>
  );
}

function Change({ row }: { row: Row }) {
  if (!hasHistory(row)) return <>–</>;
  const c = row.line.sparkline.totalChange;
  return (
    <span className={c > 0 ? "text-up" : c < 0 ? "text-down" : undefined}>
      {c > 0 ? "▲ " : c < 0 ? "▼ " : ""}{fmtPct(c)}
    </span>
  );
}
