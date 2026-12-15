# Migration report: `arm-put-operation-response-codes`

## Scope

- Swagger rules: `PutResponseCodes` ([doc](https://github.com/Azure/azure-openapi-validator/blob/main/docs/put-response-codes.md), [impl](https://github.com/Azure/azure-openapi-validator/blob/main/packages/rulesets/src/spectral/functions/put-response-codes.ts))
- TypeSpec rule: `arm-put-operation-response-codes`
- Activation: enabled in `@azure-tools/typespec-azure-rulesets/resource-manager` (active in `Azure/azure-rest-api-specs` `main` via `@azure-tools/typespec-azure-rulesets-original/resource-manager`)
- Implementation: [PR #369](https://github.com/Azure/typespec-azure/pull/369), tracked in [issue #6347](https://github.com/Azure/typespec-azure/issues/6347)
- Population scope: full eligible public ARM TypeSpec population in `Azure/azure-rest-api-specs` `main` (497 independent ARM service projects out of 652 tracked `main.tsp` entrypoints, excluding 138 data-plane and 17 shared/model-only libraries; 735 paired Swagger root documents; 296 unmatched non-TypeSpec Swagger roots remain outside the paired population)

## Coverage

All **497 / 497** selected TypeSpec ARM projects and all **735 / 735** selected Swagger root documents were assessed with **0** compiler errors, **0** timeouts, and **0** unassessed inputs (all 735 Swagger root documents reused from the hash-verified `2026-12-14-9996ffa6` daily Swagger baseline after verifying input SHA-256 and `PutResponseCodes` activation/completion). Synthetic violating and compliant controls passed on both validators and are excluded from all counts.

| Evidence | Response-code diagnostics | Async-flag diagnostics | Total |
| -------- | ------------------------: | ---------------------: | ----: |
| Swagger  |                       663 |                      0 |   663 |
| TypeSpec |                         0 |                      0 |     0 |

Candidate: released `@azure-tools/typespec-azure-resource-manager@0.74.0` (built rule byte-identical to [`d0ec0f0`](https://github.com/Azure/typespec-azure/commit/d0ec0f0542435993d0d303fd37cd3c6b22dc59e9)). Public specs `main`: [`9996ffa`](https://github.com/Azure/azure-rest-api-specs/commit/9996ffa6a62e665a11e5acb40beee696ab46c5b5). Population: full eligible public ARM inventory (497 projects, 735 paired Swagger roots; 119 additional README-only static-default Swagger roots noted as unassessed selection exceptions outside the latest-version folder policy).

## Why diagnostic counts differ

| Comparison | Swagger | TypeSpec | Explanation |
|---|---:|---:|---|
| Raw diagnostics | 663 | 0 | Swagger reports per root document (+79 raw duplicates across cross-referencing root files: +73 in `Microsoft.Network/Network` and +6 in `Microsoft.HDInsight/HDInsight`); TypeSpec ran with source `#suppress` kept (the rule is already active in `azure-rest-api-specs` CI), while Swagger ran with README suppressions off. |
| Shared case keys | 0 | 0 | Grouped by project and parameter-normalized HTTP `PUT` path. |
| [Swagger-only cases](cases.md#swagger-only-rule-issues) | 584 | 0 | [17 unsuppressed TypeSpec rule misses](cases.md#swagger-only-rule-issues) ([`#6397`](https://github.com/Azure/typespec-azure/issues/6397)); [567 source-suppressed TypeSpec findings](cases.md#swagger-only-valid-findings) ([393 checked by `getArmResources`](cases.md#suppressed-and-checked-by-getarmresources), [174 also silently skipped by deprecated `getArmResources`](cases.md#suppressed-and-skipped-by-getarmresources)); 0 unresolved. |
| TypeSpec-only cases | 0 | 0 | None (all 609 violating TypeSpec `PUT` operations in the independent HTTP inventory are either suppressed or skipped by `getArmResources`). |
| Total grouped cases | 584 | 0 | Swagger: 0 + 584; TypeSpec: 0 + 0. |
| Raw difference | | | Swagger minus TypeSpec: **663 − 0 = +663**. |

Matching grouped totals do not imply individual diagnostics pair, and shared case keys do not establish operation-level or version-level parity.

## One-sided cases

**584 Swagger-only** and **0 TypeSpec-only** grouped cases (grouped by project and parameter-normalized HTTP `PUT` path).

| Disposition | Swagger-only | TypeSpec-only |
|---|---:|---:|
| **Swagger false positive** | 0 | 0 |
| **TypeSpec rule / resolver issue** | **[17](cases.md#swagger-only-rule-issues)** | 0 |
| &nbsp;&nbsp;↳ Deprecated `getArmResources` misclassifies `LegacyOperations` / multi-path `PUT`s into `lists` ([`#6397`](https://github.com/Azure/typespec-azure/issues/6397)) | [4](cases.md#getarmresources-misclassified-as-lists) | 0 |
| &nbsp;&nbsp;↳ Non-resource / `providerOperations` `PUT`s skipped outside `getArmResources` ([`#6397`](https://github.com/Azure/typespec-azure/issues/6397)) | [12](cases.md#non-resource-provideroperations-puts) | 0 |
| &nbsp;&nbsp;↳ `@put` operation authored with `ArmResourceRead` skipped by `getArmResources` slot filter ([`#6397`](https://github.com/Azure/typespec-azure/issues/6397)) | [1](cases.md#put-authored-with-armresourceread) | 0 |
| **TypeSpec platform / policy gap** | 0 | 0 |
| **TypeSpec spec authoring** ([`#6300`](https://github.com/Azure/typespec-azure/issues/6300)) | 0 | 0 |
| **Valid finding or intentional difference** | **[567](cases.md#swagger-only-valid-findings)** | 0 |
| &nbsp;&nbsp;↳ Suppressed in TypeSpec source (`#suppress`) while Swagger ran with README suppressions off (checked by `getArmResources`) | [393](cases.md#suppressed-and-checked-by-getarmresources) | 0 |
| &nbsp;&nbsp;↳ Suppressed in TypeSpec source (`#suppress`) and also latently skipped by deprecated `getArmResources` ([`#6397`](https://github.com/Azure/typespec-azure/issues/6397)) | [174](cases.md#suppressed-and-skipped-by-getarmresources) | 0 |
| **Needs investigation** | 0 | 0 |
| **Total (unique cases)** | **584** | **0** |

Every one of the 584 Swagger-only cases exists and violates `{200, 201, *}` in TypeSpec; 17 are live unsuppressed misses in CI today, and 174 of the 567 source-suppressed cases are latent misses that `arm-put-operation-response-codes` would still fail to report if `#suppress` were removed.

## Function-level coverage

| Swagger behavior | TypeSpec outcome and limit |
| ---------------- | -------------------------- |
| Check all HTTP `PUT` operations in `paths` and `x-ms-paths` | **Partial** — only checks `PUT` operations placed by deprecated `getArmResources` into `createOrUpdate`, `update`, or `actions`, missing 17 unsuppressed `PUT`s (and 174 source-suppressed `PUT`s) in `lists`, `providerOperations`, `lifecycle.read`, or unregistered models ([`#6397`](https://github.com/Azure/typespec-azure/issues/6397)). |
| Require exact `200`, `201`, and `default` response codes (non-empty, no extras) | **Covered** — for every `PUT` operation that reaches the rule, checks that response status codes equal the exact set `{200, 201, *}` (matching Swagger's non-empty and exact-set checks). |
| Reject async `PUT` with `x-ms-long-running-operation-options` but without `x-ms-long-running-operation: true` | **Not covered** — Swagger-extension check only (0 occurrences across all 735 public ARM Swagger roots); TypeSpec LRO templates emit both extensions together when configured. |

## Run settings and evidence

- **Tools:** TypeSpec compiler `1.18.0` / `@azure-tools/typespec-azure-resource-manager` `0.74.0` (declaration view, no-emit, source suppressions kept); AutoRest `3.8.0` with explicit `@autorest/core` `3.10.9`, `@microsoft.azure/openapi-validator` `2.2.4`, rulesets `2.2.6` (all 735 docs reused from hash-verified `2026-12-14-9996ffa6` baseline, README suppressions off).
- **Selection:** All 497 independent public ARM TypeSpec projects; per project, all root Swagger JSON files in the latest stable version folder if present, otherwise latest preview (735/735 selected and assessed).
- **Evidence:** [cases.md](cases.md) (per-project receipts, synthetic control logs, and input hashes are kept locally).
