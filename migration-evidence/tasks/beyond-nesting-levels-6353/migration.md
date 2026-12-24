# Migration report: `beyond-nesting-levels`

## Scope

*If any terminology in this report is unfamiliar, refer to the [shared glossary](../../../.github/skills/swagger-to-typespec-lint-migration/references/report-authoring/GUIDANCE.md#terminology) for definitions.*

- **Swagger rules:** [`TrackedResourceBeyondsThirdLevel`](https://github.com/Azure/azure-openapi-validator/blob/55717c46eebaa1e25b403510c9f131f3aaa395e9/docs/tracked-resource-beyond-thrid-level.md).
- **TypeSpec rule:** [`beyond-nesting-levels`](https://github.com/Azure/typespec-azure/blob/d0ec0f0542435993d0d303fd37cd3c6b22dc59e9/packages/typespec-azure-resource-manager/src/rules/beyond-nesting-levels.md).
- **Implementation PR:**
- **Enablement PR:**

## Coverage

| Swagger valid grouped findings | TypeSpec valid grouped findings | Percentage | TypeSpec impacted projects | TypeSpec spec files |
| ---: | ---: | ---: | ---: | ---: |
| [12](#notes) | [N/A](#notes) | [N/A](#notes) | [0](#notes) | [5,034](#notes) |

## Why diagnostic counts differ

Supporting observations below are grouped by `(project, model)` before filtering out false positives or unresolved cases; they are not the valid Coverage totals. Partial subtotals and functional issue categories can overlap; do not sum the first five rows.

| Comparison | Swagger | TypeSpec | Explanation |
| --- | ---: | ---: | --- |
| Equivalent cases | [N/A](#notes) | [N/A](#notes) | TypeSpec already enforces this rule in CI with inline source suppressions enabled (6 matching deep tracked resources are suppressed in TypeSpec source), while Swagger ran without suppressions. |
| Swagger False positives | [12](cases.md#swagger-only-false-positives) | - | [12 confirmed Swagger false positives](cases.md#swagger-only-false-positives): 10 proxy resources misclassified as tracked because they have `location` without `tags`, plus 2 shallow resources flagged on deep read-only sub-routes. |
| TypeSpec False Positives | - | 0 | No unsuppressed TypeSpec warnings were emitted. |
| Functional issues | [4 (observed)](cases.md#swagger-only-rule-issues) | 0 | [4 TypeSpec rule misses](cases.md#swagger-only-rule-issues) ([Azure/typespec-azure#6391](https://github.com/Azure/typespec-azure/issues/6391)) where 4th-level nesting comes from custom or legacy routes instead of parent-resource links. |
| TypeSpec Improvements | - | 0 | No active TypeSpec-only findings were observed (2 additional deep tracked models carry source suppressions in TypeSpec and are not flagged by Swagger). |
| Grouped cases (all observations) | [24](cases.md) | 0 | Unique `(project, model)` keys: Swagger 0 shared + 24 Swagger-only = 24; TypeSpec 0 shared + 0 TypeSpec-only = 0. |
| Raw diagnostics | [38](#notes) | 0 | Swagger reports once per Swagger file (38 raw across 24 unique models, including 14 cross-file repeats of `PublicIPAddress` in Network). TypeSpec emits 0 active warnings because the rule is already enforced by default and 6 matching deep tracked models carry inline suppressions. |

Matching grouped totals do not imply individual warnings pair one-to-one, and shared `(project, model)` keys do not prove operation-level, path-level, or API-version-level equivalence.

## One-sided cases

Grouping warnings by `(project, model)` produces **24 Swagger-only** and **0 TypeSpec-only** observed cases alongside **0** shared keys. These categories explain why warnings differ and are not validity totals.

| Disposition | Swagger-only | TypeSpec-only |
| --- | ---: | ---: |
| **Swagger false positive** | **[12](cases.md#swagger-only-false-positives)** | 0 |
| &nbsp;&nbsp;↳ Proxy resource with `location` and no `tags` misclassified as a tracked resource | [10](cases.md#proxy-resources-with-location-and-no-tags) | 0 |
| &nbsp;&nbsp;↳ Shallow (1–3 level) resource flagged because it is returned by a deep read-only sub-route | [2](cases.md#shallow-resources-flagged-on-non-lifecycle-or-cross-rp-sub-routes) | 0 |
| **TypeSpec rule / resolver issue** | **[4](cases.md#swagger-only-rule-issues)** | 0 |
| &nbsp;&nbsp;↳ Rule checks only declared parent-resource links, missing deep custom or legacy routes ([Azure/typespec-azure#6391](https://github.com/Azure/typespec-azure/issues/6391)) | [4](cases.md#swagger-only-rule-issues) | 0 |
| **TypeSpec platform / policy gap** | 0 | 0 |
| **TypeSpec spec authoring** ([Azure/typespec-azure#6300](https://github.com/Azure/typespec-azure/issues/6300)) | 0 | 0 |
| **TypeSpec Improvements** | **[8](cases.md#swagger-only-valid-findings)** | 0 |
| &nbsp;&nbsp;↳ Suppressed inline in TypeSpec source while Swagger ran without README suppressions | [6](cases.md#suppressed-in-typespec-source) | 0 |
| &nbsp;&nbsp;↳ Older legacy `Logic` (`2019-05-01`) Swagger resources not present in TypeSpec | [2](cases.md#unpaired-legacy-logic-swagger-resources) | 0 |
| **Needs investigation** | 0 | 0 |
| **Total (unique observed cases)** | **24** | **0** |

*Comparison limit (overlapping, not additional cases):* 2 additional deep tracked resources in TypeSpec (`RecoveryServicesBackup` `RecoveryPointResource`, `AppService` `RequestHistory`) are explicitly suppressed in source and are not flagged by Swagger.

## Function-level coverage

| Swagger behavior | TypeSpec outcome and limit |
| --- | --- |
| Identify tracked Azure resources ([TrackedResourceBeyondsThirdLevel](#scope)) | **Different** — Checks tracked resources (requiring both `location` and `tags`), avoiding 10 Swagger false positives on proxy resources that only have `location`. |
| Flag tracked resources nested more than 3 levels deep ([TrackedResourceBeyondsThirdLevel](#scope)) | **Partial** — Catches all 6 suppressed deep tracked resources via parent links while avoiding 2 shallow-resource false positives, but misses 4 tracked resources whose 4th+ level is defined via manual or legacy routes ([Azure/typespec-azure#6391](https://github.com/Azure/typespec-azure/issues/6391)). |
| Check provider namespaces beyond `Microsoft.*` ([TrackedResourceBeyondsThirdLevel](#scope)) | **Different** — TypeSpec checks any ARM provider namespace via parent chains rather than relying on a `Microsoft.*` URL pattern. |

## Notes

- **Count basis:** Distinct `(project, model)` keys with a confirmed tracked resource nested beyond 3 levels. Excluding 12 Swagger false positives leaves 12 confirmed valid Swagger cases (6 caught and suppressed in TypeSpec source, 4 missed by TypeSpec, 2 legacy Swagger-only `Logic` resources). Complete unsuppressed TypeSpec valid findings are `N/A` due to differing suppression settings.
- **TypeSpec impact and files:** **0 impacted projects** (unsuppressed) out of **497 assessed projects**; **0 diagnostic-source files**; **5,034 unique assessed TypeSpec input files** across the 497 projects.
- **Percentage:** N/A. TypeSpec ran with inline source suppressions enabled while Swagger ran without suppressions, so unsuppressed counts cannot establish [Swagger baseline recall](../../../.github/skills/swagger-to-typespec-lint-migration/references/report-authoring/GUIDANCE.md#proposed-percentage-method).
- **Difference:** Swagger minus TypeSpec on complete valid totals is `N/A` because suppression policies differ between linters.
- **Raw difference:** Swagger minus TypeSpec: 38 - 0 = +38 emitted warnings. This is not a difference between valid grouped findings.
- **Population scope:** Full eligible public Azure Resource Manager TypeSpec population: 497 independent ARM projects paired with 735 latest-version Swagger root files (0 failed or unassessed; 138 data-plane and 17 shared libraries excluded; 296 unmapped Swagger roots and 119 README-only files remain outside the paired set).
- **Revisions and run policy:** Candidate [d0ec0f05](https://github.com/Azure/typespec-azure/commit/d0ec0f0542435993d0d303fd37cd3c6b22dc59e9); specs [9996ffa6](https://github.com/Azure/azure-rest-api-specs/commit/9996ffa6a62e665a11e5acb40beee696ab46c5b5); tracking issue [Azure/typespec-azure#6353](https://github.com/Azure/typespec-azure/issues/6353). Pre-existing rule enabled by default in the public ARM TypeSpec ruleset. TypeSpec checked all API versions together with inline source suppressions kept; Swagger reused hash-verified baseline results for the latest selected API version with README suppressions off.
- **Evidence:** [Detailed cases](cases.md); [structured report data](data.json). Per-case dual pinned GitHub source links are published in cases.md; raw logs and receipts are kept locally.
