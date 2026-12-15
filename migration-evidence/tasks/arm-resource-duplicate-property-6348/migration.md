# Migration report: `arm-resource-duplicate-property`

## Scope

- Swagger rules: `ArmResourcePropertiesBag` ([doc](https://github.com/Azure/azure-openapi-validator/blob/main/docs/arm-resource-properties-bag.md), [impl](https://github.com/Azure/azure-openapi-validator/blob/main/packages/rulesets/src/native/functions/arm-resource-validation.ts#L67))
- TypeSpec rule: `arm-resource-duplicate-property`
- Activation: enabled in the central `resource-manager` ruleset and package `all` ruleset (pre-existing rule; built artifact matches released `0.74.0` and `d0ec0f0`)
- Implementation: pre-existing rule, tracked in [issue #6348](https://github.com/Azure/typespec-azure/issues/6348)
- Population scope: full eligible public ARM TypeSpec population in `Azure/azure-rest-api-specs` `main` (497 independent ARM service projects out of 652 tracked `main.tsp` entrypoints, excluding 138 data-plane and 17 shared/model-only libraries; 735 paired Swagger root documents; 296 unmatched non-TypeSpec Swagger roots remain outside the paired population)

## Coverage

All **497 / 497** selected TypeSpec ARM projects and all **735 / 735** selected Swagger root documents were assessed with **0** compiler errors, **0** timeouts, and **0** unassessed inputs (all 735 Swagger results reused from the hash-verified daily explicit-core `3.10.9` baseline). Synthetic violating and compliant controls passed on both validators and are excluded from all counts.

| Evidence | Core envelope (`id`/`name`/`type`) | Optional envelope (`sku`/`etag`/`zones`/`identity`/`location`/`tags`) | Total |
| -------- | ----------------------------------: | ---------------------------------------------------------------------: | ----: |
| Swagger  |                                 141 |                                                                     78 |   219 |
| TypeSpec |                                   0 |                                                                      0 |     0 |

Candidate: [`b8aa838`](https://github.com/Azure/typespec-azure/commit/b8aa8389eabb74165b8dda4a6df1d8b2ae69350c) (rule identical to [`d0ec0f0`](https://github.com/Azure/typespec-azure/commit/d0ec0f0542435993d0d303fd37cd3c6b22dc59e9) and released `0.74.0`). Public specs `main`: [`9996ffa`](https://github.com/Azure/azure-rest-api-specs/commit/9996ffa6a62e665a11e5acb40beee696ab46c5b5). Population: full eligible public ARM inventory (497 projects, 735 paired Swagger roots; 119 additional README-only static-default Swagger roots noted as unassessed selection exceptions outside the latest-version folder policy).

## Why diagnostic counts differ

| Comparison | Swagger | TypeSpec | Explanation |
|---|---:|---:|---|
| Raw diagnostics | 219 | 0 | Swagger reports per root document (+99 raw duplicates across cross-referencing root files: +92 in `Microsoft.Network/Network`, +6 in `Microsoft.ApiManagement/ApiManagement`, +1 in `Microsoft.DevCenter/DevCenter`); TypeSpec reports 0 unsuppressed diagnostics because the rule is already enforced in `resource-manager` CI (101 `#suppress` directives across 37 projects). |
| Shared case keys | 0 | 0 | Grouped by project, case-insensitive model name, and case-insensitive property name. |
| [Swagger-only cases](cases.md#swagger-only-false-positives) | 120 | 0 | [2 Swagger false positives](cases.md#swagger-only-false-positives); [38 rule gaps](cases.md#swagger-only-rule-issues) (`#6398`); [2 spec-authoring misses](cases.md#swagger-only-spec-authoring) (`#6381`); [78 valid/intentional](cases.md#swagger-only-valid-findings) ([71 TypeSpec `#suppress`ed](cases.md#explicitly-suppressed-in-typespec-source), [7 unpaired legacy Swagger](cases.md#unpaired-legacy-swagger-surfaces-absent-from-typespec)); 0 unresolved. |
| TypeSpec-only cases | 0 | 0 | No unsuppressed TypeSpec-only diagnostics. |
| Total grouped cases | 120 | 0 | Swagger: 0 + 120; TypeSpec: 0 + 0. |
| Raw difference | | | Swagger minus TypeSpec: **219 − 0 = +219**. |

Matching grouped totals do not imply individual diagnostics pair, and shared case keys do not establish operation-level or version-level parity.

## One-sided cases

**120 Swagger-only** and **0 TypeSpec-only** grouped cases (grouped by project, case-insensitive model name, and case-insensitive property name).

| Disposition | Swagger-only | TypeSpec-only |
|---|---:|---:|
| **Swagger false positive** | **[2](cases.md#swagger-only-false-positives)** | 0 |
| &nbsp;&nbsp;↳ Non-resource read-only analytics report action response (`LatencyScorecard`) | [2](cases.md#swagger-only-false-positives) | 0 |
| **TypeSpec rule / resolver issue** | **[38](cases.md#swagger-only-rule-issues)** | 0 |
| &nbsp;&nbsp;↳ Rule checks only declared envelope properties, missing reserved ARM top-level names (`sku`, `etag`, `zones`, `identity`) in `properties` ([`#6398`](https://github.com/Azure/typespec-azure/issues/6398)) | [38](cases.md#swagger-only-rule-issues) | 0 |
| **TypeSpec platform / policy gap** | 0 | 0 |
| **TypeSpec spec authoring** ([`#6300`](https://github.com/Azure/typespec-azure/issues/6300)) | **[2](cases.md#swagger-only-spec-authoring)** | 0 |
| &nbsp;&nbsp;↳ Unregistered Bicep-confirmed ARM resources using legacy `extends ProxyResource`/`SubResource` ([`#6381`](https://github.com/Azure/typespec-azure/issues/6381)) | [2](cases.md#swagger-only-spec-authoring) | 0 |
| **Valid finding or intentional difference** | **[78](cases.md#swagger-only-valid-findings)** | 0 |
| &nbsp;&nbsp;↳ Explicitly suppressed in TypeSpec source (`#suppress`); Swagger baseline ran with README suppressions off | [71](cases.md#explicitly-suppressed-in-typespec-source) | 0 |
| &nbsp;&nbsp;↳ Unpaired legacy Swagger surfaces absent from TypeSpec (`Logic` `2019-05-01`, `Migrate/AssessmentProjects` `2024-01-15`) | [7](cases.md#unpaired-legacy-swagger-surfaces-absent-from-typespec) | 0 |
| **Needs investigation** | 0 | 0 |
| **Total (unique cases)** | **120** | **0** |

## Function-level coverage

| Swagger behavior | TypeSpec outcome and limit |
| ---------------- | -------------------------- |
| Identify tracked and proxy ARM resources | **Different** — checks registered ARM resource models in TypeSpec, avoiding Swagger false positives on read-only action responses (`FrontDoor/LatencyScorecard`), while skipping unregistered legacy `extends` resources (`#6381`). |
| Forbid core envelope properties (`id`, `name`, `type`) inside `properties` | **Covered** — flags any core envelope property repeated in a registered ARM resource's `properties` model; all 71 existing public violations are explicitly `#suppress`ed in TypeSpec source. |
| Forbid optional/reserved ARM top-level names (`sku`, `etag`, `zones`, `identity`, `location`, `tags`, `plan`, `kind`, `managedBy`, `systemData`, `extendedLocation`) inside `properties` | **Partial** — TypeSpec flags these only when actually declared on the resource envelope, missing 38 resources that place `sku`, `etag`, `zones`, or `identity` in `properties` without declaring them at top level (`#6398`); on proxy resources, TypeSpec checks all declared envelope properties whereas [Swagger](https://github.com/Azure/azure-openapi-validator/blob/main/packages/rulesets/src/native/functions/arm-resource-validation.ts#L85-L94) checks only 5 fixed names. |
| Match property names case-insensitively | **Different** — Swagger matches property names case-insensitively while TypeSpec matches exact property names; 0 case-mismatch misses were observed in the 497-project population. |
| Recurse into nested `properties.properties` bags | **Not covered** — Swagger traverses nested `properties` sub-objects recursively while TypeSpec checks only the top-level `properties` model (though TypeSpec also flags a nested `properties` field itself); 0 depth > 2 findings occurred in Swagger. |

## Run settings and evidence

- **Tools:** TypeSpec compiler `1.19.0` / `@azure-tools/typespec-azure-resource-manager` `0.75.0` (rule identical to `0.74.0`; declaration view, no-emit, source `#suppress` kept); AutoRest `3.8.0` with explicit `@autorest/core` `3.10.9`, `@microsoft.azure/openapi-validator` `2.2.4`, rulesets `2.2.6` (735/735 reused from hash-verified daily baseline, README suppressions off).
- **Selection:** All 497 independent public ARM TypeSpec projects; per project, all root Swagger JSON files in the latest stable version folder if present, otherwise latest preview (735/735 selected and assessed).
- **Evidence:** [cases.md](cases.md) (per-project receipts, synthetic control logs, and input hashes are kept locally).
