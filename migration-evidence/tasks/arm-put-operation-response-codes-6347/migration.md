# Migration report: `arm-put-operation-response-codes`

## Scope

*If any terminology in this report is unfamiliar, refer to the [shared glossary](../../../.github/skills/swagger-to-typespec-lint-migration/references/report-authoring/GUIDANCE.md#terminology) for definitions.*

- **Swagger rules:** [`PutResponseCodes`](https://github.com/Azure/azure-openapi-validator/blob/55717c46eebaa1e25b403510c9f131f3aaa395e9/docs/put-response-codes.md).
- **TypeSpec rule:** [`arm-put-operation-response-codes`](https://github.com/Azure/typespec-azure/blob/d0ec0f0542435993d0d303fd37cd3c6b22dc59e9/packages/typespec-azure-resource-manager/src/rules/arm-put-operation-response-codes.md).
- **Implementation PR:** [Azure/typespec-azure#369](https://github.com/Azure/typespec-azure/pull/369)
- **Enablement PR:** [Azure/azure-rest-api-specs#29193](https://github.com/Azure/azure-rest-api-specs/pull/29193)

## Coverage

| Swagger valid grouped findings | TypeSpec valid grouped findings | Percentage | TypeSpec impacted projects | TypeSpec spec files |
| ---: | ---: | ---: | ---: | ---: |
| [584](#notes) | [414](#notes) | [70.9%](#notes) | [90](#notes) | [405](#notes) |

## Why diagnostic counts differ

Supporting observations below use grouped cases (keyed by `(project, normalized HTTP PUT path)`) for all rows except Raw diagnostics, combining duplicate warnings at the same root target into one effective violation.

| Comparison | Swagger | TypeSpec | Explanation |
| --- | ---: | ---: | --- |
| Equivalent cases | [393](cases.md#shared-cases) | [393](cases.md#shared-cases) | Grouped HTTP PUT paths reported by both unsuppressed TypeSpec and Swagger. |
| Swagger False positives | 0 | - | All 584 grouped Swagger PUT paths violate the required `200`, `201`, and `default` response-code set. |
| TypeSpec False Positives | - | 0 | All 414 grouped TypeSpec PUT paths violate the required `200`, `201`, and `default` response-code set. |
| Functional issues | [191](cases.md#swagger-only-rule-issues) | [21](cases.md#typespec-only-platform-and-policy-gaps) | Swagger-only: [191 TypeSpec rule or resource-discovery misses](cases.md#swagger-only-rule-issues) ([Azure/typespec-azure#6397](https://github.com/Azure/typespec-azure/issues/6397)). TypeSpec-only: [21 valid violations on preview or removed API versions](cases.md#typespec-only-platform-and-policy-gaps) ([Azure/typespec-azure#5875](https://github.com/Azure/typespec-azure/issues/5875)). |
| TypeSpec Improvements | - | 0 | No extra TypeSpec-only findings on paired Swagger versions were observed. |
| Grouped cases (all observations) | [584](cases.md) | [414](cases.md) | Unique `(project, normalized HTTP PUT path)` keys: Swagger 393 shared + 191 Swagger-only = 584; TypeSpec 393 shared + 21 TypeSpec-only = 414. |
| Raw diagnostics | [663](#notes) | [414](#notes) | Swagger reports once per Swagger file (663 raw across 584 unique paths, including 79 cross-file repeats in Network and HDInsight). Unsuppressed TypeSpec emits 414 raw warnings across 414 unique PUT paths (one per violating operation). |

Matching grouped totals do not imply individual warnings pair one-to-one, and shared `(project, normalized HTTP PUT path)` keys do not prove operation-level, path-level, or API-version-level equivalence.

## One-sided cases

Grouping warnings by `(project, normalized HTTP PUT path)` produces **191 Swagger-only** and **21 TypeSpec-only** observed cases alongside **[393](cases.md#shared-cases)** shared keys. These categories explain why warnings differ and are not validity totals.

| Disposition | Swagger-only | TypeSpec-only |
| --- | ---: | ---: |
| **Swagger false positive** | 0 | 0 |
| **TypeSpec false positive** | 0 | 0 |
| **TypeSpec rule / resolver issue** | **[191](cases.md#swagger-only-rule-issues)** | 0 |
| &nbsp;&nbsp;↳ Rule issue: Older resource lookup misclassifies legacy or multi-path PUT operations as list operations ([Azure/typespec-azure#6397](https://github.com/Azure/typespec-azure/issues/6397)) | [139](cases.md#getarmresources-misclassified-as-lists) | 0 |
| &nbsp;&nbsp;↳ Rule issue: Older resource lookup omits multi-scope or legacy resource PUT operations found by updated resource discovery ([Azure/typespec-azure#6397](https://github.com/Azure/typespec-azure/issues/6397)) | [28](cases.md#missed-by-getarmresources-found-by-resolvearmresources) | 0 |
| &nbsp;&nbsp;↳ Rule issue: Non-resource or provider-level PUT operations skipped by TypeSpec rule ([Azure/typespec-azure#6397](https://github.com/Azure/typespec-azure/issues/6397)) | [13](cases.md#non-resource-provideroperations-puts) | 0 |
| &nbsp;&nbsp;↳ Rule issue: Custom or legacy resource PUT operations outside standard resource discovery ([Azure/typespec-azure#6397](https://github.com/Azure/typespec-azure/issues/6397)) | [10](cases.md#custom-or-legacy-resource-puts-outside-standard-resource-discovery) | 0 |
| &nbsp;&nbsp;↳ Rule issue: PUT operation defined using a read operation pattern skipped by TypeSpec rule ([Azure/typespec-azure#6397](https://github.com/Azure/typespec-azure/issues/6397)) | [1](cases.md#put-authored-with-armresourceread) | 0 |
| **TypeSpec platform / policy gap** | 0 | **[21](cases.md#typespec-only-platform-and-policy-gaps)** |
| &nbsp;&nbsp;↳ API version difference: TypeSpec checks all API versions together (including preview and removed versions), while Swagger checks the latest selected stable API version ([Azure/typespec-azure#5875](https://github.com/Azure/typespec-azure/issues/5875)) | 0 | [21](cases.md#typespec-only-platform-and-policy-gaps) |
| **TypeSpec spec authoring** ([Azure/typespec-azure#6300](https://github.com/Azure/typespec-azure/issues/6300)) | 0 | 0 |
| **TypeSpec Improvements** | 0 | 0 |
| **Needs investigation** | 0 | 0 |
| **Total (unique observed cases)** | **191** | **21** |

*Comparison limit (overlapping, not additional cases):* Among the 191 Swagger-only rule misses, 17 were already unsuppressed in source and 174 carried source suppressions even though TypeSpec still skips those operations when suppressions are bypassed.

## Function-level coverage

| Swagger behavior | TypeSpec outcome and limit |
| --- | --- |
| Check every HTTP PUT operation across the spec ([PutResponseCodes](#scope)) | **Partial** — Checks standard resource create, update, and action PUTs (393 matched), but misses 191 PUTs on misclassified legacy, multi-scope, provider-level, or custom routes ([Azure/typespec-azure#6397](https://github.com/Azure/typespec-azure/issues/6397)). |
| Require exact `200`, `201`, and `default` response codes ([PutResponseCodes](#scope)) | **Covered** — For every PUT operation checked, enforces the exact required status-code set with no missing or extra codes. |
| Reject async PUT options when the long-running flag is missing ([PutResponseCodes](#scope)) | **Not covered** — Swagger-specific extension check (0 occurrences across all 735 public ARM Swagger files); TypeSpec generates both extensions together for long-running operations. |

## Notes

- **Count basis:** Distinct `(project, normalized HTTP PUT path)` keys with a confirmed PUT response-code violation. All 584 grouped Swagger cases and all 414 grouped unsuppressed TypeSpec cases are confirmed valid violations (0 false positives on either side), with 393 shared keys reported by both linters.
- **TypeSpec impact and files:** **90 impacted projects** out of **497 assessed projects**; **405 diagnostic-source files**; **5,034 unique assessed TypeSpec input files** across the 497 projects (**603 inline source suppressions** bypassed in memory without editing the specs checkout).
- **Percentage:** 70.9% ([TypeSpec valid / Swagger valid](../../../.github/skills/swagger-to-typespec-lint-migration/references/report-authoring/GUIDANCE.md#proposed-percentage-method): `414 / 584`). Uses 414 valid TypeSpec grouped findings (0 TypeSpec false positives) divided by 584 valid Swagger grouped findings (0 Swagger false positives). 393 of 584 valid Swagger grouped findings are shared equivalent cases reported by both linters.
- **Difference:** Swagger minus TypeSpec on valid grouped findings: `584 - 414 = +170` grouped cases (191 Swagger-only misses offset by 21 TypeSpec-only preview or removed API-version findings).
- **Raw difference:** Swagger minus TypeSpec: 663 - 414 = +249 emitted warnings. This is not a difference between valid grouped findings.
- **Population scope:** Full eligible public Azure Resource Manager TypeSpec population: 497 independent ARM projects paired with 735 latest-version Swagger root files (0 failed or unassessed; 138 data-plane and 17 shared libraries excluded; 296 unmapped Swagger roots and 119 README-only files remain outside the paired set).
- **Revisions and run policy:** Candidate [d0ec0f05](https://github.com/Azure/typespec-azure/commit/d0ec0f0542435993d0d303fd37cd3c6b22dc59e9); specs [9996ffa6](https://github.com/Azure/azure-rest-api-specs/commit/9996ffa6a62e665a11e5acb40beee696ab46c5b5); tracking issue [Azure/typespec-azure#6347](https://github.com/Azure/typespec-azure/issues/6347). Already enabled by default in the public ARM TypeSpec ruleset. TypeSpec checked all API versions together with target-rule inline source suppressions bypassed in memory (603 bypassed); Swagger reused hash-verified baseline results for the latest selected API version with README suppressions off.
- **Evidence:** [Detailed cases](cases.md); [structured report data](data.json). Per-case dual pinned GitHub source links are published in cases.md; raw logs and receipts are kept locally.
