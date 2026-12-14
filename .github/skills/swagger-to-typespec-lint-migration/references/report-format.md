# Strict report format: `migration.md` and `cases.md`

Use this contract for every `migration.md` and `cases.md` pair produced by this skill (implementation, enablement, standalone full-population coverage reports, and selected-subset validation reports). Keep `migration.md` concise and put per-case evidence in `cases.md`. Follow the canonical structure of [resource-required-operations `migration.md`](https://github.com/MaryGao/typespec-azure-paging/blob/d82c655a749f0caae9892fa361b06ea2d523d8da/migration-evidence/resource-required-operations/migration.md) and its linked [`cases.md`](https://github.com/MaryGao/typespec-azure-paging/blob/d82c655a749f0caae9892fa361b06ea2d523d8da/migration-evidence/resource-required-operations/cases.md).

## Required `migration.md` section order

Include these **7 sections in this exact order** (no extra top-level sections, no reordered headings):

1. `# Migration report: \`<rule>\``
2. `## One-sided cases`
3. `## Scope`
4. `## Coverage`
5. `## Why diagnostic counts differ`
6. `## Function-level coverage`
7. `## Run settings and evidence`

### 1. `# Migration report: \`<rule>\``

Use the unqualified TypeSpec rule name in backticks (for example, `# Migration report: \`private-link-resource-schema\``).

### 2. `## One-sided cases`

- Open with a short paragraph stating the bold **N Swagger-only** and **M TypeSpec-only** grouped case counts (naming the grouping key, e.g., service/operation/kind), the disposition breakdown, and how many remain unresolved.
- Include the disposition table with these exact column headers and right-aligned counts:

```markdown
| Disposition | Swagger-only | TypeSpec-only |
|---|---:|---:|
| Confirmed Swagger false positive | [N](cases.md#swagger-only-false-positives) | 0 |
| Confirmed TypeSpec issue | 0 | [N](cases.md#typespec-only-confirmed-issues) |
| Confirmed known issue | 0 | [N](cases.md#typespec-only-known-issues) |
| Confirmed valid finding or intentional difference | 0 | [N](cases.md#typespec-only-confirmed-valid-findings) |
| Needs investigation | 0 | 0 |
| **Total (unique cases)** | **N** | **M** |
```

- Link every nonzero count directly to its section anchor in `cases.md`; leave zero counts as plain `0`.
- When a confirmed issue or known issue maps to a specific tracked issue, split or annotate the row (for example, `Confirmed known issue — spec authoring (\`#6304\`)`). If a case overlaps multiple tracked issues, mark the overlapping row with `*`, add an `*Overlap note:*` paragraph immediately below the table, and count each unique case once in `**Total (unique cases)**`.
- Add concise bullet points summarizing the non-empty categories (for example, `- **Swagger-only:** ...`, `- **TypeSpec-only:** ...`).
- Report overlapping comparison limits (such as unpaired API versions) in a separate short paragraph stating explicitly that they overlap the disposition table and are not additional cases, and that version mismatch alone is not proof of a Swagger miss or versioning bug.

### 3. `## Scope`

Provide a concise bullet list:

- `Swagger rules:` exact Swagger rule ID(s) (with implementation/doc links if helpful).
- `TypeSpec rule:` unqualified TypeSpec rule name.
- `Activation:` current ruleset state (e.g., opt-in in `resource-manager` and package `all` rulesets, or enabled in target repo).
- `Implementation:` (or `Enablement:`) link to the tracking PR/issue and target branch.
- `Population scope:` state whether this is a full eligible population, suitable-services population, or a **selected subset** (for a subset or pilot, explicitly state it is a selected subset for validation and **not** a full-population coverage claim).

### 4. `## Coverage`

- State the selected, assessed, and unassessed project and Swagger document counts, compiler errors or ambient diagnostics, and whether Swagger results were newly executed or reused after verifying input hashes. Keep unassessed entries explicit and separate from clean/zero results.
- Include a compact diagnostics table with `Swagger` and `TypeSpec` rows and a `Total` column (add rule-specific sub-category columns when the rule checks distinct categories, such as PUT/PATCH or connection/link GETs):

```markdown
| Evidence | <Category A> | <Category B> | Total |
| -------- | -----------: | -----------: | ----: |
| Swagger  |            0 |            0 |     0 |
| TypeSpec |            0 |            0 |     0 |
```

- Follow the table with one pinned-revisions line naming the `Candidate` commit link, `Public specs main` (or target repo) commit link, and the pinned population list or manifest reference.

### 5. `## Why diagnostic counts differ`

Include the reconciliation table with these exact 4 columns and 6 rows:

```markdown
| Comparison | Swagger | TypeSpec | Explanation |
|---|---:|---:|---|
| Raw diagnostics | R_s | R_t | Explain per-document vs per-operation/scope reporting and any raw-to-grouped multiplicity. |
| [Shared case keys](cases.md#shared-cases) | S | S | State the exact grouping key (e.g., service, path/operation, kind). |
| [Swagger-only cases](cases.md#swagger-only-false-positives) | SO | 0 | Reported only by Swagger for the grouped key. |
| TypeSpec-only cases | 0 | TO | Linked breakdown by disposition (confirmed issues, known issues, confirmed valid, unresolved). |
| Total grouped cases | S + SO | S + TO | Swagger: S + SO; TypeSpec: S + TO. |
| Raw difference | | | Swagger minus TypeSpec: **R_s − R_t = ±D**. |
```

- Omit the markdown link on `Shared case keys` or `Swagger-only cases` only when the count is `0` (or link to the `0 cases` section if present).
- End the section with the caveat: matching grouped totals do not imply individual diagnostics pair, and shared case keys do not establish operation-level or version-level parity.

### 6. `## Function-level coverage`

Include a 2-column table mapping every material Swagger behavior to the evidence-backed TypeSpec outcome and any limits:

```markdown
| Swagger behavior | TypeSpec outcome and limit |
| ---------------- | -------------------------- |
| ... | ... |
```

Distinguish executable behavior from documentation/diagnostic wording, and link the pinned Swagger rule implementation when clarifying non-obvious behavior.

### 7. `## Run settings and evidence`

Provide a concise bullet list with pinned, reproducible settings:

- **TypeSpec:** Node version, compiler version, `core` commit link, compilation mode (e.g., target-only no-emit, candidate packages mapped without editing the shared specs checkout, rule explicitly enabled, source suppressions retained), assessed count, compiler error/ambient diagnostic status, and built rule file SHA-256.
- **Swagger:** AutoRest version, validator version, rulesets version, validator core version, and README suppression policy.
- **Swagger provenance:** Whether Swagger was newly executed at the pinned specs commit or reused from an earlier specs commit, with verified activation/completion markers and receipt/log/input hash checks.
- **Selection:** Exact Swagger version and root-document selection policy (and manifest criteria for a selected subset).
- **Comparison limits:** TypeSpec declaration view vs single Swagger version per service, TypeSpec-generated status, and explicit statement that version-matched and suppression-inclusive parity are not claimed.
- **Evidence storage:** Note that per-project receipts and raw logs are retained in local validation storage (not committed to the PR), and link `[Case evidence](cases.md)`.
- Close with a single-sentence status line summarizing whether all one-sided gaps are accounted for or which remain open/unresolved.

## Required `cases.md` structure and conventions

- Title: `# <Rule or short topic> migration case evidence`
- Intro paragraph: Candidate commit SHA, specs commit SHA, Swagger execution/reuse note, concise summary of what the rule checks, and link to `[migration.md](migration.md)`.
- Grouping paragraph: Exact grouping key and explicit note that a shared key is not proof of operation-level equivalence.
- One `##` section per linked anchor from `migration.md`, using predictable headings so every anchor resolves:
  - `## Swagger-only false positives` (and/or `## Swagger-only confirmed valid findings`, `## Swagger-only needs investigation` when applicable)
  - `## TypeSpec-only confirmed issues`
  - `## TypeSpec-only known issues`
  - `## TypeSpec-only confirmed valid findings` (when applicable)
  - `## TypeSpec-only needs investigation`
  - `## Shared ... cases`
- Begin each section with `**N cases.**` (including `**0 cases.**` for empty sections kept for explicit accountability).
- In every case table, include the service/resource (or operation/path), sub-category/kind, compared versions (TypeSpec / warning version and selected Swagger version), and evidence-backed cause.
- **Dual pinned source links:** Whenever a TypeSpec declaration/operation and a Swagger operation/schema both exist for a case, link **both** pinned public GitHub source URLs at the assessed specs commit (not only Swagger JSON links, and never local-only filesystem paths).

## Pre-publication format-conformance checklist

When working from this repository, run the automated verifier before finalizing or publishing:

```powershell
node tools/report-verifier/verify-report.mjs <path-to-migration.md> [<path-to-cases.md>]
```

Verify all 6 items (automated check + manual review of evidence accuracy):

1. **Exact sections:** `migration.md` has all 7 required headings in exact order.
2. **Exact tables:** `One-sided cases`, `Coverage`, `Why diagnostic counts differ` (all 6 rows including `Raw difference`), and `Function-level coverage` use the required columns and formatting.
3. **Exact arithmetic:**
   - `**Total (unique cases)**` in `One-sided cases` equals the unique Swagger-only (`SO`) and TypeSpec-only (`TO`) counts (with overlap note if any case appears in more than one tracked-issue row).
   - `Total grouped cases` equals `S + SO` (Swagger) and `S + TO` (TypeSpec).
   - `Raw difference` equals `R_s − R_t` with exact sign, and any difference between raw diagnostics and grouped cases is explained in the `Raw diagnostics` row.
4. **Anchor integrity:** Every `[count](cases.md#<anchor>)` link in `migration.md` matches an actual `##` heading in `cases.md`.
5. **Evidence integrity:** Every classified case in `cases.md` cites pinned public source URLs (TypeSpec and Swagger where both exist) and contains no local-only file paths in published prose.
6. **Scope honesty:** Selected subsets/pilots are explicitly labeled as non-full-population runs; unassessed projects/documents are reported separately from zero-finding results; unresolved findings remain in `Needs investigation`.
