import type { Metadata } from "next";
import { Flips, type FlipRow } from "@/components/flips";
import { Notice } from "@/components/notice";
import { PageFooter } from "@/components/page-footer";
import { PageHeader } from "@/components/page-header";
import { itemName, recentHours } from "@/lib/ggg";
import { GOLD } from "@/lib/gold";
import { BASES, BASE_NAME, buildBook, findFlips, rate, routeGold, type Base } from "@/lib/market";
import { getLeagues, type League } from "@/lib/poe";

export const dynamic = "force-dynamic";
export const maxDuration = 60;
export const metadata: Metadata = {
  title: "Best flips | PoE2 Exchange Rates",
  description: "Path of Exile 2 items that sell for more in another currency",
};

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };

export default async function Page({ searchParams }: Props) {
  const params = await searchParams;
  let leagues: League[] = [];
  let league = "";
  let rows: FlipRow[] | null = null;
  let divine = 0;
  let hour = 0;

  try {
    leagues = await getLeagues();
    league = leagues.find((l) => l.id === params.league)?.id ?? leagues[0]?.id ?? "";
    const hours = (await recentHours(6)).filter((h) => h.markets !== null);
    hour = hours[0].hour;
    const books = hours.map((h) => buildBook(h.markets!, league));
    divine = rate(books[0], "divine", "exalted");
    const baseFees = Object.fromEntries(BASES.map((b) => [b, GOLD[BASE_NAME[b]]])) as Record<Base, number>;
    rows = Number.isFinite(divine)
      ? findFlips(books, divine).map((r) => {
          const name = itemName(r.item) ?? r.item.split("/").pop()!;
          const fee = GOLD[name];
          const oneDivine = rate(books[0], "divine", r.buy);
          return {
            ...r,
            name,
            turnover: r.turnover / divine,
            gold: routeGold(r, oneDivine, { item: fee ?? 0, base: baseFees }),
            goldComplete: fee !== undefined,
          };
        })
      : [];
  } catch (e) {
    console.error("Failed to load flips:", e);
  }

  return (
    <main className="mx-auto max-w-6xl space-y-6 px-4 py-3 pb-10 lg:px-6 lg:py-6">
      <PageHeader
        page="flips"
        title="Best flips"
        intro="Buy an item with one currency, sell it for another, then convert back. These routes made a profit on average prices in the last hour."
        leagues={leagues}
        league={league}
      />
      {!rows ? (
        <Notice alert>Exchange data isn&apos;t available right now. Reload the page in a few minutes.</Notice>
      ) : rows.length === 0 ? (
        <Notice>Too little was traded in {league} in the last hour to find reliable flips. Pick another league.</Notice>
      ) : (
        <Flips rows={rows} hour={hour} />
      )}
      <PageFooter />
    </main>
  );
}
