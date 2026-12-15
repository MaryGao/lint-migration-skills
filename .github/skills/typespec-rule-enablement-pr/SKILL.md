---
name: typespec-rule-enablement-pr
description: Create and validate single-rule TypeSpec linter enablement draft PRs in Azure/azure-rest-api-specs (and check PRaaSMaster prerequisites) for migrated Swagger lint rules. Use after full coverage validation is approved to verify package availability, check for duplicate PRs, update central rulesets and check-rules.json, add narrow Back compat suppressions, validate locally, and open the draft PR. Not for implementing rules, changing API contracts, or running standalone coverage reports.
---

# TypeSpec rule enablement PR

Create one independent draft PR per migrated TypeSpec linter rule in `Azure/azure-rest-api-specs` `main`. Never combine multiple rules in one PR, never stack rule rollouts, and never modify API contracts or emitted OpenAPI/Swagger.

## Required inputs

Before starting, confirm for the single target rule:

- **Qualified rule ID** (e.g. `@azure-tools/typespec-azure-resource-manager/private-link-resource-schema`) and target ruleset profile(s) (`resource-manager` and/or `data-plane`).
- **Tracking context:** `Azure/typespec-azure` implementation PR and tracking issue, plus original Swagger rule name.
- **Coverage report (required for public resource rules):** immutable commit-SHA links to the verified full public `migration.md` and `cases.md` (see [enablement workflow](../swagger-to-typespec-lint-migration/references/enablement.md)). Public non-resource rules do not require a full gap report unless requested.

## 1. Pre-flight gate (before creating any branch or PR)

Run these checks first and stop immediately if a blocker exists:

1. **Duplicate PR & current activation check:**
   - Search open PRs in `Azure/azure-rest-api-specs` for the rule short name:
     ```powershell
     gh pr list --repo Azure/azure-rest-api-specs --search "<rule-short-name>" --state open --json number,title,isDraft,author,url
     ```
   - Inspect `eng/typespec-rulesets/index.ts` on `origin/main`. If the rule is already enabled, report a no-op and stop.
   - If an enablement PR is already open, **do not open a duplicate PR**. Inspect its diff and description; report whether its suppressions match the verified report and whether it links the immutable `migration.md` / `cases.md` report and tracking issue.

2. **Package & release availability check:**
   - Inspect `pnpm-workspace.yaml` on `Azure/azure-rest-api-specs` `main` for `@azure-tools/typespec-azure-resource-manager`, `@azure-tools/typespec-azure-core`, `@azure-tools/typespec-azure-rulesets-original`, and `@typespec/compiler`.
   - Verify the pinned stable version on `main` actually contains the merged implementation PR (check the rule implementation PR's `mergedAt` vs. the pinned package release timestamp/exports, and check open upgrade PRs such as `Upgrade to TypeSpec ...` for release quarantine holds).
   - **If `main` does not yet pin a released package containing the rule:** do **not** claim enablement or substitute an unapproved `-dev` build. Report the exact package blocker, any open upgrade PR and quarantine hold date, and the exact planned config diff and legacy suppressions so the PR can proceed immediately once the upgrade lands.

3. **Policy check:**
   - Confirm the original Swagger rule's severity and whether it was blocking or staging/advisory.
   - Under `--warn-as-error`, enabling a rule makes it blocking. If this promotes a previously advisory or staging-only rule to blocking enforcement, require explicit policy-owner approval before marking ready for review (draft PR preparation is not policy approval).
   - Never suppress suspected rule bugs or false positives — treat them as blockers to fix in `Azure/typespec-azure`.

## 2. Create an isolated worktree

Never edit a shared `azure-rest-api-specs` checkout in place (other sessions may read it). Create a clean worktree off `origin/main`:

```powershell
git -C <specs-repo> fetch origin main
git -C <specs-repo> worktree add <worktree-path> -b enable-<rule-short-name> origin/main
```

## 3. Apply atomic enablement & suppression edits

Touch only the files required for this single rule:

1. **Enable the rule in `eng/typespec-rulesets/index.ts`:**
   - Add `"<qualified-rule-id>": true,` under the applicable profile(s) (`resource-manager` and/or `data-plane`), preserving upstream `extends` and all unrelated rules.
   - When sibling enablement PRs are open, place the entry in a non-adjacent slot to avoid merge conflicts.

2. **Register the rule in `eng/tools/typespec-suppressions/check-rules.json`:**
   - Insert `"<qualified-rule-id>"` in alphabetical order in the `rules` array so future suppressions require reviewer approval.

3. **Add narrow legacy-contract suppressions (only for verified published contracts):**
   - For each verified existing finding in a published contract, add a single `#suppress` directive on the narrowest supported declaration (operation, model, or property):
     ```tsp
     #suppress "<qualified-rule-id>" "Back compat: <concise reason naming the existing published API/SDK contract preserved>."
     ```
   - Follow `azure-typespec-author` conventions when editing `.tsp` files; preserve existing `#suppress` directives, comments, and formatting.
   - **Forbidden:**
     - Blanket suppressions on namespaces, files, projects, or shared templates.
     - Editing `specification/suppressions.yaml`, `linter.disable`, or per-service `tspconfig.yaml` to hide violations.
     - Changing API declarations, decorators, versions, examples, or generated Swagger/OpenAPI.

## 4. Validate locally before pushing

1. Build and check workspace tooling & formatting for touched files:
   - Run `pnpm --filter @azure-tools/typespec-azure-rulesets build` (or workspace `pnpm build` for `eng/typespec-rulesets`).
   - Run `pnpm format:check` and `pnpm lint` (or format touched files with `pnpm format`).
2. Compile every modified TypeSpec project with `--no-emit --warn-as-error` and verify **0** diagnostics for `<qualified-rule-id>` and **0** compile errors.
3. Verify full project coverage for the final candidate using supported repository validation tooling (locally or in CI, including shared consumers affected by the central profile).
   - Never run `tsv --git-clean` in the authoring worktree (it can discard work); use a disposable checkout if validation rewrites generated files.
4. Inspect `git status` and `git diff` to verify:
   - Only `eng/typespec-rulesets/index.ts`, `eng/tools/typespec-suppressions/check-rules.json`, and `#suppress` lines in the affected `.tsp` files changed.
   - **Zero** emitted Swagger/OpenAPI diffs.

## 5. Push and open a single-rule Draft PR

1. Commit cleanly on `enable-<rule-short-name>` and push to the authorized branch/fork.
2. Open a **Draft** PR against `Azure/azure-rest-api-specs` `main` (always keep draft until CI passes and approvals are ready):
   - **Title:** ``Enable `<qualified-rule-id>` linter rule``
   - **Body:**
     - Summary of `eng/typespec-rulesets/index.ts` and `eng/tools/typespec-suppressions/check-rules.json` changes.
     - Related issue & implementation PR (`Azure/typespec-azure#<issue>`, `Azure/typespec-azure#<impl-pr>`).
     - **Migration Coverage Report:** immutable commit-SHA links to `migration.md` and `cases.md` (with assessed counts and 0 unresolved / shared case summary) for resource rules.
     - Complete list of suppressed legacy contracts (service path + count + reason).
     - Local validation summary (projects checked, 0 compile errors, 0 emitted OpenAPI diffs).
3. Monitor normal PR TypeSpec validation and suppression review checks. Do **not** wait for SDK generation, SDK breaking-change, or APIView pipelines.
4. Check protected-file author eligibility separately from push permission and note any required maintainer action without bypassing policies.

## 6. Private enablement (`PRaaSMaster`) boundary

Report private enablement prerequisites separately from public enablement:

- Verify access to the private `PRaaSMaster` repo/branch and whether it has upgraded to the required package version.
- Private enablement requires a full private-population paired comparison with all evidence, diagnostics, and reports kept strictly in authorized private locations.
- **Never** copy private source, diagnostics, baselines, or links into public PRs, issues, or reports.

## 7. Final report

Provide a concise summary containing:

- Package availability status (or exact blocker / upgrade PR / quarantine hold date)
- Draft PR link (or existing PR link if already open)
- Config changes (`eng/typespec-rulesets/index.ts`, `eng/tools/typespec-suppressions/check-rules.json`) and suppression breakdown by service
- Validation results and any remaining blockers or maintainer actions
- Private `PRaaSMaster` prerequisite status (if applicable)
