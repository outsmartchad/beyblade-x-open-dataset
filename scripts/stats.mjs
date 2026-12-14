#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const DATA_DIR = path.join(ROOT, "data");
const CATEGORIES = [
  "blade",
  "ratchet",
  "bit",
  "lockChip",
  "mainBlade",
  "assistBlade",
  "metalBlade",
  "overBlade",
];

const beys = JSON.parse(fs.readFileSync(path.join(DATA_DIR, "beyblades.json"), "utf8"));
const bySeries = {};
const byType = {};
for (const b of beys) {
  bySeries[b.series] = (bySeries[b.series] || 0) + 1;
  byType[b.type] = (byType[b.type] || 0) + 1;
}

let totalParts = 0;
const byCategory = {};
let withWeight = 0;
for (const cat of CATEGORIES) {
  const arr = JSON.parse(fs.readFileSync(path.join(DATA_DIR, "parts", `${cat}.json`), "utf8"));
  byCategory[cat] = arr.length;
  totalParts += arr.length;
  withWeight += arr.filter((p) => typeof p.weightGrams === "number" && p.weightGrams > 0).length;
}

console.log("=== Beyblade X Open Dataset Summary ===");
console.log(`Beyblades: ${beys.length}`);
console.log("  By series:", bySeries);
console.log("  By type:  ", byType);
console.log(`Parts:     ${totalParts} (${withWeight} with measured weightGrams)`);
console.log("  By category:", byCategory);
console.log("\nLatest 10 releases:");
for (const b of beys.slice(0, 10)) {
  const label = b.names.en || b.names.zhHant || b.names.ja;
  console.log(`  ${b.releaseDate ?? "TBD       "} | ${b.series} | ${(b.setID ?? "-").padEnd(9)} | ${label}`);
}
