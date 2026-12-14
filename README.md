# beyblade-x-open-dataset

An open, JSON-Schema-validated, zero-dependency dataset of **Beyblade X** (`BX`, `UX`, and `CX` series) releases and parts — with multilingual names and descriptions across **English**, **Cantonese (`zh-HK`)**, **Traditional Chinese (`zh-TW`)**, **Simplified Chinese (`zh-CN`)**, and **Japanese (`ja`)**.

Maintained openly for Beyblade X tools, combo builders, tournament brackets, weight trackers, and mobile apps (including **[321GoShoot](https://outsmartchad.com/writing/2026-12-14-architecture-for-thirty-thousand-players)**).

> **Disclaimer:** Factual reference dataset compiled for community interoperability. Contains no copyrighted product images or proprietary assets. Not affiliated with or endorsed by Takara Tomy, Hasbro, or ADK Emotions.

---

## Snapshot Coverage (`2026-12-14`)

| Collection | Records | Breakdown |
|---|---|---|
| `data/beyblades.json` | **345** releases | `183` BX · `80` UX · `82` CX |
| `data/parts/blade.json` | **344** parts | BX / UX Blades |
| `data/parts/ratchet.json` | **348** parts | Ratchets |
| `data/parts/bit.json` | **356** parts | Bits |
| `data/parts/lockChip.json` | **87** parts | CX Lock Chips |
| `data/parts/mainBlade.json` | **84** parts | CX Main Blades |
| `data/parts/assistBlade.json` | **85** parts | CX Assist Blades |
| `data/parts/metalBlade.json` | **22** parts | CX Metal Blades |
| `data/parts/overBlade.json` | **24** parts | CX Over Blades |
| **Total Parts** | **1,350** parts | 100% component referential integrity verified |

---

## Repository Layout

```text
data/
  beyblades.json           # 345 full releases, sorted newest-first (JST releaseDate)
  parts/
    blade.json             # One file per part category for clean PR diffs
    ratchet.json
    bit.json
    lockChip.json
    mainBlade.json
    assistBlade.json
    metalBlade.json
    overBlade.json
schemas/
  beyblade.schema.json     # JSON Schema Draft 2020-12
  part.schema.json         # JSON Schema Draft 2020-12
scripts/
  validate.mjs             # Zero-dependency schema + referential integrity validator
  stats.mjs                # Dataset breakdown & latest releases CLI
```

---

## Usage & Validation

No `npm install` required — all scripts run on stock Node.js 18+:

```bash
npm run validate
npm run stats
```

### Example: Load in JavaScript / TypeScript

```js
import beys from "./data/beyblades.json" with { type: "json" };
import blades from "./data/parts/blade.json" with { type: "json" };

const cxReleases = beys.filter((b) => b.series === "CX");
console.log(`Loaded ${cxReleases.length} CX releases and ${blades.length} blades.`);
```

---

## Contributing

New Takara Tomy / BX / UX / CX releases drop every month — PRs are welcome! See [CONTRIBUTING.md](CONTRIBUTING.md). Every PR is automatically checked by GitHub Actions (`npm run validate`).

## Related Open-Source Releases

- **[beypass-ble-sdk](https://github.com/outsmartchad/beypass-ble-sdk)** — Native Swift & Kotlin BLE SDK, RPM curve parser, and GATT protocol spec for the BeyBattle Pass (`BEYBLADE_TOOL01`).
- **[swift-kotlin-wire](https://github.com/outsmartchad/swift-kotlin-wire)** — Single-source Swift ↔ Kotlin ↔ TypeScript wire-contract codegen & compile-time 7-language `L.swift` / `strings.xml` localization toolkit.
- **Engineering deep-dive** — [Architecture for Thirty Thousand Players](https://outsmartchad.com/writing/2026-12-14-architecture-for-thirty-thousand-players).

## License

- Dataset files under `data/` are dedicated to the public domain under **CC0-1.0**.
- Schemas and scripts under `schemas/` and `scripts/` are licensed under **MIT**. See [LICENSE](LICENSE).
