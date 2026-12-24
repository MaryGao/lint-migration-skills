# Guide: evidence-backed migration reports

## Status and files

This guide defines how to author and maintain migration reports using a **two-step workflow** that separates collected evidence (**data**) from presentation (**format**):

1. **Step 1 — Collect and save data (`cases.md` + `data.json`):** Run paired validation and gap analysis, write per-case source evidence in `cases.md`, and save all structured counts, links, dispositions, function-level checks, and notes in one canonical `data.json` file alongside `cases.md`.
2. **Step 2 — Render and verify format (`migration.md`):** Render `migration.md` deterministically from `data.json` using `node tools/report-renderer/render-report.mjs <path-to-data.json>` (or `npm run render:all` for all published tasks), following the [report template](migration.md). Verify with `node tools/report-verifier/verify-report.mjs <path-to-migration.md>` (or `npm run verify:all`).

When report formatting requirements change in the future, update the template and renderer and re-render all reports directly from their saved `data.json` files — **no full coverage rerun is required**.

Keep detailed evidence intact when revising an existing report; the [resource-missing-list example](../../../../../migration-evidence/tasks/resource-missing-list-6356/migration.md) shows both confirmed subtotals and unresolved complete totals (`N/A`).

**Audience and tone:** Write `migration.md` for readers who do **not** have TypeSpec or Swagger implementation context (product managers, service owners, engineering leads). Use **simple, direct, plain-English wording**. Do **not** include internal compiler, resolver, plugin, or template implementation details (such as internal helper function names, decorator/template class names, or validator plugin hooks) in `migration.md`; keep technical specifics in linked GitHub issues, `cases.md`, or `data.json` metadata.

**Link every rule and number:** Whenever `migration.md` mentions a rule, issue, PR, or non-zero/non-applicable metric, link it directly to the relevant documentation, case list, issue, or note that explains it:
- Link every Swagger rule and TypeSpec rule to its human-readable rule documentation (pinned to a commit when available).
- Link every `Coverage` value to the `#notes` bullet or `cases.md` section that explains how it was counted (or why it is `N/A`).
- Link every non-zero count (and `N/A`) in `Why diagnostic counts differ` and `One-sided cases` to its exact `cases.md#<anchor>` section, `#one-sided-cases`, or `#notes`.
- Link every tracked GitHub issue or PR using clickable `owner/repo#number` links — never leave bare `#1234` references.

## Write the report in this order

1. **Pin scope and inputs:** Record the original Swagger rule(s), TypeSpec rule, pinned revisions, grouping key, version selection policy, and suppression policy in `data.json`.
2. **Audit validity separately for each linter:** Inspect source evidence where needed; do not assume every shared key, authoring issue, platform limitation, or intentional difference is a valid finding. An editorial refresh reuses established evidence rather than reopening completed investigations unless requested.
3. **Count distinct valid groups:** Exclude groups supported only by false-positive or unresolved observations. A group containing several diagnostics counts once if at least one real violation is confirmed. State this case-key unit clearly without calling it a count of individual defects.
4. **Establish matching separately:** A shared `(service, model)` or `(project, path)` key can hold different violations; different model keys can refer to the same underlying violation. Keep both pinned TypeSpec and Swagger source links in `cases.md`.
5. **Reconcile grouped validity before calculating totals, difference, or percentage:** Audit raw multiplicities independently; never subtract raw false-positive occurrences from grouped totals.
6. **Fill Coverage cells last:** If complete validity or matching remains unresolved (or suppression settings differ across linters), use `N/A` and explain the exact reason in `Notes`. Show known valid subtotals in `Notes` or labeled rows rather than inventing complete totals. Count impacted TypeSpec projects separately from assessed projects, and state the exact basis for assessed TypeSpec spec files.

## Presentation rules

- **Scope:** Start with the italic sentence: `*If any terminology in this report is unfamiliar, refer to the [shared glossary](...) for definitions.*` pointing to the [Terminology section](#terminology) below. Include exactly four bullets:
  - `Swagger rules:` clickable rule names/codes linking to their rule documentation.
  - `TypeSpec rule:` clickable TypeSpec rule name linking to its rule documentation.
  - `Implementation PR:` link **only** to the implementation PR (never a tracking issue), or leave empty if none exists.
  - `Enablement PR:` link **only** to the specs enablement PR, or leave empty if none exists. Put activation/release details in `Notes`.
- **Coverage:** One 5-column table, one data row: `Swagger valid grouped findings | TypeSpec valid grouped findings | Percentage | TypeSpec impacted projects | TypeSpec spec files`. Link every cell to `#notes` or its `cases.md` anchor. Count distinct projects with observed TypeSpec diagnostics (not all assessed projects), and use unique assessed TypeSpec input files for spec files (distinguishing diagnostic-source files in `Notes`). Use `N/A` when required evidence is unavailable — never substitute service counts for projects or diagnostic counts for files.
- **Why diagnostic counts differ:** Preserve a detailed 4-column comparison table (`Comparison | Swagger | TypeSpec | Explanation`) with **exactly these 7 rows in this exact order**:
  1. `Equivalent cases`
  2. `Swagger False positives` (`-` in TypeSpec column)
  3. `TypeSpec False Positives` (`-` in Swagger column)
  4. `Functional issues`
  5. `TypeSpec Improvements` (`-` in Swagger column)
  6. `Grouped cases (all observations)`
  7. `Raw diagnostics`
  Use grouped-case units for the first six rows and emitted occurrences only for `Raw diagnostics`. Use `-` for inapplicable cells and `0` only for measured zeroes. Link every non-zero count and `N/A` cell to its explanation (`cases.md#...`, `#one-sided-cases`, or `#notes`). Label partial counts as `(known subtotal)` and functional cause counts as `(observed)` where they are not complete validity totals. Keep the matching caveat directly below the table.
- **Difference:** Use the same complete valid totals as `Coverage`, with sign convention `Swagger minus TypeSpec` stated in `Notes`. If either total is `N/A`, the difference is `N/A`.
- **One-sided cases:** Preserve the two-level disposition table (`Disposition | Swagger-only | TypeSpec-only`) with the **6 canonical top-level categories in exact order**:
  1. `**Swagger false positive**`
  2. `**TypeSpec rule / resolver issue**`
  3. `**TypeSpec platform / policy gap**`
  4. `**TypeSpec spec authoring**`
  5. `**TypeSpec Improvements**`
  6. `**Needs investigation**`
  followed by `**Total (unique observed cases)**`. Include indented plain-English cause sub-rows (`&nbsp;&nbsp;↳ ...`) for every non-zero category, with clickable tracking issue links beside tracked causes and clickable `cases.md#<anchor>` links on every non-zero count. Use plain `0` for zero counts and omit zero-only sub-rows. Keep comparison-limit or overlap notes concisely below the table.
- **Function-level coverage:** One short, plain-English row per mapped Swagger requirement, linking every Swagger rule name/code to its documentation and avoiding internal compiler/validator API jargon.
- **Notes:** Put count basis, TypeSpec impact and files basis, known valid subtotals (or why complete totals are `N/A`), percentage formula/provenance, valid difference, raw difference, population scope, revisions and run policy, and evidence links (`cases.md` and `data.json`) here in simple, direct bullets.

## Proposed percentage method

Use an approved collection policy if one exists. Otherwise, proposed Swagger baseline recall is `M / (M + S) × 100`, where:
- `M` is the number of valid Swagger baseline findings equivalently detected by TypeSpec in the comparable assessed scope.
- `S` is the number of valid Swagger baseline findings not matched by TypeSpec in that same scope.

State the metric name, fraction, scope, validity basis, and matching basis in `Notes`. Additional valid TypeSpec findings (`TypeSpec Improvements`) do not inflate recall. When `M + S = 0`, or when validity, matching, or suppression settings are not comparable across both linters, report `N/A` rather than `100%` or `0%`.

## Validation and publication

1. Render `migration.md` from `data.json`: `node tools/report-renderer/render-report.mjs <path-to-data.json>` (or `npm run render:all`).
2. Run the automated verifier: `node tools/report-verifier/verify-report.mjs <path-to-migration.md>` (or `npm run verify:all`).
3. Confirm `render-report.mjs --all --check` passes (no manual drift between `data.json` and `migration.md`), `npm test` passes, and `git diff --check` is clean.
4. Keep all links to published reports on fixed `blob/main/...` URLs and publish only authorized public evidence with no credentials, personal data, or local filesystem paths.

## Terminology

Define each report's exact grouping key and population in `Notes`. These shared definitions explain common report terms in plain English.

| Term | Meaning |
| --- | --- |
| Implementation PR | The pull request that implements the TypeSpec rule in `Azure/typespec-azure`. |
| Enablement PR | The pull request that turns the rule on in `Azure/azure-rest-api-specs` (blank if not yet opened or already enabled by default). |
| Population | The pinned set of Azure service specs checked by both linters, with excluded or unassessed inputs noted separately. |
| TypeSpec impacted projects | Distinct TypeSpec service projects that emitted at least one observed diagnostic for this rule (including any false positives). |
| TypeSpec spec files | Unique TypeSpec (`.tsp`) input files checked across all assessed projects. Files that actually produced diagnostics are noted separately in `Notes`. |
| Raw diagnostic | One individual warning/error emitted before grouping. One issue can emit multiple raw diagnostics across files or paths. |
| Group / case key | The unit used to combine duplicate warnings into one case (for example, one resource model or one HTTP path per project). |
| Observed grouped cases | All distinct case keys reported before filtering out false positives or unresolved cases. |
| Valid grouped finding | A distinct case key with at least one confirmed real violation of the rule. Excludes false positives and unresolved cases. |
| Known valid subtotal | Confirmed valid cases already verified when complete population validity is not yet established. |
| Shared group | A case key reported by both Swagger and TypeSpec; does not by itself prove both found the exact same violation. |
| Equivalent valid finding | Source evidence confirms Swagger and TypeSpec flagged the exact same real violation under comparable scope and version assumptions. |
| One-sided finding | A case key reported by only one linter; requires evidence to determine whether it is a false positive, a gap, or an improvement. |
| False positive | A warning that does not represent a real violation of the rule. Kept in evidence, excluded from valid totals and recall percentage. |
| Functional issues | Observed gaps caused by rule bugs, platform/versioning limits, or how a spec was authored. Because cause and validity are separate, a functional-issue group can contain either false positives or real missed findings. |
| TypeSpec Improvements | Valid findings or approved broader checks reported by TypeSpec that go beyond the original Swagger rule (for example, checking additional Azure scopes or exact paths). |
| Grouped cases difference | Complete valid Swagger grouped findings minus complete valid TypeSpec grouped findings. Positive means Swagger has more valid findings; `N/A` if either total is not established. |
| Percentage | A named coverage metric (proposed default: Swagger baseline recall) with its fraction and scope explained in `Notes`. Never a simple ratio of raw totals. |
| Swagger baseline recall | Share of valid Swagger findings also caught by TypeSpec: `M / (M + S) × 100` (`M` = matched valid findings, `S` = unmatched valid Swagger findings). |
| Behavior coverage | Plain-English mapping of each requirement in the original Swagger rule(s) to what TypeSpec checks and any known limits. |
| Many-to-one migration | Multiple original Swagger rules combined into one TypeSpec rule; overlapping findings are deduplicated when counting unique cases. |
| `-` | This row does not apply to this linter (not a measured zero). |
| `0` | A measured count of zero. |
| `N/A` | Not established from current evidence (for example, shared cases not individually verified or different suppression settings across linters). Explained in `Notes`. |

### Validity is separate from cause

Cause categories (`Swagger false positive`, `TypeSpec rule / resolver issue`, `TypeSpec platform / policy gap`, `TypeSpec spec authoring`, `TypeSpec Improvements`) explain **why** a difference happened, while validity (**valid**, **false positive**, or **unresolved**) records **whether the API actually violates the rule**. Record both independently in `data.json` and `cases.md`:
- A spec-authoring mismatch can still correspond to a real missing operation (valid) or to an operation that already exists under a custom route (false positive).
- Use one primary cause per grouped case; record overlapping version or scope limits in a separate note rather than double-counting cases.
- Withhold a percentage (`N/A`) whenever complete validity, matching, or comparable suppression policy is not established, or when the denominator is zero.
