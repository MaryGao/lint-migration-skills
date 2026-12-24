# Migration report: `arm-resource-operation-response`

## Scope

*If any terminology in this report is unfamiliar, refer to the [shared glossary](../../../.github/skills/swagger-to-typespec-lint-migration/references/report-authoring/GUIDANCE.md#terminology) for definitions.*

- **Swagger rules:** [`PutGetPatchResponseSchema`](https://github.com/Azure/azure-openapi-validator/blob/55717c46eebaa1e25b403510c9f131f3aaa395e9/docs/put-get-patch-response-schema.md), [`PutRequestResponseSchemeArm`](https://github.com/Azure/azure-openapi-validator/blob/55717c46eebaa1e25b403510c9f131f3aaa395e9/docs/put-request-response-scheme-arm.md), [`XmsResourceInPutResponse`](https://github.com/Azure/azure-openapi-validator/blob/55717c46eebaa1e25b403510c9f131f3aaa395e9/docs/xms-resource-in-put-response.md), [`GetCollectionResponseSchema`](https://github.com/Azure/azure-openapi-validator/blob/55717c46eebaa1e25b403510c9f131f3aaa395e9/docs/get-collection-response-schema.md).
- **TypeSpec rule:** [`arm-resource-operation-response`](https://github.com/Azure/typespec-azure/blob/d0ec0f0542435993d0d303fd37cd3c6b22dc59e9/packages/typespec-azure-resource-manager/src/rules/arm-resource-operation-response.md).
- **Implementation PR:** [Azure/typespec-azure#5423](https://github.com/Azure/typespec-azure/pull/5423)
- **Enablement PR:** [Azure/azure-rest-api-specs#29193](https://github.com/Azure/azure-rest-api-specs/pull/29193)

## Coverage

| Swagger valid grouped findings | TypeSpec valid grouped findings | Percentage | TypeSpec impacted projects | TypeSpec spec files |
| ---: | ---: | ---: | ---: | ---: |
| [247](#notes) | [250](#notes) | [101.2%](#notes) | [60](#notes) | [187](#notes) |

## Why diagnostic counts differ

Supporting observations below use grouped cases (keyed by `(project, category, normalizedPath)`) for all rows except Raw diagnostics, combining duplicate warnings at the same root target into one effective violation.

| Comparison | Swagger | TypeSpec | Explanation |
| --- | ---: | ---: | --- |
| Equivalent cases | [194](cases.md#shared-cases) | [194](cases.md#shared-cases) | Grouped cases reported by both TypeSpec and Swagger on the same project, check category, and path ([194 shared cases](cases.md#shared-cases): 3 PUT/GET/PATCH, 145 PUT request/response, 45 PUT resource marker, 1 LIST). |
| Swagger False positives | [43](cases.md#swagger-only-false-positives) | - | [43 confirmed Swagger false positives](cases.md#swagger-only-false-positives) (35 empty-response comparisons, 3 collection paths with both list GET and PUT, 3 mismatched collection/item GET pairs, and 2 valid collection responses). |
| TypeSpec False Positives | - | [48](cases.md#typespec-only-spec-authoring) | [48 confirmed TypeSpec false positives](cases.md#typespec-only-spec-authoring) caused by spec-authoring bindings where the emitted HTTP API complies: 38 non-lifecycle sub-routes bound to parent models ([Azure/typespec-azure#6379](https://github.com/Azure/typespec-azure/issues/6379)), 8 local wrapper models emitting matching Swagger schemas ([Azure/typespec-azure#6300](https://github.com/Azure/typespec-azure/issues/6300)), 1 child certificate PUT bound to parent Vault ([Azure/typespec-azure#6301](https://github.com/Azure/typespec-azure/issues/6301)), and 1 POST action written as a create operation ([Azure/typespec-azure#6303](https://github.com/Azure/typespec-azure/issues/6303)). |
| Functional issues | [53](#one-sided-cases) | [21](#one-sided-cases) | Swagger-only: [2 custom-resource misses](cases.md#swagger-only-rule-issues) ([Azure/typespec-azure#5919](https://github.com/Azure/typespec-azure/issues/5919)), [39 platform/policy gaps](cases.md#swagger-only-platform-and-policy-gaps) (24 parent-action lists under [Azure/typespec-azure#5886](https://github.com/Azure/typespec-azure/issues/5886) + 1 version gap under [Azure/typespec-azure#5875](https://github.com/Azure/typespec-azure/issues/5875) + [14 scope/deduplication policy differences](cases.md#swagger-only-valid-findings-and-intentional-differences) under [Azure/typespec-azure#5861](https://github.com/Azure/typespec-azure/issues/5861)), and [12 spec-authoring misses](cases.md#swagger-only-spec-authoring). TypeSpec-only: [21 version-difference cases](cases.md#typespec-only-platform-and-policy-gaps) ([Azure/typespec-azure#5875](https://github.com/Azure/typespec-azure/issues/5875)); the 48 TypeSpec spec-authoring false positives are counted in `TypeSpec False Positives` above. |
| TypeSpec Improvements | - | [35](cases.md#typespec-only-valid-findings-and-intentional-differences) | [35 confirmed TypeSpec-only valid findings](cases.md#typespec-only-valid-findings-and-intentional-differences): 20 PUTs missing a request body, 13 stricter canonical resource-model and 2xx checks, and 2 async `202`-only PUT request mismatches. |
| Grouped cases (all observations) | [290](cases.md) | [298](cases.md) | Unique `(project, category, normalizedPath)` keys: Swagger 194 shared + 96 Swagger-only = 290; TypeSpec 194 shared + 104 TypeSpec-only = 298. |
| Raw diagnostics | [530](#notes) | [305](#notes) | Swagger reports once per Swagger file (multi-file services like Network and API Management repeat warnings across files: 530 raw across 290 grouped cases). TypeSpec ran with 28 inline `#suppress` directives bypassed in memory and reports once per operation across all versions (305 raw across 298 grouped cases, including 9 newly unsuppressed warnings across 5 operations). |

Matching grouped totals do not imply individual warnings pair one-to-one, and shared `(project, category, normalizedPath)` keys do not prove operation-level, path-level, or API-version-level equivalence.

## One-sided cases

Grouping warnings by `(project, category, normalizedPath)` produces **96 Swagger-only** and **104 TypeSpec-only** observed cases alongside **[194](cases.md#shared-cases)** shared keys. These categories explain why warnings differ and are not validity totals.

| Disposition | Swagger-only | TypeSpec-only |
| --- | ---: | ---: |
| **Swagger false positive** | **[43](cases.md#swagger-only-false-positives)** | 0 |
| &nbsp;&nbsp;↳ Empty `200`/`202`/`204` response compared as a distinct schema | [35](cases.md#void-or-empty-200202204-response-compared-as-a-schema) | 0 |
| &nbsp;&nbsp;↳ Collection path defining both a list GET and a PUT | [3](cases.md#collection-path-with-both-list-get-and-put) | 0 |
| &nbsp;&nbsp;↳ List GET compared against an unrelated single-item GET | [3](cases.md#collection-get-paired-with-unrelated-individual-get) | 0 |
| &nbsp;&nbsp;↳ Valid bare-array or matching collection response misflagged | [2](cases.md#bare-array-or-matching-collection-response) | 0 |
| **TypeSpec false positive** | 0 | **[48](cases.md#non-lifecycle-sub-routes-bound-to-parent-resource-models)** |
| &nbsp;&nbsp;↳ Non-resource or child sub-routes attached to a parent resource model ([Azure/typespec-azure#6379](https://github.com/Azure/typespec-azure/issues/6379)) | 0 | [38](cases.md#non-lifecycle-sub-routes-bound-to-parent-resource-models) |
| &nbsp;&nbsp;↳ Local wrapper resource model overriding request or response with a different model ([Azure/typespec-azure#6300](https://github.com/Azure/typespec-azure/issues/6300)) | 0 | [8](cases.md#local-wrapper-resource-model-overriding-response-or-request-with-commontypes-or-sibling-model) |
| &nbsp;&nbsp;↳ RecoveryServices `vaults/certificates` bound to parent `Vault` instead of its own child resource ([Azure/typespec-azure#6301](https://github.com/Azure/typespec-azure/issues/6301)) | 0 | [1](cases.md#recoveryservices-vaultscertificates-bound-to-parent-vault) |
| &nbsp;&nbsp;↳ Search `createQueryKey` POST written as a resource create operation ([Azure/typespec-azure#6303](https://github.com/Azure/typespec-azure/issues/6303)) | 0 | [1](cases.md#search-createquerykey-post-authored-with-createorupdatesync) |
| **TypeSpec rule / resolver issue** | **[2](cases.md#swagger-only-rule-issues)** | 0 |
| &nbsp;&nbsp;↳ Custom Azure resources omitted by TypeSpec resource discovery ([Azure/typespec-azure#5919](https://github.com/Azure/typespec-azure/issues/5919)) | [2](cases.md#resources-marked-with-customazureresource-omitted-by-resolvearmresources) | 0 |
| **TypeSpec platform / policy gap** | **[39](cases.md#swagger-only-platform-and-policy-gaps)** | **[21](cases.md#typespec-only-platform-and-policy-gaps)** |
| &nbsp;&nbsp;↳ List GET written as a parent action or provider operation instead of a standard resource list ([Azure/typespec-azure#5886](https://github.com/Azure/typespec-azure/issues/5886)) | [24](cases.md#collection-get-authored-as-parent-action-or-provider-operation) | 0 |
| &nbsp;&nbsp;↳ TypeSpec checks all API versions together, while Swagger checks one selected version ([Azure/typespec-azure#5875](https://github.com/Azure/typespec-azure/issues/5875)) | [1](cases.md#declaration-view-vs-version-snapshot-drift) | [21](cases.md#typespec-only-platform-and-policy-gaps) |
| &nbsp;&nbsp;↳ Non-resource action or provider PUT intentionally outside resource request-body check ([Azure/typespec-azure#5861](https://github.com/Azure/typespec-azure/issues/5861)) | [7](cases.md#non-resource-action-or-provider-put-outside-lifecycle-request-check) | 0 |
| &nbsp;&nbsp;↳ Duplicate secondary warning skipped when the primary response mismatch is already reported ([Azure/typespec-azure#5861](https://github.com/Azure/typespec-azure/issues/5861)) | [4](cases.md#duplicate-nonresourceresponse-suppressed-after-default-failure) | 0 |
| &nbsp;&nbsp;↳ Issue already caught under response mismatch or valid discriminated subtype allowed ([Azure/typespec-azure#5861](https://github.com/Azure/typespec-azure/issues/5861)) | [3](cases.md#violation-reported-under-response-mismatch-or-discriminated-subtype-allowed) | 0 |
| **TypeSpec spec authoring** ([Azure/typespec-azure#6300](https://github.com/Azure/typespec-azure/issues/6300)) | **[12](cases.md#swagger-only-spec-authoring)** | 0 |
| &nbsp;&nbsp;↳ Non-resource or child sub-routes attached to a parent resource model ([Azure/typespec-azure#6379](https://github.com/Azure/typespec-azure/issues/6379)) | [1](cases.md#sub-route-put-misbound-as-lifecycle-read) | 0 |
| &nbsp;&nbsp;↳ Legacy Azure resource models not registered as standard ARM resources ([Azure/typespec-azure#6381](https://github.com/Azure/typespec-azure/issues/6381)) | [8](cases.md#legacy-unregistered-resource-models) | 0 |
| &nbsp;&nbsp;↳ Resource PUT authored outside standard resource operations ([Azure/typespec-azure#6304](https://github.com/Azure/typespec-azure/issues/6304)) | [3](cases.md#resource-put-authored-outside-resource-lifecycle) | 0 |
| **TypeSpec Improvements** | 0 | **[35](cases.md#typespec-only-valid-findings-and-intentional-differences)** |
| &nbsp;&nbsp;↳ PUT operation missing a request body (skipped by Swagger) | 0 | [20](cases.md#put-operation-missing-request-body) |
| &nbsp;&nbsp;↳ Stricter checks against the canonical resource model across all `2xx` responses (including GET-only and `201`/`202`) | 0 | [13](cases.md#canonical-resource-model-and-all-2xx-response-checks) |
| &nbsp;&nbsp;↳ Long-running `202`-only PUT with a mismatched request body | 0 | [2](cases.md#202-only-lro-put-with-mismatched-request-body) |
| **Needs investigation** | 0 | 0 |
| **Total (unique observed cases)** | **96** | **104** |

## Function-level coverage

| Swagger behavior | TypeSpec outcome and limit |
| --- | --- |
| PUT, GET, and PATCH on the same path must return the same response schema ([PutGetPatchResponseSchema](#scope)) | **Covered** — Checks every resource GET, PUT, and PATCH `2xx` body against the resource model, skips empty responses, and allows valid subtypes; misses unregistered legacy resources ([Azure/typespec-azure#6381](https://github.com/Azure/typespec-azure/issues/6381)). |
| PUT request body must match its `200`/`201` response schema ([PutRequestResponseSchemeArm](#scope)) | **Different** — Compares resource PUT request bodies against the resource model (also catching missing request bodies and `202`-only async PUTs); does not check non-resource action PUTs or unassociated PUTs ([Azure/typespec-azure#6304](https://github.com/Azure/typespec-azure/issues/6304)). |
| PUT `200`/`201` response must be marked as an Azure resource ([XmsResourceInPutResponse](#scope)) | **Covered** — Checks PUT `200`/`201` responses for the Azure resource marker without duplicating warnings; misses custom unregistered resources ([Azure/typespec-azure#5919](https://github.com/Azure/typespec-azure/issues/5919), [Azure/typespec-azure#6381](https://github.com/Azure/typespec-azure/issues/6381)). |
| List GET item schema must match the single-item GET response ([GetCollectionResponseSchema](#scope)) | **Partial** — Checks standard resource list responses against the resource model; misses list GETs written as parent actions or provider operations ([Azure/typespec-azure#5886](https://github.com/Azure/typespec-azure/issues/5886)). |

## Notes

- **Count basis:** Distinct `(project, category, normalizedPath)` keys combining duplicate warnings at the same path and check category into one effective violation. Grouped Swagger = 194 shared + 96 Swagger-only = 290; subtracting 43 confirmed Swagger false positives gives **247 Swagger valid grouped findings**. Grouped TypeSpec = 194 shared + 104 TypeSpec-only = 298; subtracting 48 confirmed TypeSpec spec-authoring false positives gives **250 TypeSpec valid grouped findings** (194 shared + 35 TypeSpec improvements + 21 preview/older-version findings outside the selected Swagger snapshot).
- **TypeSpec impact and files:** **60 impacted projects** out of **497 assessed projects** (emitting unsuppressed warnings from **187 distinct TypeSpec source files**); **5,034 unique assessed TypeSpec input files** across the 497 projects. Bypassing **28 target-rule `#suppress` directives** in memory exposed 9 additional raw warnings across 5 operations (8 spec-authoring sub-route bindings and 1 preview-only polling GET).
- **Percentage:** 101.2% ([TypeSpec valid / Swagger valid](../../../.github/skills/swagger-to-typespec-lint-migration/references/report-authoring/GUIDANCE.md#proposed-percentage-method): `250 / 247`). Uses 250 valid TypeSpec grouped findings (298 grouped − 48 TypeSpec false positives excluded) divided by 247 valid Swagger grouped findings (290 grouped − 43 Swagger false positives excluded). 194 of 247 valid Swagger grouped findings are shared equivalent cases reported by both linters.
- **Difference:** Swagger minus TypeSpec on valid grouped findings: `247 - 250 = -3` (TypeSpec reports 3 more valid grouped findings overall, driven by 35 extra TypeSpec improvements and 21 preview/version findings offsetting the 53 Swagger-only valid findings).
- **Raw difference:** Swagger minus TypeSpec: 530 - 305 = +225 emitted warnings. This is not a difference between valid grouped findings.
- **Population scope:** Full eligible public Azure Resource Manager TypeSpec population: 497 independent ARM projects paired with 766 latest-version Swagger root files (0 failed or unassessed; 155 non-ARM, data-plane, and shared library projects excluded).
- **Revisions and run policy:** Candidate [d0ec0f05](https://github.com/Azure/typespec-azure/commit/d0ec0f0542435993d0d303fd37cd3c6b22dc59e9); specs [9996ffa6](https://github.com/Azure/azure-rest-api-specs/commit/9996ffa6a62e665a11e5acb40beee696ab46c5b5); tracking issue [Azure/typespec-azure#6359](https://github.com/Azure/typespec-azure/issues/6359). Opt-in rule explicitly enabled for this standalone coverage report (not yet default-enabled in public specs). TypeSpec checked all API versions together with 28 target-rule `#suppress` directives bypassed in memory (without editing the specs checkout); Swagger reused hash-verified baseline results for the latest selected API version with README suppressions off.
- **Evidence:** [Detailed cases](cases.md); [structured report data](data.json). Per-case dual pinned GitHub source links are published in cases.md; raw logs and receipts are kept locally.
