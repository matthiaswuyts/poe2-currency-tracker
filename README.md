# PoE2 Currency Tracker

Exchange rates, 7-day charts and a flip calculator for Path of Exile 2.

**Live:** https://poe2-currency-tracker-zeta.vercel.app

Built with Next.js, TypeScript, Tailwind CSS and shadcn/ui. Data comes from the [public poe.ninja economy API](https://poe.ninja/docs/api).

## Run locally

Requires Node.js 22.18 or later.

```bash
npm install
npm run dev
```

To work without access to poe.ninja, run `npm run mock` and then `POE_NINJA_BASE=http://127.0.0.1:4010 npm run dev` in a second terminal. `npm test` checks the calculations.

## Good to know

- The server fetches the data and caches it for 15 minutes, so visitors don't hit poe.ninja directly.
- Charts show the price in the currency an item is traded against most, which is how poe.ninja provides it.
- poe.ninja makes no stability guarantee: the format can change without notice.
- There is no Path of Exile login, because GGG is not processing new OAuth applications at the moment.

This product isn't affiliated with or endorsed by Grinding Gear Games in any way.
