# Migration report: `resource-envelope-schema`

## Scope

- Swagger rules: `RequiredPropertiesMissingInResourceModel` ([doc](https://github.com/Azure/azure-openapi-validator/blob/405e6f094fa8280e05af23327845f6202a8edc65/docs/required-properties-missing-in-resource-model.md), [impl](https://github.com/Azure/azure-openapi-validator/blob/405e6f094fa8280e05af23327845f6202a8edc65/packages/rulesets/src/native/functions/arm-resource-validation.ts#L177)) and `AzureResourceTagsSchema` ([doc](https://github.com/Azure/azure-openapi-validator/blob/405e6f094fa8280e05af23327845f6202a8edc65/docs/azure-resource-tags-schema.md), [impl](https://github.com/Azure/azure-openapi-validator/blob/405e6f094fa8280e05af23327845f6202a8edc65/packages/rulesets/src/native/legacyRules/AzureResourceTagsSchema.ts))
- TypeSpec rule: `resource-envelope-schema`
- Activation: opt-in in the central `resource-manager` ruleset and package `all` ruleset (development build matching merged [PR #6164](https://github.com/Azure/typespec-azure/pull/6164); not released-package enablement approval)
- Implementation: [PR #6164](https://github.com/Azure/typespec-azure/pull/6164), tracked in [issue #6355](https://github.com/Azure/typespec-azure/issues/6355)
- Population scope: full eligible public ARM TypeSpec population in `Azure/azure-rest-api-specs` `main` (497 eligible ARM service projects out of 652 tracked `main.tsp` entrypoints, excluding 138 non-ARM, 2 data-plane, and 15 shared/model-only library entrypoints; 766 unique paired Swagger root documents)

## Coverage

All **497 / 497** selected TypeSpec ARM projects were assessed with 0 compiler errors, 0 ambient diagnostics, and 0 unassessed projects. On the Swagger side, all **766 / 766** selected paired root documents were assessed with 0 failures and 0 unassessed documents (all 766 hash-verified against explicit-core `3.10.9` receipts confirming activation and completion of both `RequiredPropertiesMissingInResourceModel` and `AzureResourceTagsSchema`). Synthetic violating and compliant controls (including virtual-resource exclusion) passed on both validators and are excluded from all counts.

| Evidence | Identity properties | Tags schema | Total |
| -------- | ------------------: | ----------: | ----: |
| Swagger  |                3498 |           0 |  3498 |
| TypeSpec |                  93 |           0 |    93 |

Candidate: [`d0ec0f0`](https://github.com/Azure/typespec-azure/commit/d0ec0f0542435993d0d303fd37cd3c6b22dc59e9) (rule matches merged [PR #6164](https://github.com/Azure/typespec-azure/pull/6164)). Public specs `main`: [`9996ffa`](https://github.com/Azure/azure-rest-api-specs/commit/9996ffa6a62e665a11e5acb40beee696ab46c5b5). Population: full eligible public ARM inventory (497 paired projects, 766 unique paired Swagger roots).

## Why diagnostic counts differ

| Comparison | Swagger | TypeSpec | Explanation |
|---|---:|---:|---|
| Raw diagnostics | 3498 | 93 | Swagger reports once per root document where a flagged model appears (`Microsoft.Network` alone accounts for 2,962 raw findings across multi-file roots for 231 unique models); TypeSpec reports once per registered ARM resource model in declaration view. |
| [Shared case keys](cases.md#shared-cases) | 93 | 93 | Grouped by `(project, model, category)`; all 93 shared cases are `Microsoft.Network/Network` resources with writable `id`. |
| [Swagger-only cases](cases.md#swagger-only-false-positives) | 587 | 0 | 560 Swagger false positives on non-resource models + 27 Bicep-confirmed ARM resources unregistered due to spec authoring. |
| TypeSpec-only cases | 0 | 0 | 0 TypeSpec-only cases across all 497 assessed eligible ARM TypeSpec projects. |
| Total grouped cases | 680 | 93 | Swagger: 93 + 587; TypeSpec: 93 + 0. |
| Raw difference | | | Swagger minus TypeSpec: **3498 − 93 = +3405**. |

Matching grouped totals do not imply individual diagnostics pair, and shared case keys do not establish operation-level or version-level parity.

## One-sided cases

The full eligible public ARM run found **587 Swagger-only** and **0 TypeSpec-only** grouped cases (grouped by `(project, model, category)`).

| Disposition | Swagger-only | TypeSpec-only |
|---|---:|---:|
| **Swagger false positive** | **[560](cases.md#swagger-only-false-positives)** | 0 |
| &nbsp;&nbsp;↳ Collection / list wrappers and provider `Operations` lists (Swagger `getAllResources` includes all GET/list responses) | [388](cases.md#swagger-fp-list-and-operations-wrappers) | 0 |
| &nbsp;&nbsp;↳ Non-resource `GET`/`PUT`/`PATCH` response payloads without a published Bicep ARM resource | [172](cases.md#swagger-fp-non-resource-payloads) | 0 |
| **TypeSpec rule / resolver issue** | 0 | 0 |
| **TypeSpec platform / policy gap** | 0 | 0 |
| **TypeSpec spec authoring** ([#6300](https://github.com/Azure/typespec-azure/issues/6300)) | **[27](cases.md#swagger-only-spec-authoring)** | 0 |
| &nbsp;&nbsp;↳ TrafficManager resources unregistered via `extends TrackedResource/ProxyResource` + `arm-custom-resource-no-key` ([#6372](https://github.com/Azure/typespec-azure/issues/6372)) | [5](cases.md#spec-authoring-6372) | 0 |
| &nbsp;&nbsp;↳ FrontDoor, GuestConfiguration, and SQL resources unregistered via legacy `extends Resource/ProxyResource` ([#6381](https://github.com/Azure/typespec-azure/issues/6381)) | [4](cases.md#spec-authoring-6381) | 0 |
| &nbsp;&nbsp;↳ Network, AppInsights, OffAzure, Compute, Automation, and AppService resources unregistered via legacy `SubResource`/`customAzureResource`/plain-model authoring ([#6390](https://github.com/Azure/typespec-azure/issues/6390)) | [18](cases.md#spec-authoring-6390) | 0 |
| **Valid finding or intentional difference** | 0 | 0 |
| **Needs investigation** | 0 | 0 |
| **Total (unique cases)** | **587** | **0** |

## Function-level coverage

| Swagger behavior | TypeSpec outcome and limit |
| ---------------- | -------------------------- |
| Select ARM resource models for identity checks (`RequiredPropertiesMissingInResourceModel`) | **Different** — TypeSpec checks registered ARM resource models (excluding virtual resource path segments), avoiding 560 Swagger false positives on list wrappers and non-resource responses, but skipping 27 Bicep-confirmed resources that opt out of ARM resource registration in TypeSpec ([#6372](https://github.com/Azure/typespec-azure/issues/6372), [#6381](https://github.com/Azure/typespec-azure/issues/6381), [#6390](https://github.com/Azure/typespec-azure/issues/6390)). |
| Require `name`, `id`, and `type` in resource hierarchy marked read-only (`RequiredPropertiesMissingInResourceModel`) | **Covered** — validates inherited and JSON-encoded top-level `name`, `id`, and `type` properties as read-only across all registered ARM resources (93/93 shared findings matched in `Microsoft.Network`). |
| Skip models referencing ARM `common-types` definitions | **Covered** — standard TypeSpec ARM resource templates (`TrackedResource`, `ProxyResource`, `ExtensionResource`) inherit compliant read-only `name`, `id`, and `type` automatically. |
| Require `tags` on ARM resources to be a string-valued map (`AzureResourceTagsSchema`) | **Covered** — validates `tags` (including nullable wrappers, derived string scalars, and string enums/unions) on registered ARM resources; 0 violations observed on either side across all 497 projects / 766 roots. |
| Check individual versioned Swagger documents | **Different** — TypeSpec runs on declaration view across all versions rather than a single selected Swagger version. |

## Run settings and evidence

- **Tools:** TypeSpec compiler `1.19.0` / `@azure-tools/typespec-azure-resource-manager` `0.75.0` (declaration view, no-emit, source suppressions kept); AutoRest `3.8.0` with explicit `@autorest/core` `3.10.9`, `@microsoft.azure/openapi-validator` `2.2.4`, rulesets `2.2.6` (all 766 hash-verified reused receipts, README suppressions off).
- **Selection:** All 497 eligible public ARM TypeSpec projects; per project, path-bearing OAS 2.0 root documents from the latest stable standard version folder (or latest preview if no stable exists), resolved via containing directory and `tspconfig.yaml` emitter outputs (766 unique roots).
- **Evidence:** [cases.md](cases.md) (per-project receipts, synthetic control logs, and input hashes are kept locally).
