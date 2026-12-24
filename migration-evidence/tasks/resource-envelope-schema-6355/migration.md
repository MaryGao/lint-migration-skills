# Migration report: `resource-envelope-schema`

## Scope

*If any terminology in this report is unfamiliar, refer to the [shared glossary](../../../.github/skills/swagger-to-typespec-lint-migration/references/report-authoring/GUIDANCE.md#terminology) for definitions.*

- **Swagger rules:** [`RequiredPropertiesMissingInResourceModel`](https://github.com/Azure/azure-openapi-validator/blob/55717c46eebaa1e25b403510c9f131f3aaa395e9/docs/required-properties-missing-in-resource-model.md), [`AzureResourceTagsSchema`](https://github.com/Azure/azure-openapi-validator/blob/55717c46eebaa1e25b403510c9f131f3aaa395e9/docs/azure-resource-tags-schema.md).
- **TypeSpec rule:** [`resource-envelope-schema`](https://github.com/Azure/typespec-azure/blob/d0ec0f0542435993d0d303fd37cd3c6b22dc59e9/packages/typespec-azure-resource-manager/src/rules/resource-envelope-schema.md).
- **Implementation PR:** [Azure/typespec-azure#6164](https://github.com/Azure/typespec-azure/pull/6164)
- **Enablement PR:** [Azure/azure-rest-api-specs#49028](https://github.com/Azure/azure-rest-api-specs/pull/49028)

## Coverage

| Swagger valid grouped findings | TypeSpec valid grouped findings | Percentage | TypeSpec impacted projects | TypeSpec spec files |
| ---: | ---: | ---: | ---: | ---: |
| [120](#notes) | [93](cases.md#shared-cases) | [77.5%](#notes) | [1](#notes) | [92](#notes) |

## Why diagnostic counts differ

Supporting observations below use grouped cases (keyed by `(project, model, category)`) for all rows except Raw diagnostics, combining duplicate warnings at the same root target into one effective violation.

| Comparison | Swagger | TypeSpec | Explanation |
| --- | ---: | ---: | --- |
| Equivalent cases | [93](cases.md#shared-cases) | [93](cases.md#shared-cases) | All [93 shared cases](cases.md#shared-cases) are verified `Microsoft.Network` resources whose `id` property is not marked read-only; both linters flagged every one of these 93 models. |
| Swagger False positives | [560](cases.md#swagger-only-false-positives) | - | [560 confirmed Swagger false positives](cases.md#swagger-only-false-positives): 388 list and provider-operations wrappers plus 172 non-resource response models without a published Bicep resource. |
| TypeSpec False Positives | - | 0 | No TypeSpec false positives were observed. |
| Functional issues | [27](cases.md#swagger-only-spec-authoring) | 0 | [27 Bicep-confirmed Azure resources](cases.md#swagger-only-spec-authoring) that opt out of standard ARM resource registration in TypeSpec ([Azure/typespec-azure#6372](https://github.com/Azure/typespec-azure/issues/6372), [Azure/typespec-azure#6381](https://github.com/Azure/typespec-azure/issues/6381), [Azure/typespec-azure#6390](https://github.com/Azure/typespec-azure/issues/6390)). |
| TypeSpec Improvements | - | 0 | No extra TypeSpec-only findings were observed. |
| Grouped cases (all observations) | [680](cases.md) | [93](cases.md) | Unique `(project, model, category)` keys: Swagger 93 shared + 587 Swagger-only = 680; TypeSpec 93 shared + 0 TypeSpec-only = 93. |
| Raw diagnostics | [3,498](#notes) | [93](#notes) | Swagger reports once per Swagger file where a model appears (Network alone accounts for 2,962 raw warnings across multi-file roots for 231 models). TypeSpec reports once per registered ARM resource model across all versions (93 raw = 93 grouped). |

Matching grouped totals do not imply individual warnings pair one-to-one, and shared `(project, model, category)` keys do not prove operation-level, path-level, or API-version-level equivalence.

## One-sided cases

Grouping warnings by `(project, model, category)` produces **587 Swagger-only** and **0 TypeSpec-only** observed cases alongside **[93](cases.md#shared-cases)** shared keys. These categories explain why warnings differ and are not validity totals.

| Disposition | Swagger-only | TypeSpec-only |
| --- | ---: | ---: |
| **Swagger false positive** | **[560](cases.md#swagger-only-false-positives)** | 0 |
| &nbsp;&nbsp;↳ List wrappers and provider `/operations` responses flagged as ARM resources | [388](cases.md#swagger-fp-list-and-operations-wrappers) | 0 |
| &nbsp;&nbsp;↳ Non-resource GET/PUT/PATCH response payloads without a published Bicep resource | [172](cases.md#swagger-fp-non-resource-payloads) | 0 |
| **TypeSpec false positive** | 0 | 0 |
| **TypeSpec rule / resolver issue** | 0 | 0 |
| **TypeSpec platform / policy gap** | 0 | 0 |
| **TypeSpec spec authoring** ([Azure/typespec-azure#6300](https://github.com/Azure/typespec-azure/issues/6300)) | **[27](cases.md#swagger-only-spec-authoring)** | 0 |
| &nbsp;&nbsp;↳ Spec authoring: real Azure resources (confirmed in Bicep) opted out of standard ARM resource registration ([Azure/typespec-azure#6372](https://github.com/Azure/typespec-azure/issues/6372)) | [5](cases.md#spec-authoring-6372) | 0 |
| &nbsp;&nbsp;↳ Spec authoring: real Azure resources (confirmed in Bicep) left unregistered via legacy base models ([Azure/typespec-azure#6381](https://github.com/Azure/typespec-azure/issues/6381)) | [4](cases.md#spec-authoring-6381) | 0 |
| &nbsp;&nbsp;↳ Spec authoring: real Azure resources (confirmed in Bicep) left unregistered via legacy or plain models ([Azure/typespec-azure#6390](https://github.com/Azure/typespec-azure/issues/6390)) | [18](cases.md#spec-authoring-6390) | 0 |
| **TypeSpec Improvements** | 0 | 0 |
| **Needs investigation** | 0 | 0 |
| **Total (unique observed cases)** | **587** | **0** |

## Function-level coverage

| Swagger behavior | TypeSpec outcome and limit |
| --- | --- |
| Select real Azure resource models for identity checks ([RequiredPropertiesMissingInResourceModel](#scope)) | **Different** — TypeSpec checks registered ARM resources (excluding virtual resource paths), avoiding 560 Swagger false positives on wrappers and non-resource payloads while skipping 27 resources not registered as ARM resources in their specs ([Azure/typespec-azure#6372](https://github.com/Azure/typespec-azure/issues/6372), [Azure/typespec-azure#6381](https://github.com/Azure/typespec-azure/issues/6381), [Azure/typespec-azure#6390](https://github.com/Azure/typespec-azure/issues/6390)). |
| Require read-only `name`, `id`, and `type` properties on resources ([RequiredPropertiesMissingInResourceModel](#scope)) | **Covered** — Checks top-level and inherited `name`, `id`, and `type` properties as read-only across all registered resources (93 of 93 shared `Microsoft.Network` findings matched). |
| Require `tags` to be a string-to-string map ([AzureResourceTagsSchema](#scope)) | **Covered** — Checks `tags` types on all registered ARM resources; 0 violations were found by either linter across all 497 projects. |

## Notes

- **Count basis:** Distinct `(project, model, category)` keys with a confirmed resource-envelope violation. All 680 observed Swagger cases and 93 observed TypeSpec cases are fully classified: 93 shared valid `Microsoft.Network` violations + 27 valid unregistered Bicep resources = **120 valid Swagger findings**; **93 valid TypeSpec findings** (0 false positives on TypeSpec, 560 false positives excluded on Swagger).
- **TypeSpec impact and files:** **1 impacted project** (`Microsoft.Network/Network`) out of **497 assessed projects** (emitting warnings from **92 distinct TypeSpec source files**, with 0 inline suppressions in source); **5,034 unique assessed TypeSpec input files** across the 497 projects.
- **Percentage:** 77.5% ([TypeSpec valid / Swagger valid](../../../.github/skills/swagger-to-typespec-lint-migration/references/report-authoring/GUIDANCE.md#proposed-percentage-method): `93 / 120`). Uses 93 valid TypeSpec grouped findings (0 TypeSpec false positives) divided by 120 valid Swagger grouped findings (680 grouped − 560 Swagger false positives excluded). 93 of 120 valid Swagger grouped findings are shared equivalent cases reported by both linters.
- **Difference:** Swagger minus TypeSpec: `120 - 93 = +27` valid grouped findings.
- **Raw difference:** Swagger minus TypeSpec: 3,498 - 93 = +3,405 emitted warnings. This is not a difference between valid grouped findings (most raw Swagger difference comes from multi-file duplication and 560 false-positive models).
- **Population scope:** Full eligible public Azure Resource Manager TypeSpec population: 497 independent ARM projects paired with 766 latest-version Swagger root files (0 failed or unassessed; 155 non-ARM, data-plane, and shared library entrypoints excluded).
- **Revisions and run policy:** Candidate [d0ec0f05](https://github.com/Azure/typespec-azure/commit/d0ec0f0542435993d0d303fd37cd3c6b22dc59e9); specs [9996ffa6](https://github.com/Azure/azure-rest-api-specs/commit/9996ffa6a62e665a11e5acb40beee696ab46c5b5); tracking issue [Azure/typespec-azure#6355](https://github.com/Azure/typespec-azure/issues/6355). Enabled in public specs via [Azure/azure-rest-api-specs#49028](https://github.com/Azure/azure-rest-api-specs/pull/49028). Both linters ran with suppressions off: TypeSpec checked all API versions together with target-rule inline suppressions bypassed in memory (0 inline suppressions found in source); Swagger reused hash-verified baseline results for the latest selected API version with README suppressions off.
- **Evidence:** [Detailed cases](cases.md); [structured report data](data.json). Per-case dual pinned GitHub source links are published in cases.md; raw logs and receipts are kept locally.
