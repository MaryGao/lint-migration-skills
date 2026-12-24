# Migration report: `beyond-nesting-levels`

## Scope

*If any terminology in this report is unfamiliar, refer to the [shared glossary](../../../.github/skills/swagger-to-typespec-lint-migration/references/report-authoring/GUIDANCE.md#terminology) for definitions.*

- **Swagger rules:** [`TrackedResourceBeyondsThirdLevel`](https://github.com/Azure/azure-openapi-validator/blob/55717c46eebaa1e25b403510c9f131f3aaa395e9/docs/tracked-resource-beyond-thrid-level.md).
- **TypeSpec rule:** [`beyond-nesting-levels`](https://github.com/MaryGao/typespec-azure-paging/blob/3f844ca9f/packages/typespec-azure-resource-manager/src/rules/beyond-nesting-levels.md).
- **Implementation PR:** [Azure/typespec-azure#6507 (bugfix for #6391; initial rule in 8b8d7c05)](https://github.com/Azure/typespec-azure/pull/6507)
- **Enablement PR:** [Azure/azure-rest-api-specs#29193](https://github.com/Azure/azure-rest-api-specs/pull/29193)

## Coverage

| Swagger valid grouped findings | TypeSpec valid grouped findings | Percentage | TypeSpec impacted projects | TypeSpec spec files |
| ---: | ---: | ---: | ---: | ---: |
| [12](#notes) | [12](#notes) | [100%](#notes) | [6](#notes) | [12](#notes) |

## Why diagnostic counts differ

Supporting observations below use grouped cases (keyed by `(project, model)`) for all rows except Raw diagnostics, combining duplicate warnings at the same root target into one effective violation.

| Comparison | Swagger | TypeSpec | Explanation |
| --- | ---: | ---: | --- |
| Equivalent cases | [10](cases.md#shared-cases) | [10](cases.md#shared-cases) | [10 deep tracked resources](cases.md#shared-cases) reported by both unsuppressed TypeSpec and Swagger (including all 4 cases fixed by [Azure/typespec-azure#6507](https://github.com/Azure/typespec-azure/pull/6507)). |
| Swagger False positives | [12](cases.md#swagger-only-false-positives) | - | [12 confirmed Swagger false positives](cases.md#swagger-only-false-positives): 10 proxy resources misclassified as tracked because they have `location` without `tags`, plus 2 shallow resources flagged on deep read-only sub-routes. |
| TypeSpec False Positives | - | 0 | All 12 unsuppressed TypeSpec warnings flag genuine 4- to 6-level tracked resources. |
| Functional issues | [2](#one-sided-cases) | 0 | [2 API version differences](cases.md#unpaired-legacy-logic-swagger-resources) (older legacy `Logic` `2019-05-01` Swagger version absent from TypeSpec, [Azure/typespec-azure#5875](https://github.com/Azure/typespec-azure/issues/5875)). All 4 prior TypeSpec rule misses ([Azure/typespec-azure#6391](https://github.com/Azure/typespec-azure/issues/6391)) are resolved by [Azure/typespec-azure#6507](https://github.com/Azure/typespec-azure/pull/6507). |
| TypeSpec Improvements | - | [2](cases.md#typespec-only-valid-findings) | [2 valid 5-level tracked resources](cases.md#typespec-only-valid-findings) caught by TypeSpec and missed by Swagger (`RecoveryPointResource` and `RequestHistory`). |
| Grouped cases (all observations) | [24](cases.md) | [12](cases.md) | Unique `(project, model)` keys: Swagger 10 shared + 14 Swagger-only = 24; TypeSpec 10 shared + 2 TypeSpec-only = 12. |
| Raw diagnostics | [38](#notes) | [12](#notes) | Swagger reports once per Swagger file (38 raw across 24 unique models, including 14 cross-file repeats of `PublicIPAddress` in Network). Unsuppressed TypeSpec reports once per model (12 raw across 12 unique models, bypassing 8 inline source suppressions). |

Matching grouped totals do not imply individual warnings pair one-to-one, and shared `(project, model)` keys do not prove operation-level, path-level, or API-version-level equivalence.

## One-sided cases

Grouping warnings by `(project, model)` produces **14 Swagger-only** and **2 TypeSpec-only** observed cases alongside **[10](cases.md#shared-cases)** shared keys. These categories explain why warnings differ and are not validity totals.

| Disposition | Swagger-only | TypeSpec-only |
| --- | ---: | ---: |
| **Swagger false positive** | **[12](cases.md#swagger-only-false-positives)** | 0 |
| &nbsp;&nbsp;↳ Proxy resource with `location` and no `tags` misclassified as a tracked resource | [10](cases.md#proxy-resources-with-location-and-no-tags) | 0 |
| &nbsp;&nbsp;↳ Shallow (1–3 level) resource flagged because it is returned by a deep read-only sub-route | [2](cases.md#shallow-resources-flagged-on-non-lifecycle-or-cross-rp-sub-routes) | 0 |
| **TypeSpec false positive** | 0 | 0 |
| **TypeSpec rule / resolver issue** | 0 | 0 |
| **TypeSpec platform / policy gap** | **[2](cases.md#swagger-only-valid-findings)** | 0 |
| &nbsp;&nbsp;↳ API version difference: older legacy `Logic` (`2019-05-01`) Swagger version not present in TypeSpec ([Azure/typespec-azure#5875](https://github.com/Azure/typespec-azure/issues/5875)) | [2](cases.md#unpaired-legacy-logic-swagger-resources) | 0 |
| **TypeSpec spec authoring** ([Azure/typespec-azure#6300](https://github.com/Azure/typespec-azure/issues/6300)) | 0 | 0 |
| **TypeSpec Improvements** | 0 | **[2](cases.md#typespec-only-valid-findings)** |
| &nbsp;&nbsp;↳ Genuine 5-level tracked resources caught via parent links and missed by Swagger | 0 | [2](cases.md#typespec-only-valid-findings) |
| **Needs investigation** | 0 | 0 |
| **Total (unique observed cases)** | **14** | **2** |

*Comparison limit (overlapping, not additional cases):* 2 Swagger-only valid findings (`Logic` `2019-05-01`) exist only in an older legacy Swagger version not modeled in the TypeSpec project.

## Function-level coverage

| Swagger behavior | TypeSpec outcome and limit |
| --- | --- |
| Identify tracked Azure resources ([TrackedResourceBeyondsThirdLevel](#scope)) | **Different** — Checks tracked resources (requiring both `location` and `tags`), avoiding 10 Swagger false positives on proxy resources that only have `location`. |
| Flag tracked resources nested more than 3 levels deep ([TrackedResourceBeyondsThirdLevel](#scope)) | **Complete** — Catches all 10 shared deep tracked resources (including all 4 custom- and legacy-route cases fixed by [Azure/typespec-azure#6507](https://github.com/Azure/typespec-azure/pull/6507)) plus 2 additional 5-level tracked resources missed by Swagger, while avoiding 2 shallow-resource false positives. |
| Check provider namespaces beyond `Microsoft.*` ([TrackedResourceBeyondsThirdLevel](#scope)) | **Different** — TypeSpec checks any ARM provider namespace via resolved resource paths rather than relying on a `Microsoft.*` URL pattern. |

## Notes

- **Count basis:** Distinct `(project, model)` keys with a confirmed tracked resource nested beyond 3 levels. Swagger valid = 24 grouped - 12 false positives = **12** (10 shared, 2 legacy Swagger-only `Logic` resources). TypeSpec valid = 12 grouped - 0 false positives = **12** (10 shared, 2 valid 5-level tracked resources missed by Swagger).
- **TypeSpec impact and files:** **6 impacted projects** out of **497 assessed projects** (emitting warnings from **12 distinct TypeSpec source files** after bypassing **8 inline source suppressions** in memory); **5,034 unique assessed TypeSpec input files** across the 497 projects.
- **Percentage:** 100% ([TypeSpec valid / Swagger valid](../../../.github/skills/swagger-to-typespec-lint-migration/references/report-authoring/GUIDANCE.md#proposed-percentage-method): `12 / 12`). Uses 12 valid TypeSpec grouped findings (0 TypeSpec false positives) divided by 12 valid Swagger grouped findings (24 grouped − 12 Swagger false positives excluded). 10 of 12 valid Swagger grouped findings are shared equivalent cases reported by both linters (`10 / 10 = 100%` on paired models).
- **Difference:** Swagger minus TypeSpec on complete valid grouped findings: `12 - 12 = 0`.
- **Raw difference:** Swagger minus TypeSpec: 38 - 12 = +26 emitted warnings. This is not a difference between valid grouped findings.
- **Population scope:** Full eligible public Azure Resource Manager TypeSpec population: 497 independent ARM projects paired with 735 latest-version Swagger root files (0 failed or unassessed; 138 data-plane and 17 shared libraries excluded; 296 unmapped Swagger roots and 119 README-only files remain outside the paired set).
- **Revisions and run policy:** Candidate [3f844ca9f](https://github.com/MaryGao/typespec-azure-paging/commit/3f844ca9f); specs [9996ffa6](https://github.com/Azure/azure-rest-api-specs/commit/9996ffa6a62e665a11e5acb40beee696ab46c5b5); tracking issue [Azure/typespec-azure#6353](https://github.com/Azure/typespec-azure/issues/6353). Pre-existing rule enabled by default in the public ARM TypeSpec ruleset, updated in Azure/typespec-azure#6507 to check resolved ARM resource paths. TypeSpec checked all 497 eligible ARM projects with target-rule inline source suppressions bypassed in memory (8 suppressions bypassed); Swagger reused hash-verified baseline results for the latest selected API version with README suppressions off.
- **Evidence:** [Detailed cases](cases.md); [structured report data](data.json). Per-case dual pinned GitHub source links are published in cases.md; raw logs and receipts are kept locally.
