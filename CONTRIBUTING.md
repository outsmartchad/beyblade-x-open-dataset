# Contributing New Beyblade X Releases

Thank you for helping keep the open Beyblade X dataset up to date!

## How to Add a New Release (`BX`, `UX`, or `CX`)

1. **Add the constituent parts first** under `data/parts/*.json`:
   - `BX` / `UX` releases normally add entries to `blade.json`, `ratchet.json`, and `bit.json`.
   - `CX` releases also add entries to `lockChip.json`, `mainBlade.json`, `assistBlade.json` (and `metalBlade.json` / `overBlade.json` for Metal/Over CX systems).
   - Keep entries sorted by `releaseDate` descending (`YYYY-MM-DD`, Japan Standard Time), then `setID`, then `id`.
   - Omit `type` on neutral components rather than writing `""` or `null`.
2. **Add the full release** to `data/beyblades.json`, linking each component slot under `components` to its exact `id` in `data/parts/*.json`.
3. **Run the validator locally**:

   ```bash
   npm run validate
   npm run stats
   ```

4. **Open a Pull Request** — GitHub Actions runs `npm run validate` on every PR and checks schema conformance, unique IDs, and 100% component referential integrity.

## Data Guidelines

- **Factual metadata only:** do not add copyrighted official product photography, third-party CDN URLs, or proprietary backend identifiers.
- **Multilingual names:** include `en`, `zhHant` (or `zhHk` for Cantonese community naming where distinct), and `ja` whenever officially announced.
- **Weights:** `weightGrams` should reflect community-measured or published gram averages (positive number).
