# Migration report: `arm-resource-provisioning-state`

## Scope

*If any terminology in this report is unfamiliar, refer to the [shared glossary](../../../.github/skills/swagger-to-typespec-lint-migration/references/report-authoring/GUIDANCE.md#terminology) for definitions.*

- **Swagger rules:** [`ProvisioningStateMustBeReadOnly / RPC-Async-V1-16`](https://github.com/Azure/azure-openapi-validator/blob/55717c46eebaa1e25b403510c9f131f3aaa395e9/docs/provisioning-state-must-be-read-only.md), [`ProvisioningStateValidation / RPC-Async-V1-03`](https://github.com/Azure/azure-openapi-validator/blob/55717c46eebaa1e25b403510c9f131f3aaa395e9/docs/provisioning-state-validation.md).
- **TypeSpec rule:** [`arm-resource-provisioning-state`](https://github.com/Azure/typespec-azure/blob/d0ec0f0542435993d0d303fd37cd3c6b22dc59e9/packages/typespec-azure-resource-manager/src/rules/arm-resource-provisioning-state.md).
- **Implementation PR:**
- **Enablement PR:**

## Coverage

| Swagger valid grouped findings | TypeSpec valid grouped findings | Percentage | TypeSpec impacted projects | TypeSpec spec files |
| ---: | ---: | ---: | ---: | ---: |
| [77](#notes) | [N/A](#notes) | [N/A](#notes) | [0](#notes) | [5,034](#notes) |

## Why diagnostic counts differ

Supporting observations below are grouped by `(service, target, check)` before filtering out false positives or unresolved cases; they are not the valid Coverage totals. Partial subtotals and functional issue categories can overlap; do not sum the first five rows.

| Comparison | Swagger | TypeSpec | Explanation |
| --- | ---: | ---: | --- |
| Equivalent cases | [N/A](#notes) | [N/A](#notes) | TypeSpec already enforces this rule in CI with inline source suppressions enabled (62 real violations are caught and explicitly suppressed in TypeSpec source), while Swagger ran without suppressions. |
| Swagger False positives | [398](cases.md#swagger-only-false-positives) | - | [398 confirmed Swagger false positives](cases.md#swagger-only-false-positives): 394 where Swagger drops `readOnly: true` next to a `$ref` schema, plus 4 non-resource payloads or nested objects. |
| TypeSpec False Positives | - | 0 | No unsuppressed TypeSpec warnings were emitted. |
| Functional issues | [15 (observed)](#one-sided-cases) | 0 | [12 version-snapshot differences](cases.md#swagger-only-platform-policy-gaps) ([Azure/typespec-azure#5875](https://github.com/Azure/typespec-azure/issues/5875)) plus [3 spec-authoring misses](cases.md#swagger-only-spec-authoring) ([Azure/typespec-azure#6379](https://github.com/Azure/typespec-azure/issues/6379)) where child resources are not registered on their own models. |
| TypeSpec Improvements | - | 0 | No active TypeSpec-only findings were observed. |
| Grouped cases (all observations) | [475](cases.md) | 0 | Unique `(service, target, check)` keys: Swagger 0 shared + 475 Swagger-only = 475; TypeSpec 0 shared + 0 TypeSpec-only = 0 (62 valid cases are explicitly suppressed in TypeSpec source). |
| Raw diagnostics | [1,791](#notes) | 0 | Swagger reports per operation response (1,721 read-only warnings across 454 models after removing 3,840 cross-file duplicates) and per scanned definition (70 terminal-state warnings across 21 definitions). TypeSpec emits 0 active warnings because the rule is already enforced by default with source suppressions. |

Matching grouped totals do not imply individual warnings pair one-to-one, and shared `(service, target, check)` keys do not prove operation-level, path-level, or API-version-level equivalence.

## One-sided cases

Grouping warnings by `(service, target, check)` produces **475 Swagger-only** and **0 TypeSpec-only** observed cases alongside **0** shared keys. These categories explain why warnings differ and are not validity totals.

| Disposition | Swagger-only | TypeSpec-only |
| --- | ---: | ---: |
| **Swagger false positive** | **[398](cases.md#swagger-only-false-positives)** | 0 |
| &nbsp;&nbsp;↳ Swagger ignores `readOnly: true` placed alongside a `$ref` schema link | [394](cases.md#swagger-only-fp-ref-sibling-readonly) | 0 |
| &nbsp;&nbsp;↳ Non-resource request payload, nested sub-object, or status-polling record flagged | [4](cases.md#swagger-only-fp-non-resource-targets) | 0 |
| **TypeSpec rule / resolver issue** | 0 | 0 |
| **TypeSpec platform / policy gap** | **[12](cases.md#swagger-only-platform-policy-gaps)** | 0 |
| &nbsp;&nbsp;↳ TypeSpec checks all API versions together, while Swagger checks an older selected version ([Azure/typespec-azure#5875](https://github.com/Azure/typespec-azure/issues/5875)) | [12](cases.md#swagger-only-platform-policy-gaps) | 0 |
| **TypeSpec spec authoring** ([Azure/typespec-azure#6300](https://github.com/Azure/typespec-azure/issues/6300)) | **[3](cases.md#swagger-only-spec-authoring)** | 0 |
| &nbsp;&nbsp;↳ Child resources attached to a parent model instead of registered as their own ARM resources ([Azure/typespec-azure#6379](https://github.com/Azure/typespec-azure/issues/6379)) | [3](cases.md#swagger-only-spec-authoring) | 0 |
| **TypeSpec Improvements** | **[62](cases.md#swagger-only-valid-findings)** | 0 |
| &nbsp;&nbsp;↳ Caught by TypeSpec and explicitly suppressed in source (missing read-only marking) | [45](cases.md#swagger-only-valid-suppressed-readonly) | 0 |
| &nbsp;&nbsp;↳ Caught by TypeSpec and explicitly suppressed in source (missing `Succeeded`, `Failed`, or `Canceled` states) | [17](cases.md#swagger-only-valid-suppressed-terminal-states) | 0 |
| **Needs investigation** | 0 | 0 |
| **Total (unique observed cases)** | **475** | **0** |

*Comparison limit (overlapping, not additional cases):* 16 Swagger-only cases compare an older selected Swagger version against a newer TypeSpec spec (the 12 version-gap cases plus 4 suppressed cases in DataMigration and Subscription).

## Function-level coverage

| Swagger behavior | TypeSpec outcome and limit |
| --- | --- |
| Require `properties.provisioningState` to be read-only ([RPC-Async-V1-16](#scope)) | **Covered** — Checks read-only status once per registered ARM resource, eliminating 394 Swagger `$ref`-sibling false positives and per-operation duplicates. |
| Require terminal values `Succeeded`, `Failed`, and `Canceled` ([RPC-Async-V1-03](#scope)) | **Covered** — Requires `properties.provisioningState` on every registered ARM resource to include all three terminal values (case-sensitive check vs. Swagger's case-insensitive check). |
| Check non-resource payloads or nested sub-objects ([RPC-Async-V1-16](#scope), [RPC-Async-V1-03](#scope)) | **Different** — TypeSpec intentionally checks only top-level `properties.provisioningState` on registered ARM resources, avoiding false positives on request payloads and polling records. |
| Check legacy child resources left unregistered under a parent model ([RPC-Async-V1-03](#scope)) | **Not covered** — 3 unregistered child resources are skipped until their TypeSpec definitions register them as ARM resources ([Azure/typespec-azure#6379](https://github.com/Azure/typespec-azure/issues/6379)). |

## Notes

- **Count basis:** Distinct `(service, target, check)` keys with a confirmed provisioning-state violation. Excluding 398 Swagger false positives leaves 77 confirmed valid Swagger cases (62 already caught and suppressed in TypeSpec source, 12 on older Swagger versions, 3 unregistered child models). Complete unsuppressed TypeSpec valid findings are `N/A` due to differing suppression settings.
- **TypeSpec impact and files:** **0 impacted projects** (unsuppressed) out of **497 assessed projects**; **0 diagnostic-source files**; **5,034 unique assessed TypeSpec input files** across the 497 projects.
- **Percentage:** N/A. TypeSpec ran with inline source suppressions enabled while Swagger ran without suppressions, so unsuppressed counts cannot establish [Swagger baseline recall](../../../.github/skills/swagger-to-typespec-lint-migration/references/report-authoring/GUIDANCE.md#proposed-percentage-method).
- **Difference:** Swagger minus TypeSpec on complete valid totals is `N/A` because suppression policies differ between linters.
- **Raw difference:** Swagger minus TypeSpec: 1,791 - 0 = +1,791 emitted warnings. This is not a difference between valid grouped findings.
- **Population scope:** Full eligible public Azure Resource Manager TypeSpec population: 497 independent ARM projects paired with 750 mapped Swagger root files (0 failed or unassessed; 138 data-plane and 17 shared libraries excluded; 296 unmapped Swagger roots and 120 README-only files remain outside the paired set).
- **Revisions and run policy:** Candidate [d0ec0f05](https://github.com/Azure/typespec-azure/commit/d0ec0f0542435993d0d303fd37cd3c6b22dc59e9); specs [9996ffa6](https://github.com/Azure/azure-rest-api-specs/commit/9996ffa6a62e665a11e5acb40beee696ab46c5b5); tracking issue [Azure/typespec-azure#6351](https://github.com/Azure/typespec-azure/issues/6351). Pre-existing rule enabled by default in the public ARM TypeSpec ruleset. TypeSpec checked all API versions together with inline source suppressions kept; Swagger reused hash-verified baseline results for the latest selected API version with README suppressions off.
- **Evidence:** [Detailed cases](cases.md); [structured report data](data.json). Per-case dual pinned GitHub source links are published in cases.md; raw logs and receipts are kept locally.
