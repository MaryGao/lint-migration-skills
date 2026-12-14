# Migration report: `tracked-resource-required-operations`

## One-sided cases

Across the full eligible public ARM population (**497** TypeSpec projects and **726** assessed Swagger root documents), grouped by `service / model / verb`, there are **48 Swagger-only** and **70 TypeSpec-only** cases (**155** shared). Every case was probed against resolved ARM resources, HTTP operations, and Swagger definitions: **26** Swagger-only cases are confirmed Swagger false positives, **11** cases (**5** Swagger-only, **6** TypeSpec-only) are confirmed TypeSpec issues, **53** are confirmed known issues (spec authoring or version-aware linting), **11** are confirmed valid/intentional per-path findings under [`#6305`](https://github.com/Azure/typespec-azure/issues/6305) Option A, and **17** remain in **Needs investigation** solely because their `Microsoft.Network` Swagger documents timed out in AutoRest.

| Disposition | Swagger-only | TypeSpec-only |
|---|---:|---:|
| Confirmed Swagger false positive | [26](cases.md#swagger-only-false-positives) | 0 |
| Confirmed TypeSpec issue | [5](cases.md#swagger-only-confirmed-typespec-issues) | [6](cases.md#typespec-only-confirmed-issues) |
| Confirmed known issue — spec authoring ([`#6304`](https://github.com/Azure/typespec-azure/issues/6304), [`#6301`](https://github.com/Azure/typespec-azure/issues/6301)-class) | 0 | [31](cases.md#typespec-only-known-issues-spec-authoring) |
| Confirmed known issue — version-aware linting ([`#5875`](https://github.com/Azure/typespec-azure/issues/5875)) | [17](cases.md#swagger-only-known-issues-version-aware-linting) | [5](cases.md#typespec-only-known-issues-version-aware-linting) |
| Confirmed valid finding or intentional difference ([`#6305`](https://github.com/Azure/typespec-azure/issues/6305) Option A) | 0 | [11](cases.md#typespec-only-confirmed-valid-findings) |
| Needs investigation | 0 | [17](cases.md#typespec-only-needs-investigation) |
| **Total (unique cases)** | **48** | **70** |

- **Swagger-only (48):** 26 Swagger false positives (12 where PUT/PATCH exists on the path using a separate request/update schema; 14 non-resource GET or parameter models), 5 confirmed TypeSpec resolver misses on legacy `extends Resource` / `extends ProxyResource` models, and 17 version-mismatched cases (15 legacy `2019-05-01` Logic Apps models absent from TypeSpec's `2026-04-01-preview` project + 2 `AzureLargeInstance` PUTs added in newer TypeSpec versions).
- **TypeSpec-only (70):** 6 confirmed TypeSpec issues (5 `@path location` URL parameters misclassified as body `location` properties in `compute/Bulkactions` and `computebulkactions`; 1 `Foundations.ArmCreateOperation` PUT omitted from `lifecycle.createOrUpdate` in `cosmos-db`), 31 spec-authoring known issues (3 `HealthcareApis` undecorated PATCH interfaces under `#6304` + 28 non-lifecycle status/detector/job/async-operation GET paths bound to parent tracked resources like `#6301`), 5 preview-only resources absent from latest stable Swagger (`#5875`), 11 valid per-path warnings on read-only secondary resource paths under `#6305` Option A, and 17 `Microsoft.Network` cases awaiting Swagger completion on 3 timed-out files.

*Comparison limits (overlapping with the table above, not additional cases):* **22** one-sided cases (**17** Swagger-only, **5** TypeSpec-only) involve unpaired API versions between TypeSpec declarations and the selected latest stable Swagger, and **17** TypeSpec-only `Microsoft.Network` cases lack an assessed Swagger counterpart due to AutoRest timeouts. An unpaired API version alone is not proof of a Swagger miss or a versioning bug.

## Scope

- **Swagger rules:** [`TrackedResourcesMustHavePut`](https://github.com/Azure/azure-openapi-validator/blob/main/docs/tracked-resources-must-have-put.md) and [`TrackedResourcePatchOperation`](https://github.com/Azure/azure-openapi-validator/blob/main/docs/tracked-resource-patch-operation.md) ([implementation](https://github.com/Azure/azure-openapi-validator/blob/e1b8b207a196cf2fc288593efec22e6e38ab98d5/packages/rulesets/src/native/functions/arm-resource-validation.ts#L6-L65)).
- **TypeSpec rule:** `tracked-resource-required-operations` (qualified: `@azure-tools/typespec-azure-resource-manager/tracked-resource-required-operations`).
- **Activation:** Merged opt-in rule in `@azure-tools/typespec-azure-resource-manager` (not yet enabled by default in public `azure-rest-api-specs`); explicitly enabled for this standalone coverage report.
- **Implementation:** [Azure/typespec-azure#6188](https://github.com/Azure/typespec-azure/pull/6188) (tracking coverage issue [Azure/typespec-azure#6357](https://github.com/Azure/typespec-azure/issues/6357)).
- **Population scope:** Full eligible public ARM TypeSpec population in `Azure/azure-rest-api-specs` `main` (**497** independent ARM TypeSpec projects and **735** paired Swagger root documents; **138** data-plane projects, **17** shared/model-only libraries, and **296** unmatched non-TypeSpec Swagger-only root documents are excluded from the paired population and recorded explicitly).

## Coverage

All **497 / 497** selected ARM TypeSpec projects compiled and were assessed with **0** compiler errors or failures. On the Swagger side, **726 / 735** paired Swagger root documents were assessed (**309** reused after verifying exact input hashes, explicit `--version=3.10.9`, rule activation, and plugin completion; **417** executed fresh with explicit `--version=3.10.9`), while **9** large `Microsoft.Network/Network/stable/2026-05-01/*.json` documents timed out after 180s in AutoRest and remain explicitly **unassessed** (not treated as zero). Synthetic violating and compliant controls passed on both validators and are excluded from all counts below.

| Evidence | PUT | PATCH | Total |
| -------- | --: | ----: | ----: |
| Swagger  | 54 | 150 | 204 |
| TypeSpec | 86 | 210 | 296 |

Candidate: [`d0ec0f0`](https://github.com/Azure/typespec-azure/commit/d0ec0f0542435993d0d303fd37cd3c6b22dc59e9) (dev build matching merged [`#6188`](https://github.com/Azure/typespec-azure/pull/6188), `core` `b2a2faf`) | Public specs `main`: [`9996ffa`](https://github.com/Azure/azure-rest-api-specs/commit/9996ffa6a62e665a11e5acb40beee696ab46c5b5) | Population: full eligible public ARM inventory (497 projects, 735 paired Swagger roots; 9 Network Swagger roots unassessed).

## Why diagnostic counts differ

| Comparison | Swagger | TypeSpec | Explanation |
|---|---:|---:|---|
| Raw diagnostics | 204 | 296 | Swagger reports once per resource definition per document (204 raw → 203 grouped; 1 duplicate across split Swagger files). TypeSpec reports once per normalized resource path (296 raw → 225 grouped; +71 extra raw warnings from multi-path/multi-scope resources). |
| [Shared case keys](cases.md#shared-cases) | 155 | 155 | Grouped by `service / model / verb` (case-insensitive on model name, matching `KeyVault` `MHSMPrivateEndpointConnection`/`MhsmPrivateEndpointConnection`). |
| [Swagger-only cases](cases.md#swagger-only-false-positives) | 48 | 0 | 26 Swagger false positives, 5 TypeSpec legacy-model resolver misses, 17 version-mismatched cases (`#5875`). |
| TypeSpec-only cases | 0 | 70 | [6](cases.md#typespec-only-confirmed-issues) TypeSpec issues, [31](cases.md#typespec-only-known-issues-spec-authoring) spec-authoring known issues, [5](cases.md#typespec-only-known-issues-version-aware-linting) version-aware known issues, [11](cases.md#typespec-only-confirmed-valid-findings) valid per-path findings, [17](cases.md#typespec-only-needs-investigation) unassessed Network Swagger timeouts. |
| Total grouped cases | 203 | 225 | Swagger: 155 + 48 = 203; TypeSpec: 155 + 70 = 225. |
| Raw difference | | | Swagger minus TypeSpec: **204 − 296 = -92**. |

Matching grouped totals do not imply individual diagnostics pair, and shared case keys do not establish operation-level or version-level parity.

## Function-level coverage

| Swagger behavior | TypeSpec outcome and limit |
| ---------------- | -------------------------- |
| Identify tracked resources from ARM models having a `location` property | **Partial** — follows `#6305` Option A by checking for `location` on resolved ARM resources with a GET operation, but currently misclassifies `@path location` URL parameters as body properties (5 false positives) and misses legacy `extends Resource` / `extends ProxyResource` models omitted by resource resolution (5 false negatives). |
| Require a PUT operation on each tracked resource (`TrackedResourcesMustHavePut`) | **Covered (stricter per-path)** — checks PUT per normalized resource path (catching read-only secondary paths missed by Swagger's model-level check); misses custom `Foundations.ArmCreateOperation` PUTs with separate request models (1 false positive in `cosmos-db`). |
| Require a PATCH operation on each tracked resource (`TrackedResourcePatchOperation`) | **Covered (stricter per-path)** — checks PATCH per normalized resource path across lifecycle and legacy `@action` operations; skips `privateEndpointConnectionProxies` paths to match Swagger. |
| Evaluate a single API-version Swagger document | **Different** — TypeSpec evaluates the unprojected declaration view across all versions; preview-only and legacy-only version differences are tracked under `#5875`. |

## Run settings and evidence

- **Tools:** TypeSpec `@typespec/compiler` `1.19.0` and `@azure-tools/typespec-azure-resource-manager` `0.75.0` dev build matching `d0ec0f0` (declaration view, no-emit, source suppressions kept); Swagger `autorest` `3.8.0` with explicit `@autorest/core` `3.10.9`, `@microsoft.azure/openapi-validator` `2.2.4`, `@microsoft.azure/openapi-validator-rulesets` `2.2.6` (309 hash-verified reused + 417 fresh, README suppressions off).
- **Selection:** All 497 independent ARM TypeSpec entrypoints in public `main` paired with all root Swagger JSON files in each project's latest stable version directory if present, else latest preview (735 documents; 9 Network files timed out after 180s).
- **Evidence:** Per-case ledger with pinned TypeSpec and Swagger source links in [cases.md](cases.md); raw receipts, controls, and SHA-256 hashes are retained in local validation storage.
