# Strict report format: `data.json`, `migration.md`, and `cases.md`

Use this two-step contract for every migration report produced by this skill (implementation, enablement, standalone full-population coverage reports, and selected-subset validation reports). It separates **evidence collection (`data.json` + `cases.md`)** from **report formatting (`migration.md`)** so future format changes only re-render from `data.json` without re-running coverage scans.

Follow the canonical [report template](report-authoring/migration.md) and [authoring guide & shared glossary](report-authoring/GUIDANCE.md).

## Two-step workflow (data vs. format)

1. **Step 1 — Collect & save data (`cases.md` + `data.json`):**
   - Run paired validation and evidence-driven case classification.
   - Write per-case evidence with pinned dual public source links (TypeSpec + Swagger) in `cases.md`.
   - Save all structured report facts in a single self-contained **`data.json`** file in the same directory as `cases.md`.
   - Record full population metadata (assessed projects, impacted projects, unique assessed spec files, diagnostic-source files, raw counts by sub-category, suppression counts, revisions, PR/issue/doc links, validity assessments, and plain-English descriptions) in `data.json` so future format updates can add or reorder columns without re-scanning specs.
2. **Step 2 — Render & verify format (`migration.md`):**
   - Render `migration.md` deterministically from `data.json`:
     ```powershell
     node tools/report-renderer/render-report.mjs <path-to-data.json>
     # Or re-render every published task report after a format update:
     npm run render:all
     ```
   - Verify `data.json`, `migration.md`, and `cases.md`:
     ```powershell
     node tools/report-verifier/verify-report.mjs <path-to-migration.md>
     # Or verify every published report and confirm zero drift from data.json:
     npm run verify:all
     ```

## Audience, wording, and linking rules

- **Simple, direct, plain English:** Write `migration.md` for readers who do not know TypeSpec or Swagger linter internals. Avoid internal compiler/resolver/plugin API names, template/decorator names, and raw build details (put technical specifics in linked GitHub issues, `cases.md`, or `data.json` metadata).
- **Idempotent (stateless) snapshot:** Describe **only the current run**. Never mention previous runs, prior bugfixes/resolved issues, or defensive cross-row notes ("counted under X below", "rather than the rule"). For `0` rows, write a short direct statement (for example, `No TypeSpec false positives.`).
- **Link every rule and number:**
  - Link every Swagger rule and TypeSpec rule to its **human-readable rule documentation** (pinned to a commit when available).
  - Link every value in `Coverage` (`N/A` or numeric) to `#notes` or the `cases.md` section that explains it.
  - Link every non-zero count (and `N/A`) in `Why diagnostic counts differ` and `One-sided cases` to its exact `cases.md#<anchor>`, `#one-sided-cases`, or `#notes`.
  - Link every GitHub issue or PR as `[owner/repo#number](https://github.com/...)` — never leave bare `#1234` references.

## Required `migration.md` section order

Include these **7 sections in this exact order** (no extra top-level sections, no reordered headings):

1. `# Migration report: \`<rule>\``
2. `## Scope`
3. `## Coverage`
4. `## Why diagnostic counts differ`
5. `## One-sided cases`
6. `## Function-level coverage`
7. `## Notes`

### 1. `# Migration report: \`<rule>\``

Use the unqualified TypeSpec rule name in backticks (for example, `# Migration report: \`resource-missing-list\``).

### 2. `## Scope`

Start with the italic shared-glossary sentence linking to `report-authoring/GUIDANCE.md#terminology`, followed by concise bullets:

- `**Swagger rules:**` clickable rule name/code links to pinned human-readable rule documentation.
- `**TypeSpec rule:**` clickable TypeSpec rule name link to pinned human-readable rule documentation.
- `**Implementation PR:**` link **only** to the implementation PR (or initial pre-split import commit, never a coverage tracking issue); leave empty when none exists.
- `**Follow-up Fix PR:**` *(optional — include only when the rule has follow-up fix PRs)* link **only** to follow-up fix PR(s) (`scope.followUpFixPrs`).
- `**Enablement PR:**` link **only** to the specs enablement PR; leave empty when none exists.

Put activation state, coverage tracking issue, and population/release qualifications in `## Notes`.

### 3. `## Coverage`

Include one **5-column, 1-data-row** summary table (every cell linked to `#notes` or its `cases.md` anchor):

```markdown
| Swagger valid grouped findings | TypeSpec valid grouped findings | Percentage | TypeSpec impacted projects | TypeSpec spec files |
| ---: | ---: | ---: | ---: | ---: |
| [N](#notes) | [N](#notes) | [P%](#notes) | [N](#notes) | [N](#notes) |
```

- Run **both** Swagger (README suppressions off) and TypeSpec (target-rule `#suppress` bypassed in memory without editing the specs checkout) so every rule reports real unsuppressed findings, real impacted projects, and real recall — never `0` impacted projects or `N/A` caused by inline suppressions.
- **Grouped concept everywhere except `Raw diagnostics`:** combine duplicate raw diagnostics pointing to the same root place/violation into **1 grouped case**.
- `Swagger valid grouped findings` = `Grouped Swagger - Swagger False positives` (strictly excludes Swagger false positives).
- `TypeSpec valid grouped findings` = `Grouped TypeSpec - TypeSpec False Positives` (strictly excludes TypeSpec false positives).
- `Percentage` = `TypeSpec valid grouped findings / Swagger valid grouped findings × 100` (`N/A` only when `Swagger valid grouped findings = 0`).
- `TypeSpec impacted projects`: distinct projects emitting at least one unsuppressed TypeSpec finding for this rule (must be `> 0` whenever TypeSpec has findings).
- `TypeSpec spec files`: distinct **impacted** TypeSpec (`.tsp`) files containing at least one unsuppressed finding for this rule (not all referenced/assessed `.tsp` files; report the full assessed file count and bypassed `#suppress` counts in `Notes`).

### 4. `## Why diagnostic counts differ`

Include the 4-column comparison table with **these exact 7 rows in this exact order** (first 6 rows use grouped cases; only `Raw diagnostics` uses raw occurrences):

```markdown
| Comparison | Swagger | TypeSpec | Explanation |
| --- | ---: | ---: | --- |
| Equivalent cases | [S](cases.md#shared-cases) | [S](cases.md#shared-cases) | Grouped cases reported by both TypeSpec and Swagger. |
| Swagger False positives | [SW_FP](cases.md#swagger-only-false-positives) | - | Linked confirmed Swagger false positives (grouped). |
| TypeSpec False Positives | - | [TS_FP](cases.md#...) | Linked confirmed TypeSpec false positives (grouped). |
| Functional issues | [SW_FUNC](#one-sided-cases) | [TS_FUNC](#one-sided-cases) | Linked rule, platform/versioning, and spec-authoring observations (grouped). |
| TypeSpec Improvements | - | [TS_IMP](cases.md#typespec-only-valid-findings) | Linked confirmed valid extra coverage or intentional broader checks (grouped). |
| Grouped cases (all observations) | [S + SO](cases.md) | [S + TO](cases.md) | Grouping key and `Equivalent + one-sided` breakdown on each side. |
| Raw diagnostics | [R_s](#notes) | [R_t](#notes) | Plain-English explanation of why raw warning counts differ from grouped cases. |
```

- Use `-` (not `0`) in inapplicable cells (`Swagger False positives` TypeSpec column, `TypeSpec False Positives` Swagger column, `TypeSpec Improvements` Swagger column).
- **Exact additive column sums:** Rows 1–5 must partition `Grouped cases (all observations)` with zero missing cases and zero double-counting:
  - `Swagger`: `Equivalent + Swagger False positives + Functional issues === Grouped Swagger` (so `Swagger valid = Equivalent + Functional issues = Grouped Swagger − Swagger False positives`).
  - `TypeSpec`: `Equivalent + TypeSpec False Positives + Functional issues + TypeSpec Improvements === Grouped TypeSpec` (so `TypeSpec valid = Equivalent + Functional issues + TypeSpec Improvements = Grouped TypeSpec − TypeSpec False Positives`).
  - `TypeSpec Improvements` in `One-sided cases` always has `0` in `Swagger-only` (Swagger-only scope/version/deduplication differences belong in `TypeSpec platform / policy gap`).
- Use `0` only for measured zeroes.
- End the section with the caveat that matching grouped totals do not imply individual diagnostics pair and shared keys do not prove operation-, path-, or version-level parity.

### 5. `## One-sided cases`

- **Before the table:** one short line stating **N Swagger-only**, **M TypeSpec-only**, and **[S](cases.md#shared-cases)** shared keys, noting dispositions are observed causes rather than validity totals.
- **Table:** exact column headers (`Disposition | Swagger-only | TypeSpec-only`) and these **7 canonical top-level disposition categories in exact order** (aligned 1-to-1 with `Why diagnostic counts differ` and `Coverage`):
  1. `**Swagger false positive**` (`Swagger-only` = `Swagger False positives`; `TypeSpec-only` = `0`)
  2. `**TypeSpec false positive**` (`Swagger-only` = `0`; `TypeSpec-only` = `TypeSpec False Positives` — **strictly false positives introduced by the TypeSpec rule itself**, never spec authoring or other shared helpers)
  3. `**TypeSpec rule / resolver issue**`
  4. `**TypeSpec platform / policy gap**`
  5. `**TypeSpec spec authoring**` (link `[Azure/typespec-azure#6300](https://github.com/Azure/typespec-azure/issues/6300)`)
     - *(Rows 3 + 4 + 5 sum exactly to `Functional issues` in `Why diagnostic counts differ` on both Swagger and TypeSpec columns.)*
  6. `**TypeSpec Improvements**` (`Swagger-only` = `0`; `TypeSpec-only` = `TypeSpec Improvements`)
  7. `**Needs investigation**`
  followed by `**Total (unique observed cases)**`.
- Add indented plain-English sub-rows (`&nbsp;&nbsp;↳ <plain-English cause> ([owner/repo#NNNN](...))`) summing exactly to each non-zero parent row; omit zero-only sub-rows.
- Link every non-zero count (parent and sub-row) directly to its `cases.md#<anchor>` heading; leave zero counts as plain `0`. Avoid ` — ` em-dashes in `cases.md` headings so GitHub GFM anchors match `verify-report.mjs`.
- **Mandatory tracking issues and canonical definitions (categories 2–5):** Every non-zero row in `TypeSpec false positive`, `TypeSpec rule / resolver issue`, `TypeSpec platform / policy gap`, and `TypeSpec spec authoring` **must** cite a clickable GitHub issue link and follow the canonical issue-to-category mapping and definitions in [`registry/issue-catalog.json`](../../../../registry/issue-catalog.json) (for example, `#5919` and `#6388` are always **Resolver issue** under `TypeSpec rule / resolver issue`; `#5886` and `#6300`/`#6301`/`#6303`/`#6304`/`#6372`/`#6379`/`#6381`/`#6390` are always **Spec authoring** under `TypeSpec spec authoring`; `#5875` and `#5861` are always under `TypeSpec platform / policy gap`).
- **After the table:** keep only necessary overlap or comparison-limit notes (e.g., unpaired API versions).

### 6. `## Function-level coverage`

Include a 2-column table (`Swagger behavior | TypeSpec outcome and limit`) with **one short plain-English line per mapped Swagger requirement**, linking every Swagger rule name/code to its documentation and leading each outcome with **Covered**, **Partial**, **Different**, or **Not covered**.

### 7. `## Notes`

Include concise, plain-English bullets for:
- **Count basis:** grouping key, validity rules, and known valid subtotals (or why complete totals are `N/A`).
- **TypeSpec impact and files:** impacted projects out of assessed projects, diagnostic-source files subset, and unique assessed TypeSpec input files basis.
- **Percentage:** named metric and exact fraction, or plain-English reason for `N/A`, linking to [the percentage method](report-authoring/GUIDANCE.md#proposed-percentage-method).
- **Difference:** Swagger minus TypeSpec on complete valid grouped findings (or `N/A`).
- **Raw difference:** `Swagger minus TypeSpec: R_s - R_t = ±D`.
- **Population scope:** full eligible population vs. selected subset, excluded/unassessed boundaries.
- **Revisions and run policy:** pinned candidate commit, specs commit, activation state, coverage tracking issue link, and plain-English run/suppression policy.
- **Evidence:** links to `[Detailed cases](cases.md)` and `[structured report data](data.json)`.

## Canonical `data.json` schema (`schemaVersion: 1`)

Each report folder stores one `data.json` file alongside `cases.md` and `migration.md`:

```json
{
  "schemaVersion": 1,
  "rule": "<unqualified-typespec-rule>",
  "trackingIssue": { "label": "Azure/typespec-azure#6356", "url": "https://..." },
  "glossaryPath": "../../../.github/skills/swagger-to-typespec-lint-migration/references/report-authoring/GUIDANCE.md",
  "caseEvidenceFile": "cases.md",
  "scope": {
    "swaggerRules": [
      { "name": "RuleName", "code": "R4015", "docUrl": "https://...", "sourceUrl": "https://..." }
    ],
    "typespecRule": { "name": "rule-name", "docUrl": "https://...", "sourceUrl": "https://..." },
    "implementationPr": { "label": "Azure/typespec-azure#6258", "url": "https://..." },
    "followUpFixPrs": [],
    "enablementPr": { "label": "Azure/azure-rest-api-specs#49041", "url": "https://..." }
  },
  "population": {
    "scopeType": "full-public-arm",
    "assessedProjects": 497,
    "impactedProjects": 73,
    "assessedSpecFiles": 5034,
    "diagnosticSourceFiles": 189,
    "assessedSwaggerDocs": 750,
    "suppressionsInSource": 0,
    "groupingKey": "`(service, model)`"
  },
  "coverage": {
    "swaggerValid": { "value": null, "link": "#notes" },
    "typespecValid": { "value": null, "link": "#notes" },
    "percentage": { "value": null, "link": "#notes" },
    "impactedProjects": { "value": 73, "link": "#notes" },
    "specFiles": { "value": 189, "link": "#notes" }
  },
  "counts": {
    "rawSwagger": 82,
    "rawTypespec": 256,
    "rawBreakdown": { "Nested (R4015)": [64, null] },
    "sharedKeys": 43,
    "swaggerOnly": 29,
    "typespecOnly": 147
  },
  "comparison": {
    "equivalent": { "swagger": null, "typespec": null, "swaggerLink": "#notes", "typespecLink": "#notes", "explanation": "..." },
    "swaggerFalsePositives": { "swagger": 25, "qualifier": "known subtotal", "link": "cases.md#swagger-only-false-positives", "explanation": "..." },
    "typespecFalsePositives": { "typespec": 43, "qualifier": "known subtotal", "link": "cases.md#...", "explanation": "..." },
    "functionalIssues": { "swagger": 4, "swaggerQualifier": "observed", "swaggerLink": "cases.md#...", "typespec": 74, "typespecQualifier": "observed", "typespecLink": "#one-sided-cases", "explanation": "..." },
    "typespecImprovements": { "typespec": 73, "qualifier": "known subtotal", "link": "cases.md#typespec-only-valid-findings", "explanation": "..." },
    "groupedExplanation": "...",
    "rawExplanation": "..."
  },
  "oneSided": {
    "categories": [
      {
        "key": "swaggerFalsePositive",
        "swagger": 25, "swaggerAnchor": "swagger-only-false-positives",
        "typespec": 0, "typespecAnchor": null,
        "subrows": [
          { "label": "...", "issues": [], "swagger": 18, "swaggerAnchor": "...", "typespec": 0, "typespecAnchor": null }
        ]
      }
    ],
    "comparisonLimitNote": "...",
    "overlapNote": null
  },
  "functionCoverage": [
    { "behavior": "...", "status": "Covered", "outcome": "..." }
  ],
  "notes": {
    "countBasis": "...",
    "impactAndFiles": "...",
    "extraBullets": [
      { "title": "Known valid subtotals", "text": "..." }
    ],
    "percentage": "...",
    "difference": "...",
    "rawDifferenceNote": "This is not a difference between valid grouped findings.",
    "populationScope": "...",
    "revisions": {
      "candidate": { "label": "d0ec0f05", "url": "https://..." },
      "specs": { "label": "9996ffa6", "url": "https://..." },
      "policy": "..."
    },
    "evidence": "..."
  }
}
```

## Required `cases.md` structure and conventions

- Title: `# <Rule or short topic> migration case evidence`
- Intro paragraph: Candidate commit SHA, specs commit SHA, Swagger execution/reuse note, concise summary of what the rule checks, and link to `[migration.md](migration.md)`.
- Grouping paragraph: Exact grouping key and explicit note that a shared key is not proof of operation-level equivalence.
- One `##` / `###` heading per linked anchor from `data.json` / `migration.md`, starting each section with `**N cases.**`.
- **Dual pinned source links:** Whenever both a TypeSpec declaration/operation and a Swagger operation/schema exist, link **both** pinned public GitHub source URLs at the assessed specs commit (never local-only filesystem paths).

## Pre-publication format-conformance checklist

Run both commands before finalizing or publishing:

```powershell
node tools/report-renderer/render-report.mjs <path-to-data.json>
node tools/report-verifier/verify-report.mjs <path-to-migration.md>
```

Verify all 7 items:

1. **Data-to-format sync:** `data.json` exists alongside `migration.md` and `render-report.mjs --check` confirms zero drift.
2. **Exact sections:** `migration.md` has all 7 required headings in exact order, ending with `## Notes`.
3. **Exact tables:** `Coverage` (5 columns, 1 row), `Why diagnostic counts differ` (exact 7 rows in required order, `-` for inapplicable cells), `One-sided cases` (6 canonical categories with `TypeSpec Improvements`), and `Function-level coverage` (2 columns).
4. **Exact arithmetic:** `shared + swaggerOnly === groupedSwagger`, `shared + typespecOnly === groupedTypespec`, `Total (unique observed cases)` matches `swaggerOnly`/`typespecOnly`, and `Raw difference` equals `R_s - R_t`.
5. **Every rule and number linked:** Every Swagger/TypeSpec rule links to documentation, every `Coverage` value and non-zero/N/A table count links to `cases.md#<anchor>`, `#one-sided-cases`, or `#notes`, and every GitHub issue/PR is a clickable link.
6. **Simple, direct plain English:** No internal compiler, resolver, template, or validator plugin implementation jargon in `migration.md`.
7. **Anchor & evidence integrity:** Every `cases.md#<anchor>` and relative link resolves cleanly, `cases.md` cites pinned public source URLs, and zero local filesystem paths appear anywhere.
