# Migration report: `arm-delete-operation-response-codes`

## Scope

*If any terminology in this report is unfamiliar, refer to the [shared glossary](../../../.github/skills/swagger-to-typespec-lint-migration/references/report-authoring/GUIDANCE.md#terminology) for definitions.*

- **Swagger rules:** [`DeleteResponseCodes / RPC-Delete-V1-01 / RPC-Async-V1-09`](https://github.com/Azure/azure-openapi-validator/blob/55717c46eebaa1e25b403510c9f131f3aaa395e9/docs/delete-response-codes.md), [`DeleteOperationResponses / R4011`](https://github.com/Azure/azure-openapi-validator/blob/55717c46eebaa1e25b403510c9f131f3aaa395e9/docs/delete-operation-responses.md).
- **TypeSpec rule:** [`arm-delete-operation-response-codes`](https://github.com/Azure/typespec-azure/blob/d0ec0f0542435993d0d303fd37cd3c6b22dc59e9/packages/typespec-azure-resource-manager/src/rules/arm-delete-operation-response-codes.md).
- **Implementation PR:** [Azure/typespec-azure#298](https://github.com/Azure/typespec-azure/pull/298)
- **Enablement PR:** [Azure/azure-rest-api-specs#29193](https://github.com/Azure/azure-rest-api-specs/pull/29193)

## Coverage

| Swagger valid grouped findings | TypeSpec valid grouped findings | Percentage | TypeSpec impacted projects | TypeSpec spec files |
| ---: | ---: | ---: | ---: | ---: |
| [612](#notes) | [481](#notes) | [78.6%](#notes) | [93](#notes) | [477](#notes) |

## Why diagnostic counts differ

Supporting observations below use grouped cases (keyed by `(project, normalized HTTP path)`) for all rows except Raw diagnostics, combining duplicate warnings at the same root target into one effective violation.

| Comparison | Swagger | TypeSpec | Explanation |
| --- | ---: | ---: | --- |
| Equivalent cases | [462](cases.md#shared-cases) | [462](cases.md#shared-cases) | Grouped paths reported by both unsuppressed TypeSpec and Swagger (459 one-to-one operations plus 3 scope paths covered by 1 shared multi-scope template warning). |
| Swagger False positives | 0 | - | All 612 grouped Swagger cases represent real DELETE response-code violations. |
| TypeSpec False Positives | - | 0 | All 481 grouped TypeSpec cases represent real DELETE response-code violations. |
| Functional issues | [150](#one-sided-cases) | [19](cases.md#typespec-only-platform-and-policy-gaps) | Swagger-only: [149 TypeSpec rule or resource-discovery misses](cases.md#swagger-only-rule-and-resolver-issues) ([Azure/typespec-azure#6395](https://github.com/Azure/typespec-azure/issues/6395), [Azure/typespec-azure#5919](https://github.com/Azure/typespec-azure/issues/5919), [Azure/typespec-azure#6388](https://github.com/Azure/typespec-azure/issues/6388)) plus [1 version-snapshot difference](cases.md#swagger-only-platform-and-policy-gaps) ([Azure/typespec-azure#5875](https://github.com/Azure/typespec-azure/issues/5875)). TypeSpec-only: [19 valid violations on preview or removed API versions](cases.md#typespec-only-platform-and-policy-gaps) ([Azure/typespec-azure#5875](https://github.com/Azure/typespec-azure/issues/5875)). |
| TypeSpec Improvements | - | 0 | No extra TypeSpec-only findings on paired Swagger versions were observed. |
| Grouped cases (all observations) | [612](cases.md) | [481](cases.md) | Unique `(project, normalized HTTP path)` keys: Swagger 462 shared + 150 Swagger-only = 612; TypeSpec 462 shared + 19 TypeSpec-only = 481 (1 shared multi-scope template warning covers 3 scope paths). |
| Raw diagnostics | [730](#notes) | [479](#notes) | Swagger reports once per Swagger file and rule (649 + 81 = 730 across 612 unique paths, after removing 958 cross-file duplicates). Unsuppressed TypeSpec emits 479 raw warnings across 481 grouped paths because 1 shared multi-scope template operation (`DeploymentStacksAtScope.delete`) covers 3 normalized scope paths. |

Matching grouped totals do not imply individual warnings pair one-to-one, and shared `(project, normalized HTTP path)` keys do not prove operation-level, path-level, or API-version-level equivalence.

## One-sided cases

Grouping warnings by `(project, normalized HTTP path)` produces **150 Swagger-only** and **19 TypeSpec-only** observed cases alongside **[462](cases.md#shared-cases)** shared keys. These categories explain why warnings differ and are not validity totals.

| Disposition | Swagger-only | TypeSpec-only |
| --- | ---: | ---: |
| **Swagger false positive** | 0 | 0 |
| **TypeSpec false positive** | 0 | 0 |
| **TypeSpec rule / resolver issue** | **[149](cases.md#swagger-only-rule-and-resolver-issues)** | 0 |
| &nbsp;&nbsp;↳ Rule issue: Older resource lookup misses multi-scope or legacy resource DELETE operations ([Azure/typespec-azure#6395](https://github.com/Azure/typespec-azure/issues/6395)) | [103](cases.md#swagger-only-rule-issues-deprecated-getarmresources-6395) | 0 |
| &nbsp;&nbsp;↳ Rule issue: Custom-route or action HTTP DELETE operations skipped outside standard resource deletes ([Azure/typespec-azure#6395](https://github.com/Azure/typespec-azure/issues/6395)) | [30](cases.md#swagger-only-rule-issues-non-lifecycle-deletes-6395) | 0 |
| &nbsp;&nbsp;↳ Resolver issue: custom Azure resources omitted by TypeSpec resource discovery ([Azure/typespec-azure#5919](https://github.com/Azure/typespec-azure/issues/5919)) | [13](cases.md#swagger-only-rule-issues-custom-azure-resource-5919) | 0 |
| &nbsp;&nbsp;↳ Rule issue: Long-running DELETE `202` response body not checked by TypeSpec rule ([Azure/typespec-azure#6395](https://github.com/Azure/typespec-azure/issues/6395)) | [2](cases.md#swagger-only-rule-issues-202-response-schema-6395) | 0 |
| &nbsp;&nbsp;↳ Resolver issue: operations with parameterized resource-type segments omitted by TypeSpec resource discovery ([Azure/typespec-azure#6388](https://github.com/Azure/typespec-azure/issues/6388)) | [1](cases.md#swagger-only-rule-issues-parameterized-resource-type-6388) | 0 |
| **TypeSpec platform / policy gap** | **[1](cases.md#swagger-only-platform-and-policy-gaps)** | **[19](cases.md#typespec-only-platform-and-policy-gaps)** |
| &nbsp;&nbsp;↳ API version difference: TypeSpec checks all API versions together (including preview and removed versions), while Swagger checks the latest selected stable API version ([Azure/typespec-azure#5875](https://github.com/Azure/typespec-azure/issues/5875)) | [1](cases.md#swagger-only-platform-and-policy-gaps) | [19](cases.md#typespec-only-platform-and-policy-gaps) |
| **TypeSpec spec authoring** ([Azure/typespec-azure#6300](https://github.com/Azure/typespec-azure/issues/6300)) | 0 | 0 |
| **TypeSpec Improvements** | 0 | 0 |
| **Needs investigation** | 0 | 0 |
| **Total (unique observed cases)** | **150** | **19** |

*Overlap note:* Among the 462 shared cases, 7 also carry a forbidden `202` response body and 5 lack the async operation flag in Swagger, while TypeSpec catches them via their non-compliant status codes. Among the 149 Swagger-only rule misses, 110 carried source suppressions even though TypeSpec still skips those operations when suppressions are bypassed.

## Function-level coverage

| Swagger behavior | TypeSpec outcome and limit |
| --- | --- |
| Require synchronous DELETE to return only `200`, `204`, and `default` ([DeleteResponseCodes](#scope), [DeleteOperationResponses](#scope)) | **Partial** — Checked on standard single-scope resource deletes, but misses multi-scope, custom-route, action, custom-resource, and parameterized DELETE operations ([Azure/typespec-azure#6395](https://github.com/Azure/typespec-azure/issues/6395), [Azure/typespec-azure#5919](https://github.com/Azure/typespec-azure/issues/5919), [Azure/typespec-azure#6388](https://github.com/Azure/typespec-azure/issues/6388)). |
| Require long-running DELETE to return only `202`, `204`, and `default` ([DeleteResponseCodes](#scope)) | **Partial** — Checked on recognized long-running resource deletes, with the same missing-operation gaps above. |
| Forbid a response body on a long-running DELETE `202` response ([DeleteResponseCodes](#scope)) | **Not covered** — TypeSpec checks only status codes and does not reject a `202` response body ([Azure/typespec-azure#6395](https://github.com/Azure/typespec-azure/issues/6395)). |
| Require the async operation flag whenever DELETE returns `202` ([DeleteResponseCodes](#scope)) | **Different** — TypeSpec detects long-running deletes from operation metadata; a non-async delete returning `202` fails the synchronous status-code check instead. |
| Check every HTTP DELETE operation across the spec ([DeleteResponseCodes](#scope)) | **Not covered** — TypeSpec checks only one delete operation per standard resource and skips custom-route or action DELETE endpoints ([Azure/typespec-azure#6395](https://github.com/Azure/typespec-azure/issues/6395)). |

## Notes

- **Count basis:** Distinct `(project, normalized HTTP path)` keys with at least one confirmed DELETE response-code violation. All 612 grouped Swagger cases and all 481 grouped unsuppressed TypeSpec cases are confirmed valid violations (0 false positives on either side), with 462 shared keys reported by both linters.
- **TypeSpec impact and files:** **93 impacted projects** out of **497 assessed projects**; **477 diagnostic-source files**; **5,034 unique assessed TypeSpec input files** across the 497 projects (**610 inline source suppressions** bypassed in memory without editing the specs checkout).
- **Percentage:** 78.6% ([TypeSpec valid / Swagger valid](../../../.github/skills/swagger-to-typespec-lint-migration/references/report-authoring/GUIDANCE.md#proposed-percentage-method): `481 / 612`). Uses 481 valid TypeSpec grouped findings (0 TypeSpec false positives) divided by 612 valid Swagger grouped findings (0 Swagger false positives). 462 of 612 valid Swagger grouped findings are shared equivalent cases reported by both linters.
- **Difference:** Swagger minus TypeSpec on valid grouped findings: `612 - 481 = +131` grouped cases (150 Swagger-only misses offset by 19 TypeSpec-only preview or removed API-version findings).
- **Raw difference:** Swagger minus TypeSpec: 730 - 479 = +251 emitted warnings. This is not a difference between valid grouped findings.
- **Population scope:** Full eligible public Azure Resource Manager TypeSpec population: 497 independent ARM projects paired with 750 mapped Swagger root files (0 failed or unassessed; 138 data-plane and 17 shared library entrypoints excluded; 296 unmapped Swagger roots and 120 README-only files remain outside the paired set).
- **Revisions and run policy:** Candidate [d0ec0f05](https://github.com/Azure/typespec-azure/commit/d0ec0f0542435993d0d303fd37cd3c6b22dc59e9); specs [9996ffa6](https://github.com/Azure/azure-rest-api-specs/commit/9996ffa6a62e665a11e5acb40beee696ab46c5b5); tracking issue [Azure/typespec-azure#6346](https://github.com/Azure/typespec-azure/issues/6346). Already enabled by default in the public ARM TypeSpec ruleset. TypeSpec checked all API versions together with target-rule inline source suppressions bypassed in memory (610 bypassed); Swagger reused hash-verified baseline results for the latest selected API version with README suppressions off.
- **Evidence:** [Detailed cases](cases.md); [structured report data](data.json). Per-case dual pinned GitHub source links are published in cases.md; raw logs and receipts are kept locally.
