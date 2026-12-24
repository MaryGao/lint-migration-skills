# Migration report: `no-resource-delete-operation`

## Scope

*If any terminology in this report is unfamiliar, refer to the [shared glossary](../../../.github/skills/swagger-to-typespec-lint-migration/references/report-authoring/GUIDANCE.md#terminology) for definitions.*

- **Swagger rules:** [`AllTrackedResourcesMustHaveDelete`](https://github.com/Azure/azure-openapi-validator/blob/55717c46eebaa1e25b403510c9f131f3aaa395e9/docs/all-tracked-resources-must-have-delete.md).
- **TypeSpec rule:** [`no-resource-delete-operation`](https://github.com/Azure/typespec-azure/blob/d0ec0f0542435993d0d303fd37cd3c6b22dc59e9/packages/typespec-azure-resource-manager/src/rules/no-resource-delete-operation.md).
- **Implementation PR:** [Azure/typespec-azure@8b8d7c05 (initial pre-split import)](https://github.com/Azure/typespec-azure/commit/8b8d7c05f168d9305a09691c4fedcb88f4a57652)
- **Enablement PR:** [Azure/azure-rest-api-specs#29193](https://github.com/Azure/azure-rest-api-specs/pull/29193)

## Coverage

| Swagger valid grouped findings | TypeSpec valid grouped findings | Percentage | TypeSpec impacted projects | TypeSpec spec files |
| ---: | ---: | ---: | ---: | ---: |
| [63](#notes) | [133](#notes) | [211.1%](#notes) | [51](#notes) | [129](#notes) |

## Why diagnostic counts differ

Supporting observations below use grouped cases (keyed by `(project, model)`) for all rows except Raw diagnostics, combining duplicate warnings at the same root target into one effective violation.

| Comparison | Swagger | TypeSpec | Explanation |
| --- | ---: | ---: | --- |
| Equivalent cases | [19](cases.md#shared-cases) | [19](cases.md#shared-cases) | [19 tracked resources missing DELETE](cases.md#shared-cases) reported by both unsuppressed TypeSpec and Swagger. |
| Swagger False positives | [16](cases.md#swagger-only-false-positives) | - | [16 confirmed Swagger false positives](cases.md#swagger-only-false-positives): 9 where Swagger checked an unrelated first path instead of the resource's real path, plus 7 non-resource status, analytics, or action models. |
| TypeSpec False Positives | - | 0 | No rule-introduced TypeSpec false positives were observed. The [2 shared-helper legacy-lookup cases](cases.md#typespec-only-rule-issues) ([Azure/typespec-azure#6392](https://github.com/Azure/typespec-azure/issues/6392)) and [3 spec-authoring cases](cases.md#typespec-only-spec-authoring) ([Azure/typespec-azure#6304](https://github.com/Azure/typespec-azure/issues/6304)) are introduced by a shared helper or spec authoring rather than the rule and are counted under `Functional issues` below. |
| Functional issues | [44](#one-sided-cases) | [5](#one-sided-cases) | Swagger-only: [2 shared-helper misses](cases.md#swagger-only-rule-issues) ([Azure/typespec-azure#6392](https://github.com/Azure/typespec-azure/issues/6392)), [41 platform/policy differences](cases.md#swagger-only-platform-and-policy-gaps) ([36 read-only `GET`-only resources](cases.md#read-only-resources-without-put-intentionally-excluded-by-typespec) intentionally excluded by TypeSpec under [Azure/typespec-azure#5861](https://github.com/Azure/typespec-azure/issues/5861) + 5 API version differences under [Azure/typespec-azure#5875](https://github.com/Azure/typespec-azure/issues/5875)), and [1 unregistered legacy resource](cases.md#swagger-only-spec-authoring) ([Azure/typespec-azure#6381](https://github.com/Azure/typespec-azure/issues/6381)). TypeSpec-only: [2 shared-helper legacy-lookup cases](cases.md#typespec-only-rule-issues) ([Azure/typespec-azure#6392](https://github.com/Azure/typespec-azure/issues/6392)) + [3 spec-authoring standalone-DELETE cases](cases.md#typespec-only-spec-authoring) ([Azure/typespec-azure#6304](https://github.com/Azure/typespec-azure/issues/6304)). |
| TypeSpec Improvements | - | [109](cases.md#typespec-only-valid-findings) | [109 valid missing-DELETE findings](cases.md#typespec-only-valid-findings) on proxy, extension, and non-tracked sub-resources with PUT (TypeSpec checks all ARM resources, whereas Swagger checks only tracked resources). |
| Grouped cases (all observations) | [79](cases.md) | [133](cases.md) | Unique `(project, model)` keys: Swagger 19 shared + 60 Swagger-only = 79; TypeSpec 19 shared + 114 TypeSpec-only = 133. |
| Raw diagnostics | [118](#notes) | [133](#notes) | Swagger reports once per Swagger file (118 raw across 79 unique models, including 39 cross-file repeats in SQL and Network). Unsuppressed TypeSpec reports once per resource interface (133 raw across 133 unique models after bypassing 173 inline source suppressions in memory). |

Matching grouped totals do not imply individual warnings pair one-to-one, and shared `(project, model)` keys do not prove operation-level, path-level, or API-version-level equivalence.

## One-sided cases

Grouping warnings by `(project, model)` produces **60 Swagger-only** and **114 TypeSpec-only** observed cases alongside **[19](cases.md#shared-cases)** shared keys. These categories explain why warnings differ and are not validity totals.

| Disposition | Swagger-only | TypeSpec-only |
| --- | ---: | ---: |
| **Swagger false positive** | **[16](cases.md#swagger-only-false-positives)** | 0 |
| &nbsp;&nbsp;↳ Swagger checked for DELETE on an unrelated first operation path instead of the resource's real path | [9](cases.md#delete-checked-on-unrelated-first-operation-path) | 0 |
| &nbsp;&nbsp;↳ Non-resource read-only status, analytics, recommendation, or action response model | [7](cases.md#non-resource-read-only-status-analytics-recommendation-or-action-payload-models) | 0 |
| **TypeSpec false positive** | 0 | 0 |
| **TypeSpec rule / resolver issue** | **[2](cases.md#swagger-only-rule-issues)** | **[2](cases.md#typespec-only-rule-issues)** |
| &nbsp;&nbsp;↳ Older resource lookup misses PUT or DELETE operations defined with legacy operation patterns ([Azure/typespec-azure#6392](https://github.com/Azure/typespec-azure/issues/6392)) | [2](cases.md#swagger-only-rule-issues) | [2](cases.md#typespec-only-rule-issues) |
| **TypeSpec platform / policy gap** | **[41](cases.md#swagger-only-platform-and-policy-gaps)** | 0 |
| &nbsp;&nbsp;↳ TypeSpec checks all API versions together, while Swagger checks one selected version ([Azure/typespec-azure#5875](https://github.com/Azure/typespec-azure/issues/5875)) | [2](cases.md#swagger-only-platform-and-policy-gaps) | 0 |
| &nbsp;&nbsp;↳ Read-only (`GET`-only) resources without PUT intentionally excluded by TypeSpec (missing PUT is checked separately) ([Azure/typespec-azure#5861](https://github.com/Azure/typespec-azure/issues/5861)) | [36](cases.md#read-only-resources-without-put-intentionally-excluded-by-typespec) | 0 |
| &nbsp;&nbsp;↳ API version difference: older legacy `Logic` (`2019-05-01`) Swagger version not present in TypeSpec ([Azure/typespec-azure#5875](https://github.com/Azure/typespec-azure/issues/5875)) | [3](cases.md#unpaired-legacy-logic-swagger-resources) | 0 |
| **TypeSpec spec authoring** ([Azure/typespec-azure#6300](https://github.com/Azure/typespec-azure/issues/6300)) | **[1](cases.md#swagger-only-spec-authoring)** | **[3](cases.md#typespec-only-spec-authoring)** |
| &nbsp;&nbsp;↳ Real Azure resource (confirmed in Bicep) left unregistered via a legacy base model ([Azure/typespec-azure#6381](https://github.com/Azure/typespec-azure/issues/6381)) | [1](cases.md#swagger-only-spec-authoring) | 0 |
| &nbsp;&nbsp;↳ DELETE operation defined outside standard resource operations ([Azure/typespec-azure#6304](https://github.com/Azure/typespec-azure/issues/6304)) | 0 | [3](cases.md#typespec-only-spec-authoring) |
| **TypeSpec Improvements** | 0 | **[109](cases.md#typespec-only-valid-findings)** |
| &nbsp;&nbsp;↳ Proxy, extension, and non-tracked sub-resources with PUT and no DELETE (Swagger checks only tracked resources) | 0 | [109](cases.md#typespec-only-valid-findings) |
| **Needs investigation** | 0 | 0 |
| **Total (unique observed cases)** | **60** | **114** |

*Comparison limit (overlapping, not additional cases):* 3 Swagger-only valid findings (`Logic` `2019-05-01`) exist only in an older legacy Swagger version not modeled in TypeSpec, and 17 of the 109 TypeSpec-only proxy/extension resources are in newer preview TypeSpec versions not present in the selected older stable Swagger.

## Function-level coverage

| Swagger behavior | TypeSpec outcome and limit |
| --- | --- |
| Identify Azure resources that require DELETE ([AllTrackedResourcesMustHaveDelete](#scope)) | **Different** — Checks all registered ARM resources with PUT (both tracked and proxy/extension, adding 109 valid proxy/extension findings) and avoids Swagger's non-resource false positives, while missing 2 legacy PUTs and 2 legacy DELETEs ([Azure/typespec-azure#6392](https://github.com/Azure/typespec-azure/issues/6392)), 3 manual DELETEs ([Azure/typespec-azure#6304](https://github.com/Azure/typespec-azure/issues/6304)), and 1 unregistered legacy resource ([Azure/typespec-azure#6381](https://github.com/Azure/typespec-azure/issues/6381)). |
| Require DELETE on tracked resources even when PUT does not exist ([AllTrackedResourcesMustHaveDelete](#scope)) | **Different** — TypeSpec requires DELETE only when a resource supports PUT (create/update), intentionally excluding 36 read-only `GET`-only resources (missing PUT is checked by [`tracked-resource-required-operations`](../tracked-resource-required-operations-6357/migration.md)). |
| Check DELETE on the resource's real operation path ([AllTrackedResourcesMustHaveDelete](#scope)) | **Covered** — Checks the resource's actual delete operation rather than Swagger's arbitrary first path, eliminating all 9 unrelated-path false positives. |
| Exempt `privateEndpointConnectionProxies` paths ([AllTrackedResourcesMustHaveDelete](#scope)) | **Not covered** — TypeSpec does not include this path exemption (0 public specs hit this difference across all 497 projects). |

## Notes

- **Count basis:** Distinct `(project, model)` keys with a confirmed missing DELETE operation. Swagger valid = 79 grouped - 16 Swagger false positives = **63** (19 shared, 44 functional/policy differences). TypeSpec valid = 133 grouped - 0 rule-introduced TypeSpec false positives = **133** (19 shared, 5 helper/spec-authoring functional cases, 109 proxy/extension/sub-resource improvements).
- **TypeSpec impact and files:** **51 impacted projects** out of **497 assessed projects** (emitting warnings from **129 distinct TypeSpec source files** after bypassing **173 inline source suppressions** in memory); **5,034 unique assessed TypeSpec input files** across the 497 projects.
- **Percentage:** 211.1% ([TypeSpec valid / Swagger valid](../../../.github/skills/swagger-to-typespec-lint-migration/references/report-authoring/GUIDANCE.md#proposed-percentage-method): `133 / 63`). Uses 133 valid TypeSpec grouped findings (0 rule-introduced TypeSpec false positives) divided by 63 valid Swagger grouped findings (79 grouped − 16 Swagger false positives excluded). 19 of 63 valid Swagger grouped findings are shared equivalent cases reported by both linters.
- **Difference:** Swagger minus TypeSpec: `63 - 133 = -70` valid grouped findings.
- **Raw difference:** Swagger minus TypeSpec: 118 - 133 = -15 emitted warnings. This is not a difference between valid grouped findings.
- **Population scope:** Full eligible public Azure Resource Manager TypeSpec population: 497 independent ARM projects paired with 735 latest-version Swagger root files (0 failed or unassessed; 138 data-plane and 17 shared libraries excluded; 296 unmapped Swagger roots and 119 README-only files remain outside the paired set).
- **Revisions and run policy:** Candidate [d0ec0f05](https://github.com/Azure/typespec-azure/commit/d0ec0f0542435993d0d303fd37cd3c6b22dc59e9); specs [9996ffa6](https://github.com/Azure/azure-rest-api-specs/commit/9996ffa6a62e665a11e5acb40beee696ab46c5b5); tracking issue [Azure/typespec-azure#6345](https://github.com/Azure/typespec-azure/issues/6345). Pre-existing rule enabled by default in the public ARM TypeSpec ruleset. TypeSpec checked all API versions together with target-rule inline source suppressions bypassed in memory (173 suppressions bypassed); Swagger reused hash-verified baseline results for the latest selected API version with README suppressions off.
- **Evidence:** [Detailed cases](cases.md); [structured report data](data.json). Per-case dual pinned GitHub source links are published in cases.md; raw logs and receipts are kept locally.
