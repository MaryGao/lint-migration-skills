# Migration report: `arm-resource-path-segment-invalid-chars`

## Scope

*If any terminology in this report is unfamiliar, refer to the [shared glossary](../../../.github/skills/swagger-to-typespec-lint-migration/references/report-authoring/GUIDANCE.md#terminology) for definitions.*

- **Swagger rules:** [`PathResourceTypeNameCamelCase / R3021`](https://github.com/Azure/azure-openapi-validator/blob/55717c46eebaa1e25b403510c9f131f3aaa395e9/docs/path-resource-type-name-camel-case.md).
- **TypeSpec rule:** [`arm-resource-path-segment-invalid-chars`](https://github.com/Azure/typespec-azure/blob/d0ec0f0542435993d0d303fd37cd3c6b22dc59e9/packages/typespec-azure-resource-manager/src/rules/arm-resource-path-segment-invalid-chars.md).
- **Implementation PR:** [Azure/typespec-azure@8b8d7c05 (initial pre-split import)](https://github.com/Azure/typespec-azure/commit/8b8d7c05f168d9305a09691c4fedcb88f4a57652)
- **Follow-up Fix PR:** [Azure/typespec-azure#6514](https://github.com/Azure/typespec-azure/pull/6514)
- **Enablement PR:** [Azure/azure-rest-api-specs#29193](https://github.com/Azure/azure-rest-api-specs/pull/29193)

## Coverage

| Swagger valid grouped findings | TypeSpec valid grouped findings | Percentage | TypeSpec impacted projects | TypeSpec spec files |
| ---: | ---: | ---: | ---: | ---: |
| [74](#notes) | [0](#notes) | [0%](#notes) | [0](#notes) | [0](#notes) |

## Why diagnostic counts differ

Supporting observations below use grouped cases (keyed by `(project, path)`) for all rows except Raw diagnostics, combining duplicate warnings at the same root target into one effective violation.

| Comparison | Swagger | TypeSpec | Explanation |
| --- | ---: | ---: | --- |
| Equivalent cases | 0 | 0 | TypeSpec reported 0 warnings across all 497 projects even with all 10 inline source suppressions bypassed in memory, missing all 74 confirmed valid Swagger violations. |
| Swagger False positives | [1](cases.md#swagger-only-false-positives) | - | [1 confirmed Swagger false positive](cases.md#swagger-only-false-positives) where Swagger checked a URL parameter placeholder (`{VirtualWANName}`) as if it were a static resource segment. |
| TypeSpec False Positives | - | 0 | No TypeSpec warnings were emitted. |
| Functional issues | [74](cases.md#swagger-only-rule-issues) | 0 | [73 confirmed TypeSpec rule misses](cases.md#swagger-only-rule-issues) ([Azure/typespec-azure#6396](https://github.com/Azure/typespec-azure/issues/6396), [Azure/typespec-azure#5919](https://github.com/Azure/typespec-azure/issues/5919), fix in [Azure/typespec-azure#6514](https://github.com/Azure/typespec-azure/pull/6514)): 24 dropped when using standard name-parameter helpers, 25 skipped on custom or generic resource models, and 24 skipped on operation-level or singleton routes; plus [1 intentional regex scope difference](cases.md#swagger-only-intentional-regex-scope-difference) (`privatedns` `aLL` matches `/^[a-z][a-zA-Z0-9-]+$/`). |
| TypeSpec Improvements | - | 0 | No TypeSpec-only findings were observed. |
| Grouped cases (all observations) | [75](cases.md) | 0 | Unique `(project, path)` keys across 9 services: Swagger 0 shared + 75 Swagger-only = 75; TypeSpec 0 shared + 0 TypeSpec-only = 0. |
| Raw diagnostics | [244](#notes) | 0 | Swagger reports once per path per Swagger file (Network repeats 15 paths across 11–17 files, turning 75 unique paths into 244 raw warnings). TypeSpec emitted 0 warnings because of the three rule gaps below. |

Matching grouped totals do not imply individual warnings pair one-to-one, and shared `(project, path)` keys do not prove operation-level, path-level, or API-version-level equivalence.

## One-sided cases

Grouping warnings by `(project, path)` produces **75 Swagger-only** and **0 TypeSpec-only** observed cases alongside **0** shared keys. These categories explain why warnings differ and are not validity totals.

| Disposition | Swagger-only | TypeSpec-only |
| --- | ---: | ---: |
| **Swagger false positive** | **[1](cases.md#swagger-only-false-positives)** | 0 |
| &nbsp;&nbsp;↳ Path parameter placeholder (`{VirtualWANName}`) misread as a static resource segment | [1](cases.md#swagger-only-false-positives) | 0 |
| **TypeSpec false positive** | 0 | 0 |
| **TypeSpec rule / resolver issue** | **[73](cases.md#swagger-only-rule-issues)** | 0 |
| &nbsp;&nbsp;↳ Rule issue: Warnings silently dropped when the segment comes from a shared resource-name parameter helper ([Azure/typespec-azure#6396](https://github.com/Azure/typespec-azure/issues/6396)) | [24](cases.md#typespec-rule-issue-resourcenameparameter-spread-dropped) | 0 |
| &nbsp;&nbsp;↳ Rule / resolver issue: Older resource check skips custom and generic resource models ([Azure/typespec-azure#6396](https://github.com/Azure/typespec-azure/issues/6396), [Azure/typespec-azure#5919](https://github.com/Azure/typespec-azure/issues/5919)) | [25](cases.md#typespec-rule-issue-custom-and-generic-resource-models-skipped) | 0 |
| &nbsp;&nbsp;↳ Rule issue: Model-only check misses static segments defined on operations, actions, legacy routes, and singletons ([Azure/typespec-azure#6396](https://github.com/Azure/typespec-azure/issues/6396)) | [24](cases.md#typespec-rule-issue-operation-level-and-singleton-segments-unchecked) | 0 |
| **TypeSpec platform / policy gap** | **[1](cases.md#swagger-only-intentional-regex-scope-difference)** | 0 |
| &nbsp;&nbsp;↳ Intentional regex scope difference: `@action("ALL")` emits `aLL`, which matches `/^[a-z][a-zA-Z0-9-]+$/` (rejecting consecutive uppercase would false-positive on valid ARM acronyms like `publicIPAddresses`) ([Azure/typespec-azure#6352](https://github.com/Azure/typespec-azure/issues/6352)) | [1](cases.md#swagger-only-intentional-regex-scope-difference) | 0 |
| **TypeSpec spec authoring** ([Azure/typespec-azure#6300](https://github.com/Azure/typespec-azure/issues/6300)) | 0 | 0 |
| **TypeSpec Improvements** | 0 | 0 |
| **Needs investigation** | 0 | 0 |
| **Total (unique observed cases)** | **75** | **0** |

*Overlap note:* Two `iothub` paths (`IotHubKeys`, `IotHubStats`) hit both the name-parameter helper drop and an unchecked operation segment; each path is counted once in the first sub-row.
*Comparison limit (overlapping, not additional cases):* All 75 Swagger-only paths exist verbatim in TypeSpec with 0 inline suppressions. An independent scan of all 10,451 TypeSpec paths found 3 additional non-camelCase paths outside the paired Swagger files.

## Function-level coverage

| Swagger behavior | TypeSpec outcome and limit |
| --- | --- |
| Require resource-type URL segments to use camelCase ([R3021](#scope)) | **Partial** — Checks explicit segments on standard resource models, but drops warnings when defined through shared name-parameter helpers and skips custom or generic resources ([Azure/typespec-azure#6396](https://github.com/Azure/typespec-azure/issues/6396)). |
| Reject invalid characters such as `/` or `_` inside a resource path segment ([R3021](#scope)) | **Partial** — Rejects invalid characters on direct model segments, but misses helper-defined segments and operation-level routes. |
| Exclude provider namespaces after `/providers/` from camelCase checks ([R3021](#scope)) | **Covered** — TypeSpec checks only resource path segments, never provider namespaces. |
| Avoid misflagging `{parameterName}` URL placeholders ([R3021](#scope)) | **Different** — TypeSpec checks key parameter names in a separate rule, avoiding Swagger's `{VirtualWANName}` false positive. |
| Check static segments defined on operations, actions, legacy routes, and singletons ([R3021](#scope)) | **Not covered** — TypeSpec inspects only resource model names and never validates resolved operation URL paths ([Azure/typespec-azure#6396](https://github.com/Azure/typespec-azure/issues/6396)). |

## Notes

- **Count basis:** Distinct `(project, path)` keys with a confirmed invalid or non-camelCase resource path segment. All 75 Swagger-only paths exist in TypeSpec with 0 suppressions: 1 is a confirmed Swagger false positive and 74 are confirmed valid violations missed by TypeSpec.
- **TypeSpec impact and files:** **0 impacted projects** out of **497 assessed projects** (emitting warnings from **0 distinct TypeSpec source files**, even with all 10 inline source suppressions bypassed in memory); **5,034 unique assessed TypeSpec input files** across the 497 projects (`10,451` HTTP paths inventoried).
- **Percentage:** 0% ([TypeSpec valid / Swagger valid](../../../.github/skills/swagger-to-typespec-lint-migration/references/report-authoring/GUIDANCE.md#proposed-percentage-method): `0 / 74`). Uses 0 valid TypeSpec grouped findings (0 TypeSpec false positives) divided by 74 valid Swagger grouped findings (75 grouped − 1 Swagger false positives excluded). 0 of 74 valid Swagger grouped findings are shared equivalent cases reported by both linters.
- **Difference:** Swagger minus TypeSpec: `74 - 0 = +74` valid grouped findings.
- **Raw difference:** Swagger minus TypeSpec: 244 - 0 = +244 emitted warnings. This is not a difference between valid grouped findings.
- **Population scope:** Full eligible public Azure Resource Manager TypeSpec population: 497 independent ARM projects paired with 766 latest-version Swagger root files (0 failed or unassessed; 155 non-ARM, data-plane, and shared library entrypoints excluded).
- **Revisions and run policy:** Candidate [d0ec0f05](https://github.com/Azure/typespec-azure/commit/d0ec0f0542435993d0d303fd37cd3c6b22dc59e9); specs [9996ffa6](https://github.com/Azure/azure-rest-api-specs/commit/9996ffa6a62e665a11e5acb40beee696ab46c5b5); tracking issue [Azure/typespec-azure#6352](https://github.com/Azure/typespec-azure/issues/6352). Pre-existing rule enabled by default in the public ARM TypeSpec ruleset. Both linters ran with suppressions off: TypeSpec checked all API versions together with all 10 target-rule inline suppressions bypassed in memory (still emitting 0 warnings across all 497 projects); Swagger reused hash-verified baseline results for the latest selected API version with README suppressions off.
- **Evidence:** [Detailed cases](cases.md); [structured report data](data.json). Per-case dual pinned GitHub source links are published in cases.md; raw logs and receipts are kept locally.
