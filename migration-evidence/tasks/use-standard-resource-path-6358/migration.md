# Migration report: `use-standard-resource-path`

## Scope

*If any terminology in this report is unfamiliar, refer to the [shared glossary](../../../.github/skills/swagger-to-typespec-lint-migration/references/report-authoring/GUIDANCE.md#terminology) for definitions.*

- **Swagger rules:** [`PathContainsResourceType`](https://github.com/Azure/azure-openapi-validator/blob/55717c46eebaa1e25b403510c9f131f3aaa395e9/docs/path-contains-resource-type.md), [`PathForNestedResource`](https://github.com/Azure/azure-openapi-validator/blob/55717c46eebaa1e25b403510c9f131f3aaa395e9/docs/path-for-nested-resource.md), [`PathForTrackedResourceTypes`](https://github.com/Azure/azure-openapi-validator/blob/55717c46eebaa1e25b403510c9f131f3aaa395e9/docs/path-for-tracked-resource-types.md), [`PathResourceProviderNamePascalCase`](https://github.com/Azure/azure-openapi-validator/blob/55717c46eebaa1e25b403510c9f131f3aaa395e9/docs/path-resource-provider-name-pascal-case.md), [`PathResourceProviderMatchNamespace`](https://github.com/Azure/azure-openapi-validator/blob/55717c46eebaa1e25b403510c9f131f3aaa395e9/docs/path-resource-provider-match-namespace.md).
- **TypeSpec rule:** [`use-standard-resource-path`](https://github.com/Azure/typespec-azure/blob/d0ec0f0542435993d0d303fd37cd3c6b22dc59e9/packages/typespec-azure-resource-manager/src/rules/use-standard-resource-path.md).
- **Implementation PR:** [Azure/typespec-azure#6163](https://github.com/Azure/typespec-azure/pull/6163)
- **Enablement PR:** [Azure/azure-rest-api-specs#49030](https://github.com/Azure/azure-rest-api-specs/pull/49030)

## Coverage

| Swagger valid grouped findings | TypeSpec valid grouped findings | Percentage | TypeSpec impacted projects | TypeSpec spec files |
| ---: | ---: | ---: | ---: | ---: |
| [113](#notes) | [98](#notes) | [86.7%](#notes) | [30](#notes) | [48](#notes) |

## Why diagnostic counts differ

Supporting observations below use grouped cases (keyed by `(project, normalizedPath, category)`) for all rows except Raw diagnostics, combining duplicate warnings at the same root target into one effective violation.

| Comparison | Swagger | TypeSpec | Explanation |
| --- | ---: | ---: | --- |
| Equivalent cases | [93](cases.md#shared-cases) | [93](cases.md#shared-cases) | All [93 shared grouped cases](cases.md#shared-cases) reported by both linters on the same project, normalized path, and check category (5 resource type, 2 nested, 31 tracked scope, 34 provider casing, 21 provider namespace). |
| Swagger False positives | [476](cases.md#swagger-only-false-positives) | - | [476 confirmed Swagger false positives](cases.md#swagger-only-false-positives) (329 valid Azure provider acronyms rejected by Swagger's strict casing pattern, 45 declared singletons, 36 actions, 23 platform/lookup routes, 16 non-resource GETs, 12 folder-name mismatches, 9 async polling routes, 4 resource-group singletons, 2 non-resource legacy routes). |
| TypeSpec False Positives | - | [4](cases.md#typespec-only-rule-issues) | [4 rule-introduced TypeSpec false positives](cases.md#typespec-only-rule-issues) where the rule flags an un-substituted `Microsoft.ThisWillBeReplaced` placeholder ([Azure/typespec-azure#6389](https://github.com/Azure/typespec-azure/issues/6389)). The 1 spec-authoring binding case ([Azure/typespec-azure#6379](https://github.com/Azure/typespec-azure/issues/6379)) is caused by the spec and counted under `Functional issues` below. |
| Functional issues | [20](#one-sided-cases) | [1](cases.md#typespec-only-spec-authoring) | Swagger-only: [9 parameterized resource-type misses](cases.md#swagger-only-rule-issues) ([Azure/typespec-azure#6388](https://github.com/Azure/typespec-azure/issues/6388)) and [11 platform/policy differences](cases.md#swagger-only-platform-policy-gaps) (5 API version differences under [Azure/typespec-azure#5875](https://github.com/Azure/typespec-azure/issues/5875) + [6 per-path namespace-casing repeats](cases.md#swagger-only-valid-findings) reported once at the service namespace under [Azure/typespec-azure#5861](https://github.com/Azure/typespec-azure/issues/5861)). TypeSpec-only: [1 spec-authoring binding case](cases.md#typespec-only-spec-authoring) ([Azure/typespec-azure#6379](https://github.com/Azure/typespec-azure/issues/6379)); the 4 rule-introduced placeholder false positives ([Azure/typespec-azure#6389](https://github.com/Azure/typespec-azure/issues/6389)) are counted in `TypeSpec False Positives` above. |
| TypeSpec Improvements | - | [4](cases.md#typespec-only-valid-findings) | [4 confirmed TypeSpec-only valid findings](cases.md#typespec-only-valid-findings): 2 namespace-level casing warnings reported once instead of per path, plus 2 client-extension interfaces omitted from Swagger. |
| Grouped cases (all observations) | [589](cases.md) | [102](cases.md) | Unique `(project, normalizedPath, category)` keys: Swagger 93 shared + 496 Swagger-only = 589; TypeSpec 93 shared + 9 TypeSpec-only = 102. |
| Raw diagnostics | [903](#notes) | [180](#notes) | Swagger reports per path and method across 766 versioned files (903 raw across 589 grouped cases). TypeSpec reports per operation across all versions and once per service namespace for casing (180 raw across 102 grouped cases). |

Matching grouped totals do not imply individual warnings pair one-to-one, and shared `(project, normalizedPath, category)` keys do not prove operation-level, path-level, or API-version-level equivalence.

## One-sided cases

Grouping warnings by `(project, normalizedPath, category)` produces **496 Swagger-only** and **9 TypeSpec-only** observed cases alongside **[93](cases.md#shared-cases)** shared keys. These categories explain why warnings differ and are not validity totals.

| Disposition | Swagger-only | TypeSpec-only |
| --- | ---: | ---: |
| **Swagger false positive** | **[476](cases.md#swagger-only-false-positives)** | 0 |
| &nbsp;&nbsp;↳ Overly strict PascalCase check rejecting valid Azure provider names (`AVS`, `AAD`, `AzureStackHCI`, `DBforPostgreSQL`, etc.) | [329](cases.md#swagger-fp-provider-case) | 0 |
| &nbsp;&nbsp;↳ Valid non-`default` singleton child resources rejected by Swagger's hardcoded name check | [45](cases.md#swagger-fp-nested-singletons) | 0 |
| &nbsp;&nbsp;↳ Non-resource action sub-routes flagged as invalid nested resource paths | [36](cases.md#swagger-fp-nested-actions) | 0 |
| &nbsp;&nbsp;↳ Platform, full-ID lookup, and external-provider routes flagged as missing a resource type | [23](cases.md#swagger-fp-resource-type) | 0 |
| &nbsp;&nbsp;↳ Read-only catalog/status GETs, proxy resources, and full-ID routes flagged as tracked resources | [16](cases.md#swagger-fp-tracked-non-resource) | 0 |
| &nbsp;&nbsp;↳ Swagger directory-casing mismatch (`Microsoft.PowerBIdedicated` folder vs. `Microsoft.PowerBIDedicated` paths) | [12](cases.md#swagger-fp-provider-namespace-folder) | 0 |
| &nbsp;&nbsp;↳ Long-running async polling routes flagged as invalid nested resource paths | [9](cases.md#swagger-fp-nested-lro-polling) | 0 |
| &nbsp;&nbsp;↳ Resource-group-scoped non-`default` singletons misflagged as invalid tracked resource paths | [4](cases.md#swagger-fp-tracked-rg-singleton) | 0 |
| &nbsp;&nbsp;↳ Non-resource legacy route returning a plain non-ARM model (`ApplicationInsights/AnalyticsItems`) | [2](cases.md#swagger-fp-nested-non-resource-routes) | 0 |
| **TypeSpec false positive** | 0 | **[4](cases.md#typespec-only-rule-issues)** |
| &nbsp;&nbsp;↳ Un-substituted `Microsoft.ThisWillBeReplaced` placeholder flagged in provider actions ([Azure/typespec-azure#6389](https://github.com/Azure/typespec-azure/issues/6389)) | 0 | [4](cases.md#typespec-only-rule-issues) |
| **TypeSpec rule / resolver issue** | **[9](cases.md#swagger-only-rule-issues)** | 0 |
| &nbsp;&nbsp;↳ Operations with parameterized resource-type segments omitted by TypeSpec resource discovery ([Azure/typespec-azure#6388](https://github.com/Azure/typespec-azure/issues/6388)) | [9](cases.md#swagger-only-rule-issues) | 0 |
| **TypeSpec platform / policy gap** | **[11](cases.md#swagger-only-platform-policy-gaps)** | 0 |
| &nbsp;&nbsp;↳ TypeSpec checks all API versions together, while Swagger checks an older legacy snapshot ([Azure/typespec-azure#5875](https://github.com/Azure/typespec-azure/issues/5875)) | [5](cases.md#swagger-only-platform-policy-gaps) | 0 |
| &nbsp;&nbsp;↳ Invalid provider namespace casing reported once at the service namespace instead of repeating per path ([Azure/typespec-azure#5861](https://github.com/Azure/typespec-azure/issues/5861)) | [6](cases.md#swagger-only-valid-findings) | 0 |
| **TypeSpec spec authoring** ([Azure/typespec-azure#6300](https://github.com/Azure/typespec-azure/issues/6300)) | 0 | **[1](cases.md#typespec-only-spec-authoring)** |
| &nbsp;&nbsp;↳ Async status endpoint attached to a tracked resource as a standard read operation ([Azure/typespec-azure#6379](https://github.com/Azure/typespec-azure/issues/6379)) | 0 | [1](cases.md#typespec-only-spec-authoring) |
| **TypeSpec Improvements** | 0 | **[4](cases.md#typespec-only-valid-findings)** |
| &nbsp;&nbsp;↳ Invalid provider namespace casing reported once at the service namespace instead of repeating per path | 0 | [2](cases.md#typespec-only-valid-findings) |
| &nbsp;&nbsp;↳ Extension-scoped client interfaces imported by the TypeSpec spec but omitted from Swagger | 0 | [2](cases.md#typespec-only-valid-findings) |
| **Needs investigation** | 0 | 0 |
| **Total (unique observed cases)** | **496** | **9** |

## Function-level coverage

| Swagger behavior | TypeSpec outcome and limit |
| --- | --- |
| Require a literal resource type after `/providers/<namespace>` ([PathContainsResourceType](#scope)) | **Partial** — Checks standard resource paths while avoiding 23 platform/lookup false positives, but omits parameterized resource-type paths ([Azure/typespec-azure#6388](https://github.com/Azure/typespec-azure/issues/6388)). |
| Require alternating type/name segments on nested resource paths ([PathForNestedResource](#scope)) | **Partial** — Validates declared singletons and skips action/polling routes (eliminating 90 Swagger false positives), but omits parameterized child-type paths ([Azure/typespec-azure#6388](https://github.com/Azure/typespec-azure/issues/6388)). |
| Require resource-group scope for tracked resources ([PathForTrackedResourceTypes](#scope)) | **Covered** — Checks tracked resources on non-list operations, avoiding 20 Swagger false positives on proxy resources, read-only catalogs, and singletons. |
| Require PascalCase for `/providers/<namespace>` segments ([PathResourceProviderNamePascalCase](#scope)) | **Different** — Allows standard Azure provider acronyms (eliminating 329 Swagger false positives) and reports invalid service namespaces once instead of per path. |
| Require the provider segment to match the service namespace ([PathResourceProviderMatchNamespace](#scope)) | **Partial** — Compares every path against the declared service namespace (avoiding 12 folder-name false positives), but falsely flags 4 un-substituted placeholder actions ([Azure/typespec-azure#6389](https://github.com/Azure/typespec-azure/issues/6389)). |

## Notes

- **Count basis:** Distinct `(project, normalizedPath, category)` keys combining duplicate warnings at the same root path and check category into 1 grouped case. Excluding 476 confirmed Swagger false positives from 589 grouped Swagger cases leaves **113 valid Swagger findings**. Excluding 4 rule-introduced TypeSpec false positives ([Azure/typespec-azure#6389](https://github.com/Azure/typespec-azure/issues/6389)) from 102 grouped TypeSpec cases leaves **98 valid TypeSpec findings** (93 shared + 1 spec-authoring functional case + 4 TypeSpec improvements).
- **TypeSpec impact and files:** **30 impacted projects** out of **497 assessed projects** (emitting warnings from **48 distinct TypeSpec source files**, with 0 inline suppressions in source); **5,034 unique assessed TypeSpec input files** across the 497 projects.
- **Percentage:** 86.7% ([TypeSpec valid / Swagger valid](../../../.github/skills/swagger-to-typespec-lint-migration/references/report-authoring/GUIDANCE.md#proposed-percentage-method): `98 / 113`). Uses 98 valid TypeSpec grouped findings (102 grouped − 4 rule-introduced TypeSpec false positives excluded) divided by 113 valid Swagger grouped findings (589 grouped − 476 Swagger false positives excluded). 93 of 113 valid Swagger grouped findings are shared equivalent cases reported by both linters.
- **Difference:** Swagger minus TypeSpec: `113 - 98 = +15` valid grouped findings.
- **Raw difference:** Swagger minus TypeSpec: 903 - 180 = +723 emitted warnings. This is not a difference between valid grouped findings (most raw Swagger difference comes from 476 false positives and multi-file repetition).
- **Population scope:** Full eligible public Azure Resource Manager TypeSpec population: 497 independent ARM projects paired with 766 latest-version Swagger root files (0 failed or unassessed; non-ARM, data-plane, and shared library entrypoints excluded).
- **Revisions and run policy:** Candidate [d0ec0f05](https://github.com/Azure/typespec-azure/commit/d0ec0f0542435993d0d303fd37cd3c6b22dc59e9); specs [9996ffa6](https://github.com/Azure/azure-rest-api-specs/commit/9996ffa6a62e665a11e5acb40beee696ab46c5b5); tracking issue [Azure/typespec-azure#6358](https://github.com/Azure/typespec-azure/issues/6358). Enabled in public specs via [Azure/azure-rest-api-specs#49030](https://github.com/Azure/azure-rest-api-specs/pull/49030). Both linters ran with suppressions off: TypeSpec checked all API versions together with target-rule inline suppressions bypassed in memory (0 inline suppressions found in source); Swagger reused hash-verified baseline results for the latest selected API version with README suppressions off.
- **Evidence:** [Detailed cases](cases.md); [structured report data](data.json). Per-case dual pinned GitHub source links are published in cases.md; raw logs and receipts are kept locally.
