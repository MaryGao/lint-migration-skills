# Migration report: `arm-delete-operation-response-codes`

## Scope

- **Swagger rules:** [`DeleteResponseCodes`](https://github.com/Azure/azure-openapi-validator/blob/main/packages/rulesets/src/spectral/functions/delete-response-codes.ts) (Spectral, `RPC-Delete-V1-01` / `RPC-Async-V1-09`), [`DeleteOperationResponses`](https://github.com/Azure/azure-openapi-validator/blob/main/packages/rulesets/src/native/legacyRules/DeleteOperationResponses.ts) (native legacy rule `R4011`, `RPC-Delete-V1-01`).
- **TypeSpec rule:** [`arm-delete-operation-response-codes`](https://github.com/Azure/typespec-azure/blob/d0ec0f0542435993d0d303fd37cd3c6b22dc59e9/packages/typespec-azure-resource-manager/src/rules/arm-delete-response-codes.ts).
- **Activation:** Enabled by default in `@azure-tools/typespec-azure-resource-manager` `all` and `@azure-tools/typespec-azure-rulesets` `resource-manager` rulesets (including at pinned spec commit `9996ffa6`); explicitly enabled for this standalone coverage report.
- **Implementation:** Tracking issue [#6346](https://github.com/Azure/typespec-azure/issues/6346); implementation PR [#298](https://github.com/Azure/typespec-azure/pull/298) targeting `Azure/typespec-azure` `main`.
- **Population scope:** Full eligible public ARM population in `Azure/azure-rest-api-specs` at commit `9996ffa6`. This is a standalone development-build coverage report and does not establish released-package validation or enablement approval.

## Coverage

All **497 / 497** eligible independent ARM TypeSpec projects were assessed in declaration view with **0** compiler or HTTP-analysis errors (138 data-plane and 17 shared/model-only entrypoints excluded by the pinned entrypoint-role audit; **610** `#suppress` directives for `arm-delete-operation-response-codes` are present in TypeSpec sources). On the Swagger side, all **750 / 750** mapped Swagger root documents across **497 / 497** fully paired projects were assessed by reusing hash-verified explicit AutoRest core `3.10.9` receipts from the daily baseline (**0** missing, **0** failures, **0** timeouts, **0** unrun; **958** secondary cross-referenced `DeleteResponseCodes` diagnostics were verified to belong to defining roots within the 750-root inventory and excluded from double-counting). Outside the paired TypeSpec population, **296** Swagger roots without TypeSpec project mappings and **120** supplemental README-default Swagger files (119 path-bearing, 1 no-path) remain unassessed selection boundaries. Synthetic violating and compliant controls passed on both sides and are excluded from all counts.

| Evidence | `DeleteResponseCodes` | `DeleteOperationResponses` | Total |
| --- | ---: | ---: | ---: |
| Swagger | 649 | 81 | 730 |
| TypeSpec | — | — | 0 |

Candidate: [`b8aa8389`](https://github.com/Azure/typespec-azure/commit/b8aa8389eabb74165b8dda4a6df1d8b2ae69350c) (matches [`d0ec0f05`](https://github.com/Azure/typespec-azure/commit/d0ec0f0542435993d0d303fd37cd3c6b22dc59e9) on `arm-delete-response-codes.ts`) | Public specs `main`: [`9996ffa6`](https://github.com/Azure/azure-rest-api-specs/commit/9996ffa6a62e665a11e5acb40beee696ab46c5b5) | Population: 497 independent ARM TypeSpec projects / 750 mapped Swagger roots (1,046 total roots).

## Why diagnostic counts differ

| Comparison | Swagger | TypeSpec | Explanation |
|---|---:|---:|---|
| Raw diagnostics | 730 | 0 | Swagger emits per-root-document, per-rule diagnostics (649 `DeleteResponseCodes` + 81 `DeleteOperationResponses` across 612 unique `(project, normalized path)` keys after excluding 958 secondary cross-referenced findings; 81 sync paths trigger both rules and some LRO paths emit both status-code and `202`-schema errors or span multiple mapped version docs). TypeSpec emits 0 unsuppressed diagnostics because the rule is enabled by default in public specs (572 violating paths carry `#suppress`) and misses 39 unsuppressed cases plus 1 version-snapshot case. |
| Shared case keys | 0 | 0 | Grouped by `(project, normalized HTTP path)` where both linters report at least one DELETE response-code diagnostic. |
| [Swagger-only cases](cases.md#swagger-only-rule-and-resolver-issues) | 612 | 0 | [39 TypeSpec rule/resolver issues](cases.md#swagger-only-rule-and-resolver-issues) (`#6395`, `#5919`, `#6388`); [1 platform/policy gap](cases.md#swagger-only-platform-and-policy-gaps) (`#5875`); [572 source-suppressed valid findings](cases.md#swagger-only-valid-findings). |
| TypeSpec-only cases | 0 | 0 | No unsuppressed TypeSpec-only diagnostics were observed. |
| Total grouped cases | 612 | 0 | Swagger: 0 + 612 = 612; TypeSpec: 0 + 0 = 0. |
| Raw difference | | | Swagger minus TypeSpec: **730 − 0 = +730**. |

Matching grouped totals do not imply individual diagnostics pair, and shared `(project, normalized HTTP path)` keys do not establish operation-level or API-version-level parity.

## One-sided cases

Grouping diagnostics by `(project, normalized HTTP path)` produces **612 Swagger-only** and **0 TypeSpec-only** cases alongside **0** shared case keys.

| Disposition | Swagger-only | TypeSpec-only |
|---|---:|---:|
| **Swagger false positive** | 0 | 0 |
| **TypeSpec rule / resolver issue** | **[39](cases.md#swagger-only-rule-and-resolver-issues)** | 0 |
| &nbsp;&nbsp;↳ Deprecated `getArmResources` misses multi-scope or legacy ARM lifecycle DELETEs found by `resolveArmResources` ([#6395](https://github.com/Azure/typespec-azure/issues/6395)) | [9](cases.md#swagger-only-rule-issues-deprecated-getarmresources-6395) | 0 |
| &nbsp;&nbsp;↳ Non-lifecycle HTTP `DELETE` operations (action-template `@delete`, standalone `@route @delete`, parent-bound `DeleteSync`) skipped ([#6395](https://github.com/Azure/typespec-azure/issues/6395)) | [25](cases.md#swagger-only-rule-issues-non-lifecycle-deletes-6395) | 0 |
| &nbsp;&nbsp;↳ LRO `202` response schema not checked by TypeSpec rule ([#6395](https://github.com/Azure/typespec-azure/issues/6395)) | [2](cases.md#swagger-only-rule-issues-202-response-schema-6395) | 0 |
| &nbsp;&nbsp;↳ `@customAzureResource` models not recognized by resource resolver ([#5919](https://github.com/Azure/typespec-azure/issues/5919)) | [2](cases.md#swagger-only-rule-issues-custom-azure-resource-5919) | 0 |
| &nbsp;&nbsp;↳ Parameterized resource-type DELETE operation omitted by resource resolver ([#6388](https://github.com/Azure/typespec-azure/issues/6388)) | [1](cases.md#swagger-only-rule-issues-parameterized-resource-type-6388) | 0 |
| **TypeSpec platform / policy gap** | **[1](cases.md#swagger-only-platform-and-policy-gaps)** | 0 |
| &nbsp;&nbsp;↳ Declaration-view vs. version-snapshot linting ([#5875](https://github.com/Azure/typespec-azure/issues/5875)) | [1](cases.md#swagger-only-platform-and-policy-gaps) | 0 |
| **TypeSpec spec authoring** ([#6300](https://github.com/Azure/typespec-azure/issues/6300)) | 0 | 0 |
| **Valid finding or intentional difference** | **[572](cases.md#swagger-only-valid-findings)** | 0 |
| &nbsp;&nbsp;↳ Source suppression difference: suppressed in TypeSpec via `#suppress` while Swagger ran with README suppressions off | [572](cases.md#swagger-only-valid-findings) | 0 |
| **Needs investigation** | 0 | 0 |
| **Total (unique cases)** | **612** | **0** |

*Overlap note:* Among the **572** source-suppressed cases, **97** are also missed by deprecated `getArmResources` (found by `resolveArmResources`), **16** are outside `resolveArmResources`, **7** also emit Swagger's LRO `202` response-schema error, and **5** emit Swagger's missing `x-ms-long-running-operation: true` error; each unique `(project, normalized HTTP path)` case is counted once in **Total (unique cases)**.

## Function-level coverage

| Swagger behavior | TypeSpec outcome and limit |
| --- | --- |
| Require synchronous DELETE to return `200`, `204`, and `default` only (`DeleteResponseCodes`, `DeleteOperationResponses`) | **Partial** — Enforced on single lifecycle DELETEs found by `getArmResources`; misses multi-scope/legacy lifecycle DELETEs, action/custom-route HTTP DELETEs, `@customAzureResource`, and parameterized routes (`#6395`, `#5919`, `#6388`). |
| Require long-running DELETE to return `202`, `204`, and `default` only (`DeleteResponseCodes`) | **Partial** — Enforced when LRO metadata is present on a `getArmResources` lifecycle DELETE; misses the same unresolved/non-lifecycle DELETE operations (`#6395`, `#5919`, `#6388`). |
| Forbid a response schema on an LRO DELETE `202` response (`DeleteResponseCodes`) | **Not covered** — TypeSpec checks status codes only and does not reject a `202` response body (`#6395`; unlike sibling `arm-post-operation-response-codes`). |
| Require `x-ms-long-running-operation: true` whenever a DELETE defines a `202` response (`DeleteResponseCodes`) | **Different** — TypeSpec classifies sync vs. LRO from LRO metadata rather than `202` presence; a non-LRO DELETE with `202` fails the sync `200/204/default` check instead. |
| Flag non-empty response requirement on DELETE operations (`DeleteResponseCodes`) | **Covered** — An empty response set fails the exact-set status-code check on checked lifecycle DELETEs. |
| Check every HTTP `DELETE` operation under `paths` and `x-ms-paths` (`DeleteResponseCodes`) | **Not covered** — TypeSpec checks only one `lifecycle.delete` per `getArmResources` resource, skipping `@delete` resource actions and standalone `@route @delete` operations (`#6395`). |

## Run settings and evidence

- **Tools:** TypeSpec candidate build `b8aa8389` (`@typespec/compiler@1.19.0`, `@azure-tools/typespec-azure-resource-manager@0.75.0`, declaration view, no-emit, source suppressions kept); Swagger `autorest@3.8.0` with explicit `@autorest/core@3.10.9`, `@microsoft.azure/openapi-validator@2.2.4`, `@microsoft.azure/openapi-validator-rulesets@2.2.6` (750 hash-verified reused receipts from daily baseline `2026-12-14-9996ffa6`, README suppressions off).
- **Selection:** All 497 independent ARM TypeSpec projects and all 750 mapped latest-version Swagger roots at `Azure/azure-rest-api-specs@9996ffa6` (0 timeouts, 0 unrun).
- **Evidence:** [cases.md](cases.md) (per-case dual pinned GitHub source links; raw receipts, stdout logs, and SHA-256 manifests kept locally).
