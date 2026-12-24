# Migration report: `arm-resource-duplicate-property`

## Scope

*If any terminology in this report is unfamiliar, refer to the [shared glossary](../../../.github/skills/swagger-to-typespec-lint-migration/references/report-authoring/GUIDANCE.md#terminology) for definitions.*

- **Swagger rules:** [`ArmResourcePropertiesBag`](https://github.com/Azure/azure-openapi-validator/blob/55717c46eebaa1e25b403510c9f131f3aaa395e9/docs/arm-resource-properties-bag.md).
- **TypeSpec rule:** [`arm-resource-duplicate-property`](https://github.com/Azure/typespec-azure/blob/d0ec0f0542435993d0d303fd37cd3c6b22dc59e9/packages/typespec-azure-resource-manager/src/rules/arm-resource-duplicate-property.md).
- **Implementation PR:** [Azure/typespec-azure@8b8d7c05 (initial pre-split import)](https://github.com/Azure/typespec-azure/commit/8b8d7c05f168d9305a09691c4fedcb88f4a57652)
- **Enablement PR:** [Azure/azure-rest-api-specs#29193](https://github.com/Azure/azure-rest-api-specs/pull/29193)

## Coverage

| Swagger valid grouped findings | TypeSpec valid grouped findings | Percentage | TypeSpec impacted projects | TypeSpec spec files |
| ---: | ---: | ---: | ---: | ---: |
| [118](#notes) | [115](#notes) | [97.5%](#notes) | [34](#notes) | [35](#notes) |

## Why diagnostic counts differ

Supporting observations below use grouped cases (keyed by `(project, model, property)`) for all rows except Raw diagnostics, combining duplicate warnings at the same root target into one effective violation.

| Comparison | Swagger | TypeSpec | Explanation |
| --- | ---: | ---: | --- |
| Equivalent cases | [69](cases.md#shared-cases) | [69](cases.md#shared-cases) | Grouped `(project, model, property)` cases reported by both unsuppressed TypeSpec and Swagger. |
| Swagger False positives | [2](cases.md#swagger-only-false-positives) | - | [2 confirmed Swagger false positives](cases.md#swagger-only-false-positives) on a non-resource read-only analytics report response (`LatencyScorecard`). |
| TypeSpec False Positives | - | 0 | All 115 grouped TypeSpec findings represent real top-level property duplications on declared ARM resource models. |
| Functional issues | [49](#one-sided-cases) | [9](#one-sided-cases) | Swagger-only: [40 TypeSpec rule or discovery gaps](cases.md#swagger-only-rule-issues) ([Azure/typespec-azure#6398](https://github.com/Azure/typespec-azure/issues/6398), [Azure/typespec-azure#5919](https://github.com/Azure/typespec-azure/issues/5919)), [7 legacy Swagger-only versions](cases.md#swagger-only-platform-and-policy-gaps) ([Azure/typespec-azure#5875](https://github.com/Azure/typespec-azure/issues/5875)), and [2 spec-authoring misses](cases.md#swagger-only-spec-authoring) ([Azure/typespec-azure#6381](https://github.com/Azure/typespec-azure/issues/6381)). TypeSpec-only: [8 preview or removed API-version findings](cases.md#typespec-only-platform-and-policy-gaps) ([Azure/typespec-azure#5875](https://github.com/Azure/typespec-azure/issues/5875)) and [1 client-only alternate model in main spec](cases.md#typespec-only-spec-authoring) ([Azure/typespec-azure#6300](https://github.com/Azure/typespec-azure/issues/6300)). |
| TypeSpec Improvements | - | [37](cases.md#typespec-only-valid-findings) | [37 confirmed valid extra TypeSpec findings](cases.md#typespec-only-valid-findings) on paired Swagger resources: 29 nested `properties.properties` duplications, 4 proxy-resource `tags`/`kind` duplications, 2 camelCase `systemData`/`eTag` duplications, and 2 read-only proxy-resource `id`/`name` duplications missed by Swagger. |
| Grouped cases (all observations) | [120](cases.md) | [115](cases.md) | Unique `(project, model, property)` keys: Swagger 69 shared + 51 Swagger-only = 120; TypeSpec 69 shared + 46 TypeSpec-only = 115. |
| Raw diagnostics | [219](#notes) | [115](#notes) | Swagger reports once per Swagger file (219 raw across 120 unique cases, including 99 cross-file repeats in Network, API Management, and DevCenter). Unsuppressed TypeSpec emits 115 raw warnings across 115 unique `(project, model, property)` cases (one per affected resource model and duplicated property). |

Matching grouped totals do not imply individual warnings pair one-to-one, and shared `(project, model, property)` keys do not prove operation-level, path-level, or API-version-level equivalence.

## One-sided cases

Grouping warnings by `(project, model, property)` produces **51 Swagger-only** and **46 TypeSpec-only** observed cases alongside **[69](cases.md#shared-cases)** shared keys. These categories explain why warnings differ and are not validity totals.

| Disposition | Swagger-only | TypeSpec-only |
| --- | ---: | ---: |
| **Swagger false positive** | **[2](cases.md#swagger-only-false-positives)** | 0 |
| &nbsp;&nbsp;↳ Non-resource read-only analytics report response flagged as an ARM resource | [2](cases.md#swagger-only-false-positives) | 0 |
| **TypeSpec false positive** | 0 | 0 |
| **TypeSpec rule / resolver issue** | **[40](cases.md#swagger-only-rule-issues)** | 0 |
| &nbsp;&nbsp;↳ Rule issue: checks only declared top-level properties and misses reserved ARM names placed inside `properties` ([Azure/typespec-azure#6398](https://github.com/Azure/typespec-azure/issues/6398)) | [38](cases.md#optional-reserved-arm-envelope-properties-absent-from-top-level-6398) | 0 |
| &nbsp;&nbsp;↳ Resolver issue: custom Azure resources omitted by TypeSpec resource discovery ([Azure/typespec-azure#5919](https://github.com/Azure/typespec-azure/issues/5919)) | [2](cases.md#custom-azure-resources-omitted-by-typespec-resource-discovery-5919) | 0 |
| **TypeSpec platform / policy gap** | **[7](cases.md#swagger-only-platform-and-policy-gaps)** | **[8](cases.md#typespec-only-platform-and-policy-gaps)** |
| &nbsp;&nbsp;↳ API version difference: Older legacy Swagger versions not present in the TypeSpec spec (`Logic`, `Migrate`) ([Azure/typespec-azure#5875](https://github.com/Azure/typespec-azure/issues/5875)) | [7](cases.md#swagger-only-platform-and-policy-gaps) | 0 |
| &nbsp;&nbsp;↳ API version difference: TypeSpec checks all API versions together (including preview and removed versions), while Swagger checks the latest selected stable API version ([Azure/typespec-azure#5875](https://github.com/Azure/typespec-azure/issues/5875)) | 0 | [8](cases.md#typespec-only-platform-and-policy-gaps) |
| **TypeSpec spec authoring** ([Azure/typespec-azure#6300](https://github.com/Azure/typespec-azure/issues/6300)) | **[2](cases.md#swagger-only-spec-authoring)** | **[1](cases.md#typespec-only-spec-authoring)** |
| &nbsp;&nbsp;↳ Spec authoring: real Azure resources (confirmed in Bicep) left unregistered via legacy base models ([Azure/typespec-azure#6381](https://github.com/Azure/typespec-azure/issues/6381)) | [2](cases.md#swagger-only-spec-authoring) | 0 |
| &nbsp;&nbsp;↳ Spec authoring: client-only compatibility alternate resource model imported into the main TypeSpec spec ([Azure/typespec-azure#6300](https://github.com/Azure/typespec-azure/issues/6300)) | 0 | [1](cases.md#typespec-only-spec-authoring) |
| **TypeSpec Improvements** | 0 | **[37](cases.md#typespec-only-valid-findings)** |
| &nbsp;&nbsp;↳ Nested `properties.properties` duplication caught by TypeSpec but omitted from Swagger's checked property list | 0 | [29](cases.md#nested-propertiesproperties-duplication) |
| &nbsp;&nbsp;↳ Top-level `tags` or `kind` duplicated inside `properties` on proxy resources (omitted from Swagger's proxy property list) | 0 | [4](cases.md#proxy-resource-top-level-tags-or-kind-duplicated-in-properties) |
| &nbsp;&nbsp;↳ CamelCase `systemData` or `eTag` duplicated inside `properties` (missed by Swagger's lowercase-only property lookup) | 0 | [2](cases.md#camelcase-systemdata-or-etag-missed-by-swagger-lowercase-lookup) |
| &nbsp;&nbsp;↳ Read-only collection proxy resource skipped by Swagger resource discovery | 0 | [2](cases.md#read-only-collection-proxy-resource-skipped-by-swagger-discovery) |
| **Needs investigation** | 0 | 0 |
| **Total (unique observed cases)** | **51** | **46** |

## Function-level coverage

| Swagger behavior | TypeSpec outcome and limit |
| --- | --- |
| Identify tracked and proxy Azure resources ([ArmResourcePropertiesBag](#scope)) | **Different** — Checks registered ARM resources in TypeSpec (including read-only proxy resources Swagger misses), avoiding 2 Swagger false positives while skipping 2 custom resources ([Azure/typespec-azure#5919](https://github.com/Azure/typespec-azure/issues/5919)) and 2 unregistered legacy resources ([Azure/typespec-azure#6381](https://github.com/Azure/typespec-azure/issues/6381)). |
| Forbid core top-level fields (`id`, `name`, `type`) inside `properties` ([ArmResourcePropertiesBag](#scope)) | **Covered** — Flags any core resource field repeated inside `properties` on registered resources (69 shared cases plus 2 extra read-only proxy-resource cases caught by TypeSpec). |
| Forbid optional reserved ARM top-level fields (`sku`, `etag`, `zones`, `identity`, `location`, `tags`, `kind`, `systemData`, etc.) inside `properties` ([ArmResourcePropertiesBag](#scope)) | **Partial** — Flags these whenever declared at the top level of the resource (catching 4 proxy `tags`/`kind` and 2 camelCase `systemData`/`eTag` duplicates Swagger misses), but misses 38 resources that place `sku`, `etag`, `zones`, or `identity` only inside `properties` ([Azure/typespec-azure#6398](https://github.com/Azure/typespec-azure/issues/6398)). |
| Check nested `properties.properties` objects ([ArmResourcePropertiesBag](#scope)) | **Different** — TypeSpec flags `properties` itself when duplicated inside `properties` (29 extra valid cases on paired Swagger resources), while Swagger recurses into nested `properties` objects only for its hardcoded field list. |

## Notes

- **Count basis:** Distinct `(project, model, property)` keys with a confirmed duplicate-property violation. Excluding 2 Swagger false positives leaves 118 confirmed valid Swagger cases. All 115 unsuppressed grouped TypeSpec findings are confirmed valid (0 TypeSpec false positives), with 69 shared keys reported by both linters.
- **TypeSpec impact and files:** **34 impacted projects** out of **497 assessed projects**; **35 diagnostic-source files**; **5,034 unique assessed TypeSpec input files** across the 497 projects (**101 inline source suppressions** bypassed in memory without editing the specs checkout).
- **Percentage:** 97.5% ([TypeSpec valid / Swagger valid](../../../.github/skills/swagger-to-typespec-lint-migration/references/report-authoring/GUIDANCE.md#proposed-percentage-method): `115 / 118`). Uses 115 valid TypeSpec grouped findings (0 TypeSpec false positives) divided by 118 valid Swagger grouped findings (120 grouped − 2 Swagger false positives excluded). 69 of 118 valid Swagger grouped findings are shared equivalent cases reported by both linters.
- **Difference:** Swagger minus TypeSpec on valid grouped findings: `118 - 115 = +3` grouped cases (49 Swagger-only valid misses nearly offset by 46 TypeSpec-only valid findings).
- **Raw difference:** Swagger minus TypeSpec: 219 - 115 = +104 emitted warnings. This is not a difference between valid grouped findings.
- **Population scope:** Full eligible public Azure Resource Manager TypeSpec population: 497 independent ARM projects paired with 735 latest-version Swagger root files (0 failed or unassessed; 138 data-plane and 17 shared libraries excluded; 296 unmapped Swagger roots and 119 README-only files remain outside the paired set).
- **Revisions and run policy:** Candidate [d0ec0f05](https://github.com/Azure/typespec-azure/commit/d0ec0f0542435993d0d303fd37cd3c6b22dc59e9); specs [9996ffa6](https://github.com/Azure/azure-rest-api-specs/commit/9996ffa6a62e665a11e5acb40beee696ab46c5b5); tracking issue [Azure/typespec-azure#6348](https://github.com/Azure/typespec-azure/issues/6348). Already enabled by default in the public ARM TypeSpec ruleset. TypeSpec checked all API versions together with target-rule inline source suppressions bypassed in memory (101 bypassed); Swagger reused hash-verified baseline results for the latest selected API version with README suppressions off.
- **Evidence:** [Detailed cases](cases.md); [structured report data](data.json). Per-case dual pinned GitHub source links are published in cases.md; raw logs and receipts are kept locally.
