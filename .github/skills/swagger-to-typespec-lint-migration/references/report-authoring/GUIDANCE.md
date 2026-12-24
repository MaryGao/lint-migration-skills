# Guide: evidence-backed migration reports

## Status and files

This guide defines how to author and maintain migration reports using a **two-step workflow** that separates collected evidence (**data**) from presentation (**format**):

1. **Step 1 — Collect and save data (`cases.md` + `data.json`):** Run paired validation and gap analysis, write per-case source evidence in `cases.md`, and save all structured counts, links, dispositions, function-level checks, and notes in one canonical `data.json` file alongside `cases.md`.
2. **Step 2 — Render and verify format (`migration.md`):** Render `migration.md` deterministically from `data.json` using `node tools/report-renderer/render-report.mjs <path-to-data.json>` (or `npm run render:all` for all published tasks), following the [report template](migration.md). Verify with `node tools/report-verifier/verify-report.mjs <path-to-migration.md>` (or `npm run verify:all`).

When report formatting requirements change in the future, update the template and renderer and re-render all reports directly from their saved `data.json` files — **no full coverage rerun is required**.

Keep detailed evidence intact when revising an existing report; the [resource-missing-list example](../../../../../migration-evidence/tasks/resource-missing-list-6356/migration.md) shows both confirmed subtotals and unresolved complete totals (`N/A`).

**Audience and tone:** Write `migration.md` for readers who do **not** have TypeSpec or Swagger implementation context (product managers, service owners, engineering leads). Use **simple, direct, plain-English wording**. Do **not** include internal compiler, resolver, plugin, or template implementation details (such as internal helper function names, decorator/template class names, or validator plugin hooks) in `migration.md`; keep technical specifics in linked GitHub issues, `cases.md`, or `data.json` metadata.

**Idempotent (stateless) reports:** Every `migration.md` must describe **only the current run** as a clean standalone snapshot. Do **not** mention previous runs, earlier classifications, or prior bugs that have already been fixed/eliminated (for example, do not write "previously ...", "prior ... resolved by ...", "eliminated by bugfix ...", or "counted under Functional issues below"). When a row count is `0`, write a short direct statement such as `No TypeSpec false positives.` — readers do not need to care about previous runs.

**Link every rule and number:** Whenever `migration.md` mentions a rule, issue, PR, or non-zero/non-applicable metric, link it directly to the relevant documentation, case list, issue, or note that explains it:
- Link every Swagger rule and TypeSpec rule to its human-readable rule documentation (pinned to a commit when available).
- Link every `Coverage` value to the `#notes` bullet or `cases.md` section that explains how it was counted (or why it is `N/A`).
- Link every non-zero count (and `N/A`) in `Why diagnostic counts differ` and `One-sided cases` to its exact `cases.md#<anchor>` section, `#one-sided-cases`, or `#notes`.
- Link every tracked GitHub issue or PR using clickable `owner/repo#number` links — never leave bare `#1234` references.

## Write the report in this order

1. **Pin scope and inputs:** Record the original Swagger rule(s), TypeSpec rule, pinned revisions, grouping key, version selection policy, and suppression policy in `data.json`. Run **both** Swagger and TypeSpec with **suppressions disabled for the target rule** (Swagger with README suppressions off; TypeSpec with target-rule `#suppress` bypassed in an isolated in-memory read wrapper without editing the specs checkout). Record how many `#suppress` directives exist in source separately in `data.json` and `Notes`.
2. **Group every diagnostic by root violation:** Every metric in `Coverage`, `Why diagnostic counts differ` (except `Raw diagnostics`), and `One-sided cases` uses the **grouped concept** — multiple raw diagnostics pointing to the same root place or effective violation (such as multi-file Swagger repeats or multiple paths on the same resource target) count as **1 grouped case**, showing how many effective violations exist in reality.
3. **Match shared cases (`Equivalent cases`):** Count grouped cases reported by **both** TypeSpec and Swagger as `Equivalent cases`. Keep pinned TypeSpec and Swagger source links in `cases.md`.
4. **Classify every one-sided case:** Audit Swagger-only and TypeSpec-only grouped cases to separate confirmed false positives (`Swagger False positives`, `TypeSpec False Positives`), observed gaps (`Functional issues`: rule/resolver issues, platform/versioning gaps, spec-authoring issues), and extra valid TypeSpec coverage (`TypeSpec Improvements`).
5. **Compute Coverage from grouped totals (strictly excluding false positives):**
   - `Swagger valid grouped findings` = `Grouped Swagger - Swagger False positives` (**never** includes Swagger false positives)
   - `TypeSpec valid grouped findings` = `Grouped TypeSpec - TypeSpec False Positives` (**never** includes TypeSpec false positives)
   - `Percentage` = `TypeSpec valid grouped findings / Swagger valid grouped findings × 100` (`# of TypeSpec valid / # of Swagger valid × 100`; use `N/A` **only** when `Swagger valid grouped findings = 0`)
   - `TypeSpec impacted projects` = distinct TypeSpec projects with at least 1 unsuppressed finding for the rule (never `0` when TypeSpec has findings)
   - `TypeSpec spec files` = distinct **impacted** TypeSpec (`.tsp`) files that contain at least 1 unsuppressed finding for the rule (not all referenced/assessed `.tsp` files in the repo; state the full assessed file count as the denominator in `Notes`)

## Presentation rules

- **Scope:** Start with the italic sentence: `*If any terminology in this report is unfamiliar, refer to the [shared glossary](...) for definitions.*` pointing to the [Terminology section](#terminology) below. Include these bullets:
  - `Swagger rules:` clickable rule names/codes linking to their rule documentation.
  - `TypeSpec rule:` clickable TypeSpec rule name linking to its rule documentation.
  - `Implementation PR:` link **only** to the implementation PR (or initial pre-split import commit), never a tracking issue.
  - `Follow-up Fix PR:` *(include only when the rule has follow-up fix PRs)* link **only** to the follow-up fix PR(s), never a tracking issue.
  - `Enablement PR:` link **only** to the specs enablement PR, or leave empty if none exists. Put activation/release details in `Notes`.
- **Coverage:** One 5-column table, one data row: `Swagger valid grouped findings | TypeSpec valid grouped findings | Percentage | TypeSpec impacted projects | TypeSpec spec files`. Link every cell to `#notes` or its `cases.md` anchor. Report complete grouped numbers (never `N/A` for assessed full runs unless `Swagger valid grouped findings = 0`). Count distinct projects with observed unsuppressed TypeSpec diagnostics for `TypeSpec impacted projects` and distinct **impacted** TypeSpec (`.tsp`) files containing those diagnostics for `TypeSpec spec files` (put total assessed projects/files as denominators in `Notes`).
- **Why diagnostic counts differ:** Preserve a detailed 4-column comparison table (`Comparison | Swagger | TypeSpec | Explanation`) with **exactly these 7 rows in this exact order**:
  1. `Equivalent cases` — grouped cases found by **both** TypeSpec and Swagger
  2. `Swagger False positives` (`-` in TypeSpec column) — grouped Swagger false positives
  3. `TypeSpec False Positives` (`-` in Swagger column) — **only** grouped false positives introduced by the **TypeSpec rule implementation itself**. Cases caused by **spec authoring** (`#6300` sub-issues, `#5886`) or **other shared helpers** (such as resource-discovery helpers) must **not** be marked as `TypeSpec False Positives`; classify them under `Functional issues`.
  4. `Functional issues` — remaining one-sided gaps caused by non-FP rule/helper issues, platform/versioning/policy gaps, or spec-authoring issues
  5. `TypeSpec Improvements` (`-` in Swagger column) — grouped extra valid findings or approved broader checks reported only by TypeSpec (`Swagger-only` is always `0` in `One-sided cases`)
  6. `Grouped cases (all observations)` — **exact sum of rows 1–5 on both columns** (`Swagger = Equivalent + Swagger FP + Functional`, `TypeSpec = Equivalent + TypeSpec FP + Functional + Improvements`)
  7. `Raw diagnostics` — raw emitted occurrences before grouping
  Rows 1–5 form a clean, non-overlapping partition of `Grouped cases (all observations)` so every column adds up directly and `Swagger valid grouped findings = Grouped Swagger − Swagger FP = Equivalent + Functional (Swagger)`. Use `-` for inapplicable cells and `0` only for measured zeroes. Link every non-zero count to its explanation (`cases.md#...`, `#one-sided-cases`, or `#notes`). Keep the matching caveat directly below the table.
- **Difference:** `Swagger valid grouped findings` minus `TypeSpec valid grouped findings`, stated in `Notes` alongside `Raw difference` (`rawSwagger - rawTypespec`).
- **One-sided cases:** Preserve the two-level disposition table (`Disposition | Swagger-only | TypeSpec-only`) with the **7 canonical top-level categories in exact order**, aligned 1-to-1 with `Why diagnostic counts differ` and `Coverage`:
  1. `**Swagger false positive**` (`Swagger-only` = `Swagger False positives` in Table 2; `TypeSpec-only` = `0`)
  2. `**TypeSpec false positive**` (`Swagger-only` = `0`; `TypeSpec-only` = `TypeSpec False Positives` in Table 2 — **strictly rule-introduced bugs only**; never spec authoring or other shared helpers)
  3. `**TypeSpec rule / resolver issue**` (non-FP rule/resolver gaps)
  4. `**TypeSpec platform / policy gap**` (non-FP platform/versioning/policy gaps)
  5. `**TypeSpec spec authoring**` (non-FP spec-authoring gaps)
     - *(The sum of rows 3 + 4 + 5 equals `Functional issues` in Table 2 on both columns!)*
  6. `**TypeSpec Improvements**` (`Swagger-only` = `0`; `TypeSpec-only` = `TypeSpec Improvements` in Table 2)
  7. `**Needs investigation**`
  followed by `**Total (unique observed cases)**`. Include indented plain-English cause sub-rows (`&nbsp;&nbsp;↳ ...`) summing to each non-zero parent row, with clickable tracking issue links beside tracked causes and clickable `cases.md#<anchor>` links on every non-zero count. Whenever a case is caused by an API version difference (such as `Azure/typespec-azure#5875`), explicitly include the word `version` in both the `Why diagnostic counts differ` explanation and the `One-sided cases` sub-row label. Use plain `0` for zero counts and omit zero-only sub-rows. Keep comparison-limit or overlap notes concisely below the table.
- **Function-level coverage:** One short, plain-English row per mapped Swagger requirement, linking every Swagger rule name/code to its documentation and avoiding internal compiler/validator API jargon.
- **Notes:** Put count basis, TypeSpec impact and files basis (including impacted `.tsp` source files and any `#suppress` directives bypassed during the comparison), percentage formula and fraction, valid difference, raw difference, population scope, revisions and run policy, and evidence links (`cases.md` and `data.json`) here in simple, direct bullets.

## Proposed percentage method

Coverage percentage is `TypeSpec valid grouped findings / Swagger valid grouped findings × 100`, where:
- `TypeSpec valid grouped findings` = `Grouped TypeSpec - TypeSpec False Positives` (excludes all TypeSpec false positives).
- `Swagger valid grouped findings` = `Grouped Swagger - Swagger False positives` (excludes all Swagger false positives).

State the exact fraction in `Notes` (alongside the `Equivalent cases` shared count so readers can see both overall valid coverage ratio and direct overlap). Values above `100%` mean TypeSpec reports more valid grouped findings than Swagger (for example, broader Azure scopes or additional checks). Report `N/A` **only** when `Swagger valid grouped findings = 0`.

## Validation and publication

1. Render `migration.md` from `data.json`: `node tools/report-renderer/render-report.mjs <path-to-data.json>` (or `npm run render:all`).
2. Run the automated verifier: `node tools/report-verifier/verify-report.mjs <path-to-migration.md>` (or `npm run verify:all`).
3. Confirm `render-report.mjs --all --check` passes (no manual drift between `data.json` and `migration.md`), `npm test` passes, and `git diff --check` is clean.
4. Keep all links to published reports on fixed `blob/main/...` URLs and publish only authorized public evidence with no credentials, personal data, or local filesystem paths.

## Terminology

Define each report's exact grouping key and population in `Notes`. These shared definitions explain common report terms in plain English.

| Term | Meaning |
| --- | --- |
| Implementation PR | The pull request that implements the TypeSpec rule in `Azure/typespec-azure` (or its initial pre-split import commit). |
| Follow-up Fix PR | Optional pull request(s) fixing rule bugs after initial implementation (shown in `Scope` only when present). |
| Enablement PR | The pull request that turns the rule on in `Azure/azure-rest-api-specs` (blank if not yet opened or already enabled by default). |
| Population | The pinned set of Azure service specs checked by both linters, with excluded or unassessed inputs noted separately. |
| TypeSpec impacted projects | Distinct TypeSpec service projects that emitted at least one observed diagnostic for this rule (including any false positives). |
| TypeSpec spec files | Distinct **impacted** TypeSpec (`.tsp`) files that contain at least one observed diagnostic for this rule (not all referenced/assessed files in the repo; total assessed `.tsp` files are noted in `Notes`). |
| Raw diagnostic | One individual warning/error emitted before grouping. One issue can emit multiple raw diagnostics across files or paths. |
| Group / case key | The unit used to combine duplicate warnings into one case (for example, one resource model or one HTTP path per project). |
| Observed grouped cases | All distinct case keys reported before filtering out false positives or unresolved cases. |
| Valid grouped finding | A distinct case key with at least one confirmed real violation of the rule. Excludes false positives and unresolved cases. |
| Known valid subtotal | Confirmed valid cases already verified when complete population validity is not yet established. |
| Shared group | A case key reported by both Swagger and TypeSpec; does not by itself prove both found the exact same violation. |
| Equivalent cases | Grouped cases reported by **both** TypeSpec and Swagger for the same root violation/target. |
| One-sided finding | A case key reported by only one linter; requires evidence to determine whether it is a false positive, a gap, or an improvement. |
| False positive | A warning that does not represent a real violation of the rule. Kept in evidence, excluded from valid totals and recall percentage. |
| Functional issues | Observed gaps caused by rule bugs, platform/versioning limits, or how a spec was authored. Because cause and validity are separate, a functional-issue group can contain either false positives or real missed findings. |
| TypeSpec Improvements | Valid findings or approved broader checks reported by TypeSpec that go beyond the original Swagger rule (for example, checking additional Azure scopes or exact paths). |
| Grouped cases difference | Complete valid Swagger grouped findings minus complete valid TypeSpec grouped findings. Positive means Swagger has more valid findings; `N/A` if either total is not established. |
| Percentage | `TypeSpec valid grouped findings / Swagger valid grouped findings × 100` (strictly excluding false positives on both sides), with the exact fraction explained in `Notes`. |
| Swagger baseline recall | Share of valid Swagger findings also caught by TypeSpec: `M / (M + S) × 100` (`M` = matched valid findings, `S` = unmatched valid Swagger findings). |
| Behavior coverage | Plain-English mapping of each requirement in the original Swagger rule(s) to what TypeSpec checks and any known limits. |
| Many-to-one migration | Multiple original Swagger rules combined into one TypeSpec rule; overlapping findings are deduplicated when counting unique cases. |
| `-` | This row does not apply to this linter (not a measured zero). |
| `0` | A measured count of zero. |
| `N/A` | Not established from current evidence (for example, shared cases not individually verified or different suppression settings across linters). Explained in `Notes`. |

### Shared issue definitions (consistent across all rules)

Every tracked cross-rule issue has one canonical type, disposition category, and plain-English definition in [`registry/issue-catalog.json`](../../../../../registry/issue-catalog.json) (enforced by `render-report.mjs` and `verify-report.mjs`):

| Issue | Type | Canonical category | Consistent definition |
| --- | --- | --- | --- |
| [Azure/typespec-azure#5919](https://github.com/Azure/typespec-azure/issues/5919) | Resolver issue | `TypeSpec rule / resolver issue` | Custom Azure resources omitted by TypeSpec resource discovery |
| [Azure/typespec-azure#6388](https://github.com/Azure/typespec-azure/issues/6388) | Resolver issue | `TypeSpec rule / resolver issue` | Operations with parameterized resource-type segments omitted by TypeSpec resource discovery |
| [Azure/typespec-azure#5875](https://github.com/Azure/typespec-azure/issues/5875) | Platform / versioning gap | `TypeSpec platform / policy gap` | API version difference: TypeSpec checks all API versions together, while Swagger checks one selected version |
| [Azure/typespec-azure#5861](https://github.com/Azure/typespec-azure/issues/5861) | Platform / policy gap | `TypeSpec platform / policy gap` | Policy difference: intentional scope or deduplication difference between TypeSpec and Swagger |
| [Azure/typespec-azure#5886](https://github.com/Azure/typespec-azure/issues/5886) | Spec authoring issue | `TypeSpec spec authoring` | List GET written as a parent action or custom-routed operation instead of a standard resource list |
| [Azure/typespec-azure#6300](https://github.com/Azure/typespec-azure/issues/6300) | Spec authoring issue | `TypeSpec spec authoring` | Umbrella epic for TypeSpec spec-authoring issues (`#6301`, `#6303`, `#6304`, `#6372`, `#6379`, `#6381`, `#6390`) |
| [Azure/typespec-azure#6301](https://github.com/Azure/typespec-azure/issues/6301) | Spec authoring issue | `TypeSpec spec authoring` | Child resource operation bound to a parent resource model instead of its own child model |
| [Azure/typespec-azure#6303](https://github.com/Azure/typespec-azure/issues/6303) | Spec authoring issue | `TypeSpec spec authoring` | POST action (`createQueryKey`) written as a resource create operation |
| [Azure/typespec-azure#6304](https://github.com/Azure/typespec-azure/issues/6304) | Spec authoring issue | `TypeSpec spec authoring` | Resource PUT, PATCH, or DELETE defined outside standard resource operations |
| [Azure/typespec-azure#6372](https://github.com/Azure/typespec-azure/issues/6372) | Spec authoring issue | `TypeSpec spec authoring` | Real Azure resources (confirmed in Bicep) opted out of standard ARM resource registration |
| [Azure/typespec-azure#6379](https://github.com/Azure/typespec-azure/issues/6379) | Spec authoring issue | `TypeSpec spec authoring` | Non-resource or child sub-routes attached to a parent resource model |
| [Azure/typespec-azure#6381](https://github.com/Azure/typespec-azure/issues/6381) | Spec authoring issue | `TypeSpec spec authoring` | Real Azure resources (confirmed in Bicep) left unregistered via legacy base models |
| [Azure/typespec-azure#6390](https://github.com/Azure/typespec-azure/issues/6390) | Spec authoring issue | `TypeSpec spec authoring` | Real Azure resources (confirmed in Bicep) left unregistered via legacy or plain models |

### Validity is separate from cause

Cause categories (`Swagger false positive`, `TypeSpec rule / resolver issue`, `TypeSpec platform / policy gap`, `TypeSpec spec authoring`, `TypeSpec Improvements`) explain **why** a difference happened, while validity (**valid**, **false positive**, or **unresolved**) records **whether the API actually violates the rule**. Record both independently in `data.json` and `cases.md`:
- A spec-authoring mismatch can still correspond to a real missing operation (valid) or to an operation that already exists under a custom route (false positive).
- Use one primary cause per grouped case; record overlapping version or scope limits in a separate note rather than double-counting cases.
- Withhold a percentage (`N/A`) whenever complete validity, matching, or comparable suppression policy is not established, or when the denominator is zero.
