import { Card, CardContent } from "@/components/ui/card";
import { Filters } from "@/components/filters";
import { Market } from "@/components/market";
import { CATEGORIES, getLeagues, getOverview, type League, type Overview } from "@/lib/poe";

export const dynamic = "force-dynamic";

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };

export default async function Page({ searchParams }: Props) {
  const params = await searchParams;
  let leagues: League[] = [];
  let data: Overview | null = null;
  let league = "";
  const type =
    typeof params.type === "string" && Object.hasOwn(CATEGORIES, params.type)
      ? params.type
      : "Currency";

  try {
    leagues = await getLeagues();
    league = leagues.find((l) => l.id === params.league)?.id ?? leagues[0]?.id ?? "";
    if (league) data = await getOverview(league, type);
  } catch (e) {
    console.error("Failed to fetch rates:", e);
  }

  return (
    <main className="mx-auto max-w-6xl space-y-6 px-4 py-6 lg:px-6 lg:py-10">
      <header className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight lg:text-3xl">PoE2 Exchange Rates</h1>
          <p className="mt-1 text-muted-foreground">
            Pick an item to see its chart and calculate your profit.
          </p>
        </div>
        {leagues.length > 0 && (
          <Filters leagues={leagues} league={league} type={type} categories={CATEGORIES} />
        )}
      </header>

      {!data ? (
        <Card role="alert">
          <CardContent>
            Rates from poe.ninja aren&apos;t available right now. Reload the page in a few minutes.
          </CardContent>
        </Card>
      ) : data.lines.length === 0 ? (
        <Card>
          <CardContent>
            No rates yet for {CATEGORIES[type]} in {league}. Pick another category or league.
          </CardContent>
        </Card>
      ) : (
        <Market key={`${league}|${type}`} data={data} />
      )}

      <footer className="space-y-1 border-t pt-4 text-sm text-muted-foreground">
        <p>
          Rates from{" "}
          <a className="text-foreground underline underline-offset-4" href="https://poe.ninja/poe2/economy">
            poe.ninja
          </a>
          , refreshed about every hour. These are averages, not live listings.
        </p>
        <p>
          This product isn&apos;t affiliated with or endorsed by Grinding Gear Games in any way.
        </p>
      </footer>
    </main>
  );
}
