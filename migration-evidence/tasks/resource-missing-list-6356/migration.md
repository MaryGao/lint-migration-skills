# Migration report: `resource-missing-list`

## One-sided cases

This full eligible public ARM population run across **497** independent ARM TypeSpec projects (**739/750** mapped Swagger root documents assessed; **11** `Microsoft.Network/Network` documents timed out at 300s and remain unassessed) found **29 Swagger-only** and **149 TypeSpec-only** service/model cases. On the Swagger-only side, 25 are confirmed Swagger false positives, 1 is a confirmed TypeSpec false negative (`AppConfiguration/Snapshot`), 2 are legacy `arm-custom-resource-no-key` authoring cases, and 1 remains in **Needs investigation** (`Web/StaticSiteUserARMResource`). On the TypeSpec-only side, 77 unique cases map to tracked known issues across [#5886](https://github.com/Azure/typespec-azure/issues/5886), [#6301](https://github.com/Azure/typespec-azure/issues/6301), [#6303](https://github.com/Azure/typespec-azure/issues/6303), and [#5875](https://github.com/Azure/typespec-azure/issues/5875) (3 overlap), 70 are confirmed valid/intentional differences (including tenant-scoped resources per [#6307](https://github.com/Azure/typespec-azure/issues/6307) and singletons/extension/different-path LISTs per [#6258](https://github.com/Azure/typespec-azure/pull/6258)), and 2 remain in **Needs investigation** due to timed-out `Microsoft.Network/Network` Swagger counterparts.

| Disposition | Swagger-only | TypeSpec-only |
|---|---:|---:|
| Confirmed Swagger false positive | [25](cases.md#swagger-only-false-positives) | 0 |
| Confirmed TypeSpec issue | [1](cases.md#swagger-only-confirmed-typespec-issues) | 0 |
| Confirmed known issue — legacy spec authoring (`arm-custom-resource-no-key`) | [2](cases.md#swagger-only-known-issues) | 0 |
| Confirmed known issue — LIST as action / sibling (`#5886`) | 0 | [43*](cases.md#typespec-only-known-issues-5886) |
| Confirmed known issue — non-resource / status path (`#6301`) | 0 | [20*](cases.md#typespec-only-known-issues-6301) |
| Confirmed known issue — POST authored as lifecycle (`#6303`) | 0 | [2*](cases.md#typespec-only-known-issues-6303) |
| Confirmed known issue — version-aware linting (`#5875`) | 0 | [15*](cases.md#typespec-only-known-issues-5875) |
| Confirmed valid finding or intentional difference | 0 | [70](cases.md#typespec-only-confirmed-valid-or-intentional) |
| Needs investigation | [1](cases.md#swagger-only-needs-investigation) | [2](cases.md#typespec-only-needs-investigation) |
| **Total (unique cases)** | **29** | **149** |

*Overlap note:* 3 TypeSpec-only cases match two tracked issues and are counted once in **Total (unique cases)** (**149**, not 152): `desktopvirtualization/ActiveSessionHostConfiguration` (#5886 + #5875), `hdinsight/Cluster` (#5886 + #6303), `recoveryservicesbackup/CrossTenantVaultMapping` (#6301 + #5875).

- **Swagger-only:** 25 confirmed false positives (7 bare-array `Model[]` LISTs, 8 existing `{ value: Model[] }` LISTs missed by Swagger's individual-GET-dependent `arm-helper`, 2 split-file ApiManagement artifacts, 6 plain non-resource models, 1 subscription-scoped resource flagged for RG LIST, 1 PATCH-only DTO), 1 confirmed TypeSpec false negative (`AppConfiguration/Snapshot` using `CustomAzureProxyResource<false>` skipped by `resolveArmResources`), 2 legacy `arm-custom-resource-no-key` models (`TrafficManager`), and 1 unresolved PATCH-only model (`Web/StaticSiteUserARMResource`).
- **TypeSpec-only known issues:** 43 cases with an existing `GET` at the exact reported path authored as a parent action, `providerOperation`, or sibling list (`#5886`); 20 cases with status/operation-result or unrelated sub-paths bound to the resource (`#6301`); 2 cases with `POST` actions authored as lifecycle operations (`#6303`); and 15 preview-only `@added` models absent from the selected stable Swagger (`#5875`).
- **TypeSpec-only valid / intentional:** 70 cases matching approved policy — 12 Extension-scoped (`#6258`), 14 Different-path LIST (`#6258`), 27 Singleton (`#6258`), 17 Tenant-scoped (`#6307`) (reconciling [#6307](https://github.com/Azure/typespec-azure/issues/6307): no tenant-level exception).
- **Needs investigation:** 1 Swagger-only PATCH-only model (`Web/StaticSiteUserARMResource`) and 2 TypeSpec-only `Microsoft.Network/Network` models whose Swagger root documents timed out at 300s.

Separately, **15** of the 149 TypeSpec-only cases involve models absent from the selected Swagger version (`#5875` row above; overlapping the disposition table, not additional cases). Version mismatch alone is not proof of a Swagger miss or versioning bug.

## Scope

- Swagger rules: [`NestedResourcesMustHaveListOperation`](https://github.com/Azure/azure-openapi-validator/blob/main/packages/rulesets/src/native/legacyRules/NestedResourcesMustHaveListOperation.ts), [`TopLevelResourcesListByResourceGroup`](https://github.com/Azure/azure-openapi-validator/blob/main/packages/rulesets/src/native/legacyRules/TopLevelResourcesListByResourceGroup.ts), [`TopLevelResourcesListBySubscription`](https://github.com/Azure/azure-openapi-validator/blob/main/packages/rulesets/src/native/legacyRules/TopLevelResourcesListBySubscription.ts)
- TypeSpec rule: `resource-missing-list`
- Activation: opt-in in the central `resource-manager` ruleset and package `all` ruleset (development build; not released-package validation or enablement approval)
- Implementation: [PR #6258](https://github.com/Azure/typespec-azure/pull/6258) / tracking issue [#6356](https://github.com/Azure/typespec-azure/issues/6356) (parent [#6344](https://github.com/Azure/typespec-azure/issues/6344))
- Population scope: **Full eligible public ARM population** in `Azure/azure-rest-api-specs` — 497 independent ARM TypeSpec projects (from 652 tracked `main.tsp` entrypoints: 497 independent ARM + 138 data-plane + 17 shared/model-only; 9 config-only directories add no standalone service) and their 750 mapped Swagger root documents. Separately, 296 unmatched Swagger-only roots (no TypeSpec project), 23 no-paths files, and 119 nearby-README default Swagger roots outside the frozen layout remain unassessed outside the paired population.

## Coverage

All **497/497** eligible public ARM TypeSpec projects were assessed with zero compiler errors (reused after full SHA-256 verification of all 5,035 unique input files and candidate build). On the Swagger side, **739/750** mapped Swagger root documents were assessed with explicit AutoRest core `3.10.9` and verified activation and completion markers for all three rules (**316** hash-verified reused receipts + **423** newly executed). **11/750** mapped Swagger documents — all giant cross-referenced `Microsoft.Network/Network` files (`applicationGateway.json`, `expressRoute.json`, `loadBalancer.json`, `networkGateway.json`, `networkWatcher.json`, `serviceGateway.json`, `virtualNetwork.json`, `virtualNetworkAppliance.json`, `virtualWan.json`, `vmssNetworkConfiguration.json`, `vmssPublicIpAddress.json`) — timed out at 300s and are recorded as unassessed (496/497 projects are 100% assessed on both sides; `Microsoft.Network/Network` has 9/20 Swagger roots assessed).

| Evidence | Nested LIST | Top-level RG LIST | Top-level Sub LIST | Total |
| -------- | ----------: | ----------------: | -----------------: | ----: |
| Swagger  |          63 |                 4 |                 13 |    80 |
| TypeSpec |           — |                 — |                  — |   256 |

Candidate: [`b8aa838`](https://github.com/Azure/typespec-azure/commit/d0ec0f0542435993d0d303fd37cd3c6b22dc59e9) (identical rule source to merged `#6258` `d0ec0f0`). Public specs `main`: [`9996ffa`](https://github.com/Azure/azure-rest-api-specs/commit/9996ffa6a62e665a11e5acb40beee696ab46c5b5). Pinned population: full public ARM inventory (`manifest.json`, retained in local validation storage).

## Why diagnostic counts differ

| Comparison | Swagger | TypeSpec | Explanation |
|---|---:|---:|---|
| Raw diagnostics | 80 | 256 | Swagger reports 1 diagnostic per rule/model per validated root file (multi-rule `Advisor/ConfigData` and split ApiManagement/Sql roots add +10 raw diagnostics over 70 grouped keys); TypeSpec reports 1 diagnostic per missing collection path per model (multi-path models such as `CosmosDB/ThroughputSettingsGetResults` ×10, `HDInsight/Cluster` ×5, and `RecoveryServicesBackup/ProtectedItemResource` ×5 add +66 raw diagnostics over 190 grouped keys). |
| [Shared case keys](cases.md#shared-servicemodel-cases) | 41 | 41 | Grouped by service and resource model name (case-insensitive). |
| [Swagger-only cases](cases.md#swagger-only-false-positives) | 29 | 0 | [25 false positives](cases.md#swagger-only-false-positives); [1 TypeSpec issue](cases.md#swagger-only-confirmed-typespec-issues); [2 legacy authoring](cases.md#swagger-only-known-issues); [1 needs investigation](cases.md#swagger-only-needs-investigation). |
| TypeSpec-only cases | 0 | 149 | [43 `#5886`](cases.md#typespec-only-known-issues-5886), [20 `#6301`](cases.md#typespec-only-known-issues-6301), [2 `#6303`](cases.md#typespec-only-known-issues-6303), [15 `#5875`](cases.md#typespec-only-known-issues-5875) (3 overlapping); [70 valid/intentional](cases.md#typespec-only-confirmed-valid-or-intentional); [2 needs investigation](cases.md#typespec-only-needs-investigation). |
| Total grouped cases | 70 | 190 | Swagger: 41 + 29; TypeSpec: 41 + 149. |
| Raw difference | | | Swagger minus TypeSpec: **80 − 256 = −176**. |

Matching grouped totals do not imply individual diagnostics pair. Shared case keys do not establish operation-level, path-level, or version-level parity.

## Function-level coverage

| Swagger behavior | TypeSpec outcome and limit |
| --- | --- |
| Require LIST for nested resources | **Covered** — checks each resolved resource instance path has a matching `GET` list at its parent path. |
| Require RG / Subscription LIST for top-level resources | **Partial** — checks only the resource's resolved containing path; does not separately require both RG and subscription LISTs for a single RG-scoped resource. |
| Match LIST operations | **Different** — TypeSpec checks only registered resource list operations, so parent-bound collection actions or sibling-owned list GETs trigger TypeSpec-only warnings (43 cases, `#5886`), while Swagger misses bare-array and no-individual-GET collection responses. |
| Resource scope & selection | **Different** — TypeSpec checks all declared versions (`#5875`) and all resolved ARM resources with GET/PUT lifecycle (including tenant-scoped per `#6307`, singletons, extension scopes, and strict parent paths), while skipping unkeyed legacy `ProxyResource` models and `CustomAzureProxyResource<false>` (`AppConfiguration/Snapshot`). |

## Run settings and evidence

- **Tools:** TypeSpec `1.18.0` (declaration view, source suppressions kept, verified dev build at `b8aa838`); AutoRest core `3.10.9` (explicit), `@microsoft.azure/openapi-validator` `2.2.4`, `@microsoft.azure/openapi-validator-rulesets` `2.2.6` (316 hash-verified reused + 423 fresh at `9996ffa`, README suppressions off).
- **Selection:** Full eligible public ARM population — 497 independent ARM TypeSpec projects and 750 mapped latest-stable (else latest-preview) path-bearing Swagger root documents; 11 timed-out `Microsoft.Network/Network` docs and 296 unmatched Swagger-only roots kept explicit as unassessed.
- **Evidence:** [cases.md](cases.md) (raw logs, control receipts, SHA-256 pins, and per-case probe data retained in local validation storage).
