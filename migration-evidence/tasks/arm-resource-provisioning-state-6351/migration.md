# Migration report: `arm-resource-provisioning-state`

## Scope

- **Swagger rules:** [`ProvisioningStateMustBeReadOnly`](https://github.com/Azure/azure-openapi-validator/blob/main/packages/rulesets/src/spectral/functions/provisioning-state-must-be-read-only.ts) (`RPC-Async-V1-16`), [`ProvisioningStateValidation`](https://github.com/Azure/azure-openapi-validator/blob/main/packages/rulesets/src/spectral/functions/provisioning-state.ts) (`RPC-Async-V1-03`).
- **TypeSpec rule:** [`arm-resource-provisioning-state`](https://github.com/Azure/typespec-azure/blob/d0ec0f0542435993d0d303fd37cd3c6b22dc59e9/packages/typespec-azure-resource-manager/src/rules/arm-resource-provisioning-state-rule.ts).
- **Activation:** Already enabled by default in `@azure-tools/typespec-azure-resource-manager` (`all`) and `@azure-tools/typespec-azure-rulesets` (`resource-manager`) at released `0.74.0` (identical rule artifact to `d0ec0f05`); source `#suppress` directives are active in `azure-rest-api-specs`.
- **Implementation:** Tracking issue [#6351](https://github.com/Azure/typespec-azure/issues/6351) (pre-existing rule; standalone coverage gap report).
- **Population scope:** Full eligible public ARM population in `Azure/azure-rest-api-specs` at commit `9996ffa6`.

## Coverage

All **497 / 497** eligible independent ARM TypeSpec projects were assessed in declaration view with **0** compiler errors (138 data-plane and 17 shared/model-only entrypoints excluded by the pinned entrypoint-role audit). On the Swagger side, all **750 / 750** mapped Swagger root documents across **497 / 497** paired projects were reused after verifying input SHA-256 hashes, explicit AutoRest core `3.10.9`, and Spectral/native plugin completion (**0** failures, **0** timeouts, **0** unrun; **3,840** secondary cross-referenced root duplicates from `Microsoft.Network` and `Microsoft.HDInsight` were recovered and deduplicated against their directly scanned roots, and **52** shared non-root definition diagnostics in `Microsoft.ApiManagement` and `Microsoft.DataMigration` were deterministically recovered). Outside the paired TypeSpec population, **296** Swagger roots without TypeSpec project mappings and **120** supplemental README-default Swagger files (119 path-bearing, 1 no-path) remain unassessed selection boundaries. Synthetic violating and compliant controls passed on both sides and are excluded from all counts.

| Evidence | Read-only (`ProvisioningStateMustBeReadOnly`) | Terminal states (`ProvisioningStateValidation`) | Total |
| --- | ---: | ---: | ---: |
| Swagger | 1721 | 70 | 1791 |
| TypeSpec | 0 | 0 | 0 |

Candidate: `@azure-tools/typespec-azure-resource-manager@0.74.0` (same rule artifact as [`d0ec0f05`](https://github.com/Azure/typespec-azure/commit/d0ec0f0542435993d0d303fd37cd3c6b22dc59e9)) | Public specs `main`: [`9996ffa6`](https://github.com/Azure/azure-rest-api-specs/commit/9996ffa6a62e665a11e5acb40beee696ab46c5b5) | Population: 497 independent ARM TypeSpec projects / 750 mapped Swagger roots (1,046 total roots).

## Why diagnostic counts differ

| Comparison | Swagger | TypeSpec | Explanation |
|---|---:|---:|---|
| Raw diagnostics | 1791 | 0 | Swagger emits `ProvisioningStateMustBeReadOnly` per operation response schema (1,721 raw across 454 unique response models after deduplicating 3,840 secondary root findings) and `ProvisioningStateValidation` per scanned definition (70 raw across 21 unique definitions, including 50 scans of shared `ApiManagement` `definitions.json`). TypeSpec emits 0 active diagnostics because the rule is already enabled in CI and legacy violations carry explicit `#suppress` directives in `.tsp` source. |
| Shared case keys | 0 | 0 | Grouped by `(service, target, check)`; 0 active TypeSpec diagnostics means 0 active shared keys (62 real violations are caught by TypeSpec and explicitly suppressed in `.tsp`). |
| [Swagger-only cases](cases.md#swagger-only-false-positives) | 475 | 0 | [398 Swagger false positives](cases.md#swagger-only-false-positives); [12 platform/policy gaps](cases.md#swagger-only-platform-policy-gaps) (`#5875`); [3 spec authoring](cases.md#swagger-only-spec-authoring) (`#6379`); [62 valid/suppressed](cases.md#swagger-only-valid-findings). |
| TypeSpec-only cases | 0 | 0 | No active TypeSpec-only diagnostics. |
| Total grouped cases | 475 | 0 | Swagger: 0 + 475 = 475; TypeSpec: 0 + 0 = 0. |
| Raw difference | | | Swagger minus TypeSpec: **1791 − 0 = +1791**. |

Matching grouped totals do not imply individual diagnostics pair, and shared keys do not establish operation-level or API-version-level parity.

## One-sided cases

Grouping diagnostics by `(service, target, check)` produces **475 Swagger-only** and **0 TypeSpec-only** cases alongside **0** shared case keys.

| Disposition | Swagger-only | TypeSpec-only |
|---|---:|---:|
| **Swagger false positive** | **[398](cases.md#swagger-only-false-positives)** | 0 |
| &nbsp;&nbsp;↳ `$ref` sibling `readOnly: true` dropped by Spectral OAS2 resolution | [394](cases.md#swagger-only-fp-ref-sibling-readonly) | 0 |
| &nbsp;&nbsp;↳ Non-resource request payload, nested sub-object enum, or status-polling model | [4](cases.md#swagger-only-fp-non-resource-targets) | 0 |
| **TypeSpec rule / resolver issue** | 0 | 0 |
| **TypeSpec platform / policy gap** | **[12](cases.md#swagger-only-platform-policy-gaps)** | 0 |
| &nbsp;&nbsp;↳ Declaration-view vs. version-snapshot linting ([#5875](https://github.com/Azure/typespec-azure/issues/5875)) | [12](cases.md#swagger-only-platform-policy-gaps) | 0 |
| **TypeSpec spec authoring** ([#6300](https://github.com/Azure/typespec-azure/issues/6300)) | **[3](cases.md#swagger-only-spec-authoring)** | 0 |
| &nbsp;&nbsp;↳ Child resource bound to parent model via lifecycle template leaving child models unregistered ([#6379](https://github.com/Azure/typespec-azure/issues/6379)) | [3](cases.md#swagger-only-spec-authoring) | 0 |
| **Valid finding or intentional difference** | **[62](cases.md#swagger-only-valid-findings)** | 0 |
| &nbsp;&nbsp;↳ Already caught by TypeSpec and explicitly `#suppress`ed in `.tsp` source (Swagger README suppressions off): missing `readOnly` | [45](cases.md#swagger-only-valid-suppressed-readonly) | 0 |
| &nbsp;&nbsp;↳ Already caught by TypeSpec and explicitly `#suppress`ed in `.tsp` source (Swagger README suppressions off): missing terminal states | [17](cases.md#swagger-only-valid-suppressed-terminal-states) | 0 |
| **Needs investigation** | 0 | 0 |
| **Total (unique cases)** | **475** | **0** |

*Comparison limit (overlapping, not additional cases):* **16** Swagger-only cases compare an older selected Swagger version against a newer TypeSpec declaration view (the 12 cases in `#5875` plus 4 suppressed cases in `Microsoft.DataMigration` and `Microsoft.Subscription` where the violation still exists and is `#suppress`ed in TypeSpec); version mismatch alone is not proof of a Swagger miss or versioning bug.

## Function-level coverage

| Swagger behavior | TypeSpec outcome and limit |
| --- | --- |
| Require `properties.provisioningState` to be read-only (`ProvisioningStateMustBeReadOnly`) | **Covered** — Checks read-only visibility on `properties.provisioningState` for every registered ARM resource model once in declaration view, avoiding Swagger's 394 `$ref`-sibling `readOnly: true` false positives and per-operation raw multiplicity. |
| Require terminal enum values `Succeeded`, `Failed`, and `Canceled` (`ProvisioningStateValidation`) | **Covered** — Checks that `properties.provisioningState` on every registered ARM resource is an enum or string-literal union containing `Succeeded`, `Failed`, and `Canceled` (case-sensitive member check vs. Swagger's case-insensitive enum value check). |
| Flag `provisioningState` on non-resource payloads or nested sub-objects | **Different** — TypeSpec intentionally checks only registered ARM resource models' top-level `properties.provisioningState`, skipping non-resource request bodies, nested sub-objects, and GET-only status-polling records. |
| Require `provisioningState` presence and optionality on ARM resources | **Different** — TypeSpec additionally requires `provisioningState` to exist and be optional on every registered ARM resource's `properties` model (beyond the two mapped Swagger rules). |
| Flag legacy child resources unregistered due to parent-bound lifecycle templates | **Not covered** — Plain child models whose PUT/GET operations are authored on a parent resource (e.g., `Automation` `SourceControlSyncJob`) are skipped until spec authoring registers them as ARM resources (`#6379`). |

## Run settings and evidence

- **Tools:** TypeSpec `@typespec/compiler@1.18.0` with released `@azure-tools/typespec-azure-resource-manager@0.74.0` (declaration view, no-emit, source `#suppress` kept); Swagger `autorest@3.8.0` with explicit `@autorest/core@3.10.9`, `@microsoft.azure/openapi-validator@2.2.4`, `@microsoft.azure/openapi-validator-rulesets@2.2.6` (reused from verified daily baseline at `9996ffa6`, README suppressions off).
- **Selection:** All 497 independent ARM TypeSpec projects and all 750 mapped latest-version Swagger roots at `Azure/azure-rest-api-specs@9996ffa6` (0 timeouts, 0 unrun).
- **Evidence:** [cases.md](cases.md) (per-case dual pinned GitHub source links; raw receipts, stdout logs, and SHA-256 manifests kept locally).
