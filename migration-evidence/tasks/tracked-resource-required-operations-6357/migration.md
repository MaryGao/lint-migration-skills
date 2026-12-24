# Migration report: `tracked-resource-required-operations`

## Scope

*If any terminology in this report is unfamiliar, refer to the [shared glossary](../../../.github/skills/swagger-to-typespec-lint-migration/references/report-authoring/GUIDANCE.md#terminology) for definitions.*

- **Swagger rules:** [`TrackedResourcesMustHavePut`](https://github.com/Azure/azure-openapi-validator/blob/55717c46eebaa1e25b403510c9f131f3aaa395e9/docs/tracked-resources-must-have-put.md), [`TrackedResourcePatchOperation`](https://github.com/Azure/azure-openapi-validator/blob/55717c46eebaa1e25b403510c9f131f3aaa395e9/docs/tracked-resource-patch-operation.md).
- **TypeSpec rule:** [`tracked-resource-required-operations`](https://github.com/Azure/typespec-azure/blob/d0ec0f0542435993d0d303fd37cd3c6b22dc59e9/packages/typespec-azure-resource-manager/src/rules/tracked-resource-required-operations.md).
- **Implementation PR:** [Azure/typespec-azure#6188](https://github.com/Azure/typespec-azure/pull/6188)
- **Enablement PR:** [Azure/azure-rest-api-specs#49042](https://github.com/Azure/azure-rest-api-specs/pull/49042)

## Coverage

| Swagger valid grouped findings | TypeSpec valid grouped findings | Percentage | TypeSpec impacted projects | TypeSpec spec files |
| ---: | ---: | ---: | ---: | ---: |
| [189](#notes) | [188](#notes) | [87.8%](#notes) | [48](#notes) | [5,034](#notes) |

## Why diagnostic counts differ

Supporting observations below use grouped cases (keyed by `(project, model, verb)`) for all rows except Raw diagnostics, combining duplicate warnings at the same root target into one effective violation.

| Comparison | Swagger | TypeSpec | Explanation |
| --- | ---: | ---: | --- |
| Equivalent cases | [166](cases.md#shared-cases) | [166](cases.md#shared-cases) | Grouped cases reported by both TypeSpec and Swagger for the same project, resource model, and HTTP verb ([166 shared cases](cases.md#shared-cases)). |
| Swagger False positives | [26](cases.md#swagger-only-false-positives) | - | [26 confirmed Swagger false positives](cases.md#swagger-only-false-positives): 7 checked on an unrelated first path, 6 overlooking an existing PUT or flagging a PATCH payload, and 13 non-resource response models. |
| TypeSpec False Positives | - | [32](cases.md#typespec-only-spec-authoring) | [32 confirmed TypeSpec false positives](cases.md#typespec-only-spec-authoring) caused by spec-authoring bindings where the API already complies: 4 unassociated PUT/PATCH operations where the verb exists ([Azure/typespec-azure#6304](https://github.com/Azure/typespec-azure/issues/6304)) plus 28 non-lifecycle GET sub-routes bound to tracked resources that already define PUT and PATCH on their real instance paths ([Azure/typespec-azure#6301](https://github.com/Azure/typespec-azure/issues/6301), [Azure/typespec-azure#6379](https://github.com/Azure/typespec-azure/issues/6379)). All 5 previous location-parameter false positives ([Azure/typespec-azure#6380](https://github.com/Azure/typespec-azure/issues/6380)) were fixed in [Azure/typespec-azure#6386](https://github.com/Azure/typespec-azure/pull/6386). |
| Functional issues | [8 (observed)](#one-sided-cases) | [37 (observed)](#one-sided-cases) | Observed cause groups (not validity totals): Swagger-only includes [2 version-difference cases](cases.md#swagger-only-platform-policy-gaps) ([Azure/typespec-azure#5875](https://github.com/Azure/typespec-azure/issues/5875)) and [6 unregistered legacy resources](cases.md#swagger-only-spec-authoring) ([Azure/typespec-azure#6381](https://github.com/Azure/typespec-azure/issues/6381)); TypeSpec-only includes [5 version-difference cases](cases.md#typespec-only-platform-policy-gaps) ([Azure/typespec-azure#5875](https://github.com/Azure/typespec-azure/issues/5875)) and [32 spec-authoring cases](cases.md#typespec-only-spec-authoring) (counted as TypeSpec false positives above). |
| TypeSpec Improvements | - | [17](cases.md#typespec-only-valid-findings) | [17 confirmed TypeSpec-only valid findings](cases.md#typespec-only-valid-findings): 15 per-path/scope checks on secondary read-only views ([Azure/typespec-azure#6305](https://github.com/Azure/typespec-azure/issues/6305)) and 2 valid violations missed by Swagger across external references. |
| Grouped cases (all observations) | [215](cases.md) | [220](cases.md) | Unique `(project, model, verb)` keys: Swagger 166 shared + 49 Swagger-only = 215; TypeSpec 166 shared + 54 TypeSpec-only = 220. |
| Raw diagnostics | [348](#notes) | [290](#notes) | Swagger reports once per Swagger file (348 raw across 215 grouped cases, including 133 cross-file repeats in Network and SQL). TypeSpec reports once per resource path and scope across all API versions (290 raw across 220 grouped cases). |

Matching grouped totals do not imply individual warnings pair one-to-one, and shared `(project, model, verb)` keys do not prove operation-level, path-level, or API-version-level equivalence.

## One-sided cases

Grouping warnings by `(project, model, verb)` produces **49 Swagger-only** and **54 TypeSpec-only** observed cases alongside **[166](cases.md#shared-cases)** shared keys. These categories explain why warnings differ and are not validity totals.

| Disposition | Swagger-only | TypeSpec-only |
| --- | ---: | ---: |
| **Swagger false positive** | **[26](cases.md#swagger-only-false-positives)** | 0 |
| &nbsp;&nbsp;↳ Swagger checked for PATCH on an unrelated first operation path instead of the resource's real path | [7](cases.md#patch-checked-on-unrelated-first-operation-path) | 0 |
| &nbsp;&nbsp;↳ Existing PUT overlooked (`202`-only or empty response) or PATCH request body flagged as a resource | [6](cases.md#existing-put-overlooked-or-patch-payload-model) | 0 |
| &nbsp;&nbsp;↳ Non-resource read-only status, analytics, or action response model | [13](cases.md#non-resource-read-only-status-analytics-or-action-models) | 0 |
| **TypeSpec rule / resolver issue** | 0 | 0 |
| **TypeSpec platform / policy gap** | **[2](cases.md#swagger-only-platform-policy-gaps)** | **[5](cases.md#typespec-only-platform-policy-gaps)** |
| &nbsp;&nbsp;↳ TypeSpec checks all API versions together, while Swagger checks one selected version ([Azure/typespec-azure#5875](https://github.com/Azure/typespec-azure/issues/5875)) | [2](cases.md#swagger-only-platform-policy-gaps) | [5](cases.md#typespec-only-platform-policy-gaps) |
| **TypeSpec spec authoring** ([Azure/typespec-azure#6300](https://github.com/Azure/typespec-azure/issues/6300)) | **[6](cases.md#swagger-only-spec-authoring)** | **[32](cases.md#typespec-only-spec-authoring)** |
| &nbsp;&nbsp;↳ Real Azure resources (confirmed in Bicep) left unregistered via legacy base models or custom actions ([Azure/typespec-azure#6381](https://github.com/Azure/typespec-azure/issues/6381)) | [6](cases.md#swagger-only-spec-authoring) | 0 |
| &nbsp;&nbsp;↳ PUT or PATCH defined outside standard resource operations ([Azure/typespec-azure#6304](https://github.com/Azure/typespec-azure/issues/6304)) | 0 | [4](cases.md#unassociated-put-and-patch) |
| &nbsp;&nbsp;↳ Non-resource GET sub-routes attached to a parent resource model ([Azure/typespec-azure#6379](https://github.com/Azure/typespec-azure/issues/6379), [Azure/typespec-azure#6301](https://github.com/Azure/typespec-azure/issues/6301)) | 0 | [28](cases.md#non-lifecycle-get-paths) |
| **TypeSpec Improvements** | **[15](cases.md#swagger-only-valid-findings)** | **[17](cases.md#typespec-only-valid-findings)** |
| &nbsp;&nbsp;↳ Older legacy `Logic` (`2019-05-01`) Swagger resources not present in TypeSpec | [15](cases.md#swagger-only-valid-findings) | 0 |
| &nbsp;&nbsp;↳ Per-path and per-scope checks on secondary read-only views (approved in [Azure/typespec-azure#6305](https://github.com/Azure/typespec-azure/issues/6305)) | 0 | [15](cases.md#per-path-and-scope-checks-on-read-only-secondary-views) |
| &nbsp;&nbsp;↳ Valid missing PUT/PATCH violations missed by Swagger across external schema links | 0 | [2](cases.md#valid-findings-missed-by-swagger) |
| **Needs investigation** | 0 | 0 |
| **Total (unique observed cases)** | **49** | **54** |

*Comparison limit (overlapping, not additional cases):* 22 one-sided cases involve unpaired API versions or legacy Swagger surfaces (15 legacy `Logic` Swagger resources, 2 preview-PUT differences, and 5 TypeSpec-only preview/removed cases). All 5 location-parameter false positives ([Azure/typespec-azure#6380](https://github.com/Azure/typespec-azure/issues/6380)) were eliminated by bugfix [Azure/typespec-azure#6386](https://github.com/Azure/typespec-azure/pull/6386).

## Function-level coverage

| Swagger behavior | TypeSpec outcome and limit |
| --- | --- |
| Identify tracked Azure resources by `location` property ([TrackedResourcesMustHavePut](#scope), [TrackedResourcePatchOperation](#scope)) | **Partial** — Selects registered ARM resources with a GET operation and a body `location` property (excluding URL/query/header `location` parameters per [Azure/typespec-azure#6386](https://github.com/Azure/typespec-azure/pull/6386)); skips 6 unregistered legacy models ([Azure/typespec-azure#6381](https://github.com/Azure/typespec-azure/issues/6381)). |
| Require PUT on every tracked resource ([TrackedResourcesMustHavePut](#scope)) | **Different** — Checks PUT on every resource path and scope (catching secondary scopes and avoiding Swagger's `202`/empty-body false positives), while flagging unassociated PUTs ([Azure/typespec-azure#6304](https://github.com/Azure/typespec-azure/issues/6304)) and non-resource GETs attached to a tracked model ([Azure/typespec-azure#6301](https://github.com/Azure/typespec-azure/issues/6301)). |
| Require PATCH on every tracked resource ([TrackedResourcePatchOperation](#scope)) | **Different** — Checks PATCH per resource path and scope, avoiding Swagger's unrelated-path false positives, while missing manually routed PATCH operations ([Azure/typespec-azure#6304](https://github.com/Azure/typespec-azure/issues/6304)). |
| Exempt `privateEndpointConnectionProxies` paths from PATCH ([TrackedResourcePatchOperation](#scope)) | **Covered** — Preserves the case-insensitive path exemption for PATCH checks. |
| Check PATCH payload for `tags` ([TrackedResourcePatchOperation](#scope)) | **Covered** — Matches executable Swagger behavior (Swagger mentions `tags` only in its warning text and checks solely whether a PATCH operation exists). |

## Notes

- **Count basis:** Distinct `(project, model, verb)` keys combining duplicate warnings for the same model and HTTP verb into one effective violation. Grouped Swagger = 166 shared + 49 Swagger-only = 215; subtracting 26 confirmed Swagger false positives gives **189 Swagger valid grouped findings**. Grouped TypeSpec = 166 shared + 54 TypeSpec-only = 220; subtracting 32 confirmed TypeSpec spec-authoring false positives gives **188 TypeSpec valid grouped findings** (166 shared + 17 TypeSpec improvements + 5 preview-only findings absent from the selected stable Swagger snapshots).
- **TypeSpec impact and files:** **48 impacted projects** out of **497 assessed projects** (emitting warnings from **161 distinct TypeSpec source files**); **5,034 unique assessed TypeSpec input files** across the 497 projects; **0 target-rule `#suppress` directives** in source.
- **Percentage:** [Swagger baseline recall](../../../.github/skills/swagger-to-typespec-lint-migration/references/report-authoring/GUIDANCE.md#proposed-percentage-method): `166 / 189 × 100 = 87.8%` (166 equivalent grouped cases caught by both linters out of 189 valid Swagger grouped findings). The remaining 23 valid Swagger-only cases are 15 older legacy `Logic` Swagger resources not present in TypeSpec, 6 unregistered legacy resources ([Azure/typespec-azure#6381](https://github.com/Azure/typespec-azure/issues/6381)), and 2 version-difference cases ([Azure/typespec-azure#5875](https://github.com/Azure/typespec-azure/issues/5875)).
- **Difference:** Swagger minus TypeSpec on valid grouped findings: `189 - 188 = +1` (Swagger has 1 more valid grouped finding overall: 23 valid Swagger-only cases including 15 legacy `Logic` resources vs. 17 TypeSpec improvements and 5 preview-only cases).
- **Raw difference:** Swagger minus TypeSpec: 348 - 290 = +58 emitted warnings. This is not a difference between valid grouped findings.
- **Population scope:** Full eligible public Azure Resource Manager TypeSpec population: 497 independent ARM projects paired with 735 latest-version Swagger root files (0 failed or unassessed; 138 data-plane and 17 shared libraries excluded; 296 unmapped Swagger roots and 119 README-only files remain outside the paired set).
- **Revisions and run policy:** Candidate [505031a5](https://github.com/MaryGao/typespec-azure-paging/commit/505031a590ee541f8fe5ea8ec324b2b9da5bb394); specs [9996ffa6](https://github.com/Azure/azure-rest-api-specs/commit/9996ffa6a62e665a11e5acb40beee696ab46c5b5); tracking issue [Azure/typespec-azure#6357](https://github.com/Azure/typespec-azure/issues/6357). Includes bugfix [Azure/typespec-azure#6386](https://github.com/Azure/typespec-azure/pull/6386) on base `d0ec0f05`; enabled in public specs via [Azure/azure-rest-api-specs#49042](https://github.com/Azure/azure-rest-api-specs/pull/49042). TypeSpec checked all API versions together with 0 target-rule `#suppress` directives in source; Swagger checked the latest selected API version with README suppressions off.
- **Evidence:** [Detailed cases](cases.md); [structured report data](data.json). Per-case dual pinned GitHub source links are published in cases.md; raw logs and receipts are kept locally.
