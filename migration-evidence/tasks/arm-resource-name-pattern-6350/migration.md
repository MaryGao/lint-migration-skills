# Migration report: `arm-resource-name-pattern`

## Scope

*If any terminology in this report is unfamiliar, refer to the [shared glossary](../../../.github/skills/swagger-to-typespec-lint-migration/references/report-authoring/GUIDANCE.md#terminology) for definitions.*

- **Swagger rules:** [`ResourceNameRestriction`](https://github.com/Azure/azure-openapi-validator/blob/55717c46eebaa1e25b403510c9f131f3aaa395e9/docs/resource-name-restriction.md).
- **TypeSpec rule:** [`arm-resource-name-pattern`](https://github.com/Azure/typespec-azure/blob/d0ec0f0542435993d0d303fd37cd3c6b22dc59e9/packages/typespec-azure-resource-manager/src/rules/arm-resource-name-pattern.md).
- **Implementation PR:** [Azure/typespec-azure#359](https://github.com/Azure/typespec-azure/pull/359)
- **Enablement PR:**

## Coverage

| Swagger valid grouped findings | TypeSpec valid grouped findings | Percentage | TypeSpec impacted projects | TypeSpec spec files |
| ---: | ---: | ---: | ---: | ---: |
| [618](#notes) | [N/A](#notes) | [N/A](#notes) | [0](#notes) | [5,034](#notes) |

## Why diagnostic counts differ

Supporting observations below are grouped by `(project, parameterName)` before filtering out false positives or unresolved cases; they are not the valid Coverage totals. Partial subtotals and functional issue categories can overlap; do not sum the first five rows.

| Comparison | Swagger | TypeSpec | Explanation |
| --- | ---: | ---: | --- |
| Equivalent cases | [N/A](#notes) | [N/A](#notes) | TypeSpec already enforces this rule in CI with inline source suppressions enabled (85 matching cases are suppressed in TypeSpec source), while Swagger ran without suppressions. |
| Swagger False positives | [29](cases.md#swagger-only-false-positives) | - | [29 confirmed Swagger false positives](cases.md#swagger-only-false-positives) on non-resource or system path parameters ending in `Name` (such as `locationName` or `groupName`). |
| TypeSpec False Positives | - | 0 | No unsuppressed TypeSpec warnings were emitted. |
| Functional issues | [533 (observed)](#one-sided-cases) | 0 | [495 TypeSpec rule misses](cases.md#swagger-only-rule-issues) ([Azure/typespec-azure#6393](https://github.com/Azure/typespec-azure/issues/6393), [Azure/typespec-azure#6394](https://github.com/Azure/typespec-azure/issues/6394)), [20 version-snapshot differences](cases.md#swagger-only-platform-policy-gaps) ([Azure/typespec-azure#5875](https://github.com/Azure/typespec-azure/issues/5875)), and [18 spec-authoring misses](cases.md#swagger-only-spec-authoring) ([Azure/typespec-azure#6390](https://github.com/Azure/typespec-azure/issues/6390), [Azure/typespec-azure#6381](https://github.com/Azure/typespec-azure/issues/6381), [Azure/typespec-azure#6372](https://github.com/Azure/typespec-azure/issues/6372), [Azure/typespec-azure#6301](https://github.com/Azure/typespec-azure/issues/6301)). |
| TypeSpec Improvements | - | 0 | No extra TypeSpec-only findings were observed. |
| Grouped cases (all observations) | [647](cases.md) | 0 | Unique `(project, parameterName)` keys: Swagger 0 shared + 647 Swagger-only = 647 across 134 projects; TypeSpec 0 shared + 0 TypeSpec-only = 0. |
| Raw diagnostics | [8,242](#notes) | 0 | Swagger fires once on every URL path occurrence of an unpatterned `*Name` parameter (8,242 raw across 298 files — 4,628 in Network alone). TypeSpec checks each resource's `name` property once and emits 0 active warnings because the rule is already enforced with source suppressions and misses the rule gaps below. |

Matching grouped totals do not imply individual warnings pair one-to-one, and shared `(project, parameterName)` keys do not prove operation-level, path-level, or API-version-level equivalence.

## One-sided cases

Grouping warnings by `(project, parameterName)` produces **647 Swagger-only** and **0 TypeSpec-only** observed cases alongside **0** shared keys. These categories explain why warnings differ and are not validity totals.

| Disposition | Swagger-only | TypeSpec-only |
| --- | ---: | ---: |
| **Swagger false positive** | **[29](cases.md#swagger-only-false-positives)** | 0 |
| &nbsp;&nbsp;↳ Non-resource or system path parameter ending in `Name` (such as `locationName` or `groupName`) | [29](cases.md#swagger-only-false-positives) | 0 |
| **TypeSpec rule / resolver issue** | **[495](cases.md#swagger-only-rule-issues)** | 0 |
| &nbsp;&nbsp;↳ Empty name pattern (`""`) accepted as a valid pattern by the TypeSpec rule ([Azure/typespec-azure#6393](https://github.com/Azure/typespec-azure/issues/6393)) | [426](cases.md#swagger-only-empty-pattern-bypass) | 0 |
| &nbsp;&nbsp;↳ Resource-name path parameters defined directly on operations skipped by model-only check ([Azure/typespec-azure#6394](https://github.com/Azure/typespec-azure/issues/6394)) | [64](cases.md#swagger-only-inline-path-parameters) | 0 |
| &nbsp;&nbsp;↳ Shared library private-link name parameter lacks a pattern and is skipped ([Azure/typespec-azure#6394](https://github.com/Azure/typespec-azure/issues/6394)) | [5](cases.md#swagger-only-library-privatelink-parameter) | 0 |
| **TypeSpec platform / policy gap** | **[20](cases.md#swagger-only-platform-policy-gaps)** | 0 |
| &nbsp;&nbsp;↳ TypeSpec checks all API versions together, while Swagger checks an older or sibling version ([Azure/typespec-azure#5875](https://github.com/Azure/typespec-azure/issues/5875)) | [20](cases.md#swagger-only-platform-policy-gaps) | 0 |
| **TypeSpec spec authoring** ([Azure/typespec-azure#6300](https://github.com/Azure/typespec-azure/issues/6300)) | **[18](cases.md#swagger-only-spec-authoring)** | 0 |
| &nbsp;&nbsp;↳ Real Azure resources (confirmed in Bicep) left unregistered via legacy or plain models ([Azure/typespec-azure#6390](https://github.com/Azure/typespec-azure/issues/6390)) | [11](cases.md#swagger-only-spec-authoring) | 0 |
| &nbsp;&nbsp;↳ Real Azure resources (confirmed in Bicep) left unregistered via legacy base models ([Azure/typespec-azure#6381](https://github.com/Azure/typespec-azure/issues/6381)) | [4](cases.md#swagger-only-spec-authoring) | 0 |
| &nbsp;&nbsp;↳ Real Azure resources (confirmed in Bicep) opted out of standard ARM resource registration ([Azure/typespec-azure#6372](https://github.com/Azure/typespec-azure/issues/6372)) | [2](cases.md#swagger-only-spec-authoring) | 0 |
| &nbsp;&nbsp;↳ Child resource operation attached to parent `Vault` model instead of its own child model ([Azure/typespec-azure#6301](https://github.com/Azure/typespec-azure/issues/6301)) | [1](cases.md#swagger-only-spec-authoring) | 0 |
| **TypeSpec Improvements** | **[85](cases.md#swagger-only-valid-findings)** | 0 |
| &nbsp;&nbsp;↳ Suppressed inline in TypeSpec source while Swagger ran without README suppressions | [85](cases.md#swagger-only-valid-findings) | 0 |
| **Needs investigation** | 0 | 0 |
| **Total (unique observed cases)** | **647** | **0** |

## Function-level coverage

| Swagger behavior | TypeSpec outcome and limit |
| --- | --- |
| Require a regex `pattern` on resource-name path parameters ([ResourceNameRestriction](#scope)) | **Partial** — Checks the `name` property on registered ARM resources (avoiding non-resource `*Name` false positives), but misses empty `""` patterns ([Azure/typespec-azure#6393](https://github.com/Azure/typespec-azure/issues/6393)), inline operation parameters ([Azure/typespec-azure#6394](https://github.com/Azure/typespec-azure/issues/6394)), and shared library private-link parameters ([Azure/typespec-azure#6394](https://github.com/Azure/typespec-azure/issues/6394)). |
| Exempt parameters that use a fixed enum list ([ResourceNameRestriction](#scope)) | **Different** — TypeSpec requires an explicit pattern and does not automatically exempt enum or union resource names. |
| Exempt common system parameters such as `resourceGroupName` ([ResourceNameRestriction](#scope)) | **Covered** — TypeSpec checks resource `name` properties rather than raw path names, naturally excluding system scope parameters. |
| Report once per path occurrence across all operations ([ResourceNameRestriction](#scope)) | **Different** — TypeSpec reports once per resource model, avoiding thousands of duplicate per-path warnings. |

## Notes

- **Count basis:** Distinct `(project, parameterName)` keys with a confirmed missing resource-name pattern. Excluding 29 Swagger false positives leaves 618 confirmed valid Swagger cases (85 suppressed in TypeSpec source, 495 missed by TypeSpec rule issues, 20 version differences, 18 spec-authoring misses). Complete unsuppressed TypeSpec valid findings are `N/A` due to differing suppression settings.
- **TypeSpec impact and files:** **0 impacted projects** (unsuppressed) out of **497 assessed projects** (1 project, `Microsoft.AzureResilienceManagement`, reported a compiler feature-flag error and had 0 Swagger findings); **0 diagnostic-source files**; **5,034 unique assessed TypeSpec input files** across the 497 projects.
- **Percentage:** N/A. TypeSpec ran with inline source suppressions enabled while Swagger ran without suppressions, so unsuppressed counts cannot establish [Swagger baseline recall](../../../.github/skills/swagger-to-typespec-lint-migration/references/report-authoring/GUIDANCE.md#proposed-percentage-method).
- **Difference:** Swagger minus TypeSpec on complete valid totals is `N/A` because suppression policies differ between linters.
- **Raw difference:** Swagger minus TypeSpec: 8,242 - 0 = +8,242 emitted warnings. This is not a difference between valid grouped findings.
- **Population scope:** Full eligible public Azure Resource Manager TypeSpec population: 497 independent ARM projects paired with 735 latest-version Swagger root files (296 unmapped Swagger roots and 120 README-only selection exceptions remain outside the paired set).
- **Revisions and run policy:** Candidate [d0ec0f05](https://github.com/Azure/typespec-azure/commit/d0ec0f0542435993d0d303fd37cd3c6b22dc59e9); specs [9996ffa6](https://github.com/Azure/azure-rest-api-specs/commit/9996ffa6a62e665a11e5acb40beee696ab46c5b5); tracking issue [Azure/typespec-azure#6350](https://github.com/Azure/typespec-azure/issues/6350). Already enabled by default in the public ARM TypeSpec ruleset. TypeSpec checked all API versions together with inline source suppressions kept; Swagger reused hash-verified baseline results for the latest selected API version with README suppressions off.
- **Evidence:** [Detailed cases](cases.md); [structured report data](data.json). Per-case dual pinned GitHub source links are published in cases.md; raw logs and receipts are kept locally.
