# Migration report: `use-standard-response-codes`

## Scope

*If any terminology in this report is unfamiliar, refer to the [shared glossary](../../../.github/skills/swagger-to-typespec-lint-migration/references/report-authoring/GUIDANCE.md#terminology) for definitions.*

- **Swagger rules:** [`NoErrorCodeResponses`](https://github.com/Azure/azure-openapi-validator/blob/55717c46eebaa1e25b403510c9f131f3aaa395e9/docs/no-error-code-responses.md), [`GetResponseCodes / RPC-Get-V1-01`](https://github.com/Azure/azure-openapi-validator/blob/55717c46eebaa1e25b403510c9f131f3aaa395e9/docs/get-response-codes.md), [`DeleteResponseCodes / RPC-Delete-V1-01 / RPC-Async-V1-09`](https://github.com/Azure/azure-openapi-validator/blob/55717c46eebaa1e25b403510c9f131f3aaa395e9/docs/delete-response-codes.md), [`DeleteOperationResponses / R4011`](https://github.com/Azure/azure-openapi-validator/blob/55717c46eebaa1e25b403510c9f131f3aaa395e9/docs/delete-operation-responses.md), [`PutResponseCodes / RPC-Put-V1-01`](https://github.com/Azure/azure-openapi-validator/blob/55717c46eebaa1e25b403510c9f131f3aaa395e9/docs/put-response-codes.md), [`PostResponseCodes / RPC-Post-V1-01 / RPC-Async-V1-11`](https://github.com/Azure/azure-openapi-validator/blob/55717c46eebaa1e25b403510c9f131f3aaa395e9/docs/post-response-codes.md), [`PatchResponseCodes / RPC-Patch-V1-01`](https://github.com/Azure/azure-openapi-validator/blob/55717c46eebaa1e25b403510c9f131f3aaa395e9/docs/patch-response-codes.md), [`LroPatch202 / RPC-Async-V1-10`](https://github.com/Azure/azure-openapi-validator/blob/55717c46eebaa1e25b403510c9f131f3aaa395e9/docs/lro-patch202.md).
- **TypeSpec rule:** [`use-standard-response-codes`](https://github.com/Azure/typespec-azure/blob/27395466913d0f56237aba591d8643b96544538d/packages/typespec-azure-resource-manager/src/rules/use-standard-response-codes.md).
- **Implementation PR:** [Azure/typespec-azure#5556](https://github.com/Azure/typespec-azure/pull/5556)
- **Follow-up Fix PR:** [Azure/typespec-azure#6092](https://github.com/Azure/typespec-azure/pull/6092), [Azure/typespec-azure#6511](https://github.com/Azure/typespec-azure/pull/6511)
- **Enablement PR:** [Azure/azure-rest-api-specs#48604](https://github.com/Azure/azure-rest-api-specs/pull/48604)

## Coverage

| Swagger valid grouped findings | TypeSpec valid grouped findings | Percentage | TypeSpec impacted projects | TypeSpec spec files |
| ---: | ---: | ---: | ---: | ---: |
| [2,190](#notes) | [1,948](#notes) | [88.9%](#notes) | [163](#notes) | [939](#notes) |

## Why diagnostic counts differ

Supporting observations below use grouped cases (keyed by `(project, HTTP verb, normalized path)`) for all rows except Raw diagnostics, combining duplicate warnings at the same root target into one effective violation.

| Comparison | Swagger | TypeSpec | Explanation |
| --- | ---: | ---: | --- |
| Equivalent cases | [1,809](cases.md#shared-cases) | [1,809](cases.md#shared-cases) | [1,809 shared operations](cases.md#shared-cases) reported by both TypeSpec and Swagger across all HTTP verbs: GET (95/95), PUT (585/585), HEAD (15/15), DELETE (600/612), PATCH (162/175), and POST (352/708). |
| Swagger False positives | 0 | - | No Swagger false positives. |
| TypeSpec False Positives | - | 0 | No TypeSpec false positives. |
| Functional issues | [381](cases.md#swagger-only-platform-and-policy-gaps) | [89](cases.md#typespec-only-platform-and-policy-gaps) | Swagger-only: [363 policy differences](cases.md#swagger-only-platform-and-policy-gaps) ([179 long-running POST `{202, default}` operations](cases.md#swagger-only-policy-lro-post-202-and-default-without-204), [114 sync POST empty `200` responses](cases.md#swagger-only-policy-sync-post-200-without-response-body) owned by `no-empty-post-response`, and [70 missing `default` error responses](cases.md#swagger-only-policy-missing-default-error-response) owned by `missing-error-response`, [Azure/typespec-azure#5861](https://github.com/Azure/typespec-azure/issues/5861)) plus [18 API version differences](cases.md#swagger-only-api-version-differences) on older legacy Swagger versions ([Azure/typespec-azure#5875](https://github.com/Azure/typespec-azure/issues/5875)). TypeSpec-only: [89 API version differences](cases.md#typespec-only-platform-and-policy-gaps) on preview or removed API versions ([Azure/typespec-azure#5875](https://github.com/Azure/typespec-azure/issues/5875)). |
| TypeSpec Improvements | - | [50](cases.md#typespec-only-valid-findings) | [50 long-running POST operations](cases.md#typespec-only-valid-findings) declaring `204` alongside `202` (TypeSpec intentionally requires `202` without a body and optional `200` with a body, forbidding `204` on async POST). |
| Grouped cases (all observations) | [2,190](cases.md) | [1,948](cases.md) | Unique `(project, HTTP verb, normalized path)` keys: Swagger 1,809 shared + 381 Swagger-only = 2,190; TypeSpec 1,809 shared + 139 TypeSpec-only = 1,948. |
| Raw diagnostics | [4,260](#notes) | [1,963](#notes) | Swagger reports once per Swagger file and rule (4,260 raw across 2,190 unique operations, including multi-file repeats and overlapping rules on the same operation). TypeSpec reports once per violating operation across all API versions (1,963 raw across 1,948 unique operations, including 15 multi-status warnings on the same operation). |

Matching grouped totals do not imply individual warnings pair one-to-one, and shared `(project, HTTP verb, normalized path)` keys do not prove operation-level, path-level, or API-version-level equivalence.

## One-sided cases

Grouping warnings by `(project, HTTP verb, normalized path)` produces **381 Swagger-only** and **139 TypeSpec-only** observed cases alongside **[1,809](cases.md#shared-cases)** shared keys. These categories explain why warnings differ and are not validity totals.

| Disposition | Swagger-only | TypeSpec-only |
| --- | ---: | ---: |
| **Swagger false positive** | 0 | 0 |
| **TypeSpec false positive** | 0 | 0 |
| **TypeSpec rule / resolver issue** | 0 | 0 |
| **TypeSpec platform / policy gap** | **[381](cases.md#swagger-only-platform-and-policy-gaps)** | **[89](cases.md#typespec-only-platform-and-policy-gaps)** |
| &nbsp;&nbsp;↳ Policy difference: long-running POST with `202` and `default` accepted by TypeSpec (Swagger requires `204`) ([Azure/typespec-azure#5861](https://github.com/Azure/typespec-azure/issues/5861)) | [179](cases.md#swagger-only-policy-lro-post-202-and-default-without-204) | 0 |
| &nbsp;&nbsp;↳ Policy difference: synchronous POST `200` without response body (owned by separate rule `no-empty-post-response`) ([Azure/typespec-azure#5861](https://github.com/Azure/typespec-azure/issues/5861)) | [114](cases.md#swagger-only-policy-sync-post-200-without-response-body) | 0 |
| &nbsp;&nbsp;↳ Policy difference: missing `default` error response (owned by separate rule `missing-error-response`) ([Azure/typespec-azure#5861](https://github.com/Azure/typespec-azure/issues/5861)) | [70](cases.md#swagger-only-policy-missing-default-error-response) | 0 |
| &nbsp;&nbsp;↳ API version difference: older legacy Swagger versions (`RegistryTasks` `2019-04-01`, `Logic` `2019-05-01`) not present in TypeSpec ([Azure/typespec-azure#5875](https://github.com/Azure/typespec-azure/issues/5875)) | [18](cases.md#swagger-only-api-version-differences) | 0 |
| &nbsp;&nbsp;↳ API version difference: TypeSpec checks all API versions together (including preview and removed versions), while Swagger checks one selected version ([Azure/typespec-azure#5875](https://github.com/Azure/typespec-azure/issues/5875)) | 0 | [89](cases.md#typespec-only-platform-and-policy-gaps) |
| **TypeSpec spec authoring** ([Azure/typespec-azure#6300](https://github.com/Azure/typespec-azure/issues/6300)) | 0 | 0 |
| **TypeSpec Improvements** | 0 | **[50](cases.md#typespec-only-valid-findings)** |
| &nbsp;&nbsp;↳ Long-running POST declaring `204` alongside `202` (TypeSpec allows only `202` without body and optional `200` with body) | 0 | [50](cases.md#typespec-only-valid-findings) |
| **Needs investigation** | 0 | 0 |
| **Total (unique observed cases)** | **381** | **139** |

## Function-level coverage

| Swagger behavior | TypeSpec outcome and limit |
| --- | --- |
| Allow only standard success codes (`200`, `201`, `202`, `204`) and forbid explicit `4xx`/`5xx` responses ([NoErrorCodeResponses](#scope)) | **Covered** — Enforced across all HTTP methods (including `HEAD`: 15/15 matched). |
| Require GET operations to return `200` (plus optional `202`) ([GetResponseCodes](#scope)) | **Covered** — Enforced across all GET operations (95/95 shared cases matched, 0 Swagger-only). |
| Require DELETE operations to return `200`+`204` (sync) or empty-body `202`+`204` (async) ([DeleteResponseCodes](#scope), [DeleteOperationResponses](#scope)) | **Covered** — Enforced across all HTTP DELETE operations including custom routes and actions (600/612 shared; remaining 12 are missing `default` owned by `missing-error-response` or older legacy version). |
| Require PUT operations to return exact `200` and `201` ([PutResponseCodes](#scope)) | **Covered** — Enforced across all HTTP PUT operations (585/585 shared cases matched, 0 Swagger-only). |
| Require PATCH operations to return `200` (sync) or `200` + empty-body `202` (async) ([PatchResponseCodes](#scope), [LroPatch202](#scope)) | **Covered** — Enforced across ARM PATCH operations (162/175 shared; remaining 13 are missing `default` or older legacy versions). |
| Require POST operations to return `200`/`204` (sync) or empty-body `202` with optional `200`-with-body (async) ([PostResponseCodes](#scope)) | **Different** — TypeSpec accepts `{202, default}` on void async POST and rejects `204` on async POST (179 Swagger-only, 50 TypeSpec-only); empty sync `200` bodies are checked by `no-empty-post-response` (114) and missing `default` by `missing-error-response` (49). |

## Notes

- **Count basis:** Distinct `(project, HTTP verb, normalized path)` keys with a confirmed response-code violation across all 8 mapped Swagger rules. With 0 false positives on either side, **Swagger valid = 2,190** (1,809 shared + 363 intentional policy/delegation differences + 18 legacy API versions) and **TypeSpec valid = 1,948** (1,809 shared + 89 preview/removed API versions + 50 stricter async POST checks). Per-verb shared matches: GET `95/95` (100%), PUT `585/585` (100%), HEAD `15/15` (100%), DELETE `600/612` (98.0%), PATCH `162/175` (92.6%), POST `352/708` (49.7%).
- **TypeSpec impact and files:** **163 impacted projects** out of **497 assessed projects** (emitting warnings from **939 distinct TypeSpec source files** with **0 inline source suppressions**); **5,034 unique assessed TypeSpec input files** across the 497 projects.
- **Percentage:** 88.9% ([TypeSpec valid / Swagger valid](../../../.github/skills/swagger-to-typespec-lint-migration/references/report-authoring/GUIDANCE.md#proposed-percentage-method): `1,948 / 2,190`). Uses 1,948 valid TypeSpec grouped findings (0 TypeSpec false positives) divided by 2,190 valid Swagger grouped findings (0 Swagger false positives). 1,809 of 2,190 valid Swagger grouped findings are shared equivalent cases reported by both linters.
- **Difference:** Swagger minus TypeSpec: `2,190 - 1,948 = +242` valid grouped findings.
- **Raw difference:** Swagger minus TypeSpec: 4,260 - 1,963 = +2,297 emitted warnings. This is not a difference between valid grouped findings.
- **Population scope:** Full eligible public Azure Resource Manager TypeSpec population: 497 independent ARM projects paired with 766 latest-version Swagger root files (0 failed or unassessed; 155 non-ARM, data-plane, and shared library entrypoints excluded).
- **Revisions and run policy:** Candidate [27395466](https://github.com/Azure/typespec-azure/commit/27395466913d0f56237aba591d8643b96544538d); specs [9996ffa6](https://github.com/Azure/azure-rest-api-specs/commit/9996ffa6a62e665a11e5acb40beee696ab46c5b5); tracking issue [Azure/typespec-azure#6512](https://github.com/Azure/typespec-azure/issues/6512). Consolidated ARM response-code rule evaluated on candidate PR [Azure/typespec-azure#6511](https://github.com/Azure/typespec-azure/pull/6511) (part of [Azure/typespec-azure#6510](https://github.com/Azure/typespec-azure/issues/6510)). TypeSpec checked all 497 projects across all API versions with target-rule inline source suppressions bypassed in memory (0 suppressions present); Swagger reused hash-verified baseline results for the latest selected API version with README suppressions off.
- **Evidence:** [Detailed cases](cases.md); [structured report data](data.json). Per-case dual pinned GitHub source links are published in cases.md; raw logs and receipts are kept locally.
