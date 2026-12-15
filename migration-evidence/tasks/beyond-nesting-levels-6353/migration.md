# Migration report: `beyond-nesting-levels`

## Scope

- Swagger rules: `TrackedResourceBeyondsThirdLevel` ([doc](https://github.com/Azure/azure-openapi-validator/blob/main/docs/tracked-resource-beyond-thrid-level.md), [impl](https://github.com/Azure/azure-openapi-validator/blob/main/packages/rulesets/src/native/functions/arm-resource-validation.ts#L19))
- TypeSpec rule: `beyond-nesting-levels`
- Activation: enabled by default in the central `resource-manager` ruleset and package `all` ruleset (pre-existing rule; built artifact identical across released `@azure-tools/typespec-azure-resource-manager` `0.74.0` and candidate `0.75.0`)
- Implementation: pre-existing rule ([source](https://github.com/Azure/typespec-azure/blob/d0ec0f0542435993d0d303fd37cd3c6b22dc59e9/packages/typespec-azure-resource-manager/src/rules/beyond-nesting-levels.ts)), tracked in [issue #6353](https://github.com/Azure/typespec-azure/issues/6353)
- Population scope: full eligible public ARM TypeSpec population in `Azure/azure-rest-api-specs` `main` (497 independent ARM service projects out of 652 tracked `main.tsp` entrypoints, excluding 138 data-plane and 17 shared/model-only libraries; 735 paired Swagger root documents; 296 unmatched non-TypeSpec Swagger roots remain outside the paired population)

## Coverage

All **497 / 497** selected TypeSpec ARM projects and all **735 / 735** selected Swagger root documents were assessed with **0** compiler errors, **0** timeouts, and **0** unassessed inputs (all 735 Swagger results reused from the hash-verified daily explicit-core `3.10.9` baseline). Synthetic violating and compliant controls passed on both validators and are excluded from all counts.

| Evidence | Nesting diagnostics | Total |
| -------- | ------------------: | ----: |
| Swagger  |                  38 |    38 |
| TypeSpec |                   0 |     0 |

Candidate: [`b8aa838`](https://github.com/Azure/typespec-azure/commit/b8aa8389eabb74165b8dda4a6df1d8b2ae69350c) (rule identical to [`d0ec0f0`](https://github.com/Azure/typespec-azure/commit/d0ec0f0542435993d0d303fd37cd3c6b22dc59e9) and released `0.74.0`). Public specs `main`: [`9996ffa`](https://github.com/Azure/azure-rest-api-specs/commit/9996ffa6a62e665a11e5acb40beee696ab46c5b5). Population: full eligible public ARM inventory (497 projects, 735 paired Swagger roots; 119 additional README-only static-default Swagger roots noted as unassessed selection exceptions outside the latest-version folder policy).

## Why diagnostic counts differ

| Comparison | Swagger | TypeSpec | Explanation |
|---|---:|---:|---|
| Raw diagnostics | 38 | 0 | Swagger reports per root document (+14 raw duplicates from `Microsoft.Network` `PublicIPAddress` reported 15 times across 9 cross-referencing root files); TypeSpec reports 0 unsuppressed diagnostics because 6 deep tracked resources carry source `#suppress` directives. |
| Shared case keys | 0 | 0 | Grouped by project and case-insensitive model name; no unsuppressed case fired on both sides. |
| [Swagger-only cases](cases.md#swagger-only-false-positives) | 24 | 0 | [12 Swagger false positives](cases.md#swagger-only-false-positives); [4 TypeSpec rule misses](cases.md#swagger-only-rule-issues) ([`#6391`](https://github.com/Azure/typespec-azure/issues/6391)); [8 valid/intentional differences](cases.md#swagger-only-valid-findings) ([6 TypeSpec source suppressions](cases.md#suppressed-in-typespec-source), [2 unpaired legacy `Logic` resources](cases.md#unpaired-legacy-logic-swagger-resources)); 0 unresolved. |
| TypeSpec-only cases | 0 | 0 | 0 TypeSpec-only cases across all 497 assessed eligible ARM TypeSpec projects. |
| Total grouped cases | 24 | 0 | Swagger: 0 + 24; TypeSpec: 0 + 0. |
| Raw difference | | | Swagger minus TypeSpec: **38 − 0 = +38**. |

Matching grouped totals do not imply individual diagnostics pair, and shared case keys do not establish operation-level or version-level parity.

## One-sided cases

**24 Swagger-only** and **0 TypeSpec-only** grouped cases (grouped by project and case-insensitive model name).

| Disposition | Swagger-only | TypeSpec-only |
|---|---:|---:|
| **Swagger false positive** | **[12](cases.md#swagger-only-false-positives)** | 0 |
| &nbsp;&nbsp;↳ `ProxyResource` with `location` and no `tags` misclassified as tracked | [10](cases.md#proxy-resources-with-location-and-no-tags) | 0 |
| &nbsp;&nbsp;↳ 1- to 3-level resource flagged on non-lifecycle or cross-RP read-only `GET` sub-route | [2](cases.md#shallow-resources-flagged-on-non-lifecycle-or-cross-rp-sub-routes) | 0 |
| **TypeSpec rule / resolver issue** | **[4](cases.md#swagger-only-rule-issues)** | 0 |
| &nbsp;&nbsp;↳ Rule checks only parent-resource links, missing deep `LegacyOperations` / custom routes ([`#6391`](https://github.com/Azure/typespec-azure/issues/6391)) | [4](cases.md#swagger-only-rule-issues) | 0 |
| **TypeSpec platform / policy gap** | 0 | 0 |
| **TypeSpec spec authoring** ([`#6300`](https://github.com/Azure/typespec-azure/issues/6300)) | 0 | 0 |
| **Valid finding or intentional difference** | **[8](cases.md#swagger-only-valid-findings)** | 0 |
| &nbsp;&nbsp;↳ Suppressed in TypeSpec source via `#suppress` (Swagger run with README suppressions off) | [6](cases.md#suppressed-in-typespec-source) | 0 |
| &nbsp;&nbsp;↳ Unpaired legacy `Logic` (`2019-05-01`) Swagger resources absent from TypeSpec | [2](cases.md#unpaired-legacy-logic-swagger-resources) | 0 |
| **Needs investigation** | 0 | 0 |
| **Total (unique cases)** | **24** | **0** |

Separately, 2 additional deep tracked models in TypeSpec (`RecoveryServicesBackup` `RecoveryPointResource` and `AppService` `RequestHistory`) carry source `#suppress` directives and are not flagged by Swagger; 55 projects contain 735 deep HTTP routes overall (mostly proxy resources and non-lifecycle actions).

## Function-level coverage

| Swagger behavior | TypeSpec outcome and limit |
| ---------------- | -------------------------- |
| Identify tracked resources to check | **Different** — checks models inheriting `TrackedResource` or ARM resources with both `location` and `tags`, avoiding Swagger's false positives on `ProxyResource` models that have only `location` (10 cases). |
| Flag tracked resources nested beyond 3 levels under a provider | **Partial** — walks parent-resource declarations up to 4 levels (catching all 6 suppressed deep tracked resources), but misses 4 tracked resources whose 4th+ level comes from manual or legacy routes instead of parent links (`#6391`), while avoiding Swagger's false positives on shallow resources returned by deep non-lifecycle or cross-RP `GET` sub-routes (2 cases). |
| Restrict provider namespace regex to `Microsoft.*` | **Different** — TypeSpec checks any ARM provider namespace via parent-resource chains rather than matching a `Microsoft.\w+` URL regex. |
| Honor source vs. README suppressions | **Different** — TypeSpec honors inline `#suppress` directives (6 matching cases suppressed in source), whereas the Swagger baseline ran with README suppressions disabled. |

## Run settings and evidence

- **Tools:** TypeSpec compiler `1.19.0` / `@azure-tools/typespec-azure-resource-manager` `0.75.0` (built rule identical to released `0.74.0`; declaration view, no-emit, source suppressions kept); AutoRest `3.8.0` with explicit `@autorest/core` `3.10.9`, `@microsoft.azure/openapi-validator` `2.2.4`, rulesets `2.2.6` (all 735 docs reused from hash-verified daily baseline, README suppressions off).
- **Selection:** All 497 independent public ARM TypeSpec projects; per project, all root Swagger JSON files in the latest stable version folder if present, otherwise latest preview (735/735 selected and assessed).
- **Evidence:** [cases.md](cases.md) (per-project receipts, synthetic control logs, and input hashes are kept locally).
