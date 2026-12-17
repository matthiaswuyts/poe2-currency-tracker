import { Market } from "@/components/market";
import { Notice } from "@/components/notice";
import { PageFooter } from "@/components/page-footer";
import { PageHeader } from "@/components/page-header";
import { CATEGORIES, getLeagues, getOverview, type League } from "@/lib/poe";
import { getMarketData, type MarketData } from "@/lib/rows";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };

export default async function Page({ searchParams }: Props) {
  const params = await searchParams;
  const type =
    typeof params.type === "string" && Object.hasOwn(CATEGORIES, params.type)
      ? params.type
      : "Currency";
  let leagues: League[] = [];
  let league = "";
  let data: MarketData | null = null;

  try {
    leagues = await getLeagues();
    league = leagues.find((l) => l.id === params.league)?.id ?? leagues[0]?.id ?? "";
    if (league) data = await getMarketData(await getOverview(league, type), league);
  } catch (e) {
    console.error("Failed to load prices:", e);
  }

  return (
    <main className="mx-auto max-w-6xl space-y-6 px-4 py-3 pb-10 lg:px-6 lg:py-6">
      <PageHeader
        page="prices"
        title="PoE2 Exchange Rates"
        intro="Pick an item to see its chart and calculate your profit."
        leagues={leagues}
        league={league}
        type={type}
        categories={CATEGORIES}
      />
      {!data ? (
        <Notice alert>Prices aren&apos;t available right now. Reload the page in a few minutes.</Notice>
      ) : data.rows.length === 0 ? (
        <Notice>No prices yet for {CATEGORIES[type]} in {league}. Pick another category or league.</Notice>
      ) : (
        <Market key={`${league}|${type}`} data={data} league={league} />
      )}
      <PageFooter />
    </main>
  );
}
