"use client";
import { SearchIcon } from "lucide-react";
import { useMemo, useState } from "react";
import { Detail } from "@/components/detail";
import { SelectField } from "@/components/field";
import { Card, CardContent, CardDescription, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { fmt, fmtPct, toUnit, type Line } from "@/lib/calc";
import type { Overview } from "@/lib/poe";

type Sort = "value" | "change" | "volume" | "name";

const hasHistory = (l: Line) => l.sparkline.data.some((d) => d !== null);

export function Market({ data }: { data: Overview }) {
  const { core, lines, items } = data;
  const others = Object.keys(core.rates).filter((u) => u !== core.primary);
  const units = [core.primary, ...others];
  const [unit, setUnit] = useState(units.includes("exalted") ? "exalted" : core.primary);
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState<Sort>("volume");
  const [selected, setSelected] = useState<string | null>(null);
  const [sheetOpen, setSheetOpen] = useState(false);

  const name = (id: string) => items[id]?.name ?? id;

  const rows = useMemo(() => {
    const label = (l: Line) => items[l.id]?.name ?? l.id;
    const q = query.trim().toLowerCase();
    const by: Record<Sort, (a: Line, b: Line) => number> = {
      value: (a, b) => b.primaryValue - a.primaryValue,
      change: (a, b) => b.sparkline.totalChange - a.sparkline.totalChange,
      volume: (a, b) => b.volumePrimaryValue - a.volumePrimaryValue,
      name: (a, b) => label(a).localeCompare(label(b)),
    };
    return lines.filter((l) => label(l).toLowerCase().includes(q)).sort(by[sort]);
  }, [lines, items, query, sort]);

  const active = lines.find((l) => l.id === selected) ?? rows[0] ?? lines[0];
  const riser = lines.filter(hasHistory).reduce<Line | null>(
    (best, l) => (!best || l.sparkline.totalChange > best.sparkline.totalChange ? l : best),
    null,
  );

  const select = (id: string) => {
    setSelected(id);
    // Op een smal scherm is het zijpaneel verborgen en opent een schuifpaneel.
    if (!window.matchMedia("(min-width: 1024px)").matches) setSheetOpen(true);
  };

  const detail = (
    <Detail
      key={`${active.id}|${unit}`}
      line={active}
      name={name(active.id)}
      pairName={name(active.maxVolumeCurrency)}
      unitName={name(unit)}
      price={toUnit(active.primaryValue, unit, core)}
      volume={toUnit(active.volumePrimaryValue, unit, core)}
    />
  );

  return (
    <>
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-3">
        {others.slice(0, 2).map((u) => (
          <Stat key={u} label={`1 ${name(core.primary)}`} value={fmt(core.rates[u])} note={name(u)} />
        ))}
        {riser && (
          <Stat
            className="col-span-2 lg:col-span-1"
            label="Sterkste stijger, 7 dagen"
            value={name(riser.id)}
            note={`${fmtPct(riser.sparkline.totalChange)} tegenover ${name(riser.maxVolumeCurrency)}`}
          />
        )}
      </div>

      <div className="grid grid-cols-2 items-end gap-3 lg:grid-cols-[1fr_180px_180px]">
        <div className="relative col-span-2 lg:col-span-1">
          <SearchIcon className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            type="search"
            aria-label="Zoek een item"
            placeholder="Zoek een item"
            className="h-11 pl-9 lg:h-9"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>
        <SelectField
          label="Sorteren op"
          value={sort}
          options={[["volume", "Volume"], ["value", "Prijs"], ["change", "Stijging"], ["name", "Naam"]]}
          onChange={(v) => setSort(v as Sort)}
        />
        <SelectField
          label="Prijs in"
          value={unit}
          options={units.map((u) => [u, name(u)])}
          onChange={setUnit}
        />
      </div>

      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_380px]">
        <Card className="overflow-hidden py-0">
          <Table className="tabular-nums">
            <TableHeader>
              <TableRow>
                <TableHead className="pl-4">Item</TableHead>
                <TableHead className="text-right">Prijs</TableHead>
                <TableHead className="pr-4 text-right">7 dagen</TableHead>
                <TableHead className="hidden pr-4 text-right sm:table-cell">Volume</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {rows.map((l) => (
                <TableRow
                  key={l.id}
                  className="cursor-pointer lg:data-[state=selected]:bg-muted data-[state=selected]:bg-transparent"
                  data-state={l.id === active.id ? "selected" : undefined}
                  onClick={() => select(l.id)}
                >
                  <TableCell className="py-1 pl-4 whitespace-normal">
                    <button
                      type="button"
                      className="flex min-h-11 w-full cursor-pointer items-center gap-3 rounded-sm text-left font-medium focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-none"
                    >
                      {items[l.id]?.image && (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img className="size-7 shrink-0 object-contain" src={items[l.id].image} alt="" loading="lazy" />
                      )}
                      {name(l.id)}
                    </button>
                  </TableCell>
                  <TableCell className="text-right">{fmt(toUnit(l.primaryValue, unit, core))}</TableCell>
                  <TableCell className="pr-4 text-right"><Change line={l} /></TableCell>
                  <TableCell className="hidden pr-4 text-right sm:table-cell">
                    {fmt(toUnit(l.volumePrimaryValue, unit, core))}
                  </TableCell>
                </TableRow>
              ))}
              {rows.length === 0 && (
                <TableRow>
                  <TableCell colSpan={4} className="px-4 py-8 whitespace-normal text-muted-foreground">
                    Geen item gevonden voor “{query}”.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </Card>

        <Card className="sticky top-4 hidden lg:flex">
          <CardContent className="space-y-5">
            <CardTitle className="text-lg">{name(active.id)}</CardTitle>
            {detail}
          </CardContent>
        </Card>
      </div>

      <Sheet open={sheetOpen} onOpenChange={setSheetOpen}>
        <SheetContent side="bottom" className="max-h-[90dvh] gap-0 overflow-y-auto rounded-t-xl">
          <SheetHeader>
            <SheetTitle className="pr-8 text-lg">{name(active.id)}</SheetTitle>
            <SheetDescription className="sr-only">Koers en flip-calculator</SheetDescription>
          </SheetHeader>
          <div className="space-y-5 px-4 pb-[calc(1.5rem+env(safe-area-inset-bottom))]">{detail}</div>
        </SheetContent>
      </Sheet>
    </>
  );
}

function Stat(p: { label: string; value: string; note: string; className?: string }) {
  return (
    <Card className={`py-4 ${p.className ?? ""}`}>
      <CardContent className="px-4">
        <CardDescription>{p.label}</CardDescription>
        <p className="mt-1 text-xl font-semibold tracking-tight">{p.value}</p>
        <p className="text-sm text-muted-foreground">{p.note}</p>
      </CardContent>
    </Card>
  );
}

function Change({ line }: { line: Line }) {
  if (!hasHistory(line)) return <>–</>;
  const c = line.sparkline.totalChange;
  return (
    <span className={c > 0 ? "text-up" : c < 0 ? "text-down" : undefined}>
      {c > 0 ? "▲ " : c < 0 ? "▼ " : ""}{fmtPct(c)}
    </span>
  );
}
