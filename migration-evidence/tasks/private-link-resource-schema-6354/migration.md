# Migration report: `private-link-resource-schema`

## Scope

*If any terminology in this report is unfamiliar, refer to the [shared glossary](../../../.github/skills/swagger-to-typespec-lint-migration/references/report-authoring/GUIDANCE.md#terminology) for definitions.*

- **Swagger rules:** [`PrivateEndpointResourceSchemaValidation`](https://github.com/Azure/azure-openapi-validator/blob/55717c46eebaa1e25b403510c9f131f3aaa395e9/docs/private-endpoint-resource-schema-validation.md).
- **TypeSpec rule:** [`private-link-resource-schema`](https://github.com/Azure/typespec-azure/blob/d0ec0f0542435993d0d303fd37cd3c6b22dc59e9/packages/typespec-azure-resource-manager/src/rules/private-link-resource-schema.md).
- **Implementation PR:** [Azure/typespec-azure#6165](https://github.com/Azure/typespec-azure/pull/6165)
- **Enablement PR:** [Azure/azure-rest-api-specs#49027](https://github.com/Azure/azure-rest-api-specs/pull/49027)

## Coverage

| Swagger valid grouped findings | TypeSpec valid grouped findings | Percentage | TypeSpec impacted projects | TypeSpec spec files |
| ---: | ---: | ---: | ---: | ---: |
| [4](cases.md#shared-cases) | [4](cases.md#shared-cases) | [100%](#notes) | [4](#notes) | [4](#notes) |

## Why diagnostic counts differ

Supporting observations below use grouped cases (keyed by `(service, normalized path, kind)`) for all rows except Raw diagnostics, combining duplicate warnings at the same root target into one effective violation.

| Comparison | Swagger | TypeSpec | Explanation |
| --- | ---: | ---: | --- |
| Equivalent cases | [4](cases.md#shared-cases) | [4](cases.md#shared-cases) | All [4 shared cases](cases.md#shared-cases) were individually verified with pinned TypeSpec and Swagger sources: both linters flagged the exact same 2 private-link resource and 2 private-endpoint connection schema violations. |
| Swagger False positives | 0 | - | No Swagger false positives were observed. |
| TypeSpec False Positives | - | 0 | No TypeSpec false positives were observed. |
| Functional issues | 0 | 0 | No one-sided rule, platform, or spec-authoring gaps were observed. Note that [10 compliant matching TypeSpec GETs](cases.md#selection-boundaries-and-route-differences) sit outside standard resource ownership and would not be checked if a schema error were added later. |
| TypeSpec Improvements | - | 0 | No extra TypeSpec-only findings were observed. |
| Grouped cases (all observations) | [4](cases.md) | [4](cases.md) | Unique `(service, normalized path, kind)` keys: Swagger 4 shared + 0 Swagger-only = 4; TypeSpec 4 shared + 0 TypeSpec-only = 4. |
| Raw diagnostics | [4](#notes) | [4](#notes) | Both linters report 1 warning per violating private-link GET operation (4 raw warnings = 4 grouped cases on each side). |

Matching grouped totals do not imply individual warnings pair one-to-one, and shared `(service, normalized path, kind)` keys do not prove operation-level, path-level, or API-version-level equivalence.

## One-sided cases

Grouping warnings by `(service, normalized path, kind)` produces **0 Swagger-only** and **0 TypeSpec-only** observed cases alongside **[4](cases.md#shared-cases)** shared keys. These categories explain why warnings differ and are not validity totals.

| Disposition | Swagger-only | TypeSpec-only |
| --- | ---: | ---: |
| **Swagger false positive** | 0 | 0 |
| **TypeSpec false positive** | 0 | 0 |
| **TypeSpec rule / resolver issue** | 0 | 0 |
| **TypeSpec platform / policy gap** | 0 | 0 |
| **TypeSpec spec authoring** ([Azure/typespec-azure#6300](https://github.com/Azure/typespec-azure/issues/6300)) | 0 | 0 |
| **TypeSpec Improvements** | 0 | 0 |
| **Needs investigation** | 0 | 0 |
| **Total (unique observed cases)** | **0** | **0** |

*Comparison limit (overlapping, not additional cases):* 6 compliant private-link GET routes across 2 projects (`chaos`, `hardwaresecuritymodules`) differ between API versions, and 10 compliant GETs across 6 projects sit outside standard resource ownership ([cases.md](cases.md#selection-boundaries-and-route-differences)). All 16 are compliant and produce 0 warnings.

## Function-level coverage

| Swagger behavior | TypeSpec outcome and limit |
| --- | --- |
| Check GET paths ending in `/privateEndpointConnections` or `/privateEndpointConnections/{name}` ([PrivateEndpointResourceSchemaValidation](#scope)) | **Partial** — Checks matching GETs on standard ARM resources; skips matching GETs not attached to a resource (10 compliant routes observed across 6 projects). |
| Check GET paths ending in `/privateLinkResources` ([PrivateEndpointResourceSchemaValidation](#scope)) | **Partial** — Checks matching list GETs on standard ARM resources with the same ownership boundary; single-item `/privateLinkResources/{name}` GETs are unchecked by both linters. |
| Require `properties.privateEndpoint` and `properties.privateLinkServiceConnectionState` (plus `value` array wrapper on lists) ([PrivateEndpointResourceSchemaValidation](#scope)) | **Covered** — Validates inherited and optional response fields on `200` responses, catching both bare-array list violations (`deviceprovisioningservices`, `iothub`). |
| Require `value` items with `properties.groupId`, `properties.requiredMembers`, and `properties.requiredZoneNames` ([PrivateEndpointResourceSchemaValidation](#scope)) | **Covered** — Matches Swagger checks and catches both missing-field violations (`automation`, `containerservice`). |

## Notes

- **Count basis:** Distinct `(service, normalized path, kind)` keys with a confirmed private-link response schema violation. All 4 shared cases in [cases.md](cases.md#shared-cases) are individually verified valid violations matched 1-to-1 across both linters (0 false positives, 0 one-sided cases).
- **TypeSpec impact and files:** **4 impacted projects** out of **497 assessed projects** (emitting warnings from **4 distinct TypeSpec source files**, with 0 inline suppressions in source); **5,034 unique assessed TypeSpec input files** across the 497 projects.
- **Percentage:** 100% ([TypeSpec valid / Swagger valid](../../../.github/skills/swagger-to-typespec-lint-migration/references/report-authoring/GUIDANCE.md#proposed-percentage-method): `4 / 4`). Uses 4 valid TypeSpec grouped findings (0 TypeSpec false positives) divided by 4 valid Swagger grouped findings (0 Swagger false positives). All 4 findings match 1-to-1 across both linters.
- **Difference:** Swagger minus TypeSpec: `4 - 4 = 0` valid grouped findings.
- **Raw difference:** Swagger minus TypeSpec: 4 - 4 = 0 emitted warnings. Here raw warnings match grouped findings 1-to-1.
- **Population scope:** Full eligible public Azure Resource Manager TypeSpec population: 497 independent ARM projects paired with 766 latest-version Swagger root files (73 contain private-link GET routes; 0 failed or unassessed; 155 non-ARM, data-plane, and shared library entrypoints excluded; unmatched non-TypeSpec Swagger files remain outside the paired set).
- **Revisions and run policy:** Candidate [d0ec0f05](https://github.com/Azure/typespec-azure/commit/d0ec0f0542435993d0d303fd37cd3c6b22dc59e9); specs [9996ffa6](https://github.com/Azure/azure-rest-api-specs/commit/9996ffa6a62e665a11e5acb40beee696ab46c5b5); tracking issue [Azure/typespec-azure#6354](https://github.com/Azure/typespec-azure/issues/6354). Enabled in public specs via [Azure/azure-rest-api-specs#49027](https://github.com/Azure/azure-rest-api-specs/pull/49027). Both linters ran with suppressions off: TypeSpec checked all API versions together with target-rule inline suppressions bypassed in memory (0 inline suppressions found in source); Swagger checked the latest selected API version (700 reused + 66 fresh verified runs) with README suppressions off.
- **Evidence:** [Detailed cases](cases.md); [structured report data](data.json). Per-case dual pinned GitHub source links are published in cases.md; raw logs and receipts are kept locally.
