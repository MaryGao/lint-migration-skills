# Migration report: `arm-resource-provisioning-state`

## Scope

*If any terminology in this report is unfamiliar, refer to the [shared glossary](../../../.github/skills/swagger-to-typespec-lint-migration/references/report-authoring/GUIDANCE.md#terminology) for definitions.*

- **Swagger rules:** [`ProvisioningStateMustBeReadOnly / RPC-Async-V1-16`](https://github.com/Azure/azure-openapi-validator/blob/55717c46eebaa1e25b403510c9f131f3aaa395e9/docs/provisioning-state-must-be-read-only.md), [`ProvisioningStateValidation / RPC-Async-V1-03`](https://github.com/Azure/azure-openapi-validator/blob/55717c46eebaa1e25b403510c9f131f3aaa395e9/docs/provisioning-state-validation.md).
- **TypeSpec rule:** [`arm-resource-provisioning-state`](https://github.com/Azure/typespec-azure/blob/d0ec0f0542435993d0d303fd37cd3c6b22dc59e9/packages/typespec-azure-resource-manager/src/rules/arm-resource-provisioning-state.md).
- **Implementation PR:** [Azure/typespec-azure#323](https://github.com/Azure/typespec-azure/pull/323)
- **Enablement PR:** [Azure/azure-rest-api-specs#29193](https://github.com/Azure/azure-rest-api-specs/pull/29193)

## Coverage

| Swagger valid grouped findings | TypeSpec valid grouped findings | Percentage | TypeSpec impacted projects | TypeSpec spec files |
| ---: | ---: | ---: | ---: | ---: |
| [77](#notes) | [1,156](#notes) | [1,501.3%](#notes) | [201](#notes) | [318](#notes) |

## Why diagnostic counts differ

Supporting observations below use grouped cases (keyed by `(service, target, check)`) for all rows except Raw diagnostics, combining duplicate warnings at the same root target into one effective violation.

| Comparison | Swagger | TypeSpec | Explanation |
| --- | ---: | ---: | --- |
| Equivalent cases | [61](cases.md#shared-cases) | [61](cases.md#shared-cases) | [61 shared provisioning-state violations](cases.md#shared-cases) reported by both unsuppressed TypeSpec and Swagger: [45 missing read-only markings](cases.md#shared-read-only-findings) and [16 missing terminal-state findings](cases.md#shared-terminal-state-findings). |
| Swagger False positives | [398](cases.md#swagger-only-false-positives) | - | [398 confirmed Swagger false positives](cases.md#swagger-only-false-positives): 394 where Swagger drops `readOnly: true` next to a `$ref` schema, plus 4 non-resource payloads or nested objects. |
| TypeSpec False Positives | - | 0 | All 1,156 grouped unsuppressed TypeSpec findings flag genuine missing, non-enum, required, writable, or incomplete provisioning-state definitions on registered ARM resources. |
| Functional issues | [16](#one-sided-cases) | [4](cases.md#typespec-only-platform-policy-gaps) | Swagger-only: [13 version-snapshot differences](cases.md#swagger-only-platform-policy-gaps) ([Azure/typespec-azure#5875](https://github.com/Azure/typespec-azure/issues/5875)) plus [3 spec-authoring misses](cases.md#swagger-only-spec-authoring) ([Azure/typespec-azure#6379](https://github.com/Azure/typespec-azure/issues/6379)) where child resources are not registered on their own models. TypeSpec-only: [4 preview/removed version-snapshot findings](cases.md#typespec-only-platform-policy-gaps) ([Azure/typespec-azure#5875](https://github.com/Azure/typespec-azure/issues/5875)) absent from older Swagger snapshots. |
| TypeSpec Improvements | - | [1,091](cases.md#typespec-only-valid-findings) | [1,091 valid extra TypeSpec findings](cases.md#typespec-only-valid-findings): 899 resources missing `provisioningState`, 143 plain-string/non-enum `provisioningState` properties, 46 custom-named enums missing terminal states that Swagger skips, and 3 required (non-optional) `provisioningState` properties. |
| Grouped cases (all observations) | [475](cases.md) | [1,156](cases.md) | Unique `(service, target, check)` keys: Swagger 61 shared + 414 Swagger-only = 475; TypeSpec 61 shared + 1,095 TypeSpec-only = 1,156. |
| Raw diagnostics | [1,791](#notes) | [1,206](#notes) | Swagger reports per operation response (1,721 read-only warnings across 454 models after removing 3,840 cross-file duplicates) and per scanned definition (70 terminal-state warnings across 21 definitions). Unsuppressed TypeSpec emits 1,206 raw warnings across 1,156 grouped cases (48 read-only, 91 terminal-state across 61 enums, 1,064 missing/non-enum across 1,044 models/properties, and 3 optionality warnings) after bypassing 1,766 inline source suppressions in memory. |

Matching grouped totals do not imply individual warnings pair one-to-one, and shared `(service, target, check)` keys do not prove operation-level, path-level, or API-version-level equivalence.

## One-sided cases

Grouping warnings by `(service, target, check)` produces **414 Swagger-only** and **1,095 TypeSpec-only** observed cases alongside **[61](cases.md#shared-cases)** shared keys. These categories explain why warnings differ and are not validity totals.

| Disposition | Swagger-only | TypeSpec-only |
| --- | ---: | ---: |
| **Swagger false positive** | **[398](cases.md#swagger-only-false-positives)** | 0 |
| &nbsp;&nbsp;↳ Swagger ignores `readOnly: true` placed alongside a `$ref` schema link | [394](cases.md#swagger-only-fp-ref-sibling-readonly) | 0 |
| &nbsp;&nbsp;↳ Non-resource request payload, nested sub-object, or status-polling record flagged | [4](cases.md#swagger-only-fp-non-resource-targets) | 0 |
| **TypeSpec false positive** | 0 | 0 |
| **TypeSpec rule / resolver issue** | 0 | 0 |
| **TypeSpec platform / policy gap** | **[13](cases.md#swagger-only-platform-policy-gaps)** | **[4](cases.md#typespec-only-platform-policy-gaps)** |
| &nbsp;&nbsp;↳ API version difference: TypeSpec checks all API versions together, while Swagger checks an older selected version ([Azure/typespec-azure#5875](https://github.com/Azure/typespec-azure/issues/5875)) | [13](cases.md#swagger-only-platform-policy-gaps) | [4](cases.md#typespec-only-platform-policy-gaps) |
| **TypeSpec spec authoring** ([Azure/typespec-azure#6300](https://github.com/Azure/typespec-azure/issues/6300)) | **[3](cases.md#swagger-only-spec-authoring)** | 0 |
| &nbsp;&nbsp;↳ Spec authoring: non-resource or child sub-routes attached to a parent resource model ([Azure/typespec-azure#6379](https://github.com/Azure/typespec-azure/issues/6379)) | [3](cases.md#swagger-only-spec-authoring) | 0 |
| **TypeSpec Improvements** | 0 | **[1,091](cases.md#typespec-only-valid-findings)** |
| &nbsp;&nbsp;↳ ARM resource properties model omits `provisioningState` completely (extra TypeSpec check beyond Swagger) | 0 | [899](cases.md#typespec-only-missing-provisioningstate-property) |
| &nbsp;&nbsp;↳ `provisioningState` typed as plain string or non-enum instead of a terminal-state enum/union | 0 | [143](cases.md#typespec-only-non-enum-provisioningstate-property) |
| &nbsp;&nbsp;↳ Custom-named enums missing `Succeeded`, `Failed`, or `Canceled` missed by Swagger | 0 | [46](cases.md#typespec-only-custom-named-enums-missing-terminal-states) |
| &nbsp;&nbsp;↳ `provisioningState` declared required instead of optional (extra TypeSpec check beyond Swagger) | 0 | [3](cases.md#typespec-only-required-non-optional-provisioningstate-property) |
| **Needs investigation** | 0 | 0 |
| **Total (unique observed cases)** | **414** | **1,095** |

*Comparison limit (overlapping, not additional cases):* 17 one-sided cases compare an older selected Swagger stable version against a newer TypeSpec declaration view (13 Swagger-only and 4 TypeSpec-only cases under [Azure/typespec-azure#5875](https://github.com/Azure/typespec-azure/issues/5875)), plus 3 shared cases in DataMigration and Subscription span older Swagger vs. newer TypeSpec versions.

## Function-level coverage

| Swagger behavior | TypeSpec outcome and limit |
| --- | --- |
| Require `properties.provisioningState` to be read-only ([RPC-Async-V1-16](#scope)) | **Covered** — Catches all 45 paired valid Swagger read-only violations plus 3 preview-version violations while eliminating 394 Swagger `$ref`-sibling false positives and per-operation duplicates. |
| Require terminal values `Succeeded`, `Failed`, and `Canceled` ([RPC-Async-V1-03](#scope)) | **Covered** — Catches all 16 paired valid Swagger terminal-state violations plus 46 additional custom-named enums and 143 plain-string `provisioningState` properties missed by Swagger. |
| Require `properties.provisioningState` to exist and be optional (TypeSpec extra checks) | **Different** — TypeSpec additionally requires every registered ARM resource properties model to define `provisioningState` (899 extra findings) and mark it optional (3 extra findings). |
| Check non-resource payloads or nested sub-objects ([RPC-Async-V1-16](#scope), [RPC-Async-V1-03](#scope)) | **Different** — TypeSpec intentionally checks only top-level `properties.provisioningState` on registered ARM resources, avoiding 4 false positives on request payloads and polling records. |
| Check legacy child resources left unregistered under a parent model ([RPC-Async-V1-03](#scope)) | **Not covered** — 3 unregistered child resources are skipped until their TypeSpec definitions register them as ARM resources ([Azure/typespec-azure#6379](https://github.com/Azure/typespec-azure/issues/6379)). |

## Notes

- **Count basis:** Distinct `(service, target, check)` keys with a confirmed provisioning-state violation. Swagger valid = 475 grouped - 398 false positives = **77** (61 shared, 13 older-Swagger version differences, 3 unregistered child models). TypeSpec valid = 1,156 grouped - 0 false positives = **1,156** (61 shared, 4 preview/removed version findings, 1,091 extra TypeSpec checks for missing, non-enum, custom-named, or required `provisioningState`).
- **TypeSpec impact and files:** **201 impacted projects** out of **497 assessed projects** (emitting warnings from **318 distinct TypeSpec source files** after bypassing **1,766 inline source suppressions** in memory); **5,034 unique assessed TypeSpec input files** across the 497 projects.
- **Percentage:** 1,501.3% ([TypeSpec valid / Swagger valid](../../../.github/skills/swagger-to-typespec-lint-migration/references/report-authoring/GUIDANCE.md#proposed-percentage-method): `1,156 / 77`). Uses 1,156 valid TypeSpec grouped findings (0 TypeSpec false positives) divided by 77 valid Swagger grouped findings (475 grouped − 398 Swagger false positives excluded). 61 of 77 valid Swagger grouped findings are shared equivalent cases reported by both linters.
- **Difference:** Swagger minus TypeSpec on complete valid grouped findings: `77 - 1,156 = -1,079`.
- **Raw difference:** Swagger minus TypeSpec: 1,791 - 1,206 = +585 emitted warnings. This is not a difference between valid grouped findings.
- **Population scope:** Full eligible public Azure Resource Manager TypeSpec population: 497 independent ARM projects paired with 750 mapped Swagger root files (0 failed or unassessed; 138 data-plane and 17 shared libraries excluded; 296 unmapped Swagger roots and 120 README-only files remain outside the paired set).
- **Revisions and run policy:** Candidate [d0ec0f05](https://github.com/Azure/typespec-azure/commit/d0ec0f0542435993d0d303fd37cd3c6b22dc59e9); specs [9996ffa6](https://github.com/Azure/azure-rest-api-specs/commit/9996ffa6a62e665a11e5acb40beee696ab46c5b5); tracking issue [Azure/typespec-azure#6351](https://github.com/Azure/typespec-azure/issues/6351). Pre-existing rule enabled by default in the public ARM TypeSpec ruleset. TypeSpec checked all API versions together with target-rule inline source suppressions bypassed in memory (1,766 suppressions bypassed); Swagger reused hash-verified baseline results for the latest selected API version with README suppressions off.
- **Evidence:** [Detailed cases](cases.md); [structured report data](data.json). Per-case dual pinned GitHub source links are published in cases.md; raw logs and receipts are kept locally.
