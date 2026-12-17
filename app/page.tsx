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
    console.error("Koersen ophalen mislukt:", e);
  }

  return (
    <main className="mx-auto max-w-6xl space-y-6 px-4 py-6 lg:px-6 lg:py-10">
      <header className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight lg:text-3xl">PoE2 wisselkoersen</h1>
          <p className="mt-1 text-muted-foreground">
            Kies een item om de grafiek te zien en je winst te berekenen.
          </p>
        </div>
        {leagues.length > 0 && (
          <Filters leagues={leagues} league={league} type={type} categories={CATEGORIES} />
        )}
      </header>

      {!data ? (
        <Card role="alert">
          <CardContent>
            De koersen van poe.ninja zijn nu niet bereikbaar. Herlaad de pagina over een paar minuten.
          </CardContent>
        </Card>
      ) : data.lines.length === 0 ? (
        <Card>
          <CardContent>
            Nog geen koersen voor {CATEGORIES[type]} in {league}. Kies een andere categorie of league.
          </CardContent>
        </Card>
      ) : (
        <Market key={`${league}|${type}`} data={data} />
      )}

      <footer className="space-y-1 border-t pt-4 text-sm text-muted-foreground">
        <p>
          Koersen van{" "}
          <a className="text-foreground underline underline-offset-4" href="https://poe.ninja/poe2/economy">
            poe.ninja
          </a>
          , ongeveer elk uur ververst. Het zijn gemiddelden, geen live aanbiedingen.
        </p>
        <p lang="en">
          This product isn&apos;t affiliated with or endorsed by Grinding Gear Games in any way.
        </p>
      </footer>
    </main>
  );
}
