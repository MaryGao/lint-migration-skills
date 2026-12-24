# Migration report: `arm-resource-operation-response`

## Scope

*If any terminology in this report is unfamiliar, refer to the [shared glossary](../../../.github/skills/swagger-to-typespec-lint-migration/references/report-authoring/GUIDANCE.md#terminology) for definitions.*

- **Swagger rules:** [`PutGetPatchResponseSchema`](https://github.com/Azure/azure-openapi-validator/blob/55717c46eebaa1e25b403510c9f131f3aaa395e9/docs/put-get-patch-response-schema.md), [`PutRequestResponseSchemeArm`](https://github.com/Azure/azure-openapi-validator/blob/55717c46eebaa1e25b403510c9f131f3aaa395e9/docs/put-request-response-scheme-arm.md), [`XmsResourceInPutResponse`](https://github.com/Azure/azure-openapi-validator/blob/55717c46eebaa1e25b403510c9f131f3aaa395e9/docs/xms-resource-in-put-response.md), [`GetCollectionResponseSchema`](https://github.com/Azure/azure-openapi-validator/blob/55717c46eebaa1e25b403510c9f131f3aaa395e9/docs/get-collection-response-schema.md).
- **TypeSpec rule:** [`arm-resource-operation-response`](https://github.com/Azure/typespec-azure/blob/d0ec0f0542435993d0d303fd37cd3c6b22dc59e9/packages/typespec-azure-resource-manager/src/rules/arm-resource-operation-response.md).
- **Implementation PR:** [Azure/typespec-azure#5423](https://github.com/Azure/typespec-azure/pull/5423)
- **Enablement PR:**

## Coverage

| Swagger valid grouped findings | TypeSpec valid grouped findings | Percentage | TypeSpec impacted projects | TypeSpec spec files |
| ---: | ---: | ---: | ---: | ---: |
| [N/A](#notes) | [N/A](#notes) | [N/A](#notes) | [60](#notes) | [5,034](#notes) |

## Why diagnostic counts differ

Supporting observations below are grouped by `(project, category, normalizedPath)` before filtering out false positives or unresolved cases; they are not the valid Coverage totals. Partial subtotals and functional issue categories can overlap; do not sum the first five rows.

| Comparison | Swagger | TypeSpec | Explanation |
| --- | ---: | ---: | --- |
| Equivalent cases | [N/A](#notes) | [N/A](#notes) | The [194 shared case keys](cases.md#shared-cases) (3 PUT/GET/PATCH, 145 PUT request/response, 45 PUT resource marker, 1 LIST) show both linters flagged the same path and category, but individual validity and version equivalence across all 194 shared keys have not been verified. |
| Swagger False positives | [43 (known subtotal)](cases.md#swagger-only-false-positives) | - | [43 confirmed Swagger-only false positives](cases.md#swagger-only-false-positives) (35 empty-response comparisons, 3 list+PUT paths, 3 mismatched collection/item GET pairs, 2 matching collection responses). Shared-key validity is not yet complete. |
| TypeSpec False Positives | - | 0 | No confirmed TypeSpec rule false positives were isolated separately; [40 spec-authoring cases](cases.md#typespec-only-spec-authoring) and [20 version-difference cases](cases.md#typespec-only-platform-and-policy-gaps) require case-by-case validity review. |
| Functional issues | [39 (observed)](#one-sided-cases) | [60 (observed)](#one-sided-cases) | Observed cause groups, not validity totals: Swagger-only includes [2 resource-discovery misses](cases.md#swagger-only-rule-issues) ([Azure/typespec-azure#5919](https://github.com/Azure/typespec-azure/issues/5919)), [25 platform/policy gaps](cases.md#swagger-only-platform-and-policy-gaps) ([Azure/typespec-azure#5886](https://github.com/Azure/typespec-azure/issues/5886), [Azure/typespec-azure#5875](https://github.com/Azure/typespec-azure/issues/5875)), and [12 spec-authoring gaps](cases.md#swagger-only-spec-authoring) ([Azure/typespec-azure#6379](https://github.com/Azure/typespec-azure/issues/6379), [Azure/typespec-azure#6381](https://github.com/Azure/typespec-azure/issues/6381), [Azure/typespec-azure#6304](https://github.com/Azure/typespec-azure/issues/6304)); TypeSpec-only includes [20 version-difference cases](cases.md#typespec-only-platform-and-policy-gaps) ([Azure/typespec-azure#5875](https://github.com/Azure/typespec-azure/issues/5875)) and [40 spec-authoring cases](cases.md#typespec-only-spec-authoring). |
| TypeSpec Improvements | - | [35 (known subtotal)](cases.md#typespec-only-valid-findings-and-intentional-differences) | [35 confirmed TypeSpec-only valid findings](cases.md#typespec-only-valid-findings-and-intentional-differences): 20 PUTs missing a request body, 13 stricter canonical resource-model and 2xx checks, and 2 async `202`-only PUT request mismatches. |
| Grouped cases (all observations) | [290](cases.md) | [289](cases.md) | Unique `(project, category, normalizedPath)` keys: Swagger 194 shared + 96 Swagger-only = 290; TypeSpec 194 shared + 95 TypeSpec-only = 289. |
| Raw diagnostics | [530](#notes) | [296](#notes) | Swagger reports once per Swagger file (multi-file services like Network and API Management repeat warnings across files: 530 raw across 290 grouped cases). TypeSpec reports once per operation across all versions (296 raw across 289 grouped cases). |

Matching grouped totals do not imply individual warnings pair one-to-one, and shared `(project, category, normalizedPath)` keys do not prove operation-level, path-level, or API-version-level equivalence.

## One-sided cases

Grouping warnings by `(project, category, normalizedPath)` produces **96 Swagger-only** and **95 TypeSpec-only** observed cases alongside **[194](cases.md#shared-cases)** shared keys. These categories explain why warnings differ and are not validity totals.

| Disposition | Swagger-only | TypeSpec-only |
| --- | ---: | ---: |
| **Swagger false positive** | **[43](cases.md#swagger-only-false-positives)** | 0 |
| &nbsp;&nbsp;↳ Empty `200`/`202`/`204` response compared as a distinct schema | [35](cases.md#void-or-empty-200202204-response-compared-as-a-schema) | 0 |
| &nbsp;&nbsp;↳ Collection path defining both a list GET and a PUT | [3](cases.md#collection-path-with-both-list-get-and-put) | 0 |
| &nbsp;&nbsp;↳ List GET compared against an unrelated single-item GET | [3](cases.md#collection-get-paired-with-unrelated-individual-get) | 0 |
| &nbsp;&nbsp;↳ Valid bare-array or matching collection response misflagged | [2](cases.md#bare-array-or-matching-collection-response) | 0 |
| **TypeSpec rule / resolver issue** | **[2](cases.md#swagger-only-rule-issues)** | 0 |
| &nbsp;&nbsp;↳ Custom Azure resources omitted by TypeSpec resource discovery ([Azure/typespec-azure#5919](https://github.com/Azure/typespec-azure/issues/5919)) | [2](cases.md#resources-marked-with-customazureresource-omitted-by-resolvearmresources) | 0 |
| **TypeSpec platform / policy gap** | **[25](cases.md#swagger-only-platform-and-policy-gaps)** | **[20](cases.md#typespec-only-platform-and-policy-gaps)** |
| &nbsp;&nbsp;↳ List GET written as a parent action or provider operation instead of a standard resource list ([Azure/typespec-azure#5886](https://github.com/Azure/typespec-azure/issues/5886)) | [24](cases.md#collection-get-authored-as-parent-action-or-provider-operation) | 0 |
| &nbsp;&nbsp;↳ TypeSpec checks all API versions together, while Swagger checks one selected version ([Azure/typespec-azure#5875](https://github.com/Azure/typespec-azure/issues/5875)) | [1](cases.md#declaration-view-vs-version-snapshot-drift) | [20](cases.md#typespec-only-platform-and-policy-gaps) |
| **TypeSpec spec authoring** ([Azure/typespec-azure#6300](https://github.com/Azure/typespec-azure/issues/6300)) | **[12](cases.md#swagger-only-spec-authoring)** | **[40](cases.md#typespec-only-spec-authoring)** |
| &nbsp;&nbsp;↳ Non-resource or child sub-routes attached to a parent resource model ([Azure/typespec-azure#6379](https://github.com/Azure/typespec-azure/issues/6379)) | [1](cases.md#sub-route-put-misbound-as-lifecycle-read) | [30](cases.md#non-lifecycle-sub-routes-bound-to-parent-resource-models) |
| &nbsp;&nbsp;↳ Legacy Azure resource models not registered as standard ARM resources ([Azure/typespec-azure#6381](https://github.com/Azure/typespec-azure/issues/6381)) | [8](cases.md#legacy-unregistered-resource-models) | 0 |
| &nbsp;&nbsp;↳ Local wrapper resource model overriding request or response with a different model ([Azure/typespec-azure#6300](https://github.com/Azure/typespec-azure/issues/6300)) | 0 | [8](cases.md#local-wrapper-resource-model-overriding-response-or-request-with-commontypes-or-sibling-model) |
| &nbsp;&nbsp;↳ Resource PUT authored outside standard resource operations ([Azure/typespec-azure#6304](https://github.com/Azure/typespec-azure/issues/6304)) | [3](cases.md#resource-put-authored-outside-resource-lifecycle) | 0 |
| &nbsp;&nbsp;↳ RecoveryServices `vaults/certificates` bound to parent `Vault` instead of its own child resource ([Azure/typespec-azure#6301](https://github.com/Azure/typespec-azure/issues/6301)) | 0 | [1](cases.md#recoveryservices-vaultscertificates-bound-to-parent-vault) |
| &nbsp;&nbsp;↳ Search `createQueryKey` POST written as a resource create operation ([Azure/typespec-azure#6303](https://github.com/Azure/typespec-azure/issues/6303)) | 0 | [1](cases.md#search-createquerykey-post-authored-with-createorupdatesync) |
| **TypeSpec Improvements** | **[14](cases.md#swagger-only-valid-findings-and-intentional-differences)** | **[35](cases.md#typespec-only-valid-findings-and-intentional-differences)** |
| &nbsp;&nbsp;↳ PUT operation missing a request body (skipped by Swagger) | 0 | [20](cases.md#put-operation-missing-request-body) |
| &nbsp;&nbsp;↳ Stricter checks against the canonical resource model across all `2xx` responses (including GET-only and `201`/`202`) | 0 | [13](cases.md#canonical-resource-model-and-all-2xx-response-checks) |
| &nbsp;&nbsp;↳ Non-resource action or provider PUT intentionally outside resource request-body check | [7](cases.md#non-resource-action-or-provider-put-outside-lifecycle-request-check) | 0 |
| &nbsp;&nbsp;↳ Duplicate secondary warning skipped when the primary response mismatch is already reported | [4](cases.md#duplicate-nonresourceresponse-suppressed-after-default-failure) | 0 |
| &nbsp;&nbsp;↳ Issue already caught under response mismatch or valid discriminated subtype allowed | [3](cases.md#violation-reported-under-response-mismatch-or-discriminated-subtype-allowed) | 0 |
| &nbsp;&nbsp;↳ Long-running `202`-only PUT with a mismatched request body | 0 | [2](cases.md#202-only-lro-put-with-mismatched-request-body) |
| **Needs investigation** | 0 | 0 |
| **Total (unique observed cases)** | **96** | **95** |

## Function-level coverage

| Swagger behavior | TypeSpec outcome and limit |
| --- | --- |
| PUT, GET, and PATCH on the same path must return the same response schema ([PutGetPatchResponseSchema](#scope)) | **Covered** — Checks every resource GET, PUT, and PATCH `2xx` body against the resource model, skips empty responses, and allows valid subtypes; misses unregistered legacy resources ([Azure/typespec-azure#6381](https://github.com/Azure/typespec-azure/issues/6381)). |
| PUT request body must match its `200`/`201` response schema ([PutRequestResponseSchemeArm](#scope)) | **Different** — Compares resource PUT request bodies against the resource model (also catching missing request bodies and `202`-only async PUTs); does not check non-resource action PUTs or unassociated PUTs ([Azure/typespec-azure#6304](https://github.com/Azure/typespec-azure/issues/6304)). |
| PUT `200`/`201` response must be marked as an Azure resource ([XmsResourceInPutResponse](#scope)) | **Covered** — Checks PUT `200`/`201` responses for the Azure resource marker without duplicating warnings; misses custom unregistered resources ([Azure/typespec-azure#5919](https://github.com/Azure/typespec-azure/issues/5919), [Azure/typespec-azure#6381](https://github.com/Azure/typespec-azure/issues/6381)). |
| List GET item schema must match the single-item GET response ([GetCollectionResponseSchema](#scope)) | **Partial** — Checks standard resource list responses against the resource model; misses list GETs written as parent actions or provider operations ([Azure/typespec-azure#5886](https://github.com/Azure/typespec-azure/issues/5886)). |

## Notes

- **Count basis:** Distinct `(project, category, normalizedPath)` keys with a confirmed request/response schema violation. Complete valid totals are `N/A` because the 194 shared keys and 60 TypeSpec-only functional-issue keys have not all been individually verified for violation validity and version equivalence.
- **TypeSpec impact and files:** **60 impacted projects** out of **497 assessed projects** (emitting warnings from **186 distinct TypeSpec source files**); **5,034 unique assessed TypeSpec input files** across the 497 projects.
- **Known valid subtotals:** On the TypeSpec-only side, at least **35** confirmed valid additional findings are documented in [TypeSpec-only valid findings](cases.md#typespec-only-valid-findings-and-intentional-differences). On the Swagger-only side, excluding 43 confirmed false positives leaves up to 53 Swagger-only candidates plus the 194 unverified shared keys.
- **Percentage:** N/A. Complete validity and operation/version matching across the 194 shared keys are not yet established for [Swagger baseline recall](../../../.github/skills/swagger-to-typespec-lint-migration/references/report-authoring/GUIDANCE.md#proposed-percentage-method).
- **Difference:** Swagger minus TypeSpec on complete valid totals is `N/A` because neither complete valid total is established.
- **Raw difference:** Swagger minus TypeSpec: 530 - 296 = +234 emitted warnings. This is not a difference between valid grouped findings.
- **Population scope:** Full eligible public Azure Resource Manager TypeSpec population: 497 independent ARM projects paired with 766 latest-version Swagger root files (0 failed or unassessed; 155 non-ARM, data-plane, and shared library projects excluded).
- **Revisions and run policy:** Candidate [d0ec0f05](https://github.com/Azure/typespec-azure/commit/d0ec0f0542435993d0d303fd37cd3c6b22dc59e9); specs [9996ffa6](https://github.com/Azure/azure-rest-api-specs/commit/9996ffa6a62e665a11e5acb40beee696ab46c5b5); tracking issue [Azure/typespec-azure#6359](https://github.com/Azure/typespec-azure/issues/6359). Opt-in rule explicitly enabled for this standalone coverage report (not yet default-enabled in public specs). TypeSpec checked all API versions together with inline source suppressions kept; Swagger reused hash-verified baseline results for the latest selected API version with README suppressions off.
- **Evidence:** [Detailed cases](cases.md); [structured report data](data.json). Per-case dual pinned GitHub source links are published in cases.md; raw logs and receipts are kept locally.
