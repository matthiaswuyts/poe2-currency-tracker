# PoE2 currency tracker

Koersen, 7-daagse grafieken en een flip-calculator voor Path of Exile 2. Gebouwd met Next.js, TypeScript, Tailwind en shadcn/ui, data van de [publieke economie-API van poe.ninja](https://poe.ninja/docs/api).

## Lokaal draaien

```bash
npm install
npm run dev
```

Zonder toegang tot poe.ninja: start `npm run mock` en daarna `POE_NINJA_BASE=http://127.0.0.1:4010 npm run dev`. `npm test` controleert het rekenwerk.

## Goed om te weten

- De server haalt de data op en bewaart ze 15 minuten, zodat bezoekers poe.ninja niet rechtstreeks belasten.
- De grafiek toont de koers in de munt waarmee het item het meest verhandeld wordt, zoals poe.ninja die levert.
- poe.ninja geeft geen garantie op stabiliteit: het formaat kan zonder aankondiging wijzigen.
- Inloggen met een PoE-account zit er niet in, want GGG verwerkt momenteel geen nieuwe OAuth-apps.

This product isn't affiliated with or endorsed by Grinding Gear Games in any way.
