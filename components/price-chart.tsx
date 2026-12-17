"use client";
import { CartesianGrid, Line, LineChart, XAxis, YAxis } from "recharts";
import { ChartContainer, ChartTooltip, ChartTooltipContent, type ChartConfig } from "@/components/ui/chart";
import { fmt } from "@/lib/calc";

export type Point = { price: number; tick: string; label: string };

export function PriceChart({ data, unit }: { data: Point[]; unit: string }) {
  const config = { price: { label: unit, color: "var(--chart-1)" } } satisfies ChartConfig;
  return (
    <ChartContainer config={config} className="aspect-auto h-full w-full">
      <LineChart data={data} margin={{ top: 8, right: 12, bottom: 0, left: 0 }} accessibilityLayer>
        <CartesianGrid vertical={false} />
        <XAxis dataKey="tick" tickLine={false} axisLine={false} interval="equidistantPreserveStart" minTickGap={24} />
        <YAxis
          width={56}
          tickCount={4}
          tickLine={false}
          axisLine={false}
          domain={["auto", "auto"]}
          tickFormatter={(v: number) => fmt(v)}
        />
        <ChartTooltip
          content={
            <ChartTooltipContent
              labelFormatter={(_, p) => p?.[0]?.payload?.label}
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
  );
}
