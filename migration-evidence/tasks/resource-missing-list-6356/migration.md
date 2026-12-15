# Migration report: `resource-missing-list`

## Scope

- **Swagger rules:** [`NestedResourcesMustHaveListOperation`](https://github.com/Azure/azure-openapi-validator/blob/main/packages/rulesets/src/native/legacyRules/NestedResourcesMustHaveListOperation.ts) (`R4015`), [`TopLevelResourcesListByResourceGroup`](https://github.com/Azure/azure-openapi-validator/blob/main/packages/rulesets/src/native/legacyRules/TopLevelResourcesListByResourceGroup.ts) (`R4016`), [`TopLevelResourcesListBySubscription`](https://github.com/Azure/azure-openapi-validator/blob/main/packages/rulesets/src/native/legacyRules/TopLevelResourcesListBySubscription.ts) (`R4017`).
- **TypeSpec rule:** [`resource-missing-list`](https://github.com/Azure/typespec-azure/blob/d0ec0f0542435993d0d303fd37cd3c6b22dc59e9/packages/typespec-azure-resource-manager/src/rules/resource-missing-list.ts).
- **Activation:** Merged in PR [#6258](https://github.com/Azure/typespec-azure/pull/6258) (opt-in / not enabled by default in the shared public ARM ruleset at pinned spec commit `9996ffa6`); explicitly enabled for this standalone coverage report.
- **Implementation:** Tracking issue [#6356](https://github.com/Azure/typespec-azure/issues/6356); implementation PR [#6258](https://github.com/Azure/typespec-azure/pull/6258) targeting `Azure/typespec-azure` `main`.
- **Population scope:** Full eligible public ARM population in `Azure/azure-rest-api-specs` at commit `9996ffa6`. This is a standalone development-build coverage report and does not establish released-package validation or enablement approval.

## Coverage

All **497 / 497** eligible independent ARM TypeSpec projects were assessed in declaration view with **0** compiler or HTTP-analysis errors (**5,034 / 5,034** unique TypeSpec input files SHA-256 verified; 138 data-plane and 17 shared/model-only entrypoints excluded by the pinned entrypoint-role audit). On the Swagger side, **739 / 750** mapped Swagger root documents across **496 / 497** fully paired projects were assessed with explicit AutoRest core `3.10.9` (**456** hash-verified reused receipts + **283** fresh/mid-run verified explicit-core receipts; **0** unrun). **11 / 750** mapped Swagger roots—all in `Microsoft.Network/Network` `2026-05-01` (`applicationGateway.json`, `expressRoute.json`, `loadBalancer.json`, `networkGateway.json`, `networkWatcher.json`, `serviceGateway.json`, `virtualNetwork.json`, `virtualNetworkAppliance.json`, `virtualWan.json`, `vmssNetworkConfiguration.json`, `vmssPublicIpAddress.json`)—timed out after 300s and remain explicitly **unassessed**. An additional **296** Swagger roots without TypeSpec project mappings and **120** supplemental README-default Swagger files (119 path-bearing, 1 no-path) identified outside the 1,046-root inventory remain unassessed selection boundaries. Synthetic violating and compliant controls passed on both sides and are excluded from all counts.

| Evidence | Nested (`R4015`) | Top-level RG (`R4016`) | Top-level Sub (`R4017`) | Total |
| --- | ---: | ---: | ---: | ---: |
| Swagger | 63 | 4 | 13 | 80 |
| TypeSpec | — | — | — | 256 |

Candidate: [`b8aa8389`](https://github.com/Azure/typespec-azure/commit/b8aa8389eabb74165b8dda4a6df1d8b2ae69350c) (merged as [`d0ec0f05`](https://github.com/Azure/typespec-azure/commit/d0ec0f0542435993d0d303fd37cd3c6b22dc59e9)) | Public specs `main`: [`9996ffa6`](https://github.com/Azure/azure-rest-api-specs/commit/9996ffa6a62e665a11e5acb40beee696ab46c5b5) | Population: 497 independent ARM TypeSpec projects / 750 mapped Swagger roots (1,046 total roots).

## Why diagnostic counts differ

| Comparison | Swagger | TypeSpec | Explanation |
|---|---:|---:|---|
| Raw diagnostics | 80 | 256 | Swagger emits per-root-document, per-rule diagnostics (80 raw across 70 unique `(service, model)` keys). TypeSpec emits one diagnostic per missing collection path per resolved resource model in declaration view (256 raw across 190 unique `(service, model)` keys). |
| [Shared case keys](cases.md#shared-cases) | 41 | 41 | Grouped by `(service, model)` where both linters report at least one missing-LIST diagnostic. |
| [Swagger-only cases](cases.md#swagger-only-false-positives) | 29 | 0 | [25 Swagger false positives](cases.md#swagger-only-false-positives); [4 spec authoring](cases.md#swagger-only-spec-authoring) (`#6372`, `#6301`). |
| TypeSpec-only cases | 0 | 149 | [48 platform/policy gaps](cases.md#typespec-only-platform-and-policy-gaps) (`#5886`, `#5875`); [24 spec authoring](cases.md#typespec-only-spec-authoring) (`#6301`, `#6303`, `#6379`); [73 valid/intentional](cases.md#typespec-only-valid-findings); [4 unassessed Network timeouts](cases.md#typespec-only-needs-investigation). |
| Total grouped cases | 70 | 190 | Swagger: 41 + 29 = 70; TypeSpec: 41 + 149 = 190. |
| Raw difference | | | Swagger minus TypeSpec: **80 − 256 = -176**. |

Matching grouped totals do not imply individual diagnostics pair, and shared `(service, model)` keys do not establish operation-level, path-level, or API-version-level parity.

## One-sided cases

Grouping diagnostics by `(service, model)` produces **29 Swagger-only** and **149 TypeSpec-only** cases alongside **41** shared case keys.

| Disposition | Swagger-only | TypeSpec-only |
|---|---:|---:|
| **Swagger false positive** | **[25](cases.md#swagger-only-false-positives)** | 0 |
| &nbsp;&nbsp;↳ Existing collection GET missed by Swagger helper or false RG-scope PUT | [18](cases.md#swagger-only-fp-existing-collection-get) | 0 |
| &nbsp;&nbsp;↳ Non-resource payload, collection wrapper, or PATCH/DELETE-only model not in Bicep | [7](cases.md#swagger-only-fp-non-resource-models) | 0 |
| **TypeSpec rule / resolver issue** | 0 | 0 |
| **TypeSpec platform / policy gap** | 0 | **[48](cases.md#typespec-only-platform-and-policy-gaps)** |
| &nbsp;&nbsp;↳ Collection GET authored as parent action or routed operation ([#5886](https://github.com/Azure/typespec-azure/issues/5886)) | 0 | [41](cases.md#typespec-only-platform-and-policy-gaps-parent-action-gets-5886) |
| &nbsp;&nbsp;↳ Declaration-view vs. version-snapshot linting ([#5875](https://github.com/Azure/typespec-azure/issues/5875)) | 0 | [7](cases.md#typespec-only-platform-and-policy-gaps-versioning-5875) |
| **TypeSpec spec authoring** ([#6300](https://github.com/Azure/typespec-azure/issues/6300)) | **[4](cases.md#swagger-only-spec-authoring)** | **[24](cases.md#typespec-only-spec-authoring)** |
| &nbsp;&nbsp;↳ Unregistered Bicep-confirmed ARM resource (`CustomAzureProxyResource<false>` / `arm-custom-resource-no-key`) ([#6372](https://github.com/Azure/typespec-azure/issues/6372)) | [3](cases.md#swagger-only-spec-authoring-unregistered-bicep-resources-6372) | 0 |
| &nbsp;&nbsp;↳ Non-resource or child sub-route bound to parent model via lifecycle template ([#6301](https://github.com/Azure/typespec-azure/issues/6301), [#6303](https://github.com/Azure/typespec-azure/issues/6303), [#6379](https://github.com/Azure/typespec-azure/issues/6379)) | [1](cases.md#swagger-only-spec-authoring-cross-model-split-6301) | [24](cases.md#typespec-only-spec-authoring-wrong-operation-binding-6301-6303-6379) |
| **Valid finding or intentional difference** | 0 | **[73](cases.md#typespec-only-valid-findings)** |
| &nbsp;&nbsp;↳ Tenant-scoped resource missing LIST (no tenant exception per [#6307](https://github.com/Azure/typespec-azure/issues/6307)) | 0 | [18](cases.md#typespec-only-valid-tenant-scoped) |
| &nbsp;&nbsp;↳ Extension-scoped resource missing LIST at extension path | 0 | [22](cases.md#typespec-only-valid-extension-scoped) |
| &nbsp;&nbsp;↳ Singleton or fixed-segment resource missing LIST | 0 | [18](cases.md#typespec-only-valid-singleton-resources) |
| &nbsp;&nbsp;↳ Missing LIST at exact containing path (Swagger accepts collection GET at a different scope) | 0 | [15](cases.md#typespec-only-valid-exact-path-checks) |
| **Needs investigation** | 0 | **[4](cases.md#typespec-only-needs-investigation)** |
| &nbsp;&nbsp;↳ Unassessed `Microsoft.Network` Swagger counterpart (300s timeout) | 0 | [4](cases.md#typespec-only-needs-investigation) |
| **Total (unique cases)** | **29** | **149** |

*Comparison limit (overlapping, not additional cases):* **14** TypeSpec-only cases have no matching model definition in the selected Swagger version (7 in `#5875`, 2 overlapping with `#5886`/`#6379`, and 5 in older stable Swagger snapshots); version mismatch alone is not proof of a Swagger miss or versioning bug.

## Function-level coverage

| Swagger behavior | TypeSpec outcome and limit |
| --- | --- |
| Require a GET list operation for nested ARM resources (`NestedResourcesMustHaveListOperation`) | **Covered** — Checks every resolved child resource with a service GET or PUT at its parent collection path; requires a registered resource LIST rather than a parent action (`#5886`). |
| Require a resource-group GET list for RG-scoped top-level resources (`TopLevelResourcesListByResourceGroup`) | **Covered** — Requires a GET list at the exact resolved RG collection path; avoids Swagger false positives caused by missing individual GETs or sub-route PUTs. |
| Require a subscription GET list for subscription-scoped top-level resources (`TopLevelResourcesListBySubscription`) | **Covered** — Requires a GET list at the exact resolved subscription collection path; also checks tenant, extension, and singleton scopes not checked by Swagger (`#6307` resolved: no tenant exception). |
| Require any collection GET returning the model anywhere in the spec | **Different** — TypeSpec requires a GET list at the exact containing/parent path of each resolved instance route, rather than accepting a collection GET at a different scope. |
| Skip fixed-segment singletons and non-RG/non-subscription scopes | **Different** — TypeSpec intentionally checks singletons, tenant resources (`#6307`), and extension resources at every resolved scope. |
| Flag legacy/custom models lacking ARM resource registration | **Not covered** — Unregistered Bicep resources opted out via `CustomAzureProxyResource<false>` or `arm-custom-resource-no-key` are skipped until spec authoring is updated (`#6372`). |

## Run settings and evidence

- **Tools:** TypeSpec candidate build `b8aa8389` (declaration view, no-emit, source suppressions kept, 5,034 input files hash-verified); Swagger `autorest@3.8.0` with explicit `@autorest/core@3.10.9`, `@microsoft.azure/openapi-validator@2.2.4`, `@microsoft.azure/openapi-validator-rulesets@2.2.6` (456 hash-verified reused receipts + 283 fresh explicit-core receipts, README suppressions off).
- **Selection:** All 497 independent ARM TypeSpec projects and their 750 mapped latest-version Swagger roots at `Azure/azure-rest-api-specs@9996ffa6` (11 `Microsoft.Network` roots timed out at 300s and remain unassessed).
- **Evidence:** [cases.md](cases.md) (per-case dual pinned GitHub source links; raw receipts, stdout logs, and SHA-256 manifests kept locally).
