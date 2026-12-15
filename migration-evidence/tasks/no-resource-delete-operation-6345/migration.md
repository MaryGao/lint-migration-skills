# Migration report: `no-resource-delete-operation`

## Scope

- Swagger rules: `AllTrackedResourcesMustHaveDelete` ([doc](https://github.com/Azure/azure-openapi-validator/blob/main/docs/all-tracked-resources-must-have-delete.md), [impl](https://github.com/Azure/azure-openapi-validator/blob/main/packages/rulesets/src/native/functions/arm-resource-validation.ts#L34))
- TypeSpec rule: `no-resource-delete-operation` ([doc](https://github.com/Azure/typespec-azure/blob/d0ec0f0542435993d0d303fd37cd3c6b22dc59e9/packages/typespec-azure-resource-manager/src/rules/no-resource-delete-operation.md), [impl](https://github.com/Azure/typespec-azure/blob/d0ec0f0542435993d0d303fd37cd3c6b22dc59e9/packages/typespec-azure-resource-manager/src/rules/no-resource-delete-operation.ts))
- Activation: enabled by default in `@azure-tools/typespec-azure-rulesets/resource-manager` and `@azure-tools/typespec-azure-resource-manager/all` (pre-existing rule; 174 `#suppress` directives exist across the 497 public ARM projects)
- Implementation: pre-existing rule (no implementation PR identified), tracked in [issue #6345](https://github.com/Azure/typespec-azure/issues/6345)
- Population scope: full eligible public ARM TypeSpec population in `Azure/azure-rest-api-specs` `main` (497 independent ARM service projects out of 652 tracked `main.tsp` entrypoints, excluding 138 data-plane and 17 shared/model-only libraries; 735 paired Swagger root documents; 296 unmatched non-TypeSpec Swagger roots remain outside the paired population)

## Coverage

All **497 / 497** selected TypeSpec ARM projects and all **735 / 735** selected Swagger root documents were assessed with **0** compiler errors, **0** timeouts, and **0** unassessed inputs (all 735 Swagger receipts hash-verified and reused from the pinned daily explicit-core `3.10.9` baseline). Synthetic violating and compliant controls passed on both validators and are excluded from all counts.

| Evidence | DELETE diagnostics | Total |
| -------- | -----------------: | ----: |
| Swagger  |                118 |   118 |
| TypeSpec |                  0 |     0 |

Candidate: [`b8aa838`](https://github.com/Azure/typespec-azure/commit/b8aa8389eabb74165b8dda4a6df1d8b2ae69350c) (rule and `resource.ts` identical to [`d0ec0f0`](https://github.com/Azure/typespec-azure/commit/d0ec0f0542435993d0d303fd37cd3c6b22dc59e9); built rule SHA-256 identical to released `0.74.0`). Public specs `main`: [`9996ffa`](https://github.com/Azure/azure-rest-api-specs/commit/9996ffa6a62e665a11e5acb40beee696ab46c5b5). Population: full eligible public ARM inventory (497 projects, 735 paired Swagger roots; 119 additional README-only static-default Swagger roots noted as unassessed selection exceptions outside the latest-version folder policy).

## Why diagnostic counts differ

| Comparison | Swagger | TypeSpec | Explanation |
|---|---:|---:|---|
| Raw diagnostics | 118 | 0 | Swagger reports per root document (+39 raw duplicates: +1 from `sql/SQL` `Advisor` across 2 files and +38 from 4 `Microsoft.Network` models duplicated across 9–15 cross-referencing root files); TypeSpec is already enabled by default in `resource-manager` with 174 `#suppress` directives in source, leaving 0 unsuppressed raw diagnostics. |
| Shared case keys | 0 | 0 | Grouped by project and case-insensitive model name. |
| [Swagger-only cases](cases.md#swagger-only-false-positives) | 79 | 0 | [16 Swagger false positives](cases.md#swagger-only-false-positives); [2 TypeSpec rule issues](cases.md#swagger-only-rule-issues) (`#6392`); [2 platform/policy gaps](cases.md#swagger-only-platform-and-policy-gaps) (`#5875`); [1 spec-authoring miss](cases.md#swagger-only-spec-authoring) (`#6381`); [58 valid/intentional differences](cases.md#swagger-only-valid-findings) (19 suppressed in TypeSpec source, 36 read-only `GET`-only resources without `PUT`, 3 unpaired legacy `Logic` resources); 0 unresolved. |
| TypeSpec-only cases | 0 | 0 | No unsuppressed TypeSpec-only diagnostics. |
| Total grouped cases | 79 | 0 | Swagger: 0 + 79; TypeSpec: 0 + 0. |
| Raw difference | | | Swagger minus TypeSpec: **118 − 0 = +118**. |

Matching grouped totals do not imply individual diagnostics pair, and shared case keys do not establish operation-level or version-level parity.

## One-sided cases

**79 Swagger-only** and **0 TypeSpec-only** grouped cases (grouped by project and case-insensitive model name).

| Disposition | Swagger-only | TypeSpec-only |
|---|---:|---:|
| **Swagger false positive** | **[16](cases.md#swagger-only-false-positives)** | 0 |
| &nbsp;&nbsp;↳ `DELETE` checked on unrelated first operation path (`operations[0]`) | [9](cases.md#delete-checked-on-unrelated-first-operation-path) | 0 |
| &nbsp;&nbsp;↳ Non-resource read-only status, analytics, recommendation, or action payload model | [7](cases.md#non-resource-read-only-status-analytics-recommendation-or-action-payload-models) | 0 |
| **TypeSpec rule / resolver issue** | **[2](cases.md#swagger-only-rule-issues)** | 0 |
| &nbsp;&nbsp;↳ Deprecated `getArmResources` misses `Legacy.ArmOperations` / `Legacy.LegacyOperations` `PUT` ([`#6392`](https://github.com/Azure/typespec-azure/issues/6392)) | [2](cases.md#swagger-only-rule-issues) | 0 |
| **TypeSpec platform / policy gap** | **[2](cases.md#swagger-only-platform-and-policy-gaps)** | 0 |
| &nbsp;&nbsp;↳ Declaration-view vs. version-snapshot linting ([`#5875`](https://github.com/Azure/typespec-azure/issues/5875)) | [2](cases.md#swagger-only-platform-and-policy-gaps) | 0 |
| **TypeSpec spec authoring** ([`#6300`](https://github.com/Azure/typespec-azure/issues/6300)) | **[1](cases.md#swagger-only-spec-authoring)** | 0 |
| &nbsp;&nbsp;↳ Unregistered Bicep-confirmed resource using legacy `extends ProxyResource` ([`#6381`](https://github.com/Azure/typespec-azure/issues/6381)) | [1](cases.md#swagger-only-spec-authoring) | 0 |
| **Valid finding or intentional difference** | **[58](cases.md#swagger-only-valid-findings)** | 0 |
| &nbsp;&nbsp;↳ Suppressed in TypeSpec source (`#suppress`) while Swagger ran with README suppressions off | [19](cases.md#suppressed-in-typespec-source-while-swagger-ran-without-readme-suppressions) | 0 |
| &nbsp;&nbsp;↳ Read-only (`GET`-only) resource without `PUT` intentionally excluded by `no-resource-delete-operation` | [36](cases.md#read-only-resources-without-put-intentionally-excluded-by-typespec) | 0 |
| &nbsp;&nbsp;↳ Unpaired legacy `Logic` (`2019-05-01`) Swagger resources absent from TypeSpec | [3](cases.md#unpaired-legacy-logic-swagger-resources) | 0 |
| **Needs investigation** | 0 | 0 |
| **Total (unique cases)** | **79** | **0** |

## Function-level coverage

| Swagger behavior | TypeSpec outcome and limit |
| ---------------- | -------------------------- |
| Identify tracked resources by `location` property | **Different** — checks all resolved ARM resources (tracked and proxy alike, also covering Swagger's separate `AllProxyResourcesShouldHaveDelete` scope), avoiding Swagger's non-resource response-model false positives, but misses `Legacy.ArmOperations` / `Legacy.LegacyOperations` `PUT` via deprecated `getArmResources` (`#6392`) and unregistered legacy `extends ProxyResource` models (`#6381`). |
| Require a `DELETE` operation on tracked resources even without `PUT` | **Different** — requires `DELETE` only when a resource provides a `createOrUpdate` (`PUT`) lifecycle operation, intentionally excluding read-only `GET`-only resources (missing `PUT` on tracked resources is checked separately by `tracked-resource-required-operations`). |
| Check `DELETE` on the resource's lifecycle path | **Covered** — checks the resource's actual lifecycle `delete` operation rather than Swagger's arbitrary first operation path (`operations[0]`), eliminating all 9 unrelated-path false positives. |
| Exempt `privateEndpointConnectionProxies` paths from `DELETE` | **Not covered** — TypeSpec does not apply a `privateEndpointConnectionProxies` path exemption (no public specs hit this difference in the 497-project population). |

## Run settings and evidence

- **Tools:** TypeSpec compiler `1.19.0` / `@azure-tools/typespec-azure-resource-manager` `0.75.0` (built rule identical to released `0.74.0`, declaration view, no-emit, source suppressions kept); AutoRest `3.8.0` with explicit `@autorest/core` `3.10.9`, `@microsoft.azure/openapi-validator` `2.2.4`, rulesets `2.2.6` (all 735 docs hash-verified and reused from the pinned daily baseline, README suppressions off).
- **Selection:** All 497 independent public ARM TypeSpec projects; per project, all root Swagger JSON files in the latest stable version folder if present, otherwise latest preview (735/735 selected and assessed).
- **Evidence:** [cases.md](cases.md) (per-project receipts, synthetic control logs, and input hashes are kept locally).
