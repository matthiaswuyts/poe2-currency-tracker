"use client";
import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { SelectField } from "@/components/field";

type Props = {
  leagues: { id: string; name: string }[];
  league: string;
  type: string;
  categories: Record<string, string>;
};

export function Filters({ leagues, league, type, categories }: Props) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const go = (l: string, t: string) =>
    start(() => router.push(`/?${new URLSearchParams({ league: l, type: t })}`));

  return (
    <div
      aria-busy={pending}
      className="grid grid-cols-2 gap-3 transition-opacity aria-busy:opacity-50 lg:w-[460px]"
    >
      <SelectField
        label="League"
        value={league}
        options={leagues.map((l) => [l.id, l.name])}
        onChange={(v) => go(v, type)}
      />
      <SelectField
        label="Category"
        value={type}
        options={Object.entries(categories)}
        onChange={(v) => go(league, v)}
      />
      <span className="sr-only" role="status">{pending ? "Loading" : ""}</span>
    </div>
  );
}
