// Regenerates data/items.json: item id -> English name for stackable items.
// Run `npm run items` after a game patch adds new items.
import { writeFile } from "node:fs/promises";

const SOURCE = "https://raw.githubusercontent.com/repoe-fork/poe2/master/data/base_items.json";
const CLASSES = new Set([
  "StackableCurrency", "SoulCore", "MapFragment", "Omen", "Breachstone", "VaultKey", "TowerAugmentation",
  "IncubatorStackable", "UncutSkillGemStackable", "UncutReservationGemStackable", "UncutSupportGemStackable",
  "PinnacleKeyStackable", "UltimatumKey", "Support Skill Gem", "UniqueFragment", "AtlasUpgradeItem", "Currency",
]);

const res = await fetch(SOURCE);
if (!res.ok) throw new Error(`RePoE returned status ${res.status}`);
const items = Object.entries(await res.json())
  .filter(([, v]) => CLASSES.has(v.item_class) && v.name && !v.name.includes("DNT"))
  .map(([id, v]) => [id.replace("Metadata/Items/", ""), v.name])
  .sort(([a], [b]) => (a < b ? -1 : 1));
await writeFile("data/items.json", JSON.stringify(Object.fromEntries(items), null, 0) + "\n");
console.log(`${items.length} items`);
