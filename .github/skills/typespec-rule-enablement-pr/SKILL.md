---
name: typespec-rule-enablement-pr
description: Create and validate single-rule TypeSpec linter enablement Draft PRs in both public (Azure/azure-rest-api-specs main) and private (Azure/azure-rest-api-specs-pr RPSaaSMaster) repos for migrated Swagger lint rules. Uses released packages when available or the dev version in an isolated validation runtime when the rule is not released yet. Not for implementing rules, changing API contracts, or running standalone coverage reports.
---

# TypeSpec rule enablement PR

Create one independent **Draft** PR per migrated TypeSpec linter rule in **both** repositories:

| Target | Repository | Base branch |
| --- | --- | --- |
| Public | `Azure/azure-rest-api-specs` | `main` |
| Private | `Azure/azure-rest-api-specs-pr` | `RPSaaSMaster` |

Never combine multiple rules in one PR, never stack rule rollouts, and never modify API contracts or emitted OpenAPI/Swagger. **All PRs must be created as Draft (`--draft`).**

## Required inputs

Before starting, confirm for the single target rule:

- **Qualified rule ID** (e.g. `@azure-tools/typespec-azure-resource-manager/private-link-resource-schema`) and target ruleset profile(s) (`resource-manager`, `data-plane`, and/or `client-sdk`).
- **Tracking issue:** `Azure/typespec-azure` issue URL (e.g. `https://github.com/Azure/typespec-azure/issues/6354`) and implementation PR.
- **Migration Coverage Report:** fixed branch URL (`https://github.com/<owner>/lint-migration-skills/blob/main/migration-evidence/tasks/<task>/migration.md`) to the verified `migration.md` (see [enablement workflow](../swagger-to-typespec-lint-migration/references/enablement.md)).

## 1. Pre-flight check (both repos)

For **each** target repo (`Azure/azure-rest-api-specs` `main` and `Azure/azure-rest-api-specs-pr` `RPSaaSMaster`):

1. **Duplicate PR & activation check:**
   - Check open PRs for the rule short name:
     ```powershell
     gh pr list --repo <owner/repo> --search "<rule-short-name>" --state open --json number,title,isDraft,author,url
     ```
   - Inspect `eng/typespec-rulesets/index.ts` on the target branch. If the rule is already enabled, report a no-op for that repo.
   - If an enablement PR is already open for that repo, **do not open a duplicate PR** — inspect its diff, suppressions, and coverage report link, and report any missing items.

2. **Package version check (released vs. dev):**
   - Inspect `pnpm-workspace.yaml` on the target branch for the pinned `@azure-tools/typespec-azure-*` and `@typespec/compiler` versions.
   - **If the pinned released version contains the rule:** validate directly with the workspace's installed packages.
   - **If the rule is not released yet (or the target branch has not upgraded yet):**
     - Prepare the Draft PR using the **dev version** (published `-dev.*` npm package or local built `typespec-azure` candidate) in an isolated validation runtime to scan all eligible projects and verify suppressions.
     - **Do not** commit dev-version pins into `pnpm-workspace.yaml` or `pnpm-lock.yaml` in the PR diff.
     - Note in the Draft PR body which dev version was used for local validation and that the PR stays Draft until the target branch upgrades to the released version.

3. **Policy check:**
   - Confirm original Swagger rule severity/staging status. If enabling under `--warn-as-error` promotes an advisory/staging rule to blocking, note that policy-owner approval is required before marking ready for review.
   - Never suppress suspected rule bugs or false positives — treat them as blockers to fix in `Azure/typespec-azure`.

## 2. Create an isolated worktree per repo

Never edit a shared spec checkout in place. For each target repo, create a clean worktree off its base branch using branch name `enable-<rule-short-name>-rule`:

```powershell
# Public
git -C <public-specs-repo> fetch origin main
git -C <public-specs-repo> worktree add <public-worktree> -b enable-<rule-short-name>-rule origin/main

# Private
git -C <private-specs-repo> fetch origin RPSaaSMaster
git -C <private-specs-repo> worktree add <private-worktree> -b enable-<rule-short-name>-rule origin/RPSaaSMaster
```

## 3. Apply atomic enablement & suppression edits

In each repo's worktree, touch only the files required for this single rule:

1. **Enable the rule in `eng/typespec-rulesets/index.ts`:**
   - Add `"<qualified-rule-id>": true,` under the applicable profile(s) (`resource-manager`, `data-plane`, and/or `client-sdk`), preserving upstream `extends` and unrelated rules.
   - When sibling enablement PRs are open, place the entry in a non-adjacent slot to reduce merge conflicts.

2. **Register the rule in `eng/tools/typespec-suppressions/check-rules.json`:**
   - Insert `"<qualified-rule-id>"` in alphabetical order in the `rules` array so future suppressions require reviewer approval.

3. **Scan & add narrow legacy-contract suppressions:**
   - Scan all eligible TypeSpec projects in the target repo (using the released package if pinned, or the isolated dev version if not yet released) to find every existing violation.
   - For each verified legacy published contract finding, add a single `#suppress` on the narrowest supported declaration (operation, model, or property):
     ```tsp
     #suppress "<qualified-rule-id>" "Back compat: <concise reason naming the existing published API/SDK contract preserved>."
     ```
   - Follow `azure-typespec-author` conventions; preserve existing directives and formatting.
   - **Forbidden:** blanket suppressions (namespace/file/project/template), `specification/suppressions.yaml`, `linter.disable`, per-service `tspconfig.yaml` edits, or any API/decorator/version/example/OpenAPI changes.

## 4. Validate locally before pushing

For each repo worktree:

1. Build `eng/typespec-rulesets` and run formatting/lint checks (`pnpm format:check`, `pnpm lint`) on touched files.
2. Compile every modified project with `--no-emit --warn-as-error` (using the dev version runtime when the rule is unreleased) and confirm **0** diagnostics for `<qualified-rule-id>` and **0** compile errors.
3. Verify `git status` and `git diff` show **only** `eng/typespec-rulesets/index.ts`, `eng/tools/typespec-suppressions/check-rules.json`, and `#suppress` lines in affected `.tsp` files, with **0** emitted Swagger/OpenAPI diffs and **no** `pnpm-workspace.yaml`/`pnpm-lock.yaml` dev pins.
4. Never run `tsv --git-clean` in the authoring worktree.

## 5. Push and open Draft PRs (exact title & description format)

Push `enable-<rule-short-name>-rule` and open a **Draft** PR (`gh pr create --draft`) in **both** repos:
- Public: `--repo Azure/azure-rest-api-specs --base main --draft`
- Private: `--repo Azure/azure-rest-api-specs-pr --base RPSaaSMaster --draft`

Match the exact title and body format of `Azure/azure-rest-api-specs#48723` and `Azure/azure-rest-api-specs-pr#31649`:

- **Title:**
  ```text
  Enable `<qualified-rule-id>` linter rule
  ```

- **Body:**
  ```markdown
  This pull request updates the TypeSpec linter configuration in `eng/typespec-rulesets/index.ts` to enable `<qualified-rule-id>` (<one-sentence purpose>).

  **Linter configuration update:**

  * Enabled the `<qualified-rule-id>` rule in the `<profile>` ruleset <purpose>.
  * Added `<qualified-rule-id>` to `eng/tools/typespec-suppressions/check-rules.json`.
  * Added narrow `Back compat:` suppressions for <N> legacy published contract(s).

  related issue: https://github.com/Azure/typespec-azure/issues/<issue-number>

  **Migration Coverage Report:**
  [migration-coverage-report](<fixed-branch-migration.md-url>)
  ```
  - If prepared against a dev version before release, append:
    ```markdown
    > **Note:** Validated locally against `<package>@<dev-version>`. Kept as Draft until `<base-branch>` upgrades to the released `<version>` package.
    ```
  - **Privacy boundary:** Never copy private `Azure/azure-rest-api-specs-pr` source, service names, diagnostics, or links into the public PR, public issues, or public reports.

Monitor normal PR TypeSpec validation and suppression checks (do not wait for SDK generation, SDK breaking-change, or APIView pipelines). Keep all PRs in **Draft** status.

## 6. Final report

Provide a concise summary with:

- Public Draft PR link (`Azure/azure-rest-api-specs` `main`) and Private Draft PR link (`Azure/azure-rest-api-specs-pr` `RPSaaSMaster`) — or existing PR links if already open
- Package version used (released vs. dev version and any pending upgrade PR / quarantine hold)
- Suppression counts per repo (keeping private service details out of public artifacts)
- Validation results and any remaining blockers
