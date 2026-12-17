# PoE2 Currency Tracker

Exchange rates, hourly charts and flip routes for Path of Exile 2, based on GGG's official trade data.

**Live:** https://poe2-currency-tracker-zeta.vercel.app

## Features

- **Prices:** the average rate of real trades in the last full hour, in Exalted, Chaos or Divine Orbs
- **Charts:** the last 24 hours per hour, and the last 7 days per day
- **Best flips:** items that sell for more in one currency than they cost in another, with how often the route was profitable recently, volume and gold fee
- **Flip calculator:** profit and gold fee for your own amounts and prices
- **Favorites:** starred items stay on top, saved in your browser

## Data sources

| Source | Used for |
| --- | --- |
| [GGG Currency Exchange API](https://www.pathofexile.com/developer/docs/reference#currencyexchange) | Prices, volume, hourly history, flips. Public, no key needed |
| [poe.ninja](https://poe.ninja/docs/api) | Leagues, categories, icons, 7-day history, and prices when an item had no trades |
| [RePoE](https://github.com/repoe-fork/poe2) | Item names (`data/items.json`) |
| [PoE2DB](https://poe2db.tw/us/Currency_Exchange) | Gold fees (`lib/gold.ts`) |

GGG publishes one file per finished hour, so prices are never live. The server caches every hour, because it never changes afterwards.

## Run locally

Built with Next.js, TypeScript, Tailwind CSS and shadcn/ui. Requires Node.js 22.18 or later.

```bash
npm install
npm run dev
```

- `npm test` checks the calculations.
- `npm run items` refreshes the item names after a game patch.

## Roadmap

1. Price alerts through Discord or the browser
2. League comparison: day 5 of this league next to day 5 of earlier ones
3. Trade log to track your real profit
4. Path of Exile 1 support, which the same GGG endpoint already offers
5. Account login with characters, once GGG accepts new OAuth applications

This product isn't affiliated with or endorsed by Grinding Gear Games in any way.
