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
| [618](#notes) | [91](#notes) | [13.6%](#notes) | [16](#notes) | [5,034](#notes) |

## Why diagnostic counts differ

Supporting observations below use grouped cases (keyed by `(project, parameterName)`) for all rows except Raw diagnostics, combining duplicate warnings at the same root target into one effective violation.

| Comparison | Swagger | TypeSpec | Explanation |
| --- | ---: | ---: | --- |
| Equivalent cases | [84](cases.md#shared-cases) | [84](cases.md#shared-cases) | All [84 shared grouped cases](cases.md#shared-cases) reported by both linters on the same `(project, parameterName)` key with suppressions disabled. |
| Swagger False positives | [29](cases.md#swagger-only-false-positives) | - | [29 confirmed Swagger false positives](cases.md#swagger-only-false-positives) on non-resource or system path parameters ending in `Name` (such as `locationName` or `groupName`). |
| TypeSpec False Positives | - | [21](cases.md#typespec-only-rule-issues) | [21 confirmed TypeSpec false positives](cases.md#typespec-only-rule-issues) ([Azure/typespec-azure#6394](https://github.com/Azure/typespec-azure/issues/6394)): 15 fixed-name singletons, 4 list-only or action-response models with no path parameter, 1 closed-enum singleton, and 1 external system scope parent. |
| Functional issues | [534 (observed)](#one-sided-cases) | [21 (observed)](cases.md#typespec-only-rule-issues) | Swagger-only includes [496 TypeSpec rule misses](cases.md#swagger-only-rule-issues) ([Azure/typespec-azure#6393](https://github.com/Azure/typespec-azure/issues/6393), [Azure/typespec-azure#6394](https://github.com/Azure/typespec-azure/issues/6394)), [20 version-snapshot differences](cases.md#swagger-only-platform-policy-gaps) ([Azure/typespec-azure#5875](https://github.com/Azure/typespec-azure/issues/5875)), and [18 spec-authoring misses](cases.md#swagger-only-spec-authoring) ([Azure/typespec-azure#6390](https://github.com/Azure/typespec-azure/issues/6390), [Azure/typespec-azure#6381](https://github.com/Azure/typespec-azure/issues/6381), [Azure/typespec-azure#6372](https://github.com/Azure/typespec-azure/issues/6372), [Azure/typespec-azure#6301](https://github.com/Azure/typespec-azure/issues/6301)); TypeSpec-only includes the [21 model-only false positives](cases.md#typespec-only-rule-issues) ([Azure/typespec-azure#6394](https://github.com/Azure/typespec-azure/issues/6394)). |
| TypeSpec Improvements | - | [7](cases.md#typespec-only-valid-findings) | [7 confirmed TypeSpec-only valid findings](cases.md#typespec-only-valid-findings): 6 unpatterned resource-name path parameters whose names do not end in `Name`, plus 1 open string-union resource name. |
| Grouped cases (all observations) | [647](cases.md) | [112](cases.md) | Unique `(project, parameterName)` keys: Swagger 84 shared + 563 Swagger-only = 647 across 134 projects; TypeSpec 84 shared + 28 TypeSpec-only = 112 across 16 projects. |
| Raw diagnostics | [8,242](#notes) | [128](#notes) | Swagger fires once on every URL path occurrence of an unpatterned `*Name` parameter (8,242 raw across 298 files — 4,628 in Network alone). TypeSpec checks each resource model's `name` property once (128 raw across 118 files with 135 inline suppressions bypassed) and misses the rule gaps below. |

Matching grouped totals do not imply individual warnings pair one-to-one, and shared `(project, parameterName)` keys do not prove operation-level, path-level, or API-version-level equivalence.

## One-sided cases

Grouping warnings by `(project, parameterName)` produces **563 Swagger-only** and **28 TypeSpec-only** observed cases alongside **[84](cases.md#shared-cases)** shared keys. These categories explain why warnings differ and are not validity totals.

| Disposition | Swagger-only | TypeSpec-only |
| --- | ---: | ---: |
| **Swagger false positive** | **[29](cases.md#swagger-only-false-positives)** | 0 |
| &nbsp;&nbsp;↳ Non-resource or system path parameter ending in `Name` (such as `locationName` or `groupName`) | [29](cases.md#swagger-only-false-positives) | 0 |
| **TypeSpec rule / resolver issue** | **[496](cases.md#swagger-only-rule-issues)** | **[21](cases.md#typespec-only-rule-issues)** |
| &nbsp;&nbsp;↳ Empty name pattern (`""`) accepted as a valid pattern by the TypeSpec rule ([Azure/typespec-azure#6393](https://github.com/Azure/typespec-azure/issues/6393)) | [426](cases.md#swagger-only-empty-pattern-bypass) | 0 |
| &nbsp;&nbsp;↳ Resource-name path parameters defined directly on operations skipped by model-only check ([Azure/typespec-azure#6394](https://github.com/Azure/typespec-azure/issues/6394)) | [65](cases.md#swagger-only-inline-path-parameters) | 0 |
| &nbsp;&nbsp;↳ Shared library private-link name parameter lacks a pattern and is skipped ([Azure/typespec-azure#6394](https://github.com/Azure/typespec-azure/issues/6394)) | [5](cases.md#swagger-only-library-privatelink-parameter) | 0 |
| &nbsp;&nbsp;↳ Singleton resources with fixed literal names flagged despite having no variable path parameter ([Azure/typespec-azure#6394](https://github.com/Azure/typespec-azure/issues/6394)) | 0 | [15](cases.md#typespec-only-singleton-resources) |
| &nbsp;&nbsp;↳ List-only or action-response resource models flagged despite having no resource-name path parameter ([Azure/typespec-azure#6394](https://github.com/Azure/typespec-azure/issues/6394)) | 0 | [4](cases.md#typespec-only-list-only-and-action-response-models) |
| &nbsp;&nbsp;↳ Closed-enum singleton parameter flagged on model placeholder despite fixed enum operation path ([Azure/typespec-azure#6394](https://github.com/Azure/typespec-azure/issues/6394)) | 0 | [1](cases.md#typespec-only-closed-enum-singleton-parameter) |
| &nbsp;&nbsp;↳ External system scope parameter (`managementGroupName`) declared as a virtual parent resource ([Azure/typespec-azure#6394](https://github.com/Azure/typespec-azure/issues/6394)) | 0 | [1](cases.md#typespec-only-virtual-external-scope-parameter) |
| **TypeSpec platform / policy gap** | **[20](cases.md#swagger-only-platform-policy-gaps)** | 0 |
| &nbsp;&nbsp;↳ TypeSpec checks all API versions together, while Swagger checks an older or sibling version ([Azure/typespec-azure#5875](https://github.com/Azure/typespec-azure/issues/5875)) | [20](cases.md#swagger-only-platform-policy-gaps) | 0 |
| **TypeSpec spec authoring** ([Azure/typespec-azure#6300](https://github.com/Azure/typespec-azure/issues/6300)) | **[18](cases.md#swagger-only-spec-authoring)** | 0 |
| &nbsp;&nbsp;↳ Real Azure resources (confirmed in Bicep) left unregistered via legacy or plain models ([Azure/typespec-azure#6390](https://github.com/Azure/typespec-azure/issues/6390)) | [11](cases.md#swagger-only-spec-authoring) | 0 |
| &nbsp;&nbsp;↳ Real Azure resources (confirmed in Bicep) left unregistered via legacy base models ([Azure/typespec-azure#6381](https://github.com/Azure/typespec-azure/issues/6381)) | [4](cases.md#swagger-only-spec-authoring) | 0 |
| &nbsp;&nbsp;↳ Real Azure resources (confirmed in Bicep) opted out of standard ARM resource registration ([Azure/typespec-azure#6372](https://github.com/Azure/typespec-azure/issues/6372)) | [2](cases.md#swagger-only-spec-authoring) | 0 |
| &nbsp;&nbsp;↳ Child resource operation attached to parent `Vault` model instead of its own child model ([Azure/typespec-azure#6301](https://github.com/Azure/typespec-azure/issues/6301)) | [1](cases.md#swagger-only-spec-authoring) | 0 |
| **TypeSpec Improvements** | 0 | **[7](cases.md#typespec-only-valid-findings)** |
| &nbsp;&nbsp;↳ Unpatterned resource-name path parameters whose names do not end in `Name` (missed by Swagger's naming check) | 0 | [6](cases.md#typespec-only-non-name-resource-path-parameters) |
| &nbsp;&nbsp;↳ Open string-union resource-name parameter allowing arbitrary strings (exempted by Swagger because an enum hint is present) | 0 | [1](cases.md#typespec-only-open-string-union-resource-parameter) |
| **Needs investigation** | 0 | 0 |
| **Total (unique observed cases)** | **563** | **28** |

## Function-level coverage

| Swagger behavior | TypeSpec outcome and limit |
| --- | --- |
| Require a regex `pattern` on resource-name path parameters ([ResourceNameRestriction](#scope)) | **Partial** — Checks the `name` property on registered ARM resources (catching 6 non-`*Name` parameters Swagger misses and avoiding 29 non-resource `*Name` false positives), but misses empty `""` patterns ([Azure/typespec-azure#6393](https://github.com/Azure/typespec-azure/issues/6393)), inline operation parameters, and shared library private-link parameters, while falsely flagging 21 singletons, list-only models, action responses, and virtual scope parents ([Azure/typespec-azure#6394](https://github.com/Azure/typespec-azure/issues/6394)). |
| Exempt parameters that use a fixed enum list ([ResourceNameRestriction](#scope)) | **Different** — TypeSpec requires an explicit pattern on open string unions (catching 1 unpatterned union), but also falsely flags fixed-name singletons and 1 closed-enum singleton ([Azure/typespec-azure#6394](https://github.com/Azure/typespec-azure/issues/6394)). |
| Exempt common system parameters such as `resourceGroupName` ([ResourceNameRestriction](#scope)) | **Covered** — TypeSpec checks resource `name` properties rather than raw path names, excluding standard system parameters except 1 virtual external management-group parent ([Azure/typespec-azure#6394](https://github.com/Azure/typespec-azure/issues/6394)). |
| Report once per path occurrence across all operations ([ResourceNameRestriction](#scope)) | **Different** — TypeSpec reports once per resource model, avoiding thousands of duplicate per-path warnings. |

## Notes

- **Count basis:** Distinct `(project, parameterName)` keys combining duplicate warnings for the same parameter into 1 grouped case. Excluding 29 confirmed Swagger false positives from 647 grouped Swagger cases leaves **618 valid Swagger findings** (84 shared + 496 TypeSpec rule misses + 20 version differences + 18 spec-authoring misses). Excluding 21 confirmed TypeSpec false positives from 112 grouped TypeSpec cases leaves **91 valid TypeSpec findings** (84 shared + 7 TypeSpec-only valid findings).
- **TypeSpec impact and files:** **16 impacted projects** out of **497 assessed projects** (emitting warnings from **118 distinct TypeSpec source files** with all **135 inline source suppressions** bypassed in memory); **5,034 unique assessed TypeSpec input files** across the 497 projects.
- **Percentage:** 13.6% [Swagger baseline recall](../../../.github/skills/swagger-to-typespec-lint-migration/references/report-authoring/GUIDANCE.md#proposed-percentage-method) (`84 / 618` equivalent grouped findings out of valid grouped Swagger findings; most missed cases come from empty `""` patterns under [Azure/typespec-azure#6393](https://github.com/Azure/typespec-azure/issues/6393) and inline/library parameters under [Azure/typespec-azure#6394](https://github.com/Azure/typespec-azure/issues/6394)).
- **Difference:** Swagger minus TypeSpec: `618 - 91 = +527` valid grouped findings.
- **Raw difference:** Swagger minus TypeSpec: 8,242 - 128 = +8,114 emitted warnings. This is not a difference between valid grouped findings (most raw Swagger difference comes from per-path repetition and 426 empty-pattern misses).
- **Population scope:** Full eligible public Azure Resource Manager TypeSpec population: 497 independent ARM projects paired with 735 latest-version Swagger root files (296 unmapped Swagger roots and 120 README-only selection exceptions remain outside the paired set).
- **Revisions and run policy:** Candidate [d0ec0f05](https://github.com/Azure/typespec-azure/commit/d0ec0f0542435993d0d303fd37cd3c6b22dc59e9); specs [9996ffa6](https://github.com/Azure/azure-rest-api-specs/commit/9996ffa6a62e665a11e5acb40beee696ab46c5b5); tracking issue [Azure/typespec-azure#6350](https://github.com/Azure/typespec-azure/issues/6350). Already enabled by default in the public ARM TypeSpec ruleset. Both linters ran with suppressions off: TypeSpec checked all API versions together with all 135 target-rule inline suppressions bypassed in memory; Swagger reused hash-verified baseline results for the latest selected API version with README suppressions off.
- **Evidence:** [Detailed cases](cases.md); [structured report data](data.json). Per-case dual pinned GitHub source links are published in cases.md; raw logs and receipts are kept locally.
