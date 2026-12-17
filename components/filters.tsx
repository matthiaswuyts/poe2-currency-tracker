"use client";
import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { SelectField } from "@/components/field";
import { cn } from "@/lib/utils";

type Props = {
  path: string;
  leagues: { id: string; name: string }[];
  league: string;
  type?: string;
  categories?: Record<string, string>;
};

export function Filters({ path, leagues, league, type, categories }: Props) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const go = (l: string, t?: string) =>
    start(() => router.push(`${path}?${new URLSearchParams(t ? { league: l, type: t } : { league: l })}`));

  return (
    <div
      aria-busy={pending}
      className={cn(
        "grid gap-3 transition-opacity aria-busy:opacity-50",
        categories ? "grid-cols-2 lg:w-[460px]" : "lg:w-[260px]",
      )}
    >
      <SelectField label="League" value={league} options={leagues.map((l) => [l.id, l.name])} onChange={(v) => go(v, type)} />
      {categories && type && (
        <SelectField label="Category" value={type} options={Object.entries(categories)} onChange={(v) => go(league, v)} />
      )}
      <span className="sr-only" role="status">{pending ? "Loading" : ""}</span>
    </div>
  );
}
