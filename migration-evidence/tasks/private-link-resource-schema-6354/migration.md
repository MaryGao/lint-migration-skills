# Migration report: `private-link-resource-schema`

## One-sided cases

The full eligible public ARM run found **0 Swagger-only** and **0 TypeSpec-only** grouped cases (grouped by service, normalized route path, and private-link kind). All 4 findings in both linters match on the same 4 grouped cases (2 private endpoint connection collection GETs and 2 private link resource collection GETs); **0** cases remain unresolved.

| Disposition | Swagger-only | TypeSpec-only |
|---|---:|---:|
| Swagger false positive | 0 | 0 |
| TypeSpec rule / resolver issue | 0 | 0 |
| TypeSpec platform / policy gap | 0 | 0 |
| TypeSpec spec authoring | 0 | 0 |
| Valid finding or intentional difference | 0 | 0 |
| Needs investigation | 0 | 0 |
| **Total (unique cases)** | **0** | **0** |

- **Swagger-only:** None across the 766 assessed paired Swagger documents.
- **TypeSpec-only:** None across the 497 assessed eligible ARM TypeSpec projects.

Separately, declaration-view TypeSpec includes 6 compliant private-link GET routes across 2 projects (`chaos` removed in `2026-11-01`; `hardwaresecuritymodules` added in `2025-12-01-preview` after the selected `2025-03-31` stable Swagger), and 10 compliant matching TypeSpec GETs across 6 projects are outside resolved ARM resource ownership (documented in [cases.md](cases.md#selection-boundaries-and-route-differences)). These are selection boundaries, not one-sided diagnostic cases, and do not prove operation-level or version-level parity.

## Scope

- Swagger rules: `PrivateEndpointResourceSchemaValidation` ([doc](https://github.com/Azure/azure-openapi-validator/blob/405e6f094fa8280e05af23327845f6202a8edc65/docs/private-endpoint-resource-schema-validation.md), [impl](https://github.com/Azure/azure-openapi-validator/blob/405e6f094fa8280e05af23327845f6202a8edc65/packages/rulesets/src/native/legacyRules/PrivateEndpointResourceSchemaValidation.ts))
- TypeSpec rule: `private-link-resource-schema`
- Activation: opt-in in the central `resource-manager` ruleset and package `all` ruleset (development build matching merged [PR #6165](https://github.com/Azure/typespec-azure/pull/6165); not released-package enablement approval)
- Implementation: [PR #6165](https://github.com/Azure/typespec-azure/pull/6165), tracked in [issue #6354](https://github.com/Azure/typespec-azure/issues/6354)
- Population scope: full eligible public ARM TypeSpec population in `Azure/azure-rest-api-specs` `main` (497 eligible ARM service projects out of 652 tracked `main.tsp` entrypoints, excluding 138 non-ARM, 2 data-plane, and 15 shared/model-only library entrypoints; 766 unique paired Swagger root documents, of which 73 contain matching private-link GET routes; 1,116 unmatched standard-version and 6 non-standard-variant Swagger documents with private-link GET routes remain outside the paired TypeSpec population)

## Coverage

All **497 / 497** selected TypeSpec ARM projects were assessed with 0 compiler errors, 0 ambient diagnostics, and 0 unassessed projects. On the Swagger side, all **766 / 766** selected paired root documents were assessed with 0 failures and 0 unassessed documents (700 hash-verified reused explicit-core `3.10.9` receipts + 66 fresh explicit-core `3.10.9` runs). Synthetic violating and compliant controls passed on both validators and are excluded from all counts.

| Evidence | Connection GETs | Link resource GETs | Total |
| -------- | --------------: | -----------------: | ----: |
| Swagger  |               2 |                  2 |     4 |
| TypeSpec |               2 |                  2 |     4 |

Candidate: [`d0ec0f0`](https://github.com/Azure/typespec-azure/commit/d0ec0f0542435993d0d303fd37cd3c6b22dc59e9) (rule matches merged [PR #6165](https://github.com/Azure/typespec-azure/pull/6165)). Public specs `main`: [`9996ffa`](https://github.com/Azure/azure-rest-api-specs/commit/9996ffa6a62e665a11e5acb40beee696ab46c5b5). Population: full eligible public ARM inventory (497 paired projects, 766 unique paired Swagger roots).

## Why diagnostic counts differ

| Comparison | Swagger | TypeSpec | Explanation |
|---|---:|---:|---|
| Raw diagnostics | 4 | 4 | Both linters report 1 diagnostic per violating GET operation (no raw-to-grouped multiplicity across the 4 findings). |
| [Shared case keys](cases.md#shared-cases) | 4 | 4 | Grouped by service, normalized route path, and private-link kind (`connection` or `link`). |
| Swagger-only cases | 0 | 0 | 0 Swagger-only cases across all 766 assessed paired Swagger documents. |
| TypeSpec-only cases | 0 | 0 | 0 TypeSpec-only cases across all 497 assessed eligible ARM TypeSpec projects. |
| Total grouped cases | 4 | 4 | Swagger: 4 + 0; TypeSpec: 4 + 0. |
| Raw difference | | | Swagger minus TypeSpec: **4 − 4 = 0**. |

Matching grouped totals do not imply individual diagnostics pair, and shared case keys do not establish operation-level or version-level parity.

## Function-level coverage

| Swagger behavior | TypeSpec outcome and limit |
| ---------------- | -------------------------- |
| Match `GET` paths ending in `/privateEndpointConnections` or `/privateEndpointConnections/{param}` | **Partial** — checks matching `GET` routes on resolved ARM resources, but skips operations not owned by a resolved resource (10 compliant matching `GET`s observed across 6 projects). |
| Match `GET` paths ending in `/privateLinkResources` | **Partial** — checks matching collection `GET` routes on resolved ARM resources with the same resolved-resource ownership boundary; individual `/privateLinkResources/{name}` `GET`s are not checked by either linter. |
| Require `properties.privateEndpoint` and `properties.privateLinkServiceConnectionState` on connection `200` responses (and `value` array wrapper on collection routes) | **Covered** — validates inherited and JSON-encoded response properties on `200` (and status ranges containing `200`), unwrapping nullable types and checking all union variants. |
| Require `value` array items with `properties.groupId`, `properties.requiredMembers`, and `properties.requiredZoneNames` on private-link resource collection `200` responses | **Covered** — matches executable Swagger behavior (flags missing `value`, missing `properties` envelope, or missing required fields, without checking nested field types). |
| Check individual versioned Swagger documents | **Different** — TypeSpec runs on declaration view across all versions rather than a single selected Swagger version (`chaos` and `hardwaresecuritymodules` show compliant version-specific route differences). |

## Run settings and evidence

- **Tools:** TypeSpec compiler `1.19.0` / `@azure-tools/typespec-azure-resource-manager` `0.75.0` (declaration view, no-emit, source suppressions kept); AutoRest `3.8.0` with explicit `@autorest/core` `3.10.9`, `@microsoft.azure/openapi-validator` `2.2.4`, rulesets `2.2.6` (700 hash-verified reused + 66 fresh runs, README suppressions off).
- **Selection:** All 497 eligible public ARM TypeSpec projects; per project, path-bearing OAS 2.0 root documents from the latest stable standard version folder (or latest preview if no stable exists), resolved via containing directory and `tspconfig.yaml` emitter outputs (766 unique roots).
- **Evidence:** [cases.md](cases.md) (per-project receipts, synthetic control logs, and input hashes are kept locally).
