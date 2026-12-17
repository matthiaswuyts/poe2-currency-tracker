import type { NextRequest } from "next/server";
import { itemName, recentHours } from "@/lib/ggg";
import { BASES, BASE_ID, buildBook, quote, rate } from "@/lib/market";
import { getLeagues } from "@/lib/poe";

export const maxDuration = 60;

export async function GET(req: NextRequest) {
  const league = req.nextUrl.searchParams.get("league") ?? "";
  const item = req.nextUrl.searchParams.get("item") ?? "";
  if (!itemName(item)) return Response.json({ error: "Unknown item" }, { status: 400 });
  try {
    if (!(await getLeagues()).some((l) => l.id === league)) {
      return Response.json({ error: "Unknown league" }, { status: 400 });
    }
    const hours = await recentHours(24);
    const points = hours.reverse().flatMap(({ hour, markets }) => {
      const book = markets && buildBook(markets, league);
      const q = book && quote(book, item);
      if (!q) return [];
      const self = BASES.find((b) => BASE_ID[b] === item);
      const price = Object.fromEntries(
        BASES.map((b) => [b, self ? rate(book, self, b) : q.value / rate(book, b, "exalted")]),
      );
      return [{ hour, ...price }];
    });
    return Response.json(
      { points },
      { headers: { "Cache-Control": "public, s-maxage=600, stale-while-revalidate=3600" } },
    );
  } catch (e) {
    console.error("History failed:", e);
    return Response.json({ error: "History unavailable" }, { status: 502 });
  }
}
