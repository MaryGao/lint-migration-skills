# Migration report: `arm-resource-name-pattern`

## Scope

- **Swagger rules:** [`ResourceNameRestriction`](https://github.com/Azure/azure-openapi-validator/blob/55717c46eebaa1e25b403510c9f131f3aaa395e9/packages/rulesets/src/spectral/functions/resource-name-restriction.ts) ([docs](https://github.com/Azure/azure-openapi-validator/blob/55717c46eebaa1e25b403510c9f131f3aaa395e9/docs/resource-name-restriction.md))
- **TypeSpec rule:** `arm-resource-name-pattern` ([implementation](https://github.com/Azure/typespec-azure/blob/d0ec0f0542435993d0d303fd37cd3c6b22dc59e9/packages/typespec-azure-resource-manager/src/rules/arm-resource-name-pattern.ts), [docs](https://github.com/Azure/typespec-azure/blob/d0ec0f0542435993d0d303fd37cd3c6b22dc59e9/packages/typespec-azure-resource-manager/src/rules/arm-resource-name-pattern.md))
- **Activation:** Enabled by default in `@azure-tools/typespec-azure-rulesets/resource-manager` and `@azure-tools/typespec-azure-resource-manager/all` (released in `0.74.0`).
- **Implementation:** [Azure/typespec-azure#359](https://github.com/Azure/typespec-azure/pull/359) | Coverage tracking: [Azure/typespec-azure#6350](https://github.com/Azure/typespec-azure/issues/6350)
- **Population scope:** Full eligible public ARM TypeSpec population in `Azure/azure-rest-api-specs` `main` (`497` independent ARM projects and `735` paired Swagger root documents; `296` unmatched non-TypeSpec Swagger roots and `120` supplemental README selection exceptions remain outside the paired set).

## Coverage

All `497 / 497` eligible public ARM TypeSpec projects and `735 / 735` paired Swagger root documents were assessed (`0` unassessed paired projects or documents). `1` TypeSpec project (`Microsoft.AzureResilienceManagement`) reported a compiler feature-flag error (`union-extends-disabled`) in declaration view and had `0` Swagger findings. Swagger results were `100%` reused from the pinned daily `@autorest/core@3.10.9` baseline after verifying SHA-256 hashes of every input document and `stdout.jsonl` plus `ResourceNameRestriction` activation and `spectralPluginFunc` completion. Synthetic violating and compliant controls passed on both sides and are excluded from service counts.

| Evidence | Resource name pattern | Total |
| -------- | --------------------: | ----: |
| Swagger  |                  8242 |  8242 |
| TypeSpec |                     0 |     0 |

Candidate: `@azure-tools/typespec-azure-resource-manager@0.74.0` (built rule byte-identical to [`d0ec0f05`](https://github.com/Azure/typespec-azure/commit/d0ec0f0542435993d0d303fd37cd3c6b22dc59e9)) | Public specs `main`: [`9996ffa6`](https://github.com/Azure/azure-rest-api-specs/commit/9996ffa6a62e665a11e5acb40beee696ab46c5b5) | Population: `497` independent ARM projects / `735` paired Swagger root documents.

## Why diagnostic counts differ

| Comparison | Swagger | TypeSpec | Explanation |
|---|---:|---:|---|
| Raw diagnostics | 8242 | 0 | Swagger fires once per OpenAPI path occurrence of an unpatterned `*Name` path parameter across `298` documents (e.g., `4,628` raw diagnostics in `Microsoft.Network` alone); TypeSpec checks each resource model's `name` property once in declaration view. |
| Shared case keys | 0 | 0 | Grouped by `(project, parameterName)`. |
| [Swagger-only cases](cases.md#swagger-only-false-positives) | 647 | 0 | `647` unique `(project, parameterName)` cases reported only by Swagger across `134` projects. |
| TypeSpec-only cases | 0 | 0 | No TypeSpec-only diagnostics observed (rule is enabled in `resource-manager`, so existing violations in public `main` are either suppressed via `#suppress` or missed by the rule gaps below). |
| Total grouped cases | 647 | 0 | Swagger: 647; TypeSpec: 0. |
| Raw difference | | | Swagger minus TypeSpec: **8242 − 0 = +8242**. |

Matching grouped totals do not imply individual diagnostics pair, and shared case keys do not establish operation-level or version-level parity.

## One-sided cases

There are **647 Swagger-only** and **0 TypeSpec-only** grouped cases, keyed by `(project, parameterName)`.

| Disposition | Swagger-only | TypeSpec-only |
|---|---:|---:|
| **Swagger false positive** | **[29](cases.md#swagger-only-false-positives)** | 0 |
| &nbsp;&nbsp;↳ Non-resource or system path parameter ending in `Name` (e.g. `locationName`, `groupName`, action/read-only segments) | [29](cases.md#swagger-only-false-positives) | 0 |
| **TypeSpec rule / resolver issue** | **[495](cases.md#swagger-only-rule-issues)** | 0 |
| &nbsp;&nbsp;↳ Empty `@pattern("")` via `ResourceNameParameter<..., NamePattern = "">` bypasses `hasPattern()` ([#6393](https://github.com/Azure/typespec-azure/issues/6393)) | [426](cases.md#swagger-only-empty-pattern-bypass) | 0 |
| &nbsp;&nbsp;↳ Inline operation-level `@path` resource-name parameters not inspected by `getArmResources()` model check ([#6394](https://github.com/Azure/typespec-azure/issues/6394)) | [64](cases.md#swagger-only-inline-path-parameters) | 0 |
| &nbsp;&nbsp;↳ Library `PrivateLinkResourceParameter` lacks `@pattern` and target in `node_modules` is skipped ([#6394](https://github.com/Azure/typespec-azure/issues/6394)) | [5](cases.md#swagger-only-library-privatelink-parameter) | 0 |
| **TypeSpec platform / policy gap** | **[20](cases.md#swagger-only-platform-policy-gaps)** | 0 |
| &nbsp;&nbsp;↳ Declaration-view vs. version-snapshot linting: unpaired legacy Swagger version or sibling Swagger doc ([#5875](https://github.com/Azure/typespec-azure/issues/5875)) | [20](cases.md#swagger-only-platform-policy-gaps) | 0 |
| **TypeSpec spec authoring** ([#6300](https://github.com/Azure/typespec-azure/issues/6300)) | **[18](cases.md#swagger-only-spec-authoring)** | 0 |
| &nbsp;&nbsp;↳ Bicep-confirmed ARM resources unregistered via legacy `SubResource`/`customAzureResource`/plain-model authoring ([#6390](https://github.com/Azure/typespec-azure/issues/6390)) | [11](cases.md#swagger-only-spec-authoring) | 0 |
| &nbsp;&nbsp;↳ Bicep-confirmed ARM resources unregistered via legacy `extends Resource`/`ProxyResource` ([#6381](https://github.com/Azure/typespec-azure/issues/6381)) | [4](cases.md#swagger-only-spec-authoring) | 0 |
| &nbsp;&nbsp;↳ Bicep-confirmed ARM resources unregistered via `CustomAzureProxyResource<false>` ([#6372](https://github.com/Azure/typespec-azure/issues/6372)) | [2](cases.md#swagger-only-spec-authoring) | 0 |
| &nbsp;&nbsp;↳ Child resource PUT bound to parent `Vault` instead of a child resource model ([#6301](https://github.com/Azure/typespec-azure/issues/6301)) | [1](cases.md#swagger-only-spec-authoring) | 0 |
| **Valid finding or intentional difference** | **[85](cases.md#swagger-only-valid-findings)** | 0 |
| &nbsp;&nbsp;↳ Explicitly suppressed via `#suppress` in TypeSpec source while Swagger baseline runs without README suppressions | [85](cases.md#swagger-only-valid-findings) | 0 |
| **Needs investigation** | 0 | 0 |
| **Total (unique cases)** | **647** | **0** |

## Function-level coverage

| Swagger behavior | TypeSpec outcome and limit |
| ---------------- | -------------------------- |
| Flags path parameters matching `/^\w+Name+$/` that lack `pattern` and `enum` | **Partial** — TypeSpec checks the `name` property on ARM resource models for `@pattern`, avoiding non-resource `*Name` false positives, but misses empty `@pattern("")` ([#6393](https://github.com/Azure/typespec-azure/issues/6393)), inline operation `@path` resource-name parameters ([#6394](https://github.com/Azure/typespec-azure/issues/6394)), and `PrivateLinkResourceParameter` targets in `node_modules` ([#6394](https://github.com/Azure/typespec-azure/issues/6394)). |
| Exempts path parameters defined with `enum` | **Different** — TypeSpec does not exempt union/enum `name` properties automatically; it only checks `@pattern` on the property or its scalar type. |
| Exempts 4 hardcoded system parameters (`resourceGroupName`, `privateEndpointConnectionName`, `managementGroupName`, `networkSecurityPerimeterConfigurationName`) | **Covered** — TypeSpec inspects resource model `name` properties rather than raw path-parameter names, so system scope parameters are naturally excluded without a hardcoded allowlist. |
| Reports once per path occurrence across all operations | **Different** — TypeSpec reports once per resource model declaration in declaration view, avoiding per-path multiplicity. |

## Run settings and evidence

- **Tools:** TypeSpec `@typespec/compiler@1.18.0` + `@azure-tools/typespec-azure-resource-manager@0.74.0` (declaration view, `noEmit: true`, source `#suppress` directives preserved); Swagger `autorest@3.8.0` / `@autorest/core@3.10.9` / `@microsoft.azure/openapi-validator@2.2.4` / `rulesets@2.2.6` (reused from pinned daily baseline at `9996ffa6`, README suppressions off).
- **Selection:** Full eligible public ARM population (`497` independent ARM TypeSpec projects; per project, all root Swagger JSON files in the latest stable version folder if present, else latest preview — `735` paired Swagger documents).
- **Evidence:** Per-case pinned source links and breakdown in [cases.md](cases.md) (raw receipts, controls, and probe JSON kept in local validation storage).
