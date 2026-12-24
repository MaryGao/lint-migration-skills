# Migration report: `arm-resource-invalid-envelope-property`

## Scope

*If any terminology in this report is unfamiliar, refer to the [shared glossary](../../../.github/skills/swagger-to-typespec-lint-migration/references/report-authoring/GUIDANCE.md#terminology) for definitions.*

- **Swagger rules:** [`BodyTopLevelProperties`](https://github.com/Azure/azure-openapi-validator/blob/55717c46eebaa1e25b403510c9f131f3aaa395e9/docs/body-top-level-properties.md), [`SystemDataDefinitionsCommonTypes`](https://github.com/Azure/azure-openapi-validator/blob/55717c46eebaa1e25b403510c9f131f3aaa395e9/docs/system-data-definitions-common-types.md), [`TrackedExtensionResourcesAreNotAllowed`](https://github.com/Azure/azure-openapi-validator/blob/55717c46eebaa1e25b403510c9f131f3aaa395e9/docs/tracked-extension-resources-are-not-allowed.md).
- **TypeSpec rule:** [`arm-resource-invalid-envelope-property`](https://github.com/Azure/typespec-azure/blob/d0ec0f0542435993d0d303fd37cd3c6b22dc59e9/packages/typespec-azure-resource-manager/src/rules/arm-resource-invalid-envelope-property.md).
- **Implementation PR:**
- **Enablement PR:**

## Coverage

| Swagger valid grouped findings | TypeSpec valid grouped findings | Percentage | TypeSpec impacted projects | TypeSpec spec files |
| ---: | ---: | ---: | ---: | ---: |
| [42](#notes) | [N/A](#notes) | [N/A](#notes) | [0](#notes) | [5,034](#notes) |

## Why diagnostic counts differ

Supporting observations below are grouped by `(project, rule, model, property)` or `(project, rule, path)` before filtering out false positives or unresolved cases; they are not the valid Coverage totals. Partial subtotals and functional issue categories can overlap; do not sum the first five rows.

| Comparison | Swagger | TypeSpec | Explanation |
| --- | ---: | ---: | --- |
| Equivalent cases | [N/A](#notes) | [N/A](#notes) | TypeSpec already enforces this rule in CI with inline source suppressions enabled (30 matching cases are suppressed in TypeSpec source), while Swagger ran without suppressions. |
| Swagger False positives | [573](cases.md#swagger-only-false-positives) | - | [573 confirmed Swagger false positives](cases.md#swagger-only-false-positives): 569 non-resource payloads, 1 unused orphan model, and 3 read-only status/query responses. |
| TypeSpec False Positives | - | 0 | No unsuppressed TypeSpec warnings were emitted. |
| Functional issues | [4 (observed)](cases.md#swagger-only-spec-authoring) | 0 | [4 spec-authoring cases](cases.md#swagger-only-spec-authoring) ([Azure/typespec-azure#6381](https://github.com/Azure/typespec-azure/issues/6381)) where extension resources use a custom local base model instead of the standard ARM resource type. |
| TypeSpec Improvements | - | 0 | No extra TypeSpec-only findings were observed. |
| Grouped cases (all observations) | [615](cases.md) | 0 | Swagger: 0 shared + 615 Swagger-only = 615; TypeSpec: 0 shared + 0 TypeSpec-only = 0 (30 valid violations are explicitly suppressed in TypeSpec source). |
| Raw diagnostics | [819](#notes) | 0 | Swagger reports per file, property, and operation (773 + 9 + 37 = 819 raw across 615 unique cases after removing multi-file and multi-method duplicates). TypeSpec emits 0 active warnings because the rule is already enforced by default with 1,360 inline suppressions across 798 files. |

Matching grouped totals do not imply individual warnings pair one-to-one, and shared `(project, rule, model, property)` or `(project, rule, path)` keys do not prove operation-level, path-level, or API-version-level equivalence.

## One-sided cases

Grouping warnings by `(project, rule, model, property)` or `(project, rule, path)` produces **615 Swagger-only** and **0 TypeSpec-only** observed cases alongside **0** shared keys. These categories explain why warnings differ and are not validity totals.

| Disposition | Swagger-only | TypeSpec-only |
| --- | ---: | ---: |
| **Swagger false positive** | **[573](cases.md#swagger-only-false-positives)** | 0 |
| &nbsp;&nbsp;↳ Non-resource payloads (async status, list wrappers, query responses) flagged as ARM resources | [569](cases.md#bodytoplevelproperties-non-resource-payloads) | 0 |
| &nbsp;&nbsp;↳ Unused non-resource orphan model flagged for custom `systemData` | [1](cases.md#systemdatadefinitionscommontypes-orphan-model) | 0 |
| &nbsp;&nbsp;↳ Read-only non-resource status or query responses flagged as tracked extension resources | [3](cases.md#trackedextensionresourcesarenotallowed-non-resource-get-payloads) | 0 |
| **TypeSpec rule / resolver issue** | 0 | 0 |
| **TypeSpec platform / policy gap** | 0 | 0 |
| **TypeSpec spec authoring** ([Azure/typespec-azure#6300](https://github.com/Azure/typespec-azure/issues/6300)) | **[4](cases.md#swagger-only-spec-authoring)** | 0 |
| &nbsp;&nbsp;↳ Extension resource uses a custom local base model with `location` instead of the standard ARM resource type ([Azure/typespec-azure#6381](https://github.com/Azure/typespec-azure/issues/6381)) | [4](cases.md#swagger-only-spec-authoring) | 0 |
| **TypeSpec Improvements** | **[38](cases.md#swagger-only-valid-findings)** | 0 |
| &nbsp;&nbsp;↳ Caught by TypeSpec and explicitly suppressed in source while Swagger ran without README suppressions | [30](cases.md#caught-by-typespec-and-suppressed-in-source) | 0 |
| &nbsp;&nbsp;↳ Valid `systemData` findings on older Swagger versions already fixed in newer TypeSpec versions | [8](cases.md#older-unpaired-swagger-versions-fixed-in-typespec) | 0 |
| **Needs investigation** | 0 | 0 |
| **Total (unique observed cases)** | **615** | **0** |

*Comparison limit (overlapping, not additional cases):* 8 `SystemDataDefinitionsCommonTypes` findings (`HealthcareApis` `2024-03-31`, `ServiceFabric` `2021-06-01`) come from older Swagger API versions already superseded in TypeSpec.

## Function-level coverage

| Swagger behavior | TypeSpec outcome and limit |
| --- | --- |
| Reject extra top-level properties outside the standard ARM resource envelope ([BodyTopLevelProperties](#scope)) | **Covered** — Checks all registered ARM resources and avoids 569 Swagger false positives on non-resource payloads; skips 4 resources using non-standard custom base models ([Azure/typespec-azure#6381](https://github.com/Azure/typespec-azure/issues/6381)). |
| Require `systemData` to use the standard ARM common type ([SystemDataDefinitionsCommonTypes](#scope)) | **Partial** — Rejects custom `systemData` on registered ARM resources while skipping non-resource models (avoiding orphan-model false positives). |
| Forbid `location` on extension resources ([TrackedExtensionResourcesAreNotAllowed](#scope)) | **Partial** — Catches `location` added directly on an extension or proxy resource (8 of 8 registered public cases caught and suppressed), but does not flag an extension resource explicitly modeled as a tracked resource (0 real public specs currently do this). |

## Notes

- **Count basis:** Distinct `(project, rule, model, property)` or `(project, rule, path)` keys with a confirmed invalid-envelope violation. Excluding 573 Swagger false positives leaves 42 confirmed valid Swagger cases (30 suppressed in TypeSpec source, 8 fixed in newer TypeSpec versions, 4 unregistered custom base models). Complete unsuppressed TypeSpec valid findings are `N/A` due to differing suppression settings.
- **TypeSpec impact and files:** **0 impacted projects** (unsuppressed) out of **497 assessed projects**; **0 diagnostic-source files**; **5,034 unique assessed TypeSpec input files** across the 497 projects.
- **Percentage:** N/A. TypeSpec ran with inline source suppressions enabled while Swagger ran without suppressions, so unsuppressed counts do not provide a comparable [Swagger baseline recall](../../../.github/skills/swagger-to-typespec-lint-migration/references/report-authoring/GUIDANCE.md#proposed-percentage-method).
- **Difference:** Swagger minus TypeSpec on complete valid totals is `N/A` because suppression policies differ between linters.
- **Raw difference:** Swagger minus TypeSpec: 819 - 0 = +819 emitted warnings. This is not a difference between valid grouped findings.
- **Population scope:** Full eligible public Azure Resource Manager TypeSpec population: 497 independent ARM projects paired with 766 latest-version Swagger root files (0 failed or unassessed; non-ARM, shared library, and client-only configs excluded).
- **Revisions and run policy:** Candidate [d0ec0f05](https://github.com/Azure/typespec-azure/commit/d0ec0f0542435993d0d303fd37cd3c6b22dc59e9); specs [9996ffa6](https://github.com/Azure/azure-rest-api-specs/commit/9996ffa6a62e665a11e5acb40beee696ab46c5b5); tracking issue [Azure/typespec-azure#6349](https://github.com/Azure/typespec-azure/issues/6349). Pre-existing rule enabled by default in the public ARM TypeSpec ruleset. TypeSpec checked all API versions together with inline source suppressions kept; Swagger reused hash-verified baseline results for the latest selected API version with README suppressions off.
- **Evidence:** [Detailed cases](cases.md); [structured report data](data.json). Per-case dual pinned GitHub source links are published in cases.md; raw logs and receipts are kept locally.
