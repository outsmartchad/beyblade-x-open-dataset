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
const SERIES = new Set(["BX", "UX", "CX"]);
const TYPES = new Set(["attack", "defense", "stamina", "balance"]);
const ROTATIONS = new Set(["right", "left", "dual", "both-right-origin", "both-left-origin"]);
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const FORBIDDEN_RE = /(firebasestorage|storage\.googleapis\.com|goshoot-dec09)/i;

const errors = [];
function fail(ctx, msg) {
  errors.push(`${ctx}: ${msg}`);
}

function validateStats(ctx, stats, allowWeight = false) {
  if (!stats || typeof stats !== "object") {
    fail(ctx, "missing stats object");
    return;
  }
  const allowed = new Set(["attack", "defense", "stamina", "burst", "dash"]);
  if (allowWeight) allowed.add("weightGrams");
  for (const k of ["attack", "defense", "stamina", "burst", "dash"]) {
    if (typeof stats[k] !== "number" || !Number.isFinite(stats[k]) || stats[k] < 0) {
      fail(ctx, `stats.${k} must be a non-negative number`);
    }
  }
  for (const k of Object.keys(stats)) {
    if (!allowed.has(k)) fail(ctx, `unexpected stats key "${k}"`);
  }
}

function validateNames(ctx, names) {
  if (!names || typeof names !== "object" || Object.keys(names).length === 0) {
    fail(ctx, "names must have at least one locale");
    return;
  }
  for (const [lang, val] of Object.entries(names)) {
    if (typeof val !== "string" || val.trim().length === 0) {
      fail(ctx, `names.${lang} must be a non-empty string`);
    }
  }
}

// 1. Validate all part category files
const partIdsByCat = Object.fromEntries(CATEGORIES.map((c) => [c, new Set()]));
const globalPartIds = new Set();
let totalParts = 0;

for (const cat of CATEGORIES) {
  const filePath = path.join(DATA_DIR, "parts", `${cat}.json`);
  if (!fs.existsSync(filePath)) {
    fail(filePath, "missing category file");
    continue;
  }
  const raw = fs.readFileSync(filePath, "utf8");
  if (FORBIDDEN_RE.test(raw)) {
    fail(filePath, "contains forbidden proprietary storage URL");
  }
  const items = JSON.parse(raw);
  if (!Array.isArray(items)) {
    fail(filePath, "root must be an array");
    continue;
  }
  totalParts += items.length;

  for (let i = 0; i < items.length; i++) {
    const p = items[i];
    const ctx = `parts/${cat}.json[${i}] (${p?.id ?? "no-id"})`;
    if (typeof p.id !== "string" || !p.id.trim()) fail(ctx, "missing id");
    else {
      if (globalPartIds.has(p.id)) fail(ctx, `duplicate part id "${p.id}"`);
      globalPartIds.add(p.id);
      partIdsByCat[cat].add(p.id);
    }
    if (p.category !== cat) fail(ctx, `category "${p.category}" does not match file "${cat}"`);
    if (!SERIES.has(p.series)) fail(ctx, `invalid series "${p.series}"`);
    if (p.type !== undefined && !TYPES.has(p.type)) fail(ctx, `invalid type "${p.type}"`);
    if (p.rotation !== undefined && !ROTATIONS.has(p.rotation)) {
      fail(ctx, `invalid rotation "${p.rotation}"`);
    }
    if (p.releaseDate !== undefined && !DATE_RE.test(p.releaseDate)) {
      fail(ctx, `invalid releaseDate "${p.releaseDate}"`);
    }
    if (p.heightMm !== undefined && (typeof p.heightMm !== "number" || p.heightMm < 0)) {
      fail(ctx, `invalid heightMm`);
    }
    if (p.weightGrams !== undefined && (typeof p.weightGrams !== "number" || p.weightGrams < 0)) {
      fail(ctx, `invalid weightGrams`);
    }
    if (p.tags !== undefined && (!Array.isArray(p.tags) || p.tags.some((t) => typeof t !== "string" || !t.trim()))) {
      fail(ctx, "tags must be an array of non-empty strings");
    }
    validateNames(ctx, p.names);
    validateStats(ctx, p.stats, false);
  }
}

// 2. Validate beyblades.json and component referential integrity
const beyFile = path.join(DATA_DIR, "beyblades.json");
const beyRaw = fs.readFileSync(beyFile, "utf8");
if (FORBIDDEN_RE.test(beyRaw)) {
  fail(beyFile, "contains forbidden proprietary storage URL");
}
const beys = JSON.parse(beyRaw);
if (!Array.isArray(beys)) fail(beyFile, "root must be an array");

const beyIds = new Set();
let verifiedRefs = 0;
for (let i = 0; i < beys.length; i++) {
  const b = beys[i];
  const ctx = `beyblades.json[${i}] (${b?.id ?? "no-id"})`;
  if (typeof b.id !== "string" || !b.id.trim()) fail(ctx, "missing id");
  else {
    if (beyIds.has(b.id)) fail(ctx, `duplicate beyblade id "${b.id}"`);
    beyIds.add(b.id);
  }
  if (!SERIES.has(b.series)) fail(ctx, `invalid series "${b.series}"`);
  if (!TYPES.has(b.type)) fail(ctx, `invalid type "${b.type}"`);
  if (b.releaseDate !== undefined && !DATE_RE.test(b.releaseDate)) {
    fail(ctx, `invalid releaseDate "${b.releaseDate}"`);
  }
  validateNames(ctx, b.names);
  validateStats(ctx, b.stats, true);

  if (b.components) {
    for (const [slot, partId] of Object.entries(b.components)) {
      if (!partIdsByCat[slot]) {
        fail(ctx, `unknown component slot "${slot}"`);
      } else if (!partIdsByCat[slot].has(partId)) {
        fail(ctx, `dangling component ref components.${slot}="${partId}" not found in parts/${slot}.json`);
      } else {
        verifiedRefs++;
      }
    }
  }
}

if (errors.length > 0) {
  console.error(`Validation FAILED with ${errors.length} error(s):`);
  for (const e of errors.slice(0, 50)) console.error(`  - ${e}`);
  process.exit(1);
}

console.log(
  `Validation PASSED: ${beys.length} beyblades, ${totalParts} parts across ${CATEGORIES.length} categories, ${verifiedRefs} component links verified, 0 errors.`
);
