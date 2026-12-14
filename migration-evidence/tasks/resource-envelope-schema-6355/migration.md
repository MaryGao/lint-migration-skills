# Resource envelope schema — public ARM coverage

**Status: incomplete.** Snapshot 2026-12-14T08:07:06.845Z. This is an enablement-phase evidence report, not an enablement change or approved parity claim. It replaces neither the full eligible-population requirement in [#6355](https://github.com/Azure/typespec-azure/issues/6355) nor its parent [#6344](https://github.com/Azure/typespec-azure/issues/6344).

## Gap disposition

| Disposition | Swagger observed cases | TypeSpec observed cases | Evidence / next check |
| --- | ---: | ---: | --- |
| Swagger false positives | 38 | 0 | Verified non-resource responses; see [case evidence](cases.md) for exact targets and roles |
| Policy unresolved | 2 | 0 | Confirm ARM policy for Resource Health `current` and API Management quota-period counters |
| Provisional direction; comparison still needs investigation | 115 | 0 | Verify candidate mapping, exact model/route/scope, selected Swagger version, and suppression |
| Possible overlap; not a confirmed match | 0 | 0 | Match actual property behavior, resource identity, and contract rather than project counts |
| Both report on a matched version/route/model; policy open | 0 | 0 | Compare invalid properties exactly and check applicability; this is not count parity |
| Exact Swagger contract assessed; rule decision open | 0 | 0 | No exact target diagnostic in its approved Swagger receipt; check legacy selection and property behavior |
| Counterpart unassessed; direction unknown | 0 | 93 | Do not interpret a missing, failed, or unrun counterpart as zero |

**Unresolved observed cases:** 117 Swagger and 93 TypeSpec. This includes observed findings whose counterpart is unassessed; it does not include unassessed inputs with no observation. Only directly investigated targets are assigned a bounded disposition here. A count of additional confirmed migration defects is not established. See the [case evidence](cases.md) and [diagnostic ledger](diagnostic-ledger.csv).

## Scope and run

Specs: [`9996ffa6a62e665a11e5acb40beee696ab46c5b5`](https://github.com/Azure/azure-rest-api-specs/tree/9996ffa6a62e665a11e5acb40beee696ab46c5b5). Candidate: [merged #6164](https://github.com/Azure/typespec-azure/pull/6164), source `60dc16ca36e463713ef2b3f69d4f5280edb92584`, isolated ARM development build on core `123e997958ced3b632caa0a4486e306d1487ca82`. See [inventory rules, exact artifact hash, validator pins, controls and reuse checks](scope.md). Swagger assessed roots: 197 run by this task, 12 from the independently audited even-ID shard, 0 rejected on provenance/compatibility. No historical or implicit-core findings were included. TypeSpec ran on declarations with source suppressions retained. AutoRest ran explicit documents without README directives. This is not suppression-inclusive or version-matched parity evidence.

| Candidate input | Inventory | Assessed | Failed | Rejected receipt | Unrun |
| --- | ---: | ---: | ---: | ---: | ---: |
| Independent ARM TypeSpec projects under the selection policy | 497 | 497 | 0 | 0 | 0 |
| Non-independent TypeSpec entrypoints explored separately | 14 | 1 | 13 | 0 | 0 |
| Original frozen Swagger roots | 1046 | 209 | 2 | 0 | 835 |
| Additional Swagger roots found by static default README audit | 119 | 0 | 0 | 0 | 119 |
| **Known path-bearing Swagger candidates** | **1165** | **209** | **2** | **0** | **954** |

153 provisional project mappings had TypeSpec and all their original inferred roots assessed; 344 did not. 296 original roots and 119 supplemental roots lack an inferred TypeSpec mapping, irrespective of validator outcome. Mapping and API-version correspondence are not generally proven. Resource Health was verified at the named route/model boundary in [case evidence](cases.md), not through a complete version projection. The [input ledger](input-ledger.csv) lists selection, run status, mapping and README evidence; it also retains alternate config and non-root reference candidates.

## Diagnostic reconciliation

| Measure | Swagger | TypeSpec |
| --- | ---: | ---: |
| Raw target diagnostics from assessed executions | 174 | 93 |
| Identity raw diagnostics | 174 | 93 |
| Tags raw diagnostics | 0 | 0 |
| Grouped observed targets | 155 | 93 |
| Raw target diagnostics found in failed runs (not counted above) | 364 | 0 |

On failed Swagger runs the auditable partial log records 364 identity and 0 tags observations (201 grouped targets). The diagnostic ledger marks these as partial and excludes them from the disposition table; neither presence nor absence in a partial log closes an exact case.

Signed raw difference (Swagger minus TypeSpec): **81**; it is not a gap count. Swagger grouping uses source document, rule and exact JSON target, preserving the API version. TypeSpec groups by project, declaration location and behavior. Swagger raw emissions with a logged secondary source: 0; without a logged source: 34. Of source-less observations, 34 matched a unique definition and line in hash-verified input/reference files. Native findings from exploratory non-population entrypoints: 0, excluded above. No unverified overlaps were counted as shared cases.

## Function-level coverage

| Original Swagger member | Native behavior verified | Comparison limit |
| --- | --- | --- |
| `RequiredPropertiesMissingInResourceModel` | Registered non-virtual models are checked for inherited JSON `name`, `id`, and `type` with read-only visibility. Positive and compliant controls passed; the native probe explains the current Resource Health findings. | Swagger association includes successful GET/list/body candidates beyond registered ARM resources. A response-shaped path or model is not policy evidence. |
| `AzureResourceTagsSchema` | If a registered non-virtual resource envelope has `tags`, its indexer must have string-valued types; positive and compliant checks passed on both validator runtimes. | Swagger uses a separate ARM resource discovery path and tests schema `additionalProperties.type`. Controls are not evidence of population-wide parity. |

Next: close the remaining run and receipt gaps, verify root eligibility/README tags and emitted version mappings, and assess non-wrapper cases with HTTP contract, direct resolver decisions, and independent ARM policy evidence. See the [standalone workflow improvement](scope.md#missing-step-in-the-full-report-workflow).
