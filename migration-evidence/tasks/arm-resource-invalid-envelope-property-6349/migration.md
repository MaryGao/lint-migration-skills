# Migration report: `arm-resource-invalid-envelope-property`

## Scope

- **Swagger rules:** [`BodyTopLevelProperties`](https://github.com/Azure/azure-openapi-validator/blob/main/docs/body-top-level-properties.md) ([implementation](https://github.com/Azure/azure-openapi-validator/blob/main/packages/rulesets/src/native/functions/arm-resource-validation.ts#L132)), [`SystemDataDefinitionsCommonTypes`](https://github.com/Azure/azure-openapi-validator/blob/main/docs/system-data-definitions-common-types.md) ([implementation](https://github.com/Azure/azure-openapi-validator/blob/main/packages/rulesets/src/spectral/az-arm.ts#L998)), and [`TrackedExtensionResourcesAreNotAllowed`](https://github.com/Azure/azure-openapi-validator/blob/main/docs/tracked-extension-resources-are-not-allowed.md) ([implementation](https://github.com/Azure/azure-openapi-validator/blob/main/packages/rulesets/src/spectral/functions/tracked-extension-resources-are-not-allowed.ts)).
- **TypeSpec rule:** `arm-resource-invalid-envelope-property`.
- **Activation:** Enabled by default in `@azure-tools/typespec-azure-resource-manager/all` and extended by `@azure-tools/typespec-azure-rulesets/resource-manager` in `Azure/azure-rest-api-specs` `main`.
- **Implementation:** Pre-existing rule tracked for full-population coverage in [Azure/typespec-azure#6349](https://github.com/Azure/typespec-azure/issues/6349).
- **Population scope:** Full eligible public ARM population (**497** independent ARM TypeSpec projects paired with **766** Swagger root documents; 20 excluded non-ARM/shared projects and 11 client-only configs recorded in the run manifest).

## Coverage

All **497/497** eligible public ARM TypeSpec projects were assessed cleanly (**0** compile errors, **0** failed/unassessed projects; ambient non-target diagnostics excluded). All **766/766** paired Swagger root documents were reused from the hash-verified daily Swagger baseline (`2026-12-14-9996ffa6`) after verifying input SHA-256, output SHA-256, rule activation, and completion of both native and Spectral plugins (**0** fresh runs needed, **0** unassessed documents).

| Evidence | BodyTopLevelProperties | SystemDataDefinitionsCommonTypes | TrackedExtensionResourcesAreNotAllowed | Total |
| --- | ---: | ---: | ---: | ---: |
| Swagger | 773 | 9 | 37 | 819 |
| TypeSpec | 0 | 0 | 0 | 0 |

Pinned revisions: Candidate [`@azure-tools/typespec-azure-resource-manager@0.74.0` (`d0ec0f05`)](https://github.com/Azure/typespec-azure/blob/d0ec0f0542435993d0d303fd37cd3c6b22dc59e9/packages/typespec-azure-resource-manager/src/rules/arm-resource-invalid-envelope-property.ts); Public specs `main` [`9996ffa6`](https://github.com/Azure/azure-rest-api-specs/commit/9996ffa6a62e665a11e5acb40beee696ab46c5b5); full 497-project / 766-doc inventory pinned in the local run manifest.

## Why diagnostic counts differ

| Comparison | Swagger | TypeSpec | Explanation |
| --- | ---: | ---: | --- |
| Raw diagnostics | 819 | 0 | Swagger emits per-document / per-property findings for `BodyTopLevelProperties` (773) and `SystemDataDefinitionsCommonTypes` (9), and per-(path, verb, status-code) findings for `TrackedExtensionResourcesAreNotAllowed` (37). Grouping deduplicates multi-document repeats (e.g., shared `Microsoft.Network` definitions and multi-file services) and multi-verb/status-code repeats on the same extension path. |
| Shared case keys | 0 | 0 | Grouping key: `(project, rule, model, property)` for `BodyTopLevelProperties` and `SystemDataDefinitionsCommonTypes`, and `(project, rule, path)` for `TrackedExtensionResourcesAreNotAllowed`. TypeSpec emitted 0 unsuppressed findings because the rule is already enabled in `main` (1,360 inline `#suppress` directives exist across 798 `.tsp` files). |
| [Swagger-only cases](cases.md#swagger-only-false-positives) | 615 | 0 | Reported only by Swagger: 573 Swagger false positives, 4 TypeSpec spec-authoring gaps, and 38 valid findings (30 suppressed inline in TypeSpec, 8 on older unpaired Swagger versions). |
| TypeSpec-only cases | 0 | 0 | No unsuppressed TypeSpec-only findings. |
| Total grouped cases | 615 | 0 | Swagger: 0 + 615 = 615; TypeSpec: 0 + 0 = 0. |
| Raw difference | | | Swagger minus TypeSpec: **819 − 0 = +819**. |

Matching grouped totals do not imply individual diagnostics pair, and shared case keys do not establish operation-level or version-level parity.

## One-sided cases

There are **615 Swagger-only** and **0 TypeSpec-only** grouped cases using `(project, rule, model, property)` for schema rules and `(project, rule, path)` for extension-path checks.

| Disposition | Swagger-only | TypeSpec-only |
| --- | ---: | ---: |
| **Swagger false positive** | **[573](cases.md#swagger-only-false-positives)** | 0 |
| &nbsp;&nbsp;↳ `BodyTopLevelProperties` on non-resource payloads (LRO status, list wrappers, GET/POST query models, legacy non-ARM sub-APIs) | [569](cases.md#bodytoplevelproperties-non-resource-payloads) | 0 |
| &nbsp;&nbsp;↳ `SystemDataDefinitionsCommonTypes` on unreferenced orphan non-resource model (`Marketplace` `Resource`) | [1](cases.md#systemdatadefinitionscommontypes-orphan-model) | 0 |
| &nbsp;&nbsp;↳ `TrackedExtensionResourcesAreNotAllowed` on GET-only non-resource status/query payloads (`Consumption`, `ResourceHealth`) | [3](cases.md#trackedextensionresourcesarenotallowed-non-resource-get-payloads) | 0 |
| **TypeSpec rule / resolver issue** | 0 | 0 |
| **TypeSpec platform / policy gap** | 0 | 0 |
| **TypeSpec spec authoring** ([#6300](https://github.com/Azure/typespec-azure/issues/6300)) | **[4](cases.md#swagger-only-spec-authoring)** | 0 |
| &nbsp;&nbsp;↳ Real extension resource inheriting a local custom `ProxyResource` with `location` instead of standard ARM `ProxyResource` ([#6381](https://github.com/Azure/typespec-azure/issues/6381)) | [4](cases.md#swagger-only-spec-authoring) | 0 |
| **Valid finding or intentional difference** | **[38](cases.md#swagger-only-valid-findings)** | 0 |
| &nbsp;&nbsp;↳ Caught by TypeSpec and explicitly suppressed via inline `#suppress` in `.tsp` source while Swagger ran without README suppressions | [30](cases.md#caught-by-typespec-and-suppressed-in-source) | 0 |
| &nbsp;&nbsp;↳ Valid `SystemDataDefinitionsCommonTypes` findings on older unpaired Swagger versions already fixed in newer TypeSpec versions | [8](cases.md#older-unpaired-swagger-versions-fixed-in-typespec) | 0 |
| **Needs investigation** | 0 | 0 |
| **Total (unique cases)** | **615** | **0** |

*Comparison-limit note:* 8 `SystemDataDefinitionsCommonTypes` cases (`HealthcareApis` `2024-03-31`, `ServiceFabric` `2021-06-01`) occur on older unpaired Swagger API versions not present in the corresponding TypeSpec projects (`2025-04-01-preview`, `2023-11-01-preview`/`2026-03-01-preview`).

## Function-level coverage

| Swagger behavior | TypeSpec outcome and limit |
| --- | --- |
| `BodyTopLevelProperties`: rejects top-level properties on ARM resources outside the standard ARM envelope allow-list | **Covered** — rejects any top-level property on a registered ARM resource whose source model is not in `Azure.ResourceManager.*`, avoiding Swagger's 569 false positives on non-resource payloads; misses resources left unregistered by custom base models (e.g., `#6381`). |
| `SystemDataDefinitionsCommonTypes`: requires `systemData` `$ref` on any definition to point to ARM common-types `systemData` | **Partial** — on registered ARM resources, rejects any custom `systemData` property not inherited from `Azure.ResourceManager.*`; does not inspect non-resource models (avoiding orphan-model false positives like `Marketplace` `Resource`). |
| `TrackedExtensionResourcesAreNotAllowed`: rejects `location` in GET/PUT/PATCH 200/201/202 responses on extension resource paths | **Partial** — catches `location` added directly in a service namespace on a `ProxyResource`/`ExtensionResource` (8/8 registered public cases were caught and suppressed), but does **not** reject an extension resource that inherits `location` from `Azure.ResourceManager.TrackedResource` (0 real public specs currently hit that pattern). |

## Run settings and evidence

- **Tools:** `@typespec/compiler@1.18.0` with `@azure-tools/typespec-azure-resource-manager@0.74.0` (declaration view, `noEmit`, source `#suppress` directives kept); Swagger `autorest@3.8.0` + explicit `@autorest/core@3.10.9` + `@microsoft.azure/openapi-validator@2.2.4` + `@microsoft.azure/openapi-validator-rulesets@2.2.6` (reused from hash-verified daily baseline `2026-12-14-9996ffa6`, README suppressions off).
- **Selection:** All 497 eligible public ARM TypeSpec projects and 766 paired latest-version Swagger root documents at `Azure/azure-rest-api-specs@9996ffa6` (preferring latest `stable` over `preview`, excluding non-ARM libraries and client-only configs).
- **Evidence:** Case-by-case evidence with pinned dual GitHub source links is in [cases.md](cases.md); raw per-project and per-document receipts and synthetic activation-control outputs are kept in local validation storage.
