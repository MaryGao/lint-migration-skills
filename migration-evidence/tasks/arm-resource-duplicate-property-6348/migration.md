# Migration report: `arm-resource-duplicate-property`

## Scope

*If any terminology in this report is unfamiliar, refer to the [shared glossary](../../../.github/skills/swagger-to-typespec-lint-migration/references/report-authoring/GUIDANCE.md#terminology) for definitions.*

- **Swagger rules:** [`ArmResourcePropertiesBag`](https://github.com/Azure/azure-openapi-validator/blob/55717c46eebaa1e25b403510c9f131f3aaa395e9/docs/arm-resource-properties-bag.md).
- **TypeSpec rule:** [`arm-resource-duplicate-property`](https://github.com/Azure/typespec-azure/blob/d0ec0f0542435993d0d303fd37cd3c6b22dc59e9/packages/typespec-azure-resource-manager/src/rules/arm-resource-duplicate-property.md).
- **Implementation PR:**
- **Enablement PR:**

## Coverage

| Swagger valid grouped findings | TypeSpec valid grouped findings | Percentage | TypeSpec impacted projects | TypeSpec spec files |
| ---: | ---: | ---: | ---: | ---: |
| [118](#notes) | [N/A](#notes) | [N/A](#notes) | [0](#notes) | [5,034](#notes) |

## Why diagnostic counts differ

Supporting observations below are grouped by `(project, model, property)` before filtering out false positives or unresolved cases; they are not the valid Coverage totals. Partial subtotals and functional issue categories can overlap; do not sum the first five rows.

| Comparison | Swagger | TypeSpec | Explanation |
| --- | ---: | ---: | --- |
| Equivalent cases | [N/A](#notes) | [N/A](#notes) | TypeSpec already enforces this rule in CI with inline source suppressions enabled (71 matching cases are suppressed in TypeSpec source), while Swagger ran without suppressions. |
| Swagger False positives | [2](cases.md#swagger-only-false-positives) | - | [2 confirmed Swagger false positives](cases.md#swagger-only-false-positives) on a non-resource read-only analytics report response (`LatencyScorecard`). |
| TypeSpec False Positives | - | 0 | No unsuppressed TypeSpec warnings were emitted. |
| Functional issues | [40 (observed)](#one-sided-cases) | 0 | [38 TypeSpec rule gaps](cases.md#swagger-only-rule-issues) ([Azure/typespec-azure#6398](https://github.com/Azure/typespec-azure/issues/6398)) plus [2 spec-authoring misses](cases.md#swagger-only-spec-authoring) ([Azure/typespec-azure#6381](https://github.com/Azure/typespec-azure/issues/6381)). |
| TypeSpec Improvements | - | 0 | No extra TypeSpec-only findings were observed. |
| Grouped cases (all observations) | [120](cases.md) | 0 | Unique `(project, model, property)` keys: Swagger 0 shared + 120 Swagger-only = 120; TypeSpec 0 shared + 0 TypeSpec-only = 0. |
| Raw diagnostics | [219](#notes) | 0 | Swagger reports once per Swagger file (219 raw across 120 unique cases, including 99 cross-file repeats in Network, API Management, and DevCenter). TypeSpec reports 0 active warnings because the rule is already enforced by default with 101 inline source suppressions. |

Matching grouped totals do not imply individual warnings pair one-to-one, and shared `(project, model, property)` keys do not prove operation-level, path-level, or API-version-level equivalence.

## One-sided cases

Grouping warnings by `(project, model, property)` produces **120 Swagger-only** and **0 TypeSpec-only** observed cases alongside **0** shared keys. These categories explain why warnings differ and are not validity totals.

| Disposition | Swagger-only | TypeSpec-only |
| --- | ---: | ---: |
| **Swagger false positive** | **[2](cases.md#swagger-only-false-positives)** | 0 |
| &nbsp;&nbsp;↳ Non-resource read-only analytics report response flagged as an ARM resource | [2](cases.md#swagger-only-false-positives) | 0 |
| **TypeSpec rule / resolver issue** | **[38](cases.md#swagger-only-rule-issues)** | 0 |
| &nbsp;&nbsp;↳ Rule checks only declared top-level properties and misses reserved ARM names (`sku`, `etag`, `zones`, `identity`) placed inside `properties` ([Azure/typespec-azure#6398](https://github.com/Azure/typespec-azure/issues/6398)) | [38](cases.md#swagger-only-rule-issues) | 0 |
| **TypeSpec platform / policy gap** | 0 | 0 |
| **TypeSpec spec authoring** ([Azure/typespec-azure#6300](https://github.com/Azure/typespec-azure/issues/6300)) | **[2](cases.md#swagger-only-spec-authoring)** | 0 |
| &nbsp;&nbsp;↳ Real Azure resources (confirmed in Bicep) not registered as standard ARM resources in TypeSpec ([Azure/typespec-azure#6381](https://github.com/Azure/typespec-azure/issues/6381)) | [2](cases.md#swagger-only-spec-authoring) | 0 |
| **TypeSpec Improvements** | **[78](cases.md#swagger-only-valid-findings)** | 0 |
| &nbsp;&nbsp;↳ Suppressed inline in TypeSpec source while Swagger ran without README suppressions | [71](cases.md#explicitly-suppressed-in-typespec-source) | 0 |
| &nbsp;&nbsp;↳ Older legacy Swagger versions not present in the TypeSpec spec (`Logic`, `Migrate`) | [7](cases.md#unpaired-legacy-swagger-surfaces-absent-from-typespec) | 0 |
| **Needs investigation** | 0 | 0 |
| **Total (unique observed cases)** | **120** | **0** |

## Function-level coverage

| Swagger behavior | TypeSpec outcome and limit |
| --- | --- |
| Identify tracked and proxy Azure resources ([ArmResourcePropertiesBag](#scope)) | **Different** — Checks registered ARM resources in TypeSpec, avoiding Swagger false positives on read-only action responses while skipping 2 unregistered legacy resources ([Azure/typespec-azure#6381](https://github.com/Azure/typespec-azure/issues/6381)). |
| Forbid core top-level fields (`id`, `name`, `type`) inside `properties` ([ArmResourcePropertiesBag](#scope)) | **Covered** — Flags any core resource field repeated inside `properties`; all 71 existing public cases are explicitly suppressed in TypeSpec source. |
| Forbid optional reserved ARM top-level fields (`sku`, `etag`, `zones`, `identity`, `location`, `tags`, etc.) inside `properties` ([ArmResourcePropertiesBag](#scope)) | **Partial** — Flags these only when already declared at the top level of the resource, missing 38 resources that place `sku`, `etag`, `zones`, or `identity` only inside `properties` ([Azure/typespec-azure#6398](https://github.com/Azure/typespec-azure/issues/6398)). |
| Check property names case-insensitively and check nested `properties.properties` objects ([ArmResourcePropertiesBag](#scope)) | **Different** — TypeSpec matches exact property names on the top-level `properties` object (0 case-mismatch or deep-nesting misses were observed across all 497 projects). |

## Notes

- **Count basis:** Distinct `(project, model, property)` keys with a confirmed duplicate-property violation. Excluding 2 Swagger false positives leaves 118 confirmed valid Swagger cases (71 suppressed in TypeSpec source, 38 missed by TypeSpec, 2 unregistered resources, 7 legacy Swagger-only versions). Complete unsuppressed TypeSpec valid findings are `N/A` due to differing suppression settings.
- **TypeSpec impact and files:** **0 impacted projects** (unsuppressed) out of **497 assessed projects**; **0 diagnostic-source files**; **5,034 unique assessed TypeSpec input files** across the 497 projects.
- **Percentage:** N/A. TypeSpec ran with inline source suppressions enabled while Swagger ran without suppressions, so unsuppressed counts do not provide a comparable [Swagger baseline recall](../../../.github/skills/swagger-to-typespec-lint-migration/references/report-authoring/GUIDANCE.md#proposed-percentage-method).
- **Difference:** Swagger minus TypeSpec on complete valid totals is `N/A` because suppression policies differ between linters.
- **Raw difference:** Swagger minus TypeSpec: 219 - 0 = +219 emitted warnings. This is not a difference between valid grouped findings.
- **Population scope:** Full eligible public Azure Resource Manager TypeSpec population: 497 independent ARM projects paired with 735 latest-version Swagger root files (0 failed or unassessed; 138 data-plane and 17 shared libraries excluded; 296 unmapped Swagger roots and 119 README-only files remain outside the paired set).
- **Revisions and run policy:** Candidate [b8aa8389](https://github.com/Azure/typespec-azure/commit/b8aa8389eabb74165b8dda4a6df1d8b2ae69350c); specs [9996ffa6](https://github.com/Azure/azure-rest-api-specs/commit/9996ffa6a62e665a11e5acb40beee696ab46c5b5); tracking issue [Azure/typespec-azure#6348](https://github.com/Azure/typespec-azure/issues/6348). Pre-existing rule enabled by default in the public ARM TypeSpec ruleset (identical to commit `d0ec0f05`). TypeSpec checked all API versions together with inline source suppressions kept; Swagger reused hash-verified baseline results for the latest selected API version with README suppressions off.
- **Evidence:** [Detailed cases](cases.md); [structured report data](data.json). Per-case dual pinned GitHub source links are published in cases.md; raw logs and receipts are kept locally.
