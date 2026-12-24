# Migration report: `no-resource-delete-operation`

## Scope

*If any terminology in this report is unfamiliar, refer to the [shared glossary](../../../.github/skills/swagger-to-typespec-lint-migration/references/report-authoring/GUIDANCE.md#terminology) for definitions.*

- **Swagger rules:** [`AllTrackedResourcesMustHaveDelete`](https://github.com/Azure/azure-openapi-validator/blob/55717c46eebaa1e25b403510c9f131f3aaa395e9/docs/all-tracked-resources-must-have-delete.md).
- **TypeSpec rule:** [`no-resource-delete-operation`](https://github.com/Azure/typespec-azure/blob/d0ec0f0542435993d0d303fd37cd3c6b22dc59e9/packages/typespec-azure-resource-manager/src/rules/no-resource-delete-operation.md).
- **Implementation PR:**
- **Enablement PR:**

## Coverage

| Swagger valid grouped findings | TypeSpec valid grouped findings | Percentage | TypeSpec impacted projects | TypeSpec spec files |
| ---: | ---: | ---: | ---: | ---: |
| [63](#notes) | [N/A](#notes) | [N/A](#notes) | [0](#notes) | [5,034](#notes) |

## Why diagnostic counts differ

Supporting observations below are grouped by `(project, model)` before filtering out false positives or unresolved cases; they are not the valid Coverage totals. Partial subtotals and functional issue categories can overlap; do not sum the first five rows.

| Comparison | Swagger | TypeSpec | Explanation |
| --- | ---: | ---: | --- |
| Equivalent cases | [N/A](#notes) | [N/A](#notes) | TypeSpec already enforces this rule in CI with inline source suppressions enabled (19 matching cases are suppressed in TypeSpec source), while Swagger ran without suppressions. |
| Swagger False positives | [16](cases.md#swagger-only-false-positives) | - | [16 confirmed Swagger false positives](cases.md#swagger-only-false-positives): 9 where Swagger checked an unrelated first path instead of the resource's real path, plus 7 non-resource status, analytics, or action models. |
| TypeSpec False Positives | - | 0 | No unsuppressed TypeSpec warnings were emitted. |
| Functional issues | [5 (observed)](#one-sided-cases) | 0 | [2 TypeSpec rule misses](cases.md#swagger-only-rule-issues) ([Azure/typespec-azure#6392](https://github.com/Azure/typespec-azure/issues/6392)), [2 version-snapshot differences](cases.md#swagger-only-platform-and-policy-gaps) ([Azure/typespec-azure#5875](https://github.com/Azure/typespec-azure/issues/5875)), and [1 unregistered legacy resource](cases.md#swagger-only-spec-authoring) ([Azure/typespec-azure#6381](https://github.com/Azure/typespec-azure/issues/6381)). |
| TypeSpec Improvements | - | 0 | No active TypeSpec-only findings were observed. |
| Grouped cases (all observations) | [79](cases.md) | 0 | Unique `(project, model)` keys: Swagger 0 shared + 79 Swagger-only = 79; TypeSpec 0 shared + 0 TypeSpec-only = 0. |
| Raw diagnostics | [118](#notes) | 0 | Swagger reports once per Swagger file (118 raw across 79 unique models, including 39 cross-file repeats in SQL and Network). TypeSpec emits 0 active warnings because the rule is already enforced by default with 174 inline source suppressions. |

Matching grouped totals do not imply individual warnings pair one-to-one, and shared `(project, model)` keys do not prove operation-level, path-level, or API-version-level equivalence.

## One-sided cases

Grouping warnings by `(project, model)` produces **79 Swagger-only** and **0 TypeSpec-only** observed cases alongside **0** shared keys. These categories explain why warnings differ and are not validity totals.

| Disposition | Swagger-only | TypeSpec-only |
| --- | ---: | ---: |
| **Swagger false positive** | **[16](cases.md#swagger-only-false-positives)** | 0 |
| &nbsp;&nbsp;↳ Swagger checked for DELETE on an unrelated first operation path instead of the resource's real path | [9](cases.md#delete-checked-on-unrelated-first-operation-path) | 0 |
| &nbsp;&nbsp;↳ Non-resource read-only status, analytics, recommendation, or action response model | [7](cases.md#non-resource-read-only-status-analytics-recommendation-or-action-payload-models) | 0 |
| **TypeSpec rule / resolver issue** | **[2](cases.md#swagger-only-rule-issues)** | 0 |
| &nbsp;&nbsp;↳ Older resource lookup misses PUT operations defined with legacy operation patterns ([Azure/typespec-azure#6392](https://github.com/Azure/typespec-azure/issues/6392)) | [2](cases.md#swagger-only-rule-issues) | 0 |
| **TypeSpec platform / policy gap** | **[2](cases.md#swagger-only-platform-and-policy-gaps)** | 0 |
| &nbsp;&nbsp;↳ TypeSpec checks all API versions together, while Swagger checks one selected version ([Azure/typespec-azure#5875](https://github.com/Azure/typespec-azure/issues/5875)) | [2](cases.md#swagger-only-platform-and-policy-gaps) | 0 |
| **TypeSpec spec authoring** ([Azure/typespec-azure#6300](https://github.com/Azure/typespec-azure/issues/6300)) | **[1](cases.md#swagger-only-spec-authoring)** | 0 |
| &nbsp;&nbsp;↳ Real Azure resource (confirmed in Bicep) left unregistered via a legacy base model ([Azure/typespec-azure#6381](https://github.com/Azure/typespec-azure/issues/6381)) | [1](cases.md#swagger-only-spec-authoring) | 0 |
| **TypeSpec Improvements** | **[58](cases.md#swagger-only-valid-findings)** | 0 |
| &nbsp;&nbsp;↳ Suppressed inline in TypeSpec source while Swagger ran without README suppressions | [19](cases.md#suppressed-in-typespec-source-while-swagger-ran-without-readme-suppressions) | 0 |
| &nbsp;&nbsp;↳ Read-only (`GET`-only) resources without PUT intentionally excluded by TypeSpec (missing PUT is checked separately) | [36](cases.md#read-only-resources-without-put-intentionally-excluded-by-typespec) | 0 |
| &nbsp;&nbsp;↳ Older legacy `Logic` (`2019-05-01`) Swagger resources not present in TypeSpec | [3](cases.md#unpaired-legacy-logic-swagger-resources) | 0 |
| **Needs investigation** | 0 | 0 |
| **Total (unique observed cases)** | **79** | **0** |

## Function-level coverage

| Swagger behavior | TypeSpec outcome and limit |
| --- | --- |
| Identify Azure resources that require DELETE ([AllTrackedResourcesMustHaveDelete](#scope)) | **Different** — Checks all registered ARM resources (both tracked and proxy) and avoids Swagger's non-resource false positives, while missing 2 legacy PUTs ([Azure/typespec-azure#6392](https://github.com/Azure/typespec-azure/issues/6392)) and 1 unregistered legacy resource ([Azure/typespec-azure#6381](https://github.com/Azure/typespec-azure/issues/6381)). |
| Require DELETE on tracked resources even when PUT does not exist ([AllTrackedResourcesMustHaveDelete](#scope)) | **Different** — TypeSpec requires DELETE only when a resource supports PUT (create/update), intentionally excluding 36 read-only `GET`-only resources (missing PUT is checked by [`tracked-resource-required-operations`](../tracked-resource-required-operations-6357/migration.md)). |
| Check DELETE on the resource's real operation path ([AllTrackedResourcesMustHaveDelete](#scope)) | **Covered** — Checks the resource's actual delete operation rather than Swagger's arbitrary first path, eliminating all 9 unrelated-path false positives. |
| Exempt `privateEndpointConnectionProxies` paths ([AllTrackedResourcesMustHaveDelete](#scope)) | **Not covered** — TypeSpec does not include this path exemption (0 public specs hit this difference across all 497 projects). |

## Notes

- **Count basis:** Distinct `(project, model)` keys with a confirmed missing DELETE operation. Excluding 16 Swagger false positives leaves 63 confirmed valid Swagger cases (19 caught and suppressed in TypeSpec source, 36 read-only resources intentionally excluded by TypeSpec, 3 legacy Swagger-only `Logic` resources, 2 missed by TypeSpec, 2 version differences, 1 unregistered legacy resource). Complete unsuppressed TypeSpec valid findings are `N/A` due to differing suppression settings.
- **TypeSpec impact and files:** **0 impacted projects** (unsuppressed) out of **497 assessed projects**; **0 diagnostic-source files**; **5,034 unique assessed TypeSpec input files** across the 497 projects.
- **Percentage:** N/A. TypeSpec ran with inline source suppressions enabled while Swagger ran without suppressions, so unsuppressed counts cannot establish [Swagger baseline recall](../../../.github/skills/swagger-to-typespec-lint-migration/references/report-authoring/GUIDANCE.md#proposed-percentage-method).
- **Difference:** Swagger minus TypeSpec on complete valid totals is `N/A` because suppression policies differ between linters.
- **Raw difference:** Swagger minus TypeSpec: 118 - 0 = +118 emitted warnings. This is not a difference between valid grouped findings.
- **Population scope:** Full eligible public Azure Resource Manager TypeSpec population: 497 independent ARM projects paired with 735 latest-version Swagger root files (0 failed or unassessed; 138 data-plane and 17 shared libraries excluded; 296 unmapped Swagger roots and 119 README-only files remain outside the paired set).
- **Revisions and run policy:** Candidate [d0ec0f05](https://github.com/Azure/typespec-azure/commit/d0ec0f0542435993d0d303fd37cd3c6b22dc59e9); specs [9996ffa6](https://github.com/Azure/azure-rest-api-specs/commit/9996ffa6a62e665a11e5acb40beee696ab46c5b5); tracking issue [Azure/typespec-azure#6345](https://github.com/Azure/typespec-azure/issues/6345). Pre-existing rule enabled by default in the public ARM TypeSpec ruleset. TypeSpec checked all API versions together with inline source suppressions kept; Swagger reused hash-verified baseline results for the latest selected API version with README suppressions off.
- **Evidence:** [Detailed cases](cases.md); [structured report data](data.json). Per-case dual pinned GitHub source links are published in cases.md; raw logs and receipts are kept locally.
