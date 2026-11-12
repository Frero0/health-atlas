# Release verification

## Data and dependencies

- Real JHU and GHO endpoints were downloaded without credentials. The GHO indicator registry was checked: `TB_1` is treatment coverage and was excluded; incidence uses `MDG_0000000020`. Diabetes selects adults 18+ and excludes the 30+ age group.
- Snapshots cover 12 countries: COVID 2020–2023, diabetes 1990–2022 and TB 2000–2025. Original responses are identified by manifest hashes. Normalisation was replayed using the downloaded originals.
- Clean installation with `npm ci --offline` succeeded using cached dependencies; the lockfile is committed. A first installation normally requires registry access.
- The final dependency installation reported zero vulnerabilities. The initially reported moderate minimatch advisory was addressed using an override to 11.0.1 or newer. The npm advisory service was checked in addition to the offline audit.

## Automated checks

`npm test -- --all --browser` runs typecheck, lint, unit tests, build and browser checks in sequence, with a preview server already running.

The release passes 18 Vitest tests and 3 Python unittest tests (21 in total). The verified statistical and data checks include:

- TypeScript strict checking and ESLint;
- missing values, daily differences, negative revisions and seven-day averages;
- Monday-based weekly totals, partial weeks and inclusive time filters;
- URL round trips, invalid selections and CSV quoting;
- official snapshot structure, uncertainty bounds and dimensional consistency;
- annual gaps retained on the correct year;
- Python normalisation checks for missing values versus zero, dimensions, duplicates and provincial CSV aggregation.

The production build succeeds without contacting data providers. It contains approximately 566 KB of JavaScript (170 KB gzip), 15 KB of CSS (4 KB gzip) and 240 KB of JSON snapshots.

## Browser verification

Chrome headless on Linux, controlled by Playwright, against a Vite production preview. Desktop viewport: 1440×1000. Mobile: 390×844, with additional overflow checks at 320×750.

Verified flows:

1. Overview and access to all three modules.
2. Diabetes filters: France, 2010–2020, with the summary card matching the selected final observation.
3. Actual CSV download and file inspection, including country, period and uncertainty columns.
4. Favourites: saving, persistence after reload and restoration from the overview.
5. Share button: clipboard contents checked; reopening the URL restores the selection.
6. COVID deaths with cumulative totals, daily reports, weekly totals and moving averages.
7. TB comparison across four countries, with remaining country checkboxes disabled at the limit.
8. Source definitions and WHO indicator identifiers.
9. Keyboard focus and a visible chart tooltip after keyboard navigation.
10. No page overflow at 390 px, or with four countries at 320 px; wide tables scroll within their own container.
11. Reloading with remote official sources blocked: bundled data remains available without external requests.
12. No console errors, JavaScript exceptions or failed requests in ordinary production flows.
13. Empty state using the unavailable first COVID daily difference.
14. Error and retry states using a simulated HTTP 503 for a local snapshot. This is a test-only simulation; no mock data is shipped.

The complete browser flow also passed under the `/health-atlas/` base path to check static hosting in a subdirectory. Real screenshots are stored under `screenshots/`.

## Language verification

The bilingual release adds checks for the English default, English/Italian switching, preference persistence, explicit language parameters in shared URLs, translated metadata and locale-sensitive dates and numbers. Browser checks retain the Italian regression flow and verify English views and exports separately.

## Limits

The Chrome DevTools connector had no display and the connected CUA browser was unavailable. Browser verification used local headless Chrome through the test script.

Physical devices, Safari, Firefox and screen readers were not tested. Keyboard checks and the table alternative do not constitute WCAG certification. Intentional React StrictMode request cancellations in development were distinguished from production request failures.

GitHub Actions is configured but has not been run remotely. No remote repository has been created and no push or deployment has been performed. Dataset attribution and conditions are documented separately.
