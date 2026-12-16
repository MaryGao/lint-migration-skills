# Migration report: `use-standard-resource-path`

## Scope

- **Swagger rules:** [`PathContainsResourceType`](https://github.com/Azure/azure-openapi-validator/blob/main/docs/path-contains-resource-type.md), [`PathForNestedResource`](https://github.com/Azure/azure-openapi-validator/blob/main/docs/path-for-nested-resource.md), [`PathForTrackedResourceTypes`](https://github.com/Azure/azure-openapi-validator/blob/main/docs/path-for-tracked-resource-types.md), [`PathResourceProviderNamePascalCase`](https://github.com/Azure/azure-openapi-validator/blob/main/docs/path-resource-provider-name-pascal-case.md), [`PathResourceProviderMatchNamespace`](https://github.com/Azure/azure-openapi-validator/blob/main/docs/path-resource-provider-match-namespace.md)
- **TypeSpec rule:** `use-standard-resource-path`
- **Activation:** Opt-in in `@azure-tools/typespec-azure-resource-manager` (not yet enabled in public `azure-rest-api-specs`)
- **Implementation:** [Azure/typespec-azure#6163](https://github.com/Azure/typespec-azure/pull/6163); coverage report tracking [Azure/typespec-azure#6358](https://github.com/Azure/typespec-azure/issues/6358) (under [Azure/typespec-azure#6344](https://github.com/Azure/typespec-azure/issues/6344))
- **Population scope:** Full eligible public ARM TypeSpec population (**497** independent ARM projects paired to **766** OAS2 root Swagger documents)

## Coverage

All **497 / 497** eligible public ARM TypeSpec projects compiled and were assessed with **0** compiler errors and **0** ambient diagnostics (**0** unassessed). All **766 / 766** paired Swagger root documents were assessed (**0** unassessed) by reusing hash-verified explicit `@autorest/core@3.10.9` receipts with both native (`openapiValidatorPluginFunc`) and Spectral (`spectralPluginFunc`) plugins completed. Synthetic violating and compliant controls for all 5 mapped rules passed separately and are excluded from service counts.

| Evidence | Resource type | Nested path | Tracked scope | Provider case | Provider namespace | Total |
| -------- | ------------: | ----------: | ------------: | ------------: | -----------------: | ----: |
| Swagger  | 32 | 134 | 98 | 504 | 135 | 903 |
| TypeSpec | 15 | 4 | 93 | 41 | 27 | 180 |

Candidate: [`d0ec0f0`](https://github.com/Azure/typespec-azure/blob/d0ec0f0542435993d0d303fd37cd3c6b22dc59e9/packages/typespec-azure-resource-manager/src/rules/use-standard-resource-path.ts) · Public specs `main`: [`9996ffa`](https://github.com/Azure/azure-rest-api-specs/commit/9996ffa6a62e665a11e5acb40beee696ab46c5b5) · Population: 497 eligible ARM projects / 766 paired Swagger docs (pinned in local `manifest.json`).

## Why diagnostic counts differ

| Comparison | Swagger | TypeSpec | Explanation |
|---|---:|---:|---|
| Raw diagnostics | 903 | 180 | Swagger reports per-path (and per-method for `GET`/`PUT` in `PathForTrackedResourceTypes`) across 766 versioned files (including multi-file services like `Network`), producing 903 raw diagnostics across 589 grouped cases. TypeSpec reports per-operation in declaration view (and once per namespace for `providerNamespaceCase`), producing 180 raw diagnostics across 102 grouped cases. |
| [Shared case keys](cases.md#shared-cases) | 93 | 93 | Grouped by `(project, normalizedPath, category)` across all 5 mapped checks (5 resource type, 2 nested, 31 tracked, 34 provider case, 21 provider namespace). |
| [Swagger-only cases](cases.md#swagger-only-false-positives) | 496 | 0 | Reported only by Swagger for the grouped key (476 Swagger false positives, 9 TypeSpec rule/resolver gaps, 5 versioning/legacy-Swagger gaps, 6 intentional namespace-deduplication differences). |
| TypeSpec-only cases | 0 | 9 | Reported only by TypeSpec: [4](cases.md#typespec-only-rule-issues) rule bug, [1](cases.md#typespec-only-spec-authoring) spec authoring, [4](cases.md#typespec-only-valid-findings) valid/intentional findings. |
| Total grouped cases | 589 | 102 | Swagger: 93 + 496 = 589; TypeSpec: 93 + 9 = 102. |
| Raw difference | | | Swagger minus TypeSpec: **903 − 180 = +723**. |

Matching grouped totals do not imply individual diagnostics pair one-to-one, and shared case keys do not establish operation-level or version-level parity.

## One-sided cases

There are **496 Swagger-only** and **9 TypeSpec-only** grouped cases keyed by `(project, normalizedPath, category)`.

| Disposition | Swagger-only | TypeSpec-only |
|---|---:|---:|
| **Swagger false positive** | **[476](cases.md#swagger-only-false-positives)** | 0 |
| &nbsp;&nbsp;↳ Overly strict PascalCase regex rejecting valid Azure RP acronyms/names (`AVS`, `AAD`, `AzureStackHCI`, `DBforPostgreSQL`, `DBforMySQL`, etc.) | [329](cases.md#swagger-fp-provider-case) | 0 |
| &nbsp;&nbsp;↳ Declared non-`default` ARM singleton child resources rejected by hardcoded `(?!default)` regex | [45](cases.md#swagger-fp-nested-singletons) | 0 |
| &nbsp;&nbsp;↳ Non-resource `@action` sub-routes rejected by nested-path regex | [36](cases.md#swagger-fp-nested-actions) | 0 |
| &nbsp;&nbsp;↳ ARM core platform, full-ID lookup, and external-provider routes flagged by `PathContainsResourceType` | [23](cases.md#swagger-fp-resource-type) | 0 |
| &nbsp;&nbsp;↳ Read-only `GET` catalog/status, `ProxyResource`, and full-ID routes flagged by `PathForTrackedResourceTypes` | [16](cases.md#swagger-fp-tracked-non-resource) | 0 |
| &nbsp;&nbsp;↳ Swagger folder-name mismatch (`Microsoft.PowerBIdedicated` folder vs. `Microsoft.PowerBIDedicated` paths) | [12](cases.md#swagger-fp-provider-namespace-folder) | 0 |
| &nbsp;&nbsp;↳ LRO async-operation polling routes flagged by `PathForNestedResource` | [9](cases.md#swagger-fp-nested-lro-polling) | 0 |
| &nbsp;&nbsp;↳ Resource-group-scoped non-`default` singletons falsely flagged by `PathForTrackedResourceTypes` | [4](cases.md#swagger-fp-tracked-rg-singleton) | 0 |
| &nbsp;&nbsp;↳ Non-resource legacy `@route` returning a plain non-ARM model (`ApplicationInsights/AnalyticsItems`) | [2](cases.md#swagger-fp-nested-non-resource-routes) | 0 |
| **TypeSpec rule / resolver issue** | **[9](cases.md#swagger-only-rule-issues)** | **[4](cases.md#typespec-only-rule-issues)** |
| &nbsp;&nbsp;↳ Parameterized resource-type operations omitted by `resolveArmResources` ([#6388](https://github.com/Azure/typespec-azure/issues/6388)) | [9](cases.md#swagger-only-rule-issues) | 0 |
| &nbsp;&nbsp;↳ Un-substituted `Microsoft.ThisWillBeReplaced` placeholder in `ArmProviderActionSync` ([#6389](https://github.com/Azure/typespec-azure/issues/6389)) | 0 | [4](cases.md#typespec-only-rule-issues) |
| **TypeSpec platform / policy gap** | **[5](cases.md#swagger-only-platform-policy-gaps)** | 0 |
| &nbsp;&nbsp;↳ Declaration-view TypeSpec vs. older/legacy Swagger snapshot ([#5875](https://github.com/Azure/typespec-azure/issues/5875)) | [5](cases.md#swagger-only-platform-policy-gaps) | 0 |
| **TypeSpec spec authoring** ([#6300](https://github.com/Azure/typespec-azure/issues/6300)) | 0 | **[1](cases.md#typespec-only-spec-authoring)** |
| &nbsp;&nbsp;↳ LRO status endpoint bound to a tracked resource via `ArmResourceRead` ([#6379](https://github.com/Azure/typespec-azure/issues/6379)) | 0 | [1](cases.md#typespec-only-spec-authoring) |
| **Valid finding or intentional difference** | **[6](cases.md#swagger-only-valid-findings)** | **[4](cases.md#typespec-only-valid-findings)** |
| &nbsp;&nbsp;↳ Invalid service-namespace casing reported once on `@armProviderNamespace` instead of per path / folder name | [6](cases.md#swagger-only-valid-findings) | [2](cases.md#typespec-only-valid-findings) |
| &nbsp;&nbsp;↳ C#-scoped `/{scope}` extension interfaces in `client.tsp` imported by `main.tsp` (omitted from Swagger) | 0 | [2](cases.md#typespec-only-valid-findings) |
| **Needs investigation** | 0 | 0 |
| **Total (unique cases)** | **496** | **9** |

## Function-level coverage

| Swagger behavior | TypeSpec outcome and limit |
| ---------------- | -------------------------- |
| `PathContainsResourceType` — requires a literal resource type after `/providers/<namespace>` on CRUD paths | **Partial** — checks resolved resource lifecycle and list paths while avoiding ARM core platform noise, but `resolveArmResources` omits operations with parameterized or missing resource-type segments ([#6388](https://github.com/Azure/typespec-azure/issues/6388)). |
| `PathForNestedResource` — enforces alternating resource type/name segments on nested resource paths | **Partial** — validates declared singleton and literal-key names without Swagger's hardcoded `(?!default)` false positives and skips `@action` routes, but omits parameterized child-type routes not returned by `resolveArmResources` ([#6388](https://github.com/Azure/typespec-azure/issues/6388)). |
| `PathForTrackedResourceTypes` — requires resource-group scope for tracked resources (models with `location`) | **Covered** — checks bound resource models with `location` on lifecycle operations (excluding lists), avoiding Swagger false positives on `ProxyResource`, read-only catalog `GET`s, and RG-scoped singletons. |
| `PathResourceProviderNamePascalCase` — requires PascalCase on every `/providers/<namespace>` segment | **Different** — accepts valid Azure RP acronyms/names using literal-dot PascalCase and reports an invalid service namespace once on `@armProviderNamespace` instead of repeating on every path. |
| `PathResourceProviderMatchNamespace` — requires the last `/providers/<namespace>` segment to match the RP namespace | **Partial** — compares every HTTP path against `@armProviderNamespace` (avoiding Swagger's `Microsoft.*`-only folder-name check), but falsely flags the un-substituted `Microsoft.ThisWillBeReplaced` placeholder in `ArmProviderActionSync` ([#6389](https://github.com/Azure/typespec-azure/issues/6389)). |

## Run settings and evidence

- **Tools:** TypeSpec compiler `1.10.0` / `@azure-tools/typespec-azure-resource-manager` `0.67.0` dev build [`d0ec0f0`](https://github.com/Azure/typespec-azure/blob/d0ec0f0542435993d0d303fd37cd3c6b22dc59e9/packages/typespec-azure-resource-manager/src/rules/use-standard-resource-path.ts) (declaration view, `noEmit`, source suppressions kept); Swagger `autorest@3.8.0` + explicit `@autorest/core@3.10.9` + `@microsoft.azure/openapi-validator@2.2.4` + `rulesets@2.2.6` (reused hash-verified receipts from pinned `9996ffa`, README suppressions off, native + Spectral plugins completed).
- **Selection:** Full eligible public ARM population (497 independent ARM `main.tsp` projects excluding data-plane, shared libraries, and non-ARM entrypoints) paired to 766 latest-stable (or latest-preview if no stable exists) path-bearing OAS2 root documents.
- **Evidence:** Per-case pinned TypeSpec and Swagger source links are in [cases.md](cases.md); raw logs, SHA-256 hashes, synthetic control receipts, and per-project receipts are retained locally.
