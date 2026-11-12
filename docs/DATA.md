# Data and methodology

Health Atlas bundles official snapshots for reproducible exploration. Retrieval dates describe when the files were acquired; observation dates describe the period measured. None of the datasets represents a real-time situation.

## Sources and dimensions

### COVID-19

[JHU CSSE COVID-19 Data](https://github.com/CSSEGISandData/COVID-19), global confirmed cases and deaths time series. Observations run from **22 January 2020 to 9 March 2023**, when the archive ended.

Both indicators are cumulative reports across all ages and sexes. Confirmed cases are not active cases, and reporting dates are not infection dates. Reporting practices differ between countries. Uncertainty bounds are not provided; retrospective revisions are retained.

### Diabetes

WHO Global Health Observatory indicator **`NCD_DIABETES_PREVALENCE_AGESTD`**, with observations from **1990 to 2022**. [Official definition and metadata](https://www.who.int/data/gho/data/indicators/indicator-details/GHO/prevalence-of-diabetes-age-standardized).

The application selects adults aged **18 and over**, **both sexes**, age-standardised to the WHO standard population. The endpoint also contains a 30+ age group, which is excluded.

Prevalence is the percentage of adults with fasting plasma glucose ≥7 mmol/l, HbA1c ≥6.5%, or taking glucose-lowering medication. These are modelled estimates associated with NCD-RisC, rather than reported case counts. Lower and upper 95% estimate bounds are preserved where provided.

### Tuberculosis

WHO Global Health Observatory indicator **`MDG_0000000020`**, with observations from **2000 to 2025**. [Official definition and metadata](<https://www.who.int/data/gho/data/indicators/indicator-details/GHO/incidence-of-tuberculosis-(per-100-000-population-per-year)>).

Estimated new and relapse TB episodes arising during a year per **100,000 people**, including all forms and HIV-positive cases. The selection covers all ages and both sexes and uses the **crude rate supplied directly by WHO**. No population denominator is calculated locally. Source uncertainty bounds are preserved; they are not annual minimum and maximum observations.

The code `TB_1` describes treatment coverage and is not used for incidence.

## Coverage and geography

The release includes Australia, Brazil, Canada, France, Germany, Italy, Japan, Portugal, South Africa, Spain, Sweden and the United States. The selection is common to all three modules and does not represent the world.

The country mapping is explicit in `COUNTRIES` in `scripts/update_data.py`: ISO3 code, Italian display name and JHU country name. English display names are supplied by the localisation catalogue.

JHU provincial rows are summed by `Country/Region`, including any associated territories in those rows, particularly for France and Australia. These boundaries do not necessarily coincide with WHO geography. Do not combine module totals into ratios between diseases. Special entries such as Diamond Princess and MS Zaandam, aggregates and separately listed territories are excluded from this selection.

## Statistical transformations

- **Cumulative totals:** the original COVID cumulative observations.
- **New reports:** differences between consecutive cumulative values. The first difference remains unavailable because the archive does not contain an earlier cumulative observation.
- **Weekly totals:** daily differences summed into Monday-based weeks, using only days inside the selected period. Edge weeks are marked partial. A week containing a missing value remains unavailable. Its Monday label can precede the selected start date.
- **Seven-day moving average:** the mean of seven complete consecutive daily differences. The calculation can use observations before the selected start date; the displayed result is filtered afterwards.

Negative reporting revisions are preserved in daily values, weekly totals and moving averages, and flagged in the interface. They are never arbitrarily replaced with zero.

Missing values remain `null`, distinct from zero. Annual gaps stay on their actual years, without interpolation or substitution. Country comparisons use the same indicator and the same timeline.

The diabetes indicator is age-standardised and concerns adults 18+; the TB rate is crude and concerns all ages. These dimensions must not be mixed. Summary cards show the last available observation inside the selected period. Prevalence values and annual rates are not summed.

Charts show central estimates; tables and CSV files include uncertainty bounds. CSV exports preserve raw numeric values with decimal points, quoted semicolon-separated fields, UTF-8 BOM and empty fields for missing values. Export labels follow the selected interface language.

## Dataset updates

Requirements: Python 3.10+, curl and internet access. No authentication is required.

```bash
npm run data:update
npm test
npm run build
```

The updater downloads two JHU CSV files and the two GHO endpoints. It validates geographic coverage and dimensions, selects the intended age and sex groups, preserves uncertainty bounds and generates:

- `public/data/covid.json`;
- `public/data/diabetes.json`;
- `public/data/tb.json`;
- `public/data/manifest.json`;
- `src/catalog.json`, the compiled catalogue used to validate filters and URLs.

The manifest records exact endpoint URLs, SHA-256 hashes of the original responses, retrieval date in UTC and actual observation periods. The current snapshots were retrieved on **12 November 2026** and occupy approximately **240 KB**.

The script rejects duplicate years, absent countries, truncated CSV files, unexpected dimensions and unhandled paginated responses. An unavailable source causes an explicit failure; it is never silently replaced by synthetic data. The existing bundled release remains usable when official endpoints are unavailable.

The [GHO OData documentation](https://www.who.int/data/gho/info/gho-odata-api) describes the API. WHO can revise previous years, so review generated diffs before committing an update.

## Reproducing the transformation

The original responses are not versioned as large duplicate files. To replay the transformation from the same bytes, retain downloads with these exact names:

```text
health-confirmed.csv
health-deaths.csv
health-diabetes-all.json
health-tb-all.json
```

Then run:

```bash
python3 scripts/update_data.py --input-dir /path/to/downloads
```

The observation values are deterministic for the same inputs. The retrieval date is refreshed during a replay. Source-response hashes distinguish different acquisitions.

To extend geographic coverage, update `COUNTRIES`, verify country boundaries and rerun acquisition and tests. Rebuild the application after updating snapshots so the compiled catalogue matches the published data.

## Attribution

See [ATTRIBUTIONS.md](../ATTRIBUTIONS.md) for source credits, licences and conditions. Health Atlas is an educational public health explorer, with no WHO or JHU affiliation or endorsement.
