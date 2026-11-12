# Health Atlas

Public health data explorer built with **React, TypeScript and Vite**. Health Atlas brings historical COVID-19 reports, diabetes prevalence and tuberculosis incidence into one responsive interface, with transparent sources and reproducible local datasets.

Explore trends, compare countries and export the selected observations. The interface defaults to **English**, with an **Italian** language option. No account, API key or backend is required.

![Health Atlas overview](docs/screenshots/panoramica.png)

## Project overview

Health Atlas provides three complementary ways to explore public health:

- **COVID-19** — confirmed cases and reported deaths from the completed JHU CSSE historical archive;
- **Diabetes** — WHO age-standardised prevalence estimates for adults aged 18 and over;
- **Tuberculosis** — WHO estimated incidence rates per 100,000 people.

The application includes:

- disease, indicator, country and time-period filters;
- comparisons of the same indicator across up to four countries;
- interactive charts with tooltips, legends, explicit units and keyboard navigation;
- a paginated data table with uncertainty bounds and missing-value labels;
- CSV downloads containing every selected observation, source metadata and units;
- shareable URLs that preserve filters and language;
- browser-local favourites, with no registration;
- English and Italian interfaces, with a language selector and a saved preference;
- a sources and methodology page documenting definitions, transformations and limitations;
- responsive layouts, visible keyboard focus and loading, error, empty and partial-data states.

For COVID-19, the explorer supports cumulative totals, daily differences, weekly totals and a seven-day moving average. Negative reporting revisions remain visible in the data and calculations.

## Interface previews

### Compare countries

![Tuberculosis incidence compared across four countries](docs/screenshots/confronto.png)

### Mobile explorer

<p align="center">
  <img src="docs/screenshots/mobile.png" alt="Health Atlas explorer on a mobile viewport" width="340" />
</p>

The screenshots show the running application with the included official datasets.

## Technology and architecture

| Area                   | Technology                          | Responsibility                                             |
| ---------------------- | ----------------------------------- | ---------------------------------------------------------- |
| Interface              | React 18, TypeScript                | Navigation, filters, favourites and bilingual presentation |
| Charts                 | Recharts                            | Interactive time series and country comparisons            |
| Build                  | Vite                                | Local development and static production output             |
| Data pipeline          | Python standard library, curl       | Acquisition, validation and normalisation                  |
| Verification           | Vitest, Python unittest, Playwright | Statistical, data, URL, export and browser checks          |
| Continuous integration | GitHub Actions                      | Clean installation, typecheck, lint, tests and build       |

```text
Official JHU / WHO sources
          │ dataset update script
          ▼
Validated JSON snapshots + source manifest
          │ bundled with the static site
          ▼
React explorer ── filters and statistical transformations
          │
          ├── charts and accessible tables
          ├── country comparisons and CSV export
          └── shareable URLs and local favourites
```

The browser reads datasets from the same static host as the application. It does not contact JHU or WHO during normal use. Dataset acquisition is separate from interface rendering and statistical calculations.

## Requirements

- **Node.js 22.22.1 or newer** and npm; `.nvmrc` specifies the tested Node version.
- **Python 3.10 or newer** for data-pipeline tests and dataset updates.
- Internet access for the initial dependency installation.
- **curl** and internet access when updating the official datasets.

The normal application startup and production build use the datasets already committed to the repository. No credentials or secret environment variables are needed.

## Run locally

From the project directory:

```bash
npm ci
npm run dev
```

Open [http://localhost:3016](http://localhost:3016). If that port is occupied, Vite prints an alternative. To choose a port explicitly:

```bash
npm run dev -- --port 3020
```

Use the language selector in the header to switch between **English** and **Italiano**. The preference is saved locally; an explicit `lang=en` or `lang=it` URL parameter takes precedence when opening a shared view.

## Try the complete workflow

1. Open **Explore** and select one of the three disease modules.
2. Choose an indicator, country and time period.
3. For COVID-19, switch between cumulative totals, new reports, weekly totals and the moving average.
4. Open **Compare** and select up to four countries.
5. Read exact observations and uncertainty bounds in the table, or download them using **Export CSV**.
6. Use **Share** to copy the current view, or **Save view** to keep it on this device.
7. Open **Sources and methodology** to inspect definitions, coverage and limitations.

## Included datasets

| Module       | Official indicator                             | Observation period     | Unit and population                                                |
| ------------ | ---------------------------------------------- | ---------------------- | ------------------------------------------------------------------ |
| COVID-19     | JHU CSSE global confirmed / deaths time series | 22 Jan 2020–9 Mar 2023 | Cumulative reports; all ages and sexes                             |
| Diabetes     | WHO GHO `NCD_DIABETES_PREVALENCE_AGESTD`       | 1990–2022              | % of adults aged 18+, both sexes, age-standardised                 |
| Tuberculosis | WHO GHO `MDG_0000000020`                       | 2000–2025              | Estimated cases per 100,000 people; all ages and sexes, crude rate |

The included snapshots cover **12 countries**: Australia, Brazil, Canada, France, Germany, Italy, Japan, Portugal, South Africa, Spain, Sweden and the United States. They were retrieved on **12 November 2026** and occupy approximately **240 KB** of JSON. The retrieval date is separate from the observation dates.

This is a selected common coverage, not a worldwide total. Missing observations remain missing, and country comparisons do not silently substitute a different year. Summary cards show the latest available observation within the selected period; annual prevalence values and rates are never added together.

For definitions, uncertainty bounds, geographic differences and the complete update procedure, see [Data and methodology](docs/DATA.md).

## Build and static hosting

```bash
npm run build
npm run preview
```

Stop the development server before starting the preview on the same port. The production output is in `dist/`; publish its contents to a static host. Open the application through HTTP rather than opening `index.html` with `file://`.

For GitHub Pages hosted under a repository path, set the base path at build time:

```bash
BASE_PATH=/health-atlas/ npm run build
npm run preview -- --base=/health-atlas/
```

The default base path is `/`, suitable for a root domain. Dataset requests respect the configured prefix. Navigation uses query parameters, so a server-side SPA route fallback is unnecessary.

The CI workflow validates the project without deploying it. No live-demo URL is listed until a deployment exists.

## Tests and checks

```bash
npm run typecheck
npm run lint
npm test
npm run build
```

The unit tests cover normalisation, missing values, negative revisions, weekly aggregation, moving averages, time filters, dimensional consistency, CSV export and URL selections. Language tests cover English defaults, explicit language selection and locale-sensitive formatting.

With the production preview running, execute the browser checks in another terminal:

```bash
npx playwright install chromium
npm test -- --browser
```

The browser script uses Google Chrome at `/usr/bin/google-chrome` when available, otherwise Playwright Chromium. `CHROME_PATH` selects a different executable and `APP_URL` selects the application URL. The script checks desktop and mobile flows and records real screenshots under `docs/screenshots/`.

`npm test -- --all --browser` runs typecheck, lint, unit tests, build and browser checks together, with the preview already running. See [Verification notes](docs/VERIFICATION.md) for results and limits.

## Update the datasets

```bash
npm run data:update
npm test
npm run build
```

The updater validates dimensions and country coverage before generating the snapshots. It records exact source URLs, original-response SHA-256 hashes, observation periods and the retrieval date in `public/data/manifest.json`. It never replaces an unavailable official source with synthetic data.

Detailed replay instructions are available in [Data and methodology](docs/DATA.md#reproducing-the-transformation).

## Repository structure

```text
.
├── src/
│   ├── App.tsx                  Navigation, selections and data table
│   ├── ChartPanel.tsx           Interactive chart and export controls
│   ├── PeriodInput.tsx          Validated time-period input
│   ├── Sources.tsx              Sources and methodology interface
│   ├── model.ts                 Types and indicator metadata
│   ├── data.ts                  Snapshot loading and structural validation
│   ├── stats.ts                 Pure calculations, filters and CSV export
│   ├── state.ts                 URL state and browser-local favourites
│   ├── i18n.ts                  Language preference and locale helpers
│   ├── translations.en.json     English translations for Italian source labels
│   └── core.test.ts             Unit and snapshot checks
├── public/data/                 Bundled official snapshots and manifest
├── scripts/                     Dataset updater, Python tests and browser checks
├── docs/
│   ├── screenshots/             Real interface previews
│   ├── DATA.md                  Data definitions and reproducibility
│   └── VERIFICATION.md          Verification results and limitations
├── .github/workflows/ci.yml     Automated project checks
├── ATTRIBUTIONS.md              Dataset and dependency attribution
└── README.md
```

Dependencies, IDE settings, secrets and generated build output are excluded from version control. The lockfile fixes the installed dependency versions. A `minimatch >=11.0.1` override addresses an advisory in development tooling; compatibility is covered by lint and tests.

## Design scope

Health Atlas is a portfolio project for exploring public health evidence. Its snapshots are historical observations and estimates, not live surveillance data. The chart shows central estimates; uncertainty bounds are available in the table and CSV.

It does not include accounts, authentication, a database, machine-learning forecasts, notifications or a complex backend. Favourites stay on the current browser and device. The project is not intended for clinical decisions.

## Attribution and licensing

See [ATTRIBUTIONS.md](ATTRIBUTIONS.md) for JHU CC BY 4.0 attribution, WHO/NCD-RisC data conditions and dependency rights. Dataset licences remain separate from the application code. No project-wide open-source licence has been selected for the application code.

Health Atlas is not affiliated with or endorsed by WHO or Johns Hopkins University.

## Author

[Federico Santorsola](https://github.com/Frero0)
