# Migration report: `arm-resource-invalid-envelope-property`

## Scope

*If any terminology in this report is unfamiliar, refer to the [shared glossary](../../../.github/skills/swagger-to-typespec-lint-migration/references/report-authoring/GUIDANCE.md#terminology) for definitions.*

- **Swagger rules:** [`BodyTopLevelProperties`](https://github.com/Azure/azure-openapi-validator/blob/55717c46eebaa1e25b403510c9f131f3aaa395e9/docs/body-top-level-properties.md), [`SystemDataDefinitionsCommonTypes`](https://github.com/Azure/azure-openapi-validator/blob/55717c46eebaa1e25b403510c9f131f3aaa395e9/docs/system-data-definitions-common-types.md), [`TrackedExtensionResourcesAreNotAllowed`](https://github.com/Azure/azure-openapi-validator/blob/55717c46eebaa1e25b403510c9f131f3aaa395e9/docs/tracked-extension-resources-are-not-allowed.md).
- **TypeSpec rule:** [`arm-resource-invalid-envelope-property`](https://github.com/Azure/typespec-azure/blob/d0ec0f0542435993d0d303fd37cd3c6b22dc59e9/packages/typespec-azure-resource-manager/src/rules/arm-resource-invalid-envelope-property.md).
- **Implementation PR:** [Azure/typespec-azure@8b8d7c05 (initial pre-split import)](https://github.com/Azure/typespec-azure/commit/8b8d7c05f168d9305a09691c4fedcb88f4a57652)
- **Enablement PR:** [Azure/azure-rest-api-specs#29193](https://github.com/Azure/azure-rest-api-specs/pull/29193)

## Coverage

| Swagger valid grouped findings | TypeSpec valid grouped findings | Percentage | TypeSpec impacted projects | TypeSpec spec files |
| ---: | ---: | ---: | ---: | ---: |
| [42](#notes) | [1,457](#notes) | [3,469%](#notes) | [150](#notes) | [772](#notes) |

## Why diagnostic counts differ

Supporting observations below use grouped cases (keyed by `(project, rule, model, property)` / `(project, rule, path)` (Swagger) and `(project, model, property)` (TypeSpec)) for all rows except Raw diagnostics, combining duplicate warnings at the same root target into one effective violation.

| Comparison | Swagger | TypeSpec | Explanation |
| --- | ---: | ---: | --- |
| Equivalent cases | [29](cases.md#shared-cases) | [29](cases.md#shared-cases) | All [29 shared grouped cases](cases.md#shared-cases) reported by both linters with suppressions disabled (22 extra top-level properties plus 7 extension-resource `location` models). |
| Swagger False positives | [573](cases.md#swagger-only-false-positives) | - | [573 confirmed Swagger false positives](cases.md#swagger-only-false-positives): 569 non-resource payloads, 1 unused orphan model, and 3 read-only status/query responses. |
| TypeSpec False Positives | - | 0 | No TypeSpec false positives were observed; every unsuppressed TypeSpec finding enforces standard ARM resource envelope definitions. |
| Functional issues | [13](#one-sided-cases) | 0 | Swagger-only: [9 platform/policy differences](cases.md#swagger-only-platform-policy-gaps) (8 older Swagger versions fixed in TypeSpec under [Azure/typespec-azure#5875](https://github.com/Azure/typespec-azure/issues/5875) + [1 duplicate extension path deduplicated at the model level](cases.md#swagger-only-valid-findings) under [Azure/typespec-azure#5861](https://github.com/Azure/typespec-azure/issues/5861)) and [4 unregistered custom-base extension resources](cases.md#swagger-only-spec-authoring) ([Azure/typespec-azure#6381](https://github.com/Azure/typespec-azure/issues/6381)). |
| TypeSpec Improvements | - | [1,428](cases.md#typespec-only-valid-findings) | [1,428 confirmed TypeSpec-only valid findings](cases.md#typespec-only-valid-findings): 23 wrong-case `eTag` properties, 7 other non-standard properties missed by Swagger, 201 hand-declared `location` properties on proxy/custom resources, 22 locally declared `systemData` properties, and 1,175 locally declared standard envelope properties. |
| Grouped cases (all observations) | [615](cases.md) | [1,457](cases.md) | Swagger: 29 shared + 586 Swagger-only = 615; TypeSpec: 29 shared + 1,428 TypeSpec-only = 1,457 across 150 projects (combining 366 inherited base-model duplicates into 32 root declarations). |
| Raw diagnostics | [819](#notes) | [1,823](#notes) | Swagger reports per file, property, and operation (773 + 9 + 37 = 819 raw across 615 grouped cases). With all 1,357 inline suppressions bypassed, TypeSpec emits 1,823 raw warnings across 772 files (1,457 grouped cases, with 366 extra raw warnings from shared base-model properties inherited by multiple `Microsoft.Network` resources). |

Matching grouped totals do not imply individual warnings pair one-to-one, and shared `(project, rule, model, property)` / `(project, rule, path)` (Swagger) and `(project, model, property)` (TypeSpec) keys do not prove operation-level, path-level, or API-version-level equivalence.

## One-sided cases

Grouping warnings by `(project, rule, model, property)` / `(project, rule, path)` (Swagger) and `(project, model, property)` (TypeSpec) produces **586 Swagger-only** and **1,428 TypeSpec-only** observed cases alongside **[29](cases.md#shared-cases)** shared keys. These categories explain why warnings differ and are not validity totals.

| Disposition | Swagger-only | TypeSpec-only |
| --- | ---: | ---: |
| **Swagger false positive** | **[573](cases.md#swagger-only-false-positives)** | 0 |
| &nbsp;&nbsp;↳ Non-resource payloads (async status, list wrappers, query responses) flagged as ARM resources | [569](cases.md#bodytoplevelproperties-non-resource-payloads) | 0 |
| &nbsp;&nbsp;↳ Unused non-resource orphan model flagged for custom `systemData` | [1](cases.md#systemdatadefinitionscommontypes-orphan-model) | 0 |
| &nbsp;&nbsp;↳ Read-only non-resource status or query responses flagged as tracked extension resources | [3](cases.md#trackedextensionresourcesarenotallowed-non-resource-get-payloads) | 0 |
| **TypeSpec false positive** | 0 | 0 |
| **TypeSpec rule / resolver issue** | 0 | 0 |
| **TypeSpec platform / policy gap** | **[9](cases.md#swagger-only-platform-policy-gaps)** | 0 |
| &nbsp;&nbsp;↳ API version difference: Valid `systemData` findings on older unpaired Swagger API versions already fixed in newer TypeSpec versions ([Azure/typespec-azure#5875](https://github.com/Azure/typespec-azure/issues/5875)) | [8](cases.md#swagger-only-platform-policy-gaps) | 0 |
| &nbsp;&nbsp;↳ Policy difference: Second extension-resource path for `ConfigurationAssignment` reported once at the model level in TypeSpec instead of per path ([Azure/typespec-azure#5861](https://github.com/Azure/typespec-azure/issues/5861)) | [1](cases.md#swagger-only-valid-findings) | 0 |
| **TypeSpec spec authoring** ([Azure/typespec-azure#6300](https://github.com/Azure/typespec-azure/issues/6300)) | **[4](cases.md#swagger-only-spec-authoring)** | 0 |
| &nbsp;&nbsp;↳ Spec authoring: real Azure resources (confirmed in Bicep) left unregistered via legacy base models ([Azure/typespec-azure#6381](https://github.com/Azure/typespec-azure/issues/6381)) | [4](cases.md#swagger-only-spec-authoring) | 0 |
| **TypeSpec Improvements** | 0 | **[1,428](cases.md#typespec-only-valid-findings)** |
| &nbsp;&nbsp;↳ Wrong-case `eTag` top-level properties (instead of standard lowercase `etag`), missed by Swagger's case-insensitive name check | 0 | [23](cases.md#typespec-only-wrong-case-etag-properties) |
| &nbsp;&nbsp;↳ Other extra non-standard top-level properties missed by Swagger (action-only resource and preview/older API versions) | 0 | [7](cases.md#typespec-only-non-standard-properties-missed-by-swagger) |
| &nbsp;&nbsp;↳ Hand-declared `location` on proxy resources or custom base models outside the standard tracked-resource base type | 0 | [201](cases.md#typespec-only-hand-declared-location-properties) |
| &nbsp;&nbsp;↳ Locally declared `systemData` properties instead of inheriting from standard ARM resource base types | 0 | [22](cases.md#typespec-only-locally-declared-systemdata-properties) |
| &nbsp;&nbsp;↳ Locally declared standard envelope properties (`etag`, `identity`, `kind`, `tags`, `properties`, `extendedLocation`, `sku`, `zones`, `managedBy`, `id`, `type`, `plan`) instead of standard ARM envelope mixins | 0 | [1,175](cases.md#typespec-only-locally-declared-standard-envelope-properties) |
| **Needs investigation** | 0 | 0 |
| **Total (unique observed cases)** | **586** | **1,428** |

*Comparison limit (overlapping, not additional cases):* 8 `SystemDataDefinitionsCommonTypes` findings (`HealthcareApis` `2024-03-31`, `ServiceFabric` `2021-06-01`) come from older Swagger API versions already superseded in TypeSpec.

## Function-level coverage

| Swagger behavior | TypeSpec outcome and limit |
| --- | --- |
| Reject extra top-level properties outside the standard ARM resource envelope ([BodyTopLevelProperties](#scope)) | **Covered** — Checks all registered ARM resources (catching all 22 valid Swagger cases plus 23 wrong-case `eTag`, 7 other non-standard properties, and 1,175 locally declared envelope properties) while avoiding 569 Swagger false positives on non-resource payloads; skips 4 resources using non-standard custom base models ([Azure/typespec-azure#6381](https://github.com/Azure/typespec-azure/issues/6381)). |
| Require `systemData` to use the standard ARM common type ([SystemDataDefinitionsCommonTypes](#scope)) | **Partial** — Rejects locally declared `systemData` on registered ARM resources (22 TypeSpec-only cases in `Microsoft.Network`) while skipping non-resource models (avoiding 1 orphan-model false positive); 8 older unpaired Swagger cases are already fixed in newer TypeSpec versions ([Azure/typespec-azure#5875](https://github.com/Azure/typespec-azure/issues/5875)). |
| Forbid `location` on extension resources ([TrackedExtensionResourcesAreNotAllowed](#scope)) | **Partial** — Catches `location` added directly on extension or proxy resources (all 7 registered extension models covering 8 Swagger paths, plus 201 additional proxy/custom-base `location` properties), but does not flag an extension resource explicitly modeled as a tracked resource (0 real public specs currently do this). |

## Notes

- **Count basis:** Distinct `(project, rule, model, property)` or `(project, rule, path)` keys on the Swagger side and `(project, model, property)` keys on the TypeSpec side (combining 366 inherited base-model duplicates into 32 root declarations). Excluding 573 confirmed Swagger false positives from 615 grouped Swagger cases leaves **42 valid Swagger findings** (29 shared + 1 duplicate extension path on `ConfigurationAssignment` + 8 older unpaired Swagger versions + 4 unregistered custom base models). With 0 TypeSpec false positives, all **1,457 grouped TypeSpec cases** are valid findings (29 shared + 1,428 TypeSpec-only valid findings).
- **TypeSpec impact and files:** **150 impacted projects** out of **497 assessed projects** (emitting warnings from **772 distinct TypeSpec source files** with all **1,357 inline source suppressions** bypassed in memory); **5,034 unique assessed TypeSpec input files** across the 497 projects.
- **Percentage:** 3,469% ([TypeSpec valid / Swagger valid](../../../.github/skills/swagger-to-typespec-lint-migration/references/report-authoring/GUIDANCE.md#proposed-percentage-method): `1,457 / 42`). Uses 1,457 valid TypeSpec grouped findings (0 TypeSpec false positives) divided by 42 valid Swagger grouped findings (615 grouped − 573 Swagger false positives excluded). 29 of 42 valid Swagger grouped findings are shared equivalent cases reported by both linters.
- **Difference:** Swagger minus TypeSpec: `42 - 1,457 = -1,415` valid grouped findings.
- **Raw difference:** Swagger minus TypeSpec: 819 - 1,823 = -1,004 emitted warnings. This is not a difference between valid grouped findings (TypeSpec enforces standard ARM envelope mixins across all API versions while Swagger allows custom local definitions of standard property names).
- **Population scope:** Full eligible public Azure Resource Manager TypeSpec population: 497 independent ARM projects paired with 766 latest-version Swagger root files (0 failed or unassessed; non-ARM, shared library, and client-only configs excluded).
- **Revisions and run policy:** Candidate [d0ec0f05](https://github.com/Azure/typespec-azure/commit/d0ec0f0542435993d0d303fd37cd3c6b22dc59e9); specs [9996ffa6](https://github.com/Azure/azure-rest-api-specs/commit/9996ffa6a62e665a11e5acb40beee696ab46c5b5); tracking issue [Azure/typespec-azure#6349](https://github.com/Azure/typespec-azure/issues/6349). Pre-existing rule enabled by default in the public ARM TypeSpec ruleset. Both linters ran with suppressions off: TypeSpec checked all API versions together with all 1,357 target-rule inline suppressions bypassed in memory; Swagger reused hash-verified baseline results for the latest selected API version with README suppressions off.
- **Evidence:** [Detailed cases](cases.md); [structured report data](data.json). Per-case dual pinned GitHub source links are published in cases.md; raw logs and receipts are kept locally.
