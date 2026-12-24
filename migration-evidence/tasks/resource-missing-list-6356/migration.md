# Migration report: `resource-missing-list`

## Scope

*If any terminology in this report is unfamiliar, refer to the [shared glossary](../../../.github/skills/swagger-to-typespec-lint-migration/references/report-authoring/GUIDANCE.md#terminology) for definitions.*

- **Swagger rules:** [`NestedResourcesMustHaveListOperation / R4015`](https://github.com/Azure/azure-openapi-validator/blob/55717c46eebaa1e25b403510c9f131f3aaa395e9/docs/nested-resources-must-have-list-operation.md), [`TopLevelResourcesListByResourceGroup / R4016`](https://github.com/Azure/azure-openapi-validator/blob/55717c46eebaa1e25b403510c9f131f3aaa395e9/docs/top-level-resources-list-by-resource-group.md), [`TopLevelResourcesListBySubscription / R4017`](https://github.com/Azure/azure-openapi-validator/blob/55717c46eebaa1e25b403510c9f131f3aaa395e9/docs/top-level-resources-list-by-subscription.md).
- **TypeSpec rule:** [`resource-missing-list`](https://github.com/Azure/typespec-azure/blob/d0ec0f0542435993d0d303fd37cd3c6b22dc59e9/packages/typespec-azure-resource-manager/src/rules/resource-missing-list.md).
- **Implementation PR:** [Azure/typespec-azure#6258](https://github.com/Azure/typespec-azure/pull/6258)
- **Enablement PR:** [Azure/azure-rest-api-specs#49041](https://github.com/Azure/azure-rest-api-specs/pull/49041)

## Coverage

| Swagger valid grouped findings | TypeSpec valid grouped findings | Percentage | TypeSpec impacted projects | TypeSpec spec files |
| ---: | ---: | ---: | ---: | ---: |
| [N/A](#notes) | [N/A](#notes) | [N/A](#notes) | [73](#notes) | [5,034](#notes) |

## Why diagnostic counts differ

Supporting observations below are grouped by `(service, model)` before filtering out false positives or unresolved cases; they are not the valid Coverage totals. Partial subtotals and functional issue categories can overlap; do not sum the first five rows.

| Comparison | Swagger | TypeSpec | Explanation |
| --- | ---: | ---: | --- |
| Equivalent cases | [N/A](#notes) | [N/A](#notes) | The [43 shared case keys](cases.md#shared-cases) show both linters reported at least one missing-list warning for that service and model, not that they detected the same valid violation. Complete validity and path/version matching remain unverified. |
| Swagger False positives | [25 (known subtotal)](cases.md#swagger-only-false-positives) | - | [25 confirmed Swagger-only false positives](cases.md#swagger-only-false-positives): 18 where a list GET already exists or scope was misread, plus 7 non-resource models. Shared-key validity is incomplete, so this is a known subtotal. |
| TypeSpec False Positives | - | [43 (known subtotal)](cases.md#typespec-only-platform-and-policy-gaps-parent-action-gets-5886) | The [43 custom-action list cases](cases.md#typespec-only-platform-and-policy-gaps-parent-action-gets-5886) already have an HTTP list GET at the exact reported path ([Azure/typespec-azure#5886](https://github.com/Azure/typespec-azure/issues/5886)); they are not missing an HTTP GET. Other authoring, versioning, and shared cases require separate validity review. |
| Functional issues | [4 (observed)](cases.md#swagger-only-spec-authoring) | [74 (observed)](#one-sided-cases) | Observed cause groups (not validity totals): [4 Swagger-only spec-authoring cases](cases.md#swagger-only-spec-authoring) ([Azure/typespec-azure#6372](https://github.com/Azure/typespec-azure/issues/6372), [Azure/typespec-azure#6301](https://github.com/Azure/typespec-azure/issues/6301)); [50 TypeSpec-only platform/policy cases](cases.md#typespec-only-platform-and-policy-gaps) ([Azure/typespec-azure#5886](https://github.com/Azure/typespec-azure/issues/5886), [Azure/typespec-azure#5875](https://github.com/Azure/typespec-azure/issues/5875)) + [24 spec-authoring cases](cases.md#typespec-only-spec-authoring) ([Azure/typespec-azure#6301](https://github.com/Azure/typespec-azure/issues/6301), [Azure/typespec-azure#6303](https://github.com/Azure/typespec-azure/issues/6303), [Azure/typespec-azure#6379](https://github.com/Azure/typespec-azure/issues/6379)). Includes the 43 TypeSpec false positives above plus 4 confirmed valid TypeSpec cases explained in Notes. |
| TypeSpec Improvements | - | [73 (known subtotal)](cases.md#typespec-only-valid-findings) | [73 confirmed TypeSpec-only valid findings](cases.md#typespec-only-valid-findings): 18 tenant-scoped, 22 extension-scoped, 18 singleton/fixed-segment, and 15 exact-parent-path checks that go beyond Swagger's original scope. |
| Grouped cases (all observations) | [72](cases.md) | [190](cases.md) | Unique `(service, model)` keys: Swagger 43 shared + 29 Swagger-only = 72; TypeSpec 43 shared + 147 TypeSpec-only = 190. One model key can hold multiple distinct missing list paths. |
| Raw diagnostics | [82](#notes) | [256](#notes) | Swagger reports once per Swagger file and rule (64 nested + 4 resource-group + 14 subscription = 82, after removing 26 cross-file Network duplicates). TypeSpec reports once per missing list path on each resource across all API versions (256 raw across 190 models). |

Matching grouped totals do not imply individual warnings pair one-to-one, and shared `(service, model)` keys do not prove operation-level, path-level, or API-version-level equivalence.

## One-sided cases

Grouping warnings by `(service, model)` produces **29 Swagger-only** and **147 TypeSpec-only** observed cases alongside **[43](cases.md#shared-cases)** shared keys. These categories explain why warnings differ and are not validity totals.

| Disposition | Swagger-only | TypeSpec-only |
| --- | ---: | ---: |
| **Swagger false positive** | **[25](cases.md#swagger-only-false-positives)** | 0 |
| &nbsp;&nbsp;↳ List GET already exists, or Swagger misidentified the resource scope | [18](cases.md#swagger-only-fp-existing-collection-get) | 0 |
| &nbsp;&nbsp;↳ Not an Azure resource (payload wrapper or model without standard resource operations) | [7](cases.md#swagger-only-fp-non-resource-models) | 0 |
| **TypeSpec rule / resolver issue** | 0 | 0 |
| **TypeSpec platform / policy gap** | 0 | **[50](cases.md#typespec-only-platform-and-policy-gaps)** |
| &nbsp;&nbsp;↳ List GET written as a parent action or custom-routed operation instead of a standard resource list ([Azure/typespec-azure#5886](https://github.com/Azure/typespec-azure/issues/5886)) | 0 | [43](cases.md#typespec-only-platform-and-policy-gaps-parent-action-gets-5886) |
| &nbsp;&nbsp;↳ TypeSpec checks all API versions together, while Swagger checks one selected version ([Azure/typespec-azure#5875](https://github.com/Azure/typespec-azure/issues/5875)) | 0 | [7](cases.md#typespec-only-platform-and-policy-gaps-versioning-5875) |
| **TypeSpec spec authoring** ([Azure/typespec-azure#6300](https://github.com/Azure/typespec-azure/issues/6300)) | **[4](cases.md#swagger-only-spec-authoring)** | **[24](cases.md#typespec-only-spec-authoring)** |
| &nbsp;&nbsp;↳ Real Azure resources (confirmed in Bicep) opted out of standard ARM resource registration ([Azure/typespec-azure#6372](https://github.com/Azure/typespec-azure/issues/6372)) | [3](cases.md#swagger-only-spec-authoring-unregistered-bicep-resources-6372) | 0 |
| &nbsp;&nbsp;↳ Non-resource or child sub-route attached to a parent resource model ([Azure/typespec-azure#6301](https://github.com/Azure/typespec-azure/issues/6301), [Azure/typespec-azure#6303](https://github.com/Azure/typespec-azure/issues/6303), [Azure/typespec-azure#6379](https://github.com/Azure/typespec-azure/issues/6379)) | [1](cases.md#swagger-only-spec-authoring-cross-model-split-6301) | [24](cases.md#typespec-only-spec-authoring-wrong-operation-binding-6301-6303-6379) |
| **TypeSpec Improvements** | 0 | **[73](cases.md#typespec-only-valid-findings)** |
| &nbsp;&nbsp;↳ Tenant-scoped resource missing a list operation (no tenant exemption per [Azure/typespec-azure#6307](https://github.com/Azure/typespec-azure/issues/6307)) | 0 | [18](cases.md#typespec-only-valid-tenant-scoped) |
| &nbsp;&nbsp;↳ Extension-scoped resource missing a list operation at the extension path | 0 | [22](cases.md#typespec-only-valid-extension-scoped) |
| &nbsp;&nbsp;↳ Singleton or fixed-segment resource missing a list operation | 0 | [18](cases.md#typespec-only-valid-singleton-resources) |
| &nbsp;&nbsp;↳ Missing list operation at the exact parent path (Swagger accepts a list at a different scope) | 0 | [15](cases.md#typespec-only-valid-exact-path-checks) |
| **Needs investigation** | 0 | 0 |
| **Total (unique observed cases)** | **29** | **147** |

*Comparison limit (overlapping, not additional cases):* 14 TypeSpec-only cases have no matching model in the selected Swagger version (7 in [Azure/typespec-azure#5875](https://github.com/Azure/typespec-azure/issues/5875), 2 overlapping with [Azure/typespec-azure#5886](https://github.com/Azure/typespec-azure/issues/5886) / [Azure/typespec-azure#6379](https://github.com/Azure/typespec-azure/issues/6379), and 5 in older stable Swagger snapshots); version mismatch alone does not prove a Swagger miss or a versioning bug.

## Function-level coverage

| Swagger behavior | TypeSpec outcome and limit |
| --- | --- |
| Nested child resources must have a list operation ([R4015](#scope)) | **Covered for registered resources** — Checks child resources with GET or PUT and requires a standard list at the parent path; list GETs written as custom actions remain a gap ([Azure/typespec-azure#5886](https://github.com/Azure/typespec-azure/issues/5886)). |
| Resource-group top-level resources must have a list operation ([R4016](#scope)) | **Covered for registered resources** — Requires a list at the exact resource-group collection path and avoids Swagger's false positives. |
| Subscription top-level resources must have a list operation ([R4017](#scope)) | **Covered for registered resources** — Requires a list at the exact subscription collection path. |
| Accept a list at another scope, and skip tenant, extension, and singleton paths ([R4015](#scope), [R4016](#scope), [R4017](#scope)) | **Different** — TypeSpec enforces list operations at the exact parent path and covers tenant ([Azure/typespec-azure#6307](https://github.com/Azure/typespec-azure/issues/6307)), extension, and singleton resources. |
| Check custom models not registered as standard ARM resources ([R4015](#scope), [R4016](#scope), [R4017](#scope)) | **Not covered** — 3 confirmed unregistered Bicep resources remain skipped until their specs are updated ([Azure/typespec-azure#6372](https://github.com/Azure/typespec-azure/issues/6372)). |

## Notes

- **Count basis:** Distinct `(service, model)` keys with at least one confirmed missing-list violation under the assessed scope and path policy. This is a grouped-key metric, not a count of individual missing paths. Complete valid totals remain `N/A`; confirmed subtotals below exclude false positives and unverified cases.
- **TypeSpec impact and files:** **73 impacted source-owning projects** out of **497 assessed projects** (referencing **189 distinct TypeSpec source files** across the 190 observed TypeSpec groups, including false positives); **5,034 unique assessed TypeSpec input files** across the 497 projects.
- **Known valid subtotals:** **Swagger known subtotal: 4** ([3 unregistered Bicep resources](cases.md#swagger-only-spec-authoring-unregistered-bicep-resources-6372) plus the [RecoveryServices certificate child resource](cases.md#swagger-only-spec-authoring-cross-model-split-6301), confirmed in [Bicep docs](https://learn.microsoft.com/en-us/azure/templates/microsoft.recoveryservices/2026-11-01/vaults/certificates)). **TypeSpec known subtotal: 77** ([73 additional scope/path findings](cases.md#typespec-only-valid-findings) + 3 verified singleton resources in Compute Recommender and EventHub + 1 `Vault` binding case reporting the real missing certificate list).
- **Why complete totals remain N/A:** The [43 shared keys](cases.md#shared-cases) have not all been individually verified for validity or path/version equivalence (for example, API Management `GroupContract` already has a Swagger list GET authored as a custom action in TypeSpec). Likewise, the remaining authoring and version-difference keys require independent path-level verification.
- **Percentage:** N/A. Complete validity and matching across all shared keys are not yet established for [Swagger baseline recall](../../../.github/skills/swagger-to-typespec-lint-migration/references/report-authoring/GUIDANCE.md#proposed-percentage-method), and the certificate case shows that matching only identical model names can miss cross-model matches.
- **Difference:** Swagger minus TypeSpec on complete valid totals is `N/A` because neither complete valid total is established (subtracting partial subtotals would not represent the full population).
- **Raw difference:** Swagger minus TypeSpec: 82 - 256 = -174 emitted warnings. This is not a difference between valid grouped findings.
- **Population scope:** Full eligible public Azure Resource Manager TypeSpec population: 497 independent ARM projects paired with 750 mapped Swagger root files (0 failed or unassessed; 138 data-plane and 17 shared libraries excluded; 296 unmapped Swagger roots and 120 README-only files remain outside the paired set).
- **Revisions and run policy:** Candidate [d0ec0f05](https://github.com/Azure/typespec-azure/commit/d0ec0f0542435993d0d303fd37cd3c6b22dc59e9); specs [9996ffa6](https://github.com/Azure/azure-rest-api-specs/commit/9996ffa6a62e665a11e5acb40beee696ab46c5b5); tracking issue [Azure/typespec-azure#6356](https://github.com/Azure/typespec-azure/issues/6356). Enabled in public specs via [Azure/azure-rest-api-specs#49041](https://github.com/Azure/azure-rest-api-specs/pull/49041). TypeSpec checked all API versions together with inline source suppressions kept; Swagger checked the latest selected API version (467 reused + 283 fresh verified runs) with README suppressions off.
- **Evidence:** [Detailed cases](cases.md); [structured report data](data.json). Per-case dual pinned GitHub source links are published in cases.md; raw logs and receipts are kept locally.
