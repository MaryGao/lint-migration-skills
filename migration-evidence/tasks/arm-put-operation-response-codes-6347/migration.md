# Migration report: `arm-put-operation-response-codes`

## Scope

*If any terminology in this report is unfamiliar, refer to the [shared glossary](../../../.github/skills/swagger-to-typespec-lint-migration/references/report-authoring/GUIDANCE.md#terminology) for definitions.*

- **Swagger rules:** [`PutResponseCodes`](https://github.com/Azure/azure-openapi-validator/blob/55717c46eebaa1e25b403510c9f131f3aaa395e9/docs/put-response-codes.md).
- **TypeSpec rule:** [`arm-put-operation-response-codes`](https://github.com/Azure/typespec-azure/blob/d0ec0f0542435993d0d303fd37cd3c6b22dc59e9/packages/typespec-azure-resource-manager/src/rules/arm-put-operation-response-codes.md).
- **Implementation PR:** [Azure/typespec-azure#369](https://github.com/Azure/typespec-azure/pull/369)
- **Enablement PR:**

## Coverage

| Swagger valid grouped findings | TypeSpec valid grouped findings | Percentage | TypeSpec impacted projects | TypeSpec spec files |
| ---: | ---: | ---: | ---: | ---: |
| [584](#notes) | [N/A](#notes) | [N/A](#notes) | [0](#notes) | [5,034](#notes) |

## Why diagnostic counts differ

Supporting observations below are grouped by `(project, normalized HTTP PUT path)` before filtering out false positives or unresolved cases; they are not the valid Coverage totals. Partial subtotals and functional issue categories can overlap; do not sum the first five rows.

| Comparison | Swagger | TypeSpec | Explanation |
| --- | ---: | ---: | --- |
| Equivalent cases | [N/A](#notes) | [N/A](#notes) | TypeSpec already enforces this rule in CI with inline suppressions kept (567 paths are suppressed in TypeSpec source), while Swagger ran with suppressions off, so unsuppressed counts are not directly comparable. |
| Swagger False positives | 0 | - | Every one of the 584 Swagger-only paths violates the required `200`, `201`, and `default` response-code set in TypeSpec. |
| TypeSpec False Positives | - | 0 | No unsuppressed TypeSpec warnings were emitted. |
| Functional issues | [17 (observed)](cases.md#swagger-only-rule-issues) | 0 | [17 live unsuppressed TypeSpec rule misses](cases.md#swagger-only-rule-issues) ([Azure/typespec-azure#6397](https://github.com/Azure/typespec-azure/issues/6397)). Another [174 source-suppressed paths](cases.md#suppressed-and-skipped-by-getarmresources) are also latently skipped by TypeSpec's older resource lookup. |
| TypeSpec Improvements | - | 0 | No extra TypeSpec-only findings were observed. |
| Grouped cases (all observations) | [584](cases.md) | 0 | Unique `(project, normalized HTTP PUT path)` keys: Swagger 0 shared + 584 Swagger-only = 584; TypeSpec 0 shared + 0 TypeSpec-only = 0. |
| Raw diagnostics | [663](#notes) | 0 | Swagger reports once per Swagger file (663 raw across 584 unique paths, including 79 cross-file repeats in Network and HDInsight). TypeSpec emits 0 active warnings because the rule is already enforced by default and legacy violations are suppressed in source. |

Matching grouped totals do not imply individual warnings pair one-to-one, and shared `(project, normalized HTTP PUT path)` keys do not prove operation-level, path-level, or API-version-level equivalence.

## One-sided cases

Grouping warnings by `(project, normalized HTTP PUT path)` produces **584 Swagger-only** and **0 TypeSpec-only** observed cases alongside **0** shared keys. These categories explain why warnings differ and are not validity totals.

| Disposition | Swagger-only | TypeSpec-only |
| --- | ---: | ---: |
| **Swagger false positive** | 0 | 0 |
| **TypeSpec rule / resolver issue** | **[17](cases.md#swagger-only-rule-issues)** | 0 |
| &nbsp;&nbsp;↳ Older resource lookup misclassifies legacy or multi-path PUT operations as list operations ([Azure/typespec-azure#6397](https://github.com/Azure/typespec-azure/issues/6397)) | [4](cases.md#getarmresources-misclassified-as-lists) | 0 |
| &nbsp;&nbsp;↳ Non-resource or provider-level PUT operations skipped by TypeSpec rule ([Azure/typespec-azure#6397](https://github.com/Azure/typespec-azure/issues/6397)) | [12](cases.md#non-resource-provideroperations-puts) | 0 |
| &nbsp;&nbsp;↳ PUT operation defined using a read operation pattern skipped by TypeSpec rule ([Azure/typespec-azure#6397](https://github.com/Azure/typespec-azure/issues/6397)) | [1](cases.md#put-authored-with-armresourceread) | 0 |
| **TypeSpec platform / policy gap** | 0 | 0 |
| **TypeSpec spec authoring** ([Azure/typespec-azure#6300](https://github.com/Azure/typespec-azure/issues/6300)) | 0 | 0 |
| **TypeSpec Improvements** | **[567](cases.md#swagger-only-valid-findings)** | 0 |
| &nbsp;&nbsp;↳ Suppressed inline in TypeSpec source (caught by TypeSpec) while Swagger ran without README suppressions | [393](cases.md#suppressed-and-checked-by-getarmresources) | 0 |
| &nbsp;&nbsp;↳ Suppressed inline in TypeSpec source and also latently skipped by TypeSpec's older resource lookup ([Azure/typespec-azure#6397](https://github.com/Azure/typespec-azure/issues/6397)) | [174](cases.md#suppressed-and-skipped-by-getarmresources) | 0 |
| **Needs investigation** | 0 | 0 |
| **Total (unique observed cases)** | **584** | **0** |

*Comparison limit (overlapping, not additional cases):* All 584 Swagger-only PUT paths violate the `{200, 201, default}` response requirement in TypeSpec; 17 are live unsuppressed misses in CI today, and 174 of the 567 source-suppressed paths would also be missed if their suppressions were removed.

## Function-level coverage

| Swagger behavior | TypeSpec outcome and limit |
| --- | --- |
| Check every HTTP PUT operation across the spec ([PutResponseCodes](#scope)) | **Partial** — Checks standard resource create, update, and action PUTs, but misses 17 unsuppressed PUTs (and 174 suppressed PUTs) on provider-level, legacy, or misclassified routes ([Azure/typespec-azure#6397](https://github.com/Azure/typespec-azure/issues/6397)). |
| Require exact `200`, `201`, and `default` response codes ([PutResponseCodes](#scope)) | **Covered** — For every PUT operation checked, enforces the exact required status-code set with no missing or extra codes. |
| Reject async PUT options when the long-running flag is missing ([PutResponseCodes](#scope)) | **Not covered** — Swagger-specific extension check (0 occurrences across all 735 public ARM Swagger files); TypeSpec generates both extensions together for long-running operations. |

## Notes

- **Count basis:** Distinct `(project, normalized HTTP PUT path)` keys with a confirmed PUT response-code violation. All 584 Swagger-only cases are confirmed valid violations. Complete unsuppressed TypeSpec valid findings are `N/A` because TypeSpec enforces this rule in CI with inline source suppressions active (567 suppressed paths) while Swagger ran without suppressions.
- **TypeSpec impact and files:** **0 impacted projects** (unsuppressed) out of **497 assessed projects**; **0 diagnostic-source files**; **5,034 unique assessed TypeSpec input files** across the 497 projects.
- **Percentage:** N/A. TypeSpec ran with inline source suppressions enabled while Swagger ran with suppressions off, so unsuppressed counts cannot establish [Swagger baseline recall](../../../.github/skills/swagger-to-typespec-lint-migration/references/report-authoring/GUIDANCE.md#proposed-percentage-method). Among the 584 confirmed violations, TypeSpec currently checks 393 (suppressed) and misses 191 (17 unsuppressed + 174 suppressed).
- **Difference:** Swagger minus TypeSpec on complete valid totals is `N/A` because suppression settings differ between linters.
- **Raw difference:** Swagger minus TypeSpec: 663 - 0 = +663 emitted warnings. This is not a difference between valid grouped findings.
- **Population scope:** Full eligible public Azure Resource Manager TypeSpec population: 497 independent ARM projects paired with 735 latest-version Swagger root files (0 failed or unassessed; 138 data-plane and 17 shared libraries excluded; 296 unmapped Swagger roots and 119 README-only files remain outside the paired set).
- **Revisions and run policy:** Candidate [d0ec0f05](https://github.com/Azure/typespec-azure/commit/d0ec0f0542435993d0d303fd37cd3c6b22dc59e9); specs [9996ffa6](https://github.com/Azure/azure-rest-api-specs/commit/9996ffa6a62e665a11e5acb40beee696ab46c5b5); tracking issue [Azure/typespec-azure#6347](https://github.com/Azure/typespec-azure/issues/6347). Already enabled by default in the public ARM TypeSpec ruleset. TypeSpec checked all API versions together with inline source suppressions kept; Swagger reused hash-verified baseline results for the latest selected API version with README suppressions off.
- **Evidence:** [Detailed cases](cases.md); [structured report data](data.json). Per-case dual pinned GitHub source links are published in cases.md; raw logs and receipts are kept locally.
