# Migration report: `arm-resource-operation-response`

## Scope

- **Swagger rules:** [`PutGetPatchResponseSchema`](https://github.com/Azure/azure-openapi-validator/blob/main/packages/rulesets/src/spectral/az-arm.ts), [`PutRequestResponseSchemeArm`](https://github.com/Azure/azure-openapi-validator/blob/main/packages/rulesets/src/spectral/az-arm.ts), [`XmsResourceInPutResponse`](https://github.com/Azure/azure-openapi-validator/blob/main/packages/rulesets/src/spectral/az-arm.ts), [`GetCollectionResponseSchema`](https://github.com/Azure/azure-openapi-validator/blob/main/packages/rulesets/src/native/legacyRules/GetCollectionResponseSchema.ts)
- **TypeSpec rule:** `arm-resource-operation-response`
- **Activation:** Enabled in `@azure-tools/typespec-azure-resource-manager` (opt-in / ruleset evaluation via `@azure-tools/typespec-azure-resource-manager/arm-resource-operation-response`)
- **Implementation:** [Azure/typespec-azure#6359](https://github.com/Azure/typespec-azure/issues/6359) (standalone full-population report; rule implemented in [#5423](https://github.com/Azure/typespec-azure/pull/5423))
- **Population scope:** Full eligible public ARM population (**497** independent ARM TypeSpec projects paired with **766** unique Swagger root documents; 155 non-ARM/shared/data-plane projects excluded).

## Coverage

All **497 / 497** eligible public ARM TypeSpec projects compiled and were assessed with **0** compile errors and **0** unassessed projects. All **766 / 766** paired Swagger root documents were reused after SHA-256 verification against the pinned `@autorest/core@3.10.9` daily baseline (**0** unassessed documents; both native and Spectral plugins verified complete on every document).

| Evidence | PUT/GET/PATCH | PUT req/resp | PUT x-ms-resource | LIST collection | Total |
| -------- | ------------: | -----------: | ----------------: | --------------: | ----: |
| Swagger  |            59 |          249 |               178 |              44 |   530 |
| TypeSpec |            59 |          183 |                45 |               9 |   296 |

Pinned revisions: Candidate [`d0ec0f05`](https://github.com/Azure/typespec-azure/blob/d0ec0f0542435993d0d303fd37cd3c6b22dc59e9/packages/typespec-azure-resource-manager/src/rules/arm-resource-operation-response.ts) | Public specs `main` [`9996ffa6`](https://github.com/Azure/azure-rest-api-specs/blob/9996ffa6a62e665a11e5acb40beee696ab46c5b5) | Full eligible public ARM inventory (497 projects / 766 Swagger docs).

## Why diagnostic counts differ

| Comparison | Swagger | TypeSpec | Explanation |
|---|---:|---:|---|
| Raw diagnostics | 530 | 296 | Swagger reports per root document (multi-file services such as `Microsoft.Network` and `Microsoft.ApiManagement` repeat findings across files: 530 raw -> 290 grouped); TypeSpec reports once per operation in declaration view (296 raw -> 289 grouped when multiple verbs on one path fail `default`). |
| [Shared case keys](cases.md#shared-cases) | 194 | 194 | Grouped by `(project, category, normalizedPath)`: 3 PUT/GET/PATCH, 145 PUT req/resp, 45 PUT `x-ms-azure-resource`, 1 LIST collection. |
| [Swagger-only cases](cases.md#swagger-only-false-positives) | 96 | 0 | Reported only by Swagger: 43 Swagger false positives, 2 resolver issue, 25 platform/policy gaps, 12 spec-authoring issues, 14 intentional/deduplicated differences. |
| TypeSpec-only cases | 0 | 95 | Reported only by TypeSpec: [20](cases.md#typespec-only-platform-and-policy-gaps) platform/policy gaps, [40](cases.md#typespec-only-spec-authoring) spec-authoring issues, [35](cases.md#typespec-only-valid-findings-and-intentional-differences) valid findings or intentional differences. |
| Total grouped cases | 290 | 289 | Swagger: 194 + 96 = 290; TypeSpec: 194 + 95 = 289. |
| Raw difference | | | Swagger minus TypeSpec: **530 − 296 = +234**. |

Matching grouped totals do not imply individual diagnostics pair, and shared case keys do not establish operation-level or version-level parity.

## One-sided cases

There are **96 Swagger-only** and **95 TypeSpec-only** grouped cases keyed by `(project, category, normalizedPath)`.

| Disposition | Swagger-only | TypeSpec-only |
|---|---:|---:|
| **Swagger false positive** | **[43](cases.md#swagger-only-false-positives)** | 0 |
| &nbsp;&nbsp;↳ Void or empty `200`/`202`/`204` response compared as a distinct schema | [35](cases.md#void-or-empty-200202204-response-compared-as-a-schema) | 0 |
| &nbsp;&nbsp;↳ Collection path with both list `GET` and `PUT` | [3](cases.md#collection-path-with-both-list-get-and-put) | 0 |
| &nbsp;&nbsp;↳ Collection `GET` paired with unrelated individual `GET` | [3](cases.md#collection-get-paired-with-unrelated-individual-get) | 0 |
| &nbsp;&nbsp;↳ Bare-array or matching collection response misflagged | [2](cases.md#bare-array-or-matching-collection-response) | 0 |
| **TypeSpec rule / resolver issue** | **[2](cases.md#swagger-only-rule-issues)** | 0 |
| &nbsp;&nbsp;↳ Resources marked with `@customAzureResource` omitted by `resolveArmResources` ([#5919](https://github.com/Azure/typespec-azure/issues/5919)) | [2](cases.md#resources-marked-with-customazureresource-omitted-by-resolvearmresources) | 0 |
| **TypeSpec platform / policy gap** | **[25](cases.md#swagger-only-platform-and-policy-gaps)** | **[20](cases.md#typespec-only-platform-and-policy-gaps)** |
| &nbsp;&nbsp;↳ Collection `GET` authored as parent action or provider operation ([#5886](https://github.com/Azure/typespec-azure/issues/5886)) | [24](cases.md#collection-get-authored-as-parent-action-or-provider-operation) | 0 |
| &nbsp;&nbsp;↳ Declaration-view vs. version-snapshot linting ([#5875](https://github.com/Azure/typespec-azure/issues/5875)) | [1](cases.md#declaration-view-vs-version-snapshot-drift) | [20](cases.md#typespec-only-platform-and-policy-gaps) |
| **TypeSpec spec authoring** ([#6300](https://github.com/Azure/typespec-azure/issues/6300)) | **[12](cases.md#swagger-only-spec-authoring)** | **[40](cases.md#typespec-only-spec-authoring)** |
| &nbsp;&nbsp;↳ Non-lifecycle sub-routes bound to parent resource models ([#6379](https://github.com/Azure/typespec-azure/issues/6379)) | [1](cases.md#sub-route-put-misbound-as-lifecycle-read) | [30](cases.md#non-lifecycle-sub-routes-bound-to-parent-resource-models) |
| &nbsp;&nbsp;↳ Legacy unregistered resource models ([#6381](https://github.com/Azure/typespec-azure/issues/6381)) | [8](cases.md#legacy-unregistered-resource-models) | 0 |
| &nbsp;&nbsp;↳ Local wrapper resource model overriding response/request with `CommonTypes` or sibling model ([#6300](https://github.com/Azure/typespec-azure/issues/6300)) | 0 | [8](cases.md#local-wrapper-resource-model-overriding-response-or-request-with-commontypes-or-sibling-model) |
| &nbsp;&nbsp;↳ Resource `PUT` authored outside resource lifecycle ([#6304](https://github.com/Azure/typespec-azure/issues/6304)) | [3](cases.md#resource-put-authored-outside-resource-lifecycle) | 0 |
| &nbsp;&nbsp;↳ RecoveryServices `vaults/certificates` bound to parent `Vault` ([#6301](https://github.com/Azure/typespec-azure/issues/6301)) | 0 | [1](cases.md#recoveryservices-vaultscertificates-bound-to-parent-vault) |
| &nbsp;&nbsp;↳ Search `createQueryKey` `POST` authored with `CreateOrUpdateSync` ([#6303](https://github.com/Azure/typespec-azure/issues/6303)) | 0 | [1](cases.md#search-createquerykey-post-authored-with-createorupdatesync) |
| **Valid finding or intentional difference** | **[14](cases.md#swagger-only-valid-findings-and-intentional-differences)** | **[35](cases.md#typespec-only-valid-findings-and-intentional-differences)** |
| &nbsp;&nbsp;↳ `PUT` operation missing request body (skipped by Swagger `PutRequestResponseSchemeArm`) | 0 | [20](cases.md#put-operation-missing-request-body) |
| &nbsp;&nbsp;↳ Canonical resource-model and all-`2xx` response checks (incl. `GET`-only and `201`/`202` bodies) | 0 | [13](cases.md#canonical-resource-model-and-all-2xx-response-checks) |
| &nbsp;&nbsp;↳ Non-resource action/provider `PUT` outside lifecycle request check | [7](cases.md#non-resource-action-or-provider-put-outside-lifecycle-request-check) | 0 |
| &nbsp;&nbsp;↳ Duplicate `nonResourceResponse` suppressed after `default` response failure | [4](cases.md#duplicate-nonresourceresponse-suppressed-after-default-failure) | 0 |
| &nbsp;&nbsp;↳ Violation reported under response check or discriminated subtype allowed | [3](cases.md#violation-reported-under-response-mismatch-or-discriminated-subtype-allowed) | 0 |
| &nbsp;&nbsp;↳ `202`-only LRO `PUT` with mismatched request body | 0 | [2](cases.md#202-only-lro-put-with-mismatched-request-body) |
| **Needs investigation** | 0 | 0 |
| **Total (unique cases)** | **96** | **95** |

## Function-level coverage

| Swagger behavior | TypeSpec outcome and limit |
| --- | --- |
| `PutGetPatchResponseSchema`: PUT, GET, and PATCH on the same path return the same response schema | **Covered** — checks every resolved resource `GET`, `PUT`, and `PATCH` `2xx` body against the bound resource model, skips void responses, and allows discriminated ancestor/descendant models; misses unregistered legacy resources (`#6381`). |
| `PutRequestResponseSchemeArm`: PUT request body matches its `200`/`201` response schema | **Different** — compares resolved resource `PUT` request bodies against the bound resource model (also catching missing request bodies and `202`-only LROs); does not check non-resource action/provider `PUT`s or unassociated `PUT`s (`#6304`). |
| `XmsResourceInPutResponse`: PUT `200`/`201` response has `x-ms-azure-resource: true` in its hierarchy | **Covered** — checks `200`/`201` response bodies on resolved resource, action, and provider `PUT`s for an ARM resource marker (deduplicated when `default` already fires); misses unregistered `@customAzureResource` (`#5919`) and legacy models (`#6381`). |
| `GetCollectionResponseSchema`: Collection `GET` `value[]` item schema matches individual `GET` response | **Partial** — checks resolved resource `list` responses (both `value[]` wrappers and bare arrays) against the bound resource model; misses collection `GET`s authored as parent actions or provider operations (`#5886`). |

## Run settings and evidence

- **Tools:** TypeSpec `@typespec/compiler` + `@azure-tools/typespec-azure-resource-manager` at [`d0ec0f05`](https://github.com/Azure/typespec-azure/blob/d0ec0f0542435993d0d303fd37cd3c6b22dc59e9/packages/typespec-azure-resource-manager/src/rules/arm-resource-operation-response.ts) (declaration view, no-emit, source suppressions kept; positive and compliant controls passed); Swagger `autorest@3.8.0` + `@autorest/core@3.10.9` + `@microsoft.azure/openapi-validator@2.2.4` / `rulesets@2.2.6` (reused after SHA-256 verification from pinned `2026-12-14-9996ffa6` daily baseline, README suppressions off).
- **Selection:** All 497 eligible public ARM TypeSpec projects paired with 766 unique Swagger root documents at [`9996ffa6`](https://github.com/Azure/azure-rest-api-specs/blob/9996ffa6a62e665a11e5acb40beee696ab46c5b5) using latest stable version (falling back to latest preview when no stable exists).
- **Evidence:** Per-case pinned source links in [cases.md](cases.md); raw receipts, controls, and probe logs are kept locally.
