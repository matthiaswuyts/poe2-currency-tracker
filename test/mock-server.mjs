// Nagebootste poe.ninja-antwoorden om lokaal te testen zonder internet.
import { createServer } from "node:http";
const names = { divine: "Divine Orb", exalted: "Exalted Orb", chaos: "Chaos Orb", test: "Testitem met een bijzonder lange naam" };
const items = Object.entries(names).map(([id, name]) => ({ id, name }));
const line = (id, primaryValue, volumePrimaryValue, maxVolumeCurrency, maxVolumeRate, data) =>
  ({ id, primaryValue, volumePrimaryValue, maxVolumeCurrency, maxVolumeRate, sparkline: { totalChange: data.at(-1) ?? 0, data } });
const overview = {
  core: { primary: "divine", secondary: "chaos", rates: { exalted: 193.5, chaos: 31.71 }, items: items.slice(0, 3) },
  items,
  lines: [
    line("divine", 1, 61162, "chaos", 0.03154, [null, null, 0, 8.97, 28.47, 50.48, 78.91]),
    line("exalted", 0.005167, 13827, "divine", 193.5, [null, null, 0, -43.86, -63.27, -69.18, -75.05]),
    line("chaos", 0.03154, 61162, "divine", 31.71, [null, null, 0, -8.21, -22.43, -34.09, -44.59]),
    line("test", 12.5, 40, "divine", 0.08, []),
  ],
};
createServer((req, res) => {
  res.setHeader("content-type", "application/json");
  const url = new URL(req.url, "http://x");
  if (url.pathname.endsWith("/leagues")) return res.end(JSON.stringify([{ id: "Test League", name: "Test League" }, { id: "Standard", name: "Standard" }]));
  res.end(JSON.stringify(url.searchParams.get("type") === "Breach" ? { ...overview, lines: [] } : overview));
}).listen(4010, "127.0.0.1");
