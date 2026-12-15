# Migration report: `arm-resource-path-segment-invalid-chars`

## Scope

- **Swagger rules:** [`PathResourceTypeNameCamelCase`](https://github.com/Azure/azure-openapi-validator/blob/55717c46eebaa1e25b403510c9f131f3aaa395e9/packages/rulesets/src/native/legacyRules/PathResourceTypeNameCamelCase.ts) (native legacy rule `R3021`, [docs](https://github.com/Azure/azure-openapi-validator/blob/55717c46eebaa1e25b403510c9f131f3aaa395e9/docs/path-resource-type-name-camel-case.md))
- **TypeSpec rule:** [`arm-resource-path-segment-invalid-chars`](https://github.com/Azure/typespec-azure/blob/d0ec0f0542435993d0d303fd37cd3c6b22dc59e9/packages/typespec-azure-resource-manager/src/rules/arm-resource-path-invalid-chars.ts) ([docs](https://github.com/Azure/typespec-azure/blob/d0ec0f0542435993d0d303fd37cd3c6b22dc59e9/packages/typespec-azure-resource-manager/src/rules/arm-resource-path-segment-invalid-chars.md))
- **Activation:** Enabled by default in `@azure-tools/typespec-azure-rulesets/resource-manager` and `@azure-tools/typespec-azure-resource-manager/all`
- **Tracking:** [Azure/typespec-azure#6352](https://github.com/Azure/typespec-azure/issues/6352) (pre-existing rule; standalone full-population coverage report)
- **Population scope:** Full eligible public ARM TypeSpec population (`497` independent ARM projects paired with `766` path-bearing OAS2 Swagger root documents; `155` ineligible entrypoints excluded: `138` non-ARM, `15` shared/common libraries, `2` data-plane paths)

## Coverage

All `497/497` eligible public ARM TypeSpec projects compiled and were assessed in declaration view with `0` compiler errors (`0` ambient non-target diagnostics; `10,451` distinct HTTP paths inventoried). All `766/766` paired Swagger root documents were assessed (`0` unassessed, `0` failed) by reusing hash-verified `@autorest/core@3.10.9` baseline receipts after confirming input SHA-256 hashes, `PathResourceTypeNameCamelCase` selection, and both native and Spectral plugin completion markers. Rule activation was independently verified with violating and compliant synthetic controls on both validators (excluded from service counts).

| Evidence | Path segment casing / chars | Total |
| -------- | --------------------------: | ----: |
| Swagger  | 244 | 244 |
| TypeSpec | 0 | 0 |

Candidate: [`typespec-azure@d0ec0f05`](https://github.com/Azure/typespec-azure/commit/d0ec0f0542435993d0d303fd37cd3c6b22dc59e9) (`@azure-tools/typespec-azure-resource-manager@0.75.0`, `@typespec/compiler@1.19.0`) | Public specs `main`: [`azure-rest-api-specs@9996ffa6`](https://github.com/Azure/azure-rest-api-specs/commit/9996ffa6a62e665a11e5acb40beee696ab46c5b5) | Population: full eligible public ARM inventory (`497` projects, `766` paired Swagger docs).

## Why diagnostic counts differ

| Comparison | Swagger | TypeSpec | Explanation |
|---|---:|---:|---|
| Raw diagnostics | 244 | 0 | Swagger reports once per path per OAS2 document (`Microsoft.Network` repeats 15 paths across 11–17 feature documents, turning 75 unique paths into 244 raw diagnostics). TypeSpec checks resource models in declaration view and emitted 0 findings. |
| Shared case keys | 0 | 0 | Grouping key: `(project, path)`. No path was reported by both validators. |
| [Swagger-only cases](cases.md#swagger-only-false-positives) | 75 | 0 | Reported only by Swagger across 9 services: [1 Swagger false positive](cases.md#swagger-only-false-positives) and [74 TypeSpec rule issues](cases.md#swagger-only-rule-issues). |
| TypeSpec-only cases | 0 | 0 | TypeSpec emitted 0 findings across all 497 assessed projects. |
| Total grouped cases | 75 | 0 | Swagger: 0 + 75 = 75; TypeSpec: 0 + 0 = 0. |
| Raw difference | | | Swagger minus TypeSpec: **244 − 0 = +244**. |

Matching grouped totals do not imply individual diagnostics pair, and shared case keys do not establish operation-level or version-level parity.

## One-sided cases

There are **75 Swagger-only** and **0 TypeSpec-only** grouped cases keyed by `(project, path)` (all 75 paths exist verbatim in TypeSpec declaration view; 0 are suppressed with `#suppress`).

| Disposition | Swagger-only | TypeSpec-only |
|---|---:|---:|
| **Swagger false positive** | **[1](cases.md#swagger-only-false-positives)** | 0 |
| &nbsp;&nbsp;↳ Path parameter placeholder `{VirtualWANName}` parsed as a resource type segment | [1](cases.md#swagger-only-false-positives) | 0 |
| **TypeSpec rule / resolver issue** | **[74](cases.md#swagger-only-rule-issues)** | 0 |
| &nbsp;&nbsp;↳ Diagnostics dropped when `@segment` is spread via `ResourceNameParameter` ([#6396](https://github.com/Azure/typespec-azure/issues/6396)) | [24](cases.md#typespec-rule-issue-resourcenameparameter-spread-dropped) | 0 |
| &nbsp;&nbsp;↳ Legacy `isResource(model)` check skips `@genericResourceInternal` and `@customAzureResource` models ([#6396](https://github.com/Azure/typespec-azure/issues/6396), [#5919](https://github.com/Azure/typespec-azure/issues/5919)) | [25](cases.md#typespec-rule-issue-custom-and-generic-resource-models-skipped) | 0 |
| &nbsp;&nbsp;↳ Model-only `name` `@segment` check misses operation-level `@route`, `@action`, `LegacyOperations`, and `@singleton` segments ([#6396](https://github.com/Azure/typespec-azure/issues/6396)) | [25](cases.md#typespec-rule-issue-operation-level-and-singleton-segments-unchecked) | 0 |
| **TypeSpec platform / policy gap** | 0 | 0 |
| **TypeSpec spec authoring** ([#6300](https://github.com/Azure/typespec-azure/issues/6300)) | 0 | 0 |
| **Valid finding or intentional difference** | 0 | 0 |
| **Needs investigation** | 0 | 0 |
| **Total (unique cases)** | **75** | **0** |

*Note:* Two `iothub` paths (`IotHubKeys` and `IotHubStats`) combine both the `ResourceNameParameter` spread drop on `IotHubs` and an unchecked operation-level segment; each path is counted once under the `ResourceNameParameter` sub-row above. An independent scan of all 10,451 TypeSpec declaration-view paths found only 3 additional non-camelCase paths outside the paired Swagger roots (2 `eventgrid` parameterized `{perimeterGuid}.{associationName}` paths and 1 preview-only `postgresql` `dbAgents/Default` singleton).

## Function-level coverage

| Swagger behavior | TypeSpec outcome and limit |
| --- | --- |
| Require resource type path segments to start with a lowercase letter and use camelCase | **Partial** — checks explicit `@segment` on a standard resource model's `name` property, but silently drops findings when `@segment` comes from `ResourceNameParameter` and skips `@customAzureResource` / `@genericResourceInternal` models ([#6396](https://github.com/Azure/typespec-azure/issues/6396)). |
| Reject invalid characters such as `/` or `_` inside a resource path segment | **Partial** — rejects invalid characters on explicit user-authored `@segment` on `name`, but drops findings for `ResourceNameParameter` spreads (including the rule's own documentation example) and ignores `@route`/`@action` segments. |
| Strip a single leading `/` separator before validating a segment | **Different** — TypeSpec strips one leading `/` before checking; Swagger splits paths on `/` automatically. |
| Reject hyphens (`-`) in path segments (Swagger splits on non-word chars) | **Different** — TypeSpec explicitly allows dashes (`-`) in resource path segments; no public ARM spec hit this difference. |
| Exclude provider namespaces after `providers/` from camelCase checks | **Covered** — TypeSpec validates only resource path segments, never provider namespaces. |
| Check path parameter names inside `{...}` placeholders | **Different** — Swagger's word regex inadvertently checks `{parameterName}` placeholders (causing the `{VirtualWANName}` false positive); TypeSpec handles key/parameter names in a separate rule (`arm-resource-key-invalid-chars`). |
| Check static path segments authored on operations (`@route`, `@action`, `LegacyOperations` parameter `@segment`, `@singleton`) | **Not covered** — TypeSpec only inspects `name` properties on standard resource models and never validates resolved HTTP operation paths ([#6396](https://github.com/Azure/typespec-azure/issues/6396)). |

## Run settings and evidence

- **Tools:** `@typespec/compiler@1.19.0` and `@azure-tools/typespec-azure-resource-manager@0.75.0` at [`d0ec0f05`](https://github.com/Azure/typespec-azure/commit/d0ec0f0542435993d0d303fd37cd3c6b22dc59e9) (declaration view, no-emit, source `#suppress` kept); Swagger `autorest@3.8.0`, `@autorest/core@3.10.9`, `@microsoft.azure/openapi-validator@2.2.4`, and `@microsoft.azure/openapi-validator-rulesets@2.2.6` reused from hash-verified daily baseline receipts at [`9996ffa6`](https://github.com/Azure/azure-rest-api-specs/commit/9996ffa6a62e665a11e5acb40beee696ab46c5b5) with README suppressions off.
- **Selection:** Full eligible public ARM TypeSpec population (`497` projects); paired Swagger roots select the latest stable standard version folder (or latest preview when no stable exists), resolved via containing directory and `tspconfig.yaml` emitter paths (`766` path-bearing OAS2 root documents).
- **Evidence:** Per-case pinned TypeSpec and Swagger source links are in [cases.md](cases.md); raw logs, control receipts, and per-project receipts are retained in local validation storage.
