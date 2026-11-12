# Dataset and dependency attribution

## JHU data

COVID-19 Data Repository by the Center for Systems Science and Engineering (CSSE) at Johns Hopkins University. Copyright Johns Hopkins University 2020. [Repository and CC BY 4.0 terms](https://github.com/CSSEGISandData/COVID-19#terms-of-use).

Dong E, Du H, Gardner L. An interactive web-based dashboard to track COVID-19 in real time. Lancet Infect Dis. 2020;20(5):533–534. DOI: 10.1016/S1473-3099(20)30120-1.

Adaptations: selection of 12 countries, aggregation of provincial rows by Country/Region, localised display labels and JSON normalisation. Differences, weekly totals and moving averages are calculated by the application, retaining negative revisions.

## WHO data

World Health Organization, Global Health Observatory, _Prevalence of diabetes, age-standardized_ (`NCD_DIABETES_PREVALENCE_AGESTD`, NCD-RisC) and _Incidence of tuberculosis (per 100 000 population per year)_ (`MDG_0000000020`). Retrieved on 12 November 2026.

We acknowledge the countries supplying the underlying data: Australia, Brazil, Canada, France, Germany, Italy, Japan, Portugal, South Africa, Spain, Sweden and the United States.

[Diabetes metadata](https://www.who.int/data/gho/data/indicators/indicator-details/GHO/prevalence-of-diabetes-age-standardized), [TB metadata](<https://www.who.int/data/gho/data/indicators/indicator-details/GHO/incidence-of-tuberculosis-(per-100-000-population-per-year)>), [WHO dataset terms](https://data.who.int/about/data/terms-and-conditions), [historical GHO terms](https://www.who.int/about/policies/publishing/data-policy/terms-and-conditions).

The data.who.int policy provides CC BY 4.0 with additional terms, except for third-party components. Historical GHO terms permit public health use and contain additional restrictions. Health Atlas is an educational public health explorer: it does not sell datasets, use the WHO emblem or imply WHO affiliation or endorsement. Check the conditions applicable to the specific data channel and contributors, including NCD-RisC, before commercial reuse.

Adaptations: country and dimension selection, field renaming, label translation and JSON conversion. Estimate values and uncertainty bounds are retained without recalculation. Original-response hashes and exact endpoints are recorded in `public/data/manifest.json`.

## Dependencies

React, Recharts, Lucide and the development tools retain their respective copyrights and package licences. Refer to the LICENSE files distributed with installed packages. These acknowledgements do not transfer ownership of third-party components.

No project-wide open-source licence has been selected for the application code. Dataset and dependency licences remain separate.
