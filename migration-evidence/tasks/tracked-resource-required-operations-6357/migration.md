# Migration report: `tracked-resource-required-operations`

## Scope

- Swagger rules: `TrackedResourcesMustHavePut` ([doc](https://github.com/Azure/azure-openapi-validator/blob/main/docs/tracked-resources-must-have-put.md), [impl](https://github.com/Azure/azure-openapi-validator/blob/main/packages/rulesets/src/native/functions/arm-resource-validation.ts#L6)), `TrackedResourcePatchOperation` ([doc](https://github.com/Azure/azure-openapi-validator/blob/main/docs/tracked-resource-patch-operation.md), [impl](https://github.com/Azure/azure-openapi-validator/blob/main/packages/rulesets/src/native/functions/arm-resource-validation.ts#L51))
- TypeSpec rule: `tracked-resource-required-operations`
- Activation: opt-in in the central `resource-manager` ruleset and package `all` ruleset (development build for [PR #6386](https://github.com/Azure/typespec-azure/pull/6386) fixing [#6380](https://github.com/Azure/typespec-azure/issues/6380); not released-package enablement approval)
- Implementation: [PR #6188](https://github.com/Azure/typespec-azure/pull/6188) + bugfix [PR #6386](https://github.com/Azure/typespec-azure/pull/6386), tracked in [issue #6357](https://github.com/Azure/typespec-azure/issues/6357)
- Population scope: full eligible public ARM TypeSpec population in `Azure/azure-rest-api-specs` `main` (497 independent ARM service projects out of 652 tracked `main.tsp` entrypoints, excluding 138 data-plane and 17 shared/model-only libraries; 735 paired Swagger root documents; 296 unmatched non-TypeSpec Swagger roots remain outside the paired population)

## Coverage

All **497 / 497** selected TypeSpec ARM projects (fresh run on [PR #6386](https://github.com/Azure/typespec-azure/pull/6386)) and all **735 / 735** selected Swagger root documents (hash-verified reused receipts) were assessed with **0** compiler errors, **0** timeouts, and **0** unassessed inputs. Synthetic violating and compliant controls passed on both validators and are excluded from all counts.

| Evidence | PUT diagnostics | PATCH diagnostics | Total |
| -------- | --------------: | ----------------: | ----: |
| Swagger  |              87 |               261 |   348 |
| TypeSpec |              85 |               205 |   290 |

Candidate: [`505031a`](https://github.com/MaryGao/typespec-azure-paging/commit/505031a590ee541f8fe5ea8ec324b2b9da5bb394) ([PR #6386](https://github.com/Azure/typespec-azure/pull/6386) on [`d0ec0f0`](https://github.com/Azure/typespec-azure/commit/d0ec0f0542435993d0d303fd37cd3c6b22dc59e9)). Public specs `main`: [`9996ffa`](https://github.com/Azure/azure-rest-api-specs/commit/9996ffa6a62e665a11e5acb40beee696ab46c5b5). Population: full eligible public ARM inventory (497 projects, 735 paired Swagger roots; 119 additional README-only static-default Swagger roots noted as unassessed selection exceptions outside the latest-version folder policy).

## Why diagnostic counts differ

| Comparison | Swagger | TypeSpec | Explanation |
|---|---:|---:|---|
| Raw diagnostics | 348 | 290 | Swagger reports per root document (+133 raw duplicates: +1 from `sql/SQL` `Advisor` `PUT` across 2 files and +132 from 12 `Microsoft.Network` models duplicated across 9–15 cross-referencing root files); TypeSpec reports per resolved resource path/scope (+70 raw duplicates across multi-scope/multi-path resources). |
| [Shared case keys](cases.md#shared-cases) | 166 | 166 | Grouped by project, case-insensitive model name, and verb (includes `keyvault/KeyVault` `MHSMPrivateEndpointConnection` / `MhsmPrivateEndpointConnection` `PATCH`). |
| [Swagger-only cases](cases.md#swagger-only-false-positives) | 49 | 0 | [26 Swagger false positives](cases.md#swagger-only-false-positives); [2 platform/policy gaps](cases.md#swagger-only-platform-policy-gaps) (`#5875`); [6 spec-authoring misses](cases.md#swagger-only-spec-authoring) (`#6381`); [15 valid unpaired legacy findings](cases.md#swagger-only-valid-findings); 0 unresolved. |
| TypeSpec-only cases | 0 | 54 | 0 rule issues ([#6380](https://github.com/Azure/typespec-azure/issues/6380) fixed in [PR #6386](https://github.com/Azure/typespec-azure/pull/6386)); [5 platform/policy gaps](cases.md#typespec-only-platform-policy-gaps) (`#5875`); [32 spec authoring](cases.md#typespec-only-spec-authoring) ([4 unassociated `PUT`/`PATCH`](cases.md#unassociated-put-and-patch) `#6304`, [28 non-lifecycle `GET` paths](cases.md#non-lifecycle-get-paths) `#6379`/`#6301`); [17 valid/intentional](cases.md#typespec-only-valid-findings) ([15 per-path/scope](cases.md#per-path-and-scope-checks-on-read-only-secondary-views), [2 Swagger misses](cases.md#valid-findings-missed-by-swagger)); 0 unresolved. |
| Total grouped cases | 215 | 220 | Swagger: 166 + 49; TypeSpec: 166 + 54. |
| Raw difference | | | Swagger minus TypeSpec: **348 − 290 = +58**. |

Matching grouped totals do not imply individual diagnostics pair, and shared case keys do not establish operation-level or version-level parity.

## One-sided cases

**49 Swagger-only** and **54 TypeSpec-only** grouped cases (grouped by project, case-insensitive model name, and verb).

| Disposition | Swagger-only | TypeSpec-only |
|---|---:|---:|
| **Swagger false positive** | **[26](cases.md#swagger-only-false-positives)** | 0 |
| &nbsp;&nbsp;↳ `PATCH` checked on unrelated first operation path (`operations[0]`) | [7](cases.md#patch-checked-on-unrelated-first-operation-path) | 0 |
| &nbsp;&nbsp;↳ Existing `PUT` overlooked (`202`-only / empty response) or `PATCH` payload model | [6](cases.md#existing-put-overlooked-or-patch-payload-model) | 0 |
| &nbsp;&nbsp;↳ Non-resource read-only status, analytics, or action response model | [13](cases.md#non-resource-read-only-status-analytics-or-action-models) | 0 |
| **TypeSpec rule / resolver issue** | 0 | 0 |
| **TypeSpec platform / policy gap** | **[2](cases.md#swagger-only-platform-policy-gaps)** | **[5](cases.md#typespec-only-platform-policy-gaps)** |
| &nbsp;&nbsp;↳ Declaration-view vs. version-snapshot linting ([`#5875`](https://github.com/Azure/typespec-azure/issues/5875)) | [2](cases.md#swagger-only-platform-policy-gaps) | [5](cases.md#typespec-only-platform-policy-gaps) |
| **TypeSpec spec authoring** ([`#6300`](https://github.com/Azure/typespec-azure/issues/6300)) | **[6](cases.md#swagger-only-spec-authoring)** | **[32](cases.md#typespec-only-spec-authoring)** |
| &nbsp;&nbsp;↳ Unregistered Bicep-confirmed resources using legacy `extends` / `ActionSync` ([`#6381`](https://github.com/Azure/typespec-azure/issues/6381)) | [6](cases.md#swagger-only-spec-authoring) | 0 |
| &nbsp;&nbsp;↳ Unassociated `PUT`/`PATCH` outside resource lifecycle ([`#6304`](https://github.com/Azure/typespec-azure/issues/6304)) | 0 | [4](cases.md#unassociated-put-and-patch) |
| &nbsp;&nbsp;↳ Non-lifecycle `GET` sub-routes bound to parent resource ([`#6379`](https://github.com/Azure/typespec-azure/issues/6379), [`#6301`](https://github.com/Azure/typespec-azure/issues/6301)) | 0 | [28](cases.md#non-lifecycle-get-paths) |
| **Valid finding or intentional difference** | **[15](cases.md#swagger-only-valid-findings)** | **[17](cases.md#typespec-only-valid-findings)** |
| &nbsp;&nbsp;↳ Unpaired legacy `Logic` (`2019-05-01`) Swagger resources absent from TypeSpec | [15](cases.md#swagger-only-valid-findings) | 0 |
| &nbsp;&nbsp;↳ Per-path/scope checks on read-only secondary views/scopes (closed [`#6305`](https://github.com/Azure/typespec-azure/issues/6305)) | 0 | [15](cases.md#per-path-and-scope-checks-on-read-only-secondary-views) |
| &nbsp;&nbsp;↳ Valid findings missed by Swagger across external `$ref` (`ExpressRouteProviderPort`) | 0 | [2](cases.md#valid-findings-missed-by-swagger) |
| **Needs investigation** | 0 | 0 |
| **Total (unique cases)** | **49** | **54** |

*Comparison-limit note:* 22 one-sided cases involve unpaired API versions/legacy surfaces (15 `Logic` legacy-Swagger, 2 `AzureLargeInstance` preview-`PUT`, and 5 TypeSpec-only preview/removed cases); these overlap the table and are not additional cases. All 5 `#6380` `@path location` false positives are eliminated by [PR #6386](https://github.com/Azure/typespec-azure/pull/6386).

## Function-level coverage

| Swagger behavior | TypeSpec outcome and limit |
| ---------------- | -------------------------- |
| Identify tracked resources by `location` property | **Partial** — selects resolved ARM resources with a `GET` lifecycle read and a body `location` property (excluding HTTP metadata `@path`/`@query`/`@header` parameters per [PR #6386](https://github.com/Azure/typespec-azure/pull/6386); intentional Option A per closed `#6305`), while skipping legacy `extends Resource`/`ProxyResource` models (`#6381`). |
| Require a `PUT` operation on each tracked resource | **Different** — checks `PUT` per resolved resource path/scope across lifecycle and resource actions rather than once per model name, catching missing `PUT` on secondary scopes and avoiding Swagger's `202`-only/empty-schema false positives, but flagging unassociated `PUT`s (`#6300`) and non-lifecycle `GET`s bound to a tracked model (`#6301`). |
| Require a `PATCH` operation on each tracked resource | **Different** — checks `PATCH` per resolved resource path/scope, avoiding Swagger's `operations[0]` unrelated-path false positives, while missing manually routed `PATCH` operations in undecorated interfaces (`#6304`). |
| Exempt `privateEndpointConnectionProxies` paths from `PATCH` | **Covered** — preserves the case-insensitive path exemption for `PATCH` checks. |
| Inspect `PATCH` payload for `tags` support | **Covered** — matches executable Swagger behavior: [the Swagger rule](https://github.com/Azure/azure-openapi-validator/blob/main/packages/rulesets/src/native/functions/arm-resource-validation.ts#L51-L65) mentions `tags` in its message text only and checks only for the presence of a `PATCH` operation. |

## Run settings and evidence

- **Tools:** TypeSpec compiler `1.19.0` / `@azure-tools/typespec-azure-resource-manager` `0.75.0` (declaration view, no-emit, source suppressions kept); AutoRest `3.8.0` with explicit `@autorest/core` `3.10.9`, `@microsoft.azure/openapi-validator` `2.2.4`, rulesets `2.2.6` (452 hash-verified reused + 283 fresh runs, README suppressions off).
- **Selection:** All 497 independent public ARM TypeSpec projects; per project, all root Swagger JSON files in the latest stable version folder if present, otherwise latest preview (735/735 selected and assessed).
- **Evidence:** [cases.md](cases.md) (per-project receipts, synthetic control logs, and input hashes are kept locally).
