# Strict report format: `migration.md` and `cases.md`

Use this contract for every `migration.md` and `cases.md` pair produced by this skill (implementation, enablement, standalone full-population coverage reports, and selected-subset validation reports). Keep `migration.md` concise and put per-case evidence in `cases.md`. Follow the canonical structure of [resource-required-operations `migration.md`](https://github.com/MaryGao/typespec-azure-paging/blob/d82c655a749f0caae9892fa361b06ea2d523d8da/migration-evidence/resource-required-operations/migration.md) and its linked [`cases.md`](https://github.com/MaryGao/typespec-azure-paging/blob/d82c655a749f0caae9892fa361b06ea2d523d8da/migration-evidence/resource-required-operations/cases.md).

## Required `migration.md` section order

Include these **7 sections in this exact order** (no extra top-level sections, no reordered headings), progressing from scope and coverage totals to reconciliation and detailed one-sided case breakdowns:

1. `# Migration report: \`<rule>\``
2. `## Scope`
3. `## Coverage`
4. `## Why diagnostic counts differ`
5. `## One-sided cases`
6. `## Function-level coverage`
7. `## Run settings and evidence`

### 1. `# Migration report: \`<rule>\``

Use the unqualified TypeSpec rule name in backticks (for example, `# Migration report: \`private-link-resource-schema\``).

### 2. `## Scope`

Provide a concise bullet list:

- `Swagger rules:` exact Swagger rule ID(s) (with implementation/doc links if helpful).
- `TypeSpec rule:` unqualified TypeSpec rule name.
- `Activation:` current ruleset state (e.g., opt-in in `resource-manager` and package `all` rulesets, or enabled in target repo).
- `Implementation:` (or `Enablement:`) link to the tracking PR/issue and target branch.
- `Population scope:` state whether this is a full eligible population, suitable-services population, or a **selected subset** (for a subset or pilot, explicitly state it is a selected subset for validation and **not** a full-population coverage claim).

### 3. `## Coverage`

- State the selected, assessed, and unassessed project and Swagger document counts, compiler errors or ambient diagnostics, and whether Swagger results were newly executed or reused after verifying input hashes. Keep unassessed entries explicit and separate from clean/zero results.
- Include a compact diagnostics table with `Swagger` and `TypeSpec` rows and a `Total` column (add rule-specific sub-category columns when the rule checks distinct categories, such as PUT/PATCH or connection/link GETs):

```markdown
| Evidence | <Category A> | <Category B> | Total |
| -------- | -----------: | -----------: | ----: |
| Swagger  |            0 |            0 |     0 |
| TypeSpec |            0 |            0 |     0 |
```

- Follow the table with one pinned-revisions line naming the `Candidate` commit link, `Public specs main` (or target repo) commit link, and the pinned population list or manifest reference.

### 4. `## Why diagnostic counts differ`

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

### 5. `## One-sided cases`

- Open with a short paragraph stating the bold **N Swagger-only** and **M TypeSpec-only** grouped case counts (naming the grouping key, e.g., service/operation/kind), the disposition breakdown, and how many remain unresolved.
- Include the disposition table with these exact column headers, right-aligned counts, and the **6 canonical top-level disposition categories** (consistent across all rules). Whenever a category is nonzero, add indented **second-level plain-English sub-rows** (`&nbsp;&nbsp;↳ <plain-English cause> (<clickable issue link if applicable>)`) under its bold parent row so readers can understand every category directly from the table and click any count to jump to its exact section in `cases.md`:

```markdown
| Disposition | Swagger-only | TypeSpec-only |
|---|---:|---:|
| **Swagger false positive** | **[N](cases.md#swagger-only-false-positives)** | 0 |
| &nbsp;&nbsp;↳ `<plain-English Swagger FP mechanism>` | [N](cases.md#...) | 0 |
| **TypeSpec rule / resolver issue** | 0 | **[N](cases.md#typespec-only-rule-issues)** |
| &nbsp;&nbsp;↳ `<plain-English rule/resolver defect>` ([#NNNN](https://github.com/Azure/typespec-azure/issues/NNNN)) | 0 | [N](cases.md#typespec-only-rule-issues) |
| **TypeSpec platform / policy gap** | **[N](cases.md#swagger-only-platform-policy-gaps)** | **[N](cases.md#typespec-only-platform-policy-gaps)** |
| &nbsp;&nbsp;↳ Declaration-view vs. version-snapshot linting ([#5875](https://github.com/Azure/typespec-azure/issues/5875)) | [N](cases.md#swagger-only-platform-policy-gaps) | [N](cases.md#typespec-only-platform-policy-gaps) |
| **TypeSpec spec authoring** ([#6300](https://github.com/Azure/typespec-azure/issues/6300)) | **[N](cases.md#swagger-only-spec-authoring)** | **[N](cases.md#typespec-only-spec-authoring)** |
| &nbsp;&nbsp;↳ `<plain-English authoring pattern>` ([#NNNN](https://github.com/Azure/typespec-azure/issues/NNNN)) | [N](cases.md#...) | [N](cases.md#...) |
| **Valid finding or intentional difference** | **[N](cases.md#swagger-only-valid-findings)** | **[N](cases.md#typespec-only-valid-findings)** |
| &nbsp;&nbsp;↳ `<plain-English valid/intentional reason>` | [N](cases.md#...) | [N](cases.md#...) |
| **Needs investigation** | 0 | **[N](cases.md#typespec-only-needs-investigation)** |
| &nbsp;&nbsp;↳ `<plain-English blocker / unassessed counterpart>` | 0 | [N](cases.md#typespec-only-needs-investigation) |
| **Total (unique cases)** | **N** | **M** |
```

- Link every nonzero count (on both parent rows and sub-rows) directly to its section or `###` sub-section anchor in `cases.md`; leave zero counts as plain `0`. Avoid ` — ` em-dashes in `cases.md` headings (use `: `) so GitHub GFM anchors match `verify-report.mjs`.
- **Mandatory tracking issues (categories 2, 3, and 4):** Every nonzero row in `TypeSpec rule / resolver issue`, `TypeSpec platform / policy gap`, and `TypeSpec spec authoring` **must** cite a clickable GitHub tracking issue link (`[#NNNN](https://github.com/Azure/typespec-azure/issues/NNNN)`, not plain backticks, so links work in the separate evidence repo) alongside a short plain-English description, under `#5861` for rule/resolver and platform/policy gaps, or under `#6300` for spec authoring (create a new sub-issue if none exists). Keep `TypeSpec rule / resolver issue` strictly for linter/resolver defects in `typespec-azure` (`#5861`), `TypeSpec platform / policy gap` for tracked platform/policy issues under `#5861` (such as `#5875`, `#5886`), and `TypeSpec spec authoring` for spec-side authoring issues under `#6300` (such as `#6301`, `#6303`, `#6372`, `#6379`, `#6381`). If a case overlaps multiple tracked issues, mark the overlapping row with `*`, add an `*Overlap note:*` paragraph immediately below the table, and count each unique case once in `**Total (unique cases)**`.
- Add concise bullet points summarizing the non-empty categories (for example, `- **Swagger-only:** ...`, `- **TypeSpec-only:** ...`).
- Report overlapping comparison limits (such as unpaired API versions) in a separate short paragraph stating explicitly that they overlap the disposition table and are not additional cases, and that version mismatch alone is not proof of a Swagger miss or versioning bug.

### 6. `## Function-level coverage`

Include a concise 2-column table with **one short plain-English line per Swagger check** (lead each outcome with a status like **Covered**, **Partial**, **Different**, or **Not covered**; avoid TypeSpec compiler API jargon like `createMetadataInfo` or `Visibility.Read`):

```markdown
| Swagger behavior | TypeSpec outcome and limit |
| ---------------- | -------------------------- |
| ... | **Covered** / **Partial** / **Different** — one-line plain-English summary of behavior and key limit. |
```

Distinguish executable behavior from documentation/diagnostic wording, and link the pinned Swagger rule implementation only when clarifying non-obvious behavior.

### 7. `## Run settings and evidence`

Keep this section short — **3 concise bullets** (leave file SHA-256 hashes, plugin internals, and per-project receipts in local validation storage, and do not repeat caveats already stated above):

- **Tools:** TypeSpec compiler version (declaration view, source suppressions kept); Swagger validator and rulesets versions (fresh run or reused from pinned commit, README suppressions off/on).
- **Selection:** One-line Swagger version/root-document selection policy (and subset criteria if not full population).
- **Evidence:** Link to `[cases.md](cases.md)` (note raw logs/receipts are kept locally).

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
