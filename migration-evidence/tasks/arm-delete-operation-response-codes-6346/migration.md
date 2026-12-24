# Migration report: `arm-delete-operation-response-codes`

## Scope

*If any terminology in this report is unfamiliar, refer to the [shared glossary](../../../.github/skills/swagger-to-typespec-lint-migration/references/report-authoring/GUIDANCE.md#terminology) for definitions.*

- **Swagger rules:** [`DeleteResponseCodes / RPC-Delete-V1-01 / RPC-Async-V1-09`](https://github.com/Azure/azure-openapi-validator/blob/55717c46eebaa1e25b403510c9f131f3aaa395e9/docs/delete-response-codes.md), [`DeleteOperationResponses / R4011`](https://github.com/Azure/azure-openapi-validator/blob/55717c46eebaa1e25b403510c9f131f3aaa395e9/docs/delete-operation-responses.md).
- **TypeSpec rule:** [`arm-delete-operation-response-codes`](https://github.com/Azure/typespec-azure/blob/d0ec0f0542435993d0d303fd37cd3c6b22dc59e9/packages/typespec-azure-resource-manager/src/rules/arm-delete-operation-response-codes.md).
- **Implementation PR:** [Azure/typespec-azure#298](https://github.com/Azure/typespec-azure/pull/298)
- **Enablement PR:**

## Coverage

| Swagger valid grouped findings | TypeSpec valid grouped findings | Percentage | TypeSpec impacted projects | TypeSpec spec files |
| ---: | ---: | ---: | ---: | ---: |
| [612](#notes) | [N/A](#notes) | [N/A](#notes) | [0](#notes) | [5,034](#notes) |

## Why diagnostic counts differ

Supporting observations below are grouped by `(project, normalized HTTP path)` before filtering out false positives or unresolved cases; they are not the valid Coverage totals. Partial subtotals and functional issue categories can overlap; do not sum the first five rows.

| Comparison | Swagger | TypeSpec | Explanation |
| --- | ---: | ---: | --- |
| Equivalent cases | [N/A](#notes) | [N/A](#notes) | TypeSpec already enforces this rule in CI with inline suppressions enabled (572 violating paths are explicitly suppressed in TypeSpec source), while Swagger ran with suppressions off, so unsuppressed matches are not directly comparable. |
| Swagger False positives | 0 | - | All 612 Swagger-only cases represent real DELETE response-code violations. |
| TypeSpec False Positives | - | 0 | No unsuppressed TypeSpec warnings were emitted. |
| Functional issues | [40 (observed)](#one-sided-cases) | 0 | [39 unsuppressed TypeSpec rule or resource-discovery misses](cases.md#swagger-only-rule-and-resolver-issues) ([Azure/typespec-azure#6395](https://github.com/Azure/typespec-azure/issues/6395), [Azure/typespec-azure#5919](https://github.com/Azure/typespec-azure/issues/5919), [Azure/typespec-azure#6388](https://github.com/Azure/typespec-azure/issues/6388)) plus [1 version-snapshot difference](cases.md#swagger-only-platform-and-policy-gaps) ([Azure/typespec-azure#5875](https://github.com/Azure/typespec-azure/issues/5875)). |
| TypeSpec Improvements | - | 0 | No extra TypeSpec-only findings were observed. |
| Grouped cases (all observations) | [612](cases.md) | 0 | Unique `(project, normalized HTTP path)` keys: Swagger 0 shared + 612 Swagger-only = 612; TypeSpec 0 shared + 0 TypeSpec-only = 0 (572 valid cases are suppressed in TypeSpec source). |
| Raw diagnostics | [730](#notes) | 0 | Swagger reports once per Swagger file and rule (649 + 81 = 730 across 612 unique paths, after removing 958 cross-file duplicates). TypeSpec reports 0 active warnings because the rule is already enforced by default and legacy violations are suppressed in source. |

Matching grouped totals do not imply individual warnings pair one-to-one, and shared `(project, normalized HTTP path)` keys do not prove operation-level, path-level, or API-version-level equivalence.

## One-sided cases

Grouping warnings by `(project, normalized HTTP path)` produces **612 Swagger-only** and **0 TypeSpec-only** observed cases alongside **0** shared keys. These categories explain why warnings differ and are not validity totals.

| Disposition | Swagger-only | TypeSpec-only |
| --- | ---: | ---: |
| **Swagger false positive** | 0 | 0 |
| **TypeSpec rule / resolver issue** | **[39](cases.md#swagger-only-rule-and-resolver-issues)** | 0 |
| &nbsp;&nbsp;↳ Older resource lookup misses multi-scope or legacy resource DELETE operations ([Azure/typespec-azure#6395](https://github.com/Azure/typespec-azure/issues/6395)) | [9](cases.md#swagger-only-rule-issues-deprecated-getarmresources-6395) | 0 |
| &nbsp;&nbsp;↳ Custom-route or action HTTP DELETE operations skipped outside standard resource deletes ([Azure/typespec-azure#6395](https://github.com/Azure/typespec-azure/issues/6395)) | [25](cases.md#swagger-only-rule-issues-non-lifecycle-deletes-6395) | 0 |
| &nbsp;&nbsp;↳ Long-running DELETE `202` response body not checked by TypeSpec rule ([Azure/typespec-azure#6395](https://github.com/Azure/typespec-azure/issues/6395)) | [2](cases.md#swagger-only-rule-issues-202-response-schema-6395) | 0 |
| &nbsp;&nbsp;↳ Custom Azure resources omitted by TypeSpec resource discovery ([Azure/typespec-azure#5919](https://github.com/Azure/typespec-azure/issues/5919)) | [2](cases.md#swagger-only-rule-issues-custom-azure-resource-5919) | 0 |
| &nbsp;&nbsp;↳ Parameterized resource-type DELETE path omitted by TypeSpec resource discovery ([Azure/typespec-azure#6388](https://github.com/Azure/typespec-azure/issues/6388)) | [1](cases.md#swagger-only-rule-issues-parameterized-resource-type-6388) | 0 |
| **TypeSpec platform / policy gap** | **[1](cases.md#swagger-only-platform-and-policy-gaps)** | 0 |
| &nbsp;&nbsp;↳ TypeSpec checks all API versions together, while Swagger checks one selected version ([Azure/typespec-azure#5875](https://github.com/Azure/typespec-azure/issues/5875)) | [1](cases.md#swagger-only-platform-and-policy-gaps) | 0 |
| **TypeSpec spec authoring** ([Azure/typespec-azure#6300](https://github.com/Azure/typespec-azure/issues/6300)) | 0 | 0 |
| **TypeSpec Improvements** | **[572](cases.md#swagger-only-valid-findings)** | 0 |
| &nbsp;&nbsp;↳ Suppressed inline in TypeSpec source while Swagger ran without README suppressions | [572](cases.md#swagger-only-valid-findings) | 0 |
| **Needs investigation** | 0 | 0 |
| **Total (unique observed cases)** | **612** | **0** |

*Overlap note:* Among the 572 source-suppressed cases, 113 are also latently missed by TypeSpec's older resource lookup (97 would be found by updated resource discovery, 16 remain outside standard resource discovery), 7 also carry a forbidden `202` response body, and 5 lack the async operation flag. Each unique path is counted once in the total.

## Function-level coverage

| Swagger behavior | TypeSpec outcome and limit |
| --- | --- |
| Require synchronous DELETE to return only `200`, `204`, and `default` ([DeleteResponseCodes](#scope), [DeleteOperationResponses](#scope)) | **Partial** — Checked on standard single-scope resource deletes, but misses multi-scope, custom-route, action, custom-resource, and parameterized DELETE operations ([Azure/typespec-azure#6395](https://github.com/Azure/typespec-azure/issues/6395), [Azure/typespec-azure#5919](https://github.com/Azure/typespec-azure/issues/5919), [Azure/typespec-azure#6388](https://github.com/Azure/typespec-azure/issues/6388)). |
| Require long-running DELETE to return only `202`, `204`, and `default` ([DeleteResponseCodes](#scope)) | **Partial** — Checked on recognized long-running resource deletes, with the same missing-operation gaps above. |
| Forbid a response body on a long-running DELETE `202` response ([DeleteResponseCodes](#scope)) | **Not covered** — TypeSpec checks only status codes and does not reject a `202` response body ([Azure/typespec-azure#6395](https://github.com/Azure/typespec-azure/issues/6395)). |
| Require the async operation flag whenever DELETE returns `202` ([DeleteResponseCodes](#scope)) | **Different** — TypeSpec detects long-running deletes from operation metadata; a non-async delete returning `202` fails the synchronous status-code check instead. |
| Check every HTTP DELETE operation across the spec ([DeleteResponseCodes](#scope)) | **Not covered** — TypeSpec checks only one delete operation per standard resource and skips custom-route or action DELETE endpoints ([Azure/typespec-azure#6395](https://github.com/Azure/typespec-azure/issues/6395)). |

## Notes

- **Count basis:** Distinct `(project, normalized HTTP path)` keys with at least one confirmed DELETE response-code violation. All 612 Swagger-only cases are confirmed valid violations (0 Swagger false positives). Complete unsuppressed TypeSpec valid findings are marked `N/A` because TypeSpec already enforces this rule in CI with 610 inline source suppressions active (covering 572 paths), while Swagger ran with suppressions disabled.
- **TypeSpec impact and files:** **0 impacted projects** (unsuppressed) out of **497 assessed projects**; **0 diagnostic-source files**; **5,034 unique assessed TypeSpec input files** across the 497 projects.
- **Percentage:** N/A. Because TypeSpec ran with inline source suppressions active (572 suppressed paths) and Swagger ran without suppressions, the two runs do not share a comparable suppression policy for [Swagger baseline recall](../../../.github/skills/swagger-to-typespec-lint-migration/references/report-authoring/GUIDANCE.md#proposed-percentage-method). Without suppressions, 39 unsuppressed paths plus 113 suppressed paths (152 total) are currently missed by TypeSpec.
- **Difference:** Swagger minus TypeSpec on complete valid totals is `N/A` because TypeSpec valid findings under comparable suppression settings are not established.
- **Raw difference:** Swagger minus TypeSpec: 730 - 0 = +730 emitted warnings. This is not a difference between valid grouped findings.
- **Population scope:** Full eligible public Azure Resource Manager TypeSpec population: 497 independent ARM projects paired with 750 mapped Swagger root files (0 failed or unassessed; 138 data-plane and 17 shared library entrypoints excluded; 296 unmapped Swagger roots and 120 README-only files remain outside the paired set).
- **Revisions and run policy:** Candidate [d0ec0f05](https://github.com/Azure/typespec-azure/commit/d0ec0f0542435993d0d303fd37cd3c6b22dc59e9); specs [9996ffa6](https://github.com/Azure/azure-rest-api-specs/commit/9996ffa6a62e665a11e5acb40beee696ab46c5b5); tracking issue [Azure/typespec-azure#6346](https://github.com/Azure/typespec-azure/issues/6346). Already enabled by default in the public ARM TypeSpec ruleset. TypeSpec checked all API versions together with inline source suppressions kept; Swagger reused hash-verified baseline results for the latest selected API version with README suppressions off.
- **Evidence:** [Detailed cases](cases.md); [structured report data](data.json). Per-case dual pinned GitHub source links are published in cases.md; raw logs and receipts are kept locally.
