# Migration report: `tracked-resource-required-operations`

## Scope

- Swagger rules: `TrackedResourcesMustHavePut` ([doc](https://github.com/Azure/azure-openapi-validator/blob/main/docs/tracked-resources-must-have-put.md), [impl](https://github.com/Azure/azure-openapi-validator/blob/main/packages/rulesets/src/native/functions/arm-resource-validation.ts#L6)), `TrackedResourcePatchOperation` ([doc](https://github.com/Azure/azure-openapi-validator/blob/main/docs/tracked-resource-patch-operation.md), [impl](https://github.com/Azure/azure-openapi-validator/blob/main/packages/rulesets/src/native/functions/arm-resource-validation.ts#L51))
- TypeSpec rule: `tracked-resource-required-operations`
- Activation: opt-in in the central `resource-manager` ruleset and package `all` ruleset (development build matching merged [PR #6188](https://github.com/Azure/typespec-azure/pull/6188); not released-package enablement approval)
- Implementation: [PR #6188](https://github.com/Azure/typespec-azure/pull/6188), tracked in [issue #6357](https://github.com/Azure/typespec-azure/issues/6357)
- Population scope: full eligible public ARM TypeSpec population in `Azure/azure-rest-api-specs` `main` (497 independent ARM service projects out of 652 tracked `main.tsp` entrypoints, excluding 138 data-plane and 17 shared/model-only libraries; 735 paired Swagger root documents; 296 unmatched non-TypeSpec Swagger roots remain outside the paired population)

## Coverage

All **497 / 497** selected TypeSpec ARM projects were assessed with 0 compiler errors and 0 unassessed projects. On the Swagger side, **726 / 735** selected root documents were assessed (443 hash-verified reused receipts + 283 fresh explicit-core runs); **9** `Microsoft.Network/Network/stable/2026-05-01` documents timed out in AutoRest/Spectral (`applicationGateway.json`, `expressRoute.json`, `loadBalancer.json`, `networkGateway.json`, `networkWatcher.json`, `serviceGateway.json`, `virtualNetwork.json`, `virtualNetworkAppliance.json`, `virtualWan.json`) and are explicitly reported as **unassessed** (never counted as zero). Synthetic violating and compliant controls passed on both validators and are excluded from all counts.

| Evidence | PUT diagnostics | PATCH diagnostics | Total |
| -------- | --------------: | ----------------: | ----: |
| Swagger  |              54 |               150 |   204 |
| TypeSpec |              86 |               210 |   296 |

Candidate: [`b8aa838`](https://github.com/Azure/typespec-azure/commit/b8aa8389eabb74165b8dda4a6df1d8b2ae69350c) (rule identical to [`d0ec0f0`](https://github.com/Azure/typespec-azure/commit/d0ec0f0542435993d0d303fd37cd3c6b22dc59e9)). Public specs `main`: [`9996ffa`](https://github.com/Azure/azure-rest-api-specs/commit/9996ffa6a62e665a11e5acb40beee696ab46c5b5). Population: full eligible public ARM inventory (497 projects, 735 paired Swagger roots; 119 additional README-only static-default Swagger roots noted as unassessed selection exceptions outside the latest-version folder policy).

## Why diagnostic counts differ

| Comparison | Swagger | TypeSpec | Explanation |
|---|---:|---:|---|
| Raw diagnostics | 204 | 296 | Swagger reports per document (`sql/SQL` `Advisor` `PUT` fires in both `databaseAdvisors.json` and `serverAdvisors.json`, adding +1 raw warning); TypeSpec reports per resolved resource path/scope, adding +71 raw warnings across multi-scope/multi-path resources. |
| [Shared case keys](cases.md#shared-cases) | 155 | 155 | Grouped by project, case-insensitive model name, and verb (includes `keyvault/KeyVault` `MHSMPrivateEndpointConnection` / `MhsmPrivateEndpointConnection` `PATCH`). |
| [Swagger-only cases](cases.md#swagger-only-false-positives) | 48 | 0 | [26 Swagger false positives](cases.md#swagger-only-false-positives); [2 platform/policy gaps](cases.md#swagger-only-platform-policy-gaps) (`#5875`); [5 spec-authoring misses](cases.md#swagger-only-spec-authoring) (`#6381`); [15 valid unpaired legacy findings](cases.md#swagger-only-valid-findings); 0 unresolved. |
| TypeSpec-only cases | 0 | 70 | [5 rule issues](cases.md#typespec-only-rule-issues) (`#6380`); [5 unique / 6 total platform/policy gaps](cases.md#typespec-only-platform-policy-gaps) (`#5875`); [32 spec authoring](cases.md#typespec-only-spec-authoring) ([4 unassociated `PUT`/`PATCH`](cases.md#unassociated-put-and-patch) `#6304`, [28 non-lifecycle `GET` paths](cases.md#non-lifecycle-get-paths) `#6379`/`#6301`); [11 intentional per-path/scope](cases.md#typespec-only-valid-findings) (closed `#6305`); [17 needs investigation](cases.md#typespec-only-needs-investigation) (unassessed `Microsoft.Network` Swagger). |
| Total grouped cases | 203 | 225 | Swagger: 155 + 48; TypeSpec: 155 + 70. |
| Raw difference | | | Swagger minus TypeSpec: **204 − 296 = −92**. |

Matching grouped totals do not imply individual diagnostics pair, and shared case keys do not establish operation-level or version-level parity.

## Function-level coverage

| Swagger behavior | TypeSpec outcome and limit |
| ---------------- | -------------------------- |
| Identify tracked resources by `location` property | **Partial** — selects resolved ARM resources with a `GET` lifecycle read and any `location` property (intentional Option A per closed `#6305`), but currently misclassifies `ProxyResource` models with a `@path location` URL parameter (`#6380`) and skips legacy `extends Resource`/`ProxyResource` models (`#6381`). |
| Require a `PUT` operation on each tracked resource | **Different** — checks `PUT` per resolved resource path/scope across lifecycle and resource actions rather than once per model name, catching missing `PUT` on secondary scopes and avoiding Swagger's `202`-only/empty-schema false positives, but flagging unassociated `PUT`s (`#6300`) and non-lifecycle `GET`s bound to a tracked model (`#6301`). |
| Require a `PATCH` operation on each tracked resource | **Different** — checks `PATCH` per resolved resource path/scope, avoiding Swagger's `operations[0]` unrelated-path false positives, while missing manually routed `PATCH` operations in undecorated interfaces (`#6304`). |
| Exempt `privateEndpointConnectionProxies` paths from `PATCH` | **Covered** — preserves the case-insensitive path exemption for `PATCH` checks. |
| Inspect `PATCH` payload for `tags` support | **Covered** — matches executable Swagger behavior: [the Swagger rule](https://github.com/Azure/azure-openapi-validator/blob/main/packages/rulesets/src/native/functions/arm-resource-validation.ts#L51-L65) mentions `tags` in its message text only and checks only for the presence of a `PATCH` operation. |

## One-sided cases

The full eligible public ARM run found **48 Swagger-only** and **70 TypeSpec-only** grouped cases (grouped by project, case-insensitive model name, and verb). On the Swagger side, 26 are Swagger false positives, 2 are TypeSpec platform/policy gaps ([`#5875`](https://github.com/Azure/typespec-azure/issues/5875)), 5 are TypeSpec spec-authoring misses on Bicep-confirmed ARM resources ([`#6381`](https://github.com/Azure/typespec-azure/issues/6381)), and 15 are valid Swagger findings on an unpaired legacy `Logic` Swagger surface; 0 remain unresolved. On the TypeSpec side, 5 are a confirmed TypeSpec rule bug ([`#6380`](https://github.com/Azure/typespec-azure/issues/6380)), 5 unique (6 total with 1 overlap) are TypeSpec platform/policy gaps ([`#5875`](https://github.com/Azure/typespec-azure/issues/5875)), 32 are TypeSpec spec-authoring issues (4 unassociated `PUT`/`PATCH` under [`#6304`](https://github.com/Azure/typespec-azure/issues/6304) and 28 non-lifecycle `GET` paths bound to parent tracked resources under [`#6379`](https://github.com/Azure/typespec-azure/issues/6379) / [`#6301`](https://github.com/Azure/typespec-azure/issues/6301)), 11 are intentional per-path/scope differences consistent with closed [`#6305`](https://github.com/Azure/typespec-azure/issues/6305) (Option A), and **17** remain in **Needs investigation** because their `Microsoft.Network` Swagger documents timed out.

| Disposition | Swagger-only | TypeSpec-only |
|---|---:|---:|
| **Swagger false positive** | **[26](cases.md#swagger-only-false-positives)** | 0 |
| &nbsp;&nbsp;↳ `PATCH` checked on unrelated first operation path (`operations[0]`) | [7](cases.md#patch-checked-on-unrelated-first-operation-path) | 0 |
| &nbsp;&nbsp;↳ Existing `PUT` overlooked (`202`-only / empty response) or `PATCH` payload model | [6](cases.md#existing-put-overlooked-or-patch-payload-model) | 0 |
| &nbsp;&nbsp;↳ Non-resource read-only status, analytics, or action response model | [13](cases.md#non-resource-read-only-status-analytics-or-action-models) | 0 |
| **TypeSpec rule / resolver issue** | 0 | **[5](cases.md#typespec-only-rule-issues)** |
| &nbsp;&nbsp;↳ `hasLocationProperty` matches `@path location` URL parameter on `ProxyResource` ([`#6380`](https://github.com/Azure/typespec-azure/issues/6380)) | 0 | [5](cases.md#typespec-only-rule-issues) |
| **TypeSpec platform / policy gap** | **[2](cases.md#swagger-only-platform-policy-gaps)** | **[6*](cases.md#typespec-only-platform-policy-gaps)** |
| &nbsp;&nbsp;↳ Declaration-view vs. version-snapshot linting ([`#5875`](https://github.com/Azure/typespec-azure/issues/5875))* | [2](cases.md#swagger-only-platform-policy-gaps) | [6*](cases.md#typespec-only-platform-policy-gaps) |
| **TypeSpec spec authoring** ([`#6300`](https://github.com/Azure/typespec-azure/issues/6300)) | **[5](cases.md#swagger-only-spec-authoring)** | **[32](cases.md#typespec-only-spec-authoring)** |
| &nbsp;&nbsp;↳ Unregistered Bicep-confirmed resources using legacy `extends` / `ActionSync` ([`#6381`](https://github.com/Azure/typespec-azure/issues/6381)) | [5](cases.md#swagger-only-spec-authoring) | 0 |
| &nbsp;&nbsp;↳ Unassociated `PUT`/`PATCH` outside resource lifecycle ([`#6304`](https://github.com/Azure/typespec-azure/issues/6304)) | 0 | [4](cases.md#unassociated-put-and-patch) |
| &nbsp;&nbsp;↳ Non-lifecycle `GET` sub-routes bound to parent resource ([`#6379`](https://github.com/Azure/typespec-azure/issues/6379), [`#6301`](https://github.com/Azure/typespec-azure/issues/6301)) | 0 | [28](cases.md#non-lifecycle-get-paths) |
| **Valid finding or intentional difference** | **[15](cases.md#swagger-only-valid-findings)** | **[11](cases.md#typespec-only-valid-findings)** |
| &nbsp;&nbsp;↳ Unpaired legacy `Logic` (`2019-05-01`) Swagger resources absent from TypeSpec | [15](cases.md#swagger-only-valid-findings) | 0 |
| &nbsp;&nbsp;↳ Per-path/scope checks on read-only secondary views/scopes (closed [`#6305`](https://github.com/Azure/typespec-azure/issues/6305)) | 0 | [11](cases.md#typespec-only-valid-findings) |
| **Needs investigation** | 0 | **[17](cases.md#typespec-only-needs-investigation)** |
| &nbsp;&nbsp;↳ `Microsoft.Network` Swagger counterparts timed out in AutoRest (9 docs unassessed) | 0 | [17](cases.md#typespec-only-needs-investigation) |
| **Total (unique cases)** | **48** | **70** |

**Overlap note:* One TypeSpec-only case (`compute/Bulkactions | LocationBasedLaunchBulkInstancesOperation | PATCH`) appears under both [`#6380`](https://github.com/Azure/typespec-azure/issues/6380) (`@path location` rule bug) and [`#5875`](https://github.com/Azure/typespec-azure/issues/5875) (absent from `stable/2026-10-16` Swagger). It is counted once in **Total (unique cases)** (**70**, not 71). Historical `RecoveryServices/Vault` (`#6301`) and `Search/SearchService` (`#6303`) warnings remain eliminated by `lifecycle.read` filtering, and `ProxyResource` models with a body `location` property are classified as intentional per closed [`#6305`](https://github.com/Azure/typespec-azure/issues/6305) (Option A).

- **Swagger-only:** 7 `PATCH` false positives check an unrelated first operation path (`operations[0]`), 6 `PUT` false positives overlook existing `202`-only or empty-schema `PUT`s (or flag a `PATCH` payload model), 13 flag non-resource read-only status/analytics/action models, 2 (`AzureLargeInstance`) reflect `PUT` added in a newer preview version ([`#5875`](https://github.com/Azure/typespec-azure/issues/5875)), 5 are Bicep-confirmed ARM resources skipped by `resolveArmResources` due to legacy `extends Resource`/`ProxyResource` or `ActionSync` spec authoring ([`#6381`](https://github.com/Azure/typespec-azure/issues/6381)), and 15 are valid findings on unpaired legacy `Logic` `2019-05-01` Swagger resources absent from `Microsoft.Logic/Logic/main.tsp`.
- **TypeSpec-only:** 5 `Bulkactions`/`ComputeBulkActions` `ProxyResource` cases are a confirmed rule bug where `hasLocationProperty` matches a `@path location` URL parameter omitted from emitted Swagger ([`#6380`](https://github.com/Azure/typespec-azure/issues/6380)); 5 unique (6 total) preview-only cases lack a counterpart in the selected stable Swagger ([`#5875`](https://github.com/Azure/typespec-azure/issues/5875)); 4 cases (`HealthcareApis` ×3 under [`#6304`](https://github.com/Azure/typespec-azure/issues/6304) and `CosmosDB/DatabaseAccountGetResults`) author `PUT`/`PATCH` outside resource lifecycle operations; 28 cases bind async-status/diagnostic/sub-endpoint `GET`s to a parent tracked resource ([`#6379`](https://github.com/Azure/typespec-azure/issues/6379), [`#6301`](https://github.com/Azure/typespec-azure/issues/6301)); 11 flag read-only secondary views/scopes (including `AuthorizationRule` / `SBAuthorizationRule` under closed [`#6305`](https://github.com/Azure/typespec-azure/issues/6305)); and 17 `Microsoft.Network` cases cannot be paired because their Swagger documents timed out.

Separately, 23 one-sided cases involve unpaired API versions or unrepresented legacy surfaces (15 `Logic` legacy-Swagger cases, 2 `AzureLargeInstance` preview-`PUT` cases, and 6 TypeSpec-only preview/removed cases including the overlapping `Bulkactions` case), and 17 `Microsoft.Network` cases have unassessed Swagger counterparts. These comparison limits overlap the disposition table and are not additional cases. Version mismatch alone is not proof of a Swagger miss or a versioning bug.

## Run settings and evidence

- **Tools:** TypeSpec compiler `1.19.0` / `@azure-tools/typespec-azure-resource-manager` `0.75.0` (declaration view, no-emit, source suppressions kept); AutoRest `3.8.0` with explicit `@autorest/core` `3.10.9`, `@microsoft.azure/openapi-validator` `2.2.4`, rulesets `2.2.6` (443 hash-verified reused + 283 fresh runs, README suppressions off).
- **Selection:** All 497 independent public ARM TypeSpec projects; per project, all root Swagger JSON files in the latest stable version folder if present, otherwise latest preview (735 selected; 9 `Microsoft.Network` docs timed out and remain unassessed).
- **Evidence:** [cases.md](cases.md) (per-project receipts, synthetic control logs, and input hashes are kept locally).
