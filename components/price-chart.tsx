"use client";
import { CartesianGrid, Line, LineChart, XAxis, YAxis } from "recharts";
import { ChartContainer, ChartTooltip, ChartTooltipContent, type ChartConfig } from "@/components/ui/chart";
import { fmt } from "@/lib/calc";

const ago = (n: number) => (n === 0 ? "Nu" : n === 1 ? "1 dag geleden" : `${n} dagen geleden`);

export function PriceChart({ values, unit }: { values: (number | null)[]; unit: string }) {
  const last = values.length - 1;
  const data = values.flatMap((price, i) => (price === null ? [] : [{ day: last - i, price }]));
  if (data.length < 2) {
    return <p className="text-sm text-muted-foreground">Nog te weinig historiek voor een grafiek.</p>;
  }
  const config = { price: { label: unit, color: "var(--chart-1)" } } satisfies ChartConfig;

  return (
    <figure className="space-y-2">
      <figcaption className="text-sm text-muted-foreground">Koers in {unit}, laatste 7 dagen</figcaption>
      <ChartContainer config={config} className="aspect-auto h-44 w-full">
        <LineChart data={data} margin={{ top: 8, right: 8, bottom: 0, left: 0 }} accessibilityLayer>
          <CartesianGrid vertical={false} />
          <XAxis
            dataKey="day"
            tickLine={false}
            axisLine={false}
            interval="preserveStartEnd"
            tickFormatter={(d: number) => (d === 0 ? "nu" : `-${d}d`)}
          />
          <YAxis
            width={52}
            tickCount={4}
            tickLine={false}
            axisLine={false}
            domain={["auto", "auto"]}
            tickFormatter={(v: number) => fmt(v)}
          />
          <ChartTooltip
            content={
              <ChartTooltipContent
                labelFormatter={(_, p) => ago(Number(p?.[0]?.payload?.day ?? 0))}
                formatter={(v) => `${fmt(Number(v))} ${unit}`}
              />
            }
          />
          <Line
            dataKey="price"
            type="linear"
            stroke="var(--color-price)"
            strokeWidth={2}
            dot={false}
            activeDot={{ r: 4 }}
            isAnimationActive={false}
          />
        </LineChart>
      </ChartContainer>
    </figure>
  );
}
