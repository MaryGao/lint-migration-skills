# Implementation PR: deliver and monitor CI

This reference describes the `typespec-azure` implementation PR. For spec-repository enablement, follow [enablement](enablement.md) and the target repository's PR conventions rather than applying the implementation PR template automatically.

## PR scope

Before every implementation push, including review and CI fixes, inspect the full PR diff against its base, not just the latest commit. Keep only the rule change and directly required files. Exclude migration reports, case evidence, validation artifacts, and unrelated files. After pushing, verify the live changed-files list and that any published report link points to the [separate personal evidence branch](gap-analysis.md#publish-migrationmd).

Use the existing PR head branch for approved changes after required local checks; do not create a replacement PR or wait for gap review to publish the code to a draft. For example, push a validated rule update even if its real-spec comparison still contains false positives, then show those gaps and keep the PR draft. If a push is blocked, state exactly why and confirm which head is still live. If the head changes before its comparison is refreshed, identify the old report as evidence for the previous candidate and mark the current comparison pending or partial.

## PR title and description

- **Draft:** Use the title in the task brief or a short descriptive title. Keep that title during validation, review, and CI fixes unless the rule is renamed.
- **Rule rename:** Whenever you push a renamed TypeSpec rule to an existing PR, update the PR title to include the new unqualified rule name, then read the title back from GitHub. Preserve the rest of the title and the PR's draft or ready state. Do not wait for a readiness change.
- **Ready for review:** When the user explicitly says the PR is ready or asks to mark it ready, read the current PR title and full description from GitHub and check both against this reference before changing its readiness. Correct any mismatches, read them back, and then mark the PR ready. Use `[Swagger Linter Migration] <SwaggerRuleId> -> <TypeSpecRuleName>` for the title and the final unqualified TypeSpec rule name. For many-to-one migrations, join the original IDs with `+` in the frozen group order. Follow an explicit override for the ready title, but don't treat a draft title as one. Passing checks or approval to run validation does not authorize applying the ready title or changing readiness.
- **Reviewed cases:** Before marking ready, reconcile and capture the cases the user has individually approved, following [gap analysis](gap-analysis.md). Report pending or blocked cases; readiness is not itself case approval.

Use [PR #6164](https://github.com/Azure/typespec-azure/pull/6164#issue-6599378809) as the canonical description style for both draft and ready PRs. Keep this exact order: issue-closing lines first when applicable, then `Original Swagger linter`, then `Migration report` with its link and gap summary. Do not add a separate related-issues section.

```markdown
Fixes #<fully addressed issue number>
Fixes #<another fully addressed issue number>

## Original Swagger linter

- linter code: [<SwaggerRuleId>](<verified implementation URL>)
- linter doc: [<documentation basename>](<verified documentation URL>)

## Migration report

[migration.md](<verified report URL on the user's separate evidence branch>)

**Final gap analysis:** <remaining gaps by count and classification; brief coverage totals and any material limit>
```

Lead the final gap analysis with the Swagger-only and TypeSpec-only case counts. Summarize the dispositions from [gap analysis](gap-analysis.md#classify-one-sided-cases): Swagger false positives, TypeSpec issues, known issues, confirmed valid findings or intentional differences, and needs investigation. Include unpaired cases with unknown cause or expected behavior in the unresolved count. State comparison limits such as unpaired versions separately as overlapping counts, not dispositions or extra cases. State unassessed counts explicitly; claim all gaps are accounted for only when the evidence supports every disposition. Keep raw diagnostic totals and scope brief, and leave case details and before/after history in `migration.md`.

Repeat the code/doc link pair for every member. Verify the task brief, tracking issues, and parent epic when applicable. **For every fully addressed standalone tracking issue, include its own unbulleted `Fixes #<number>` line at the very top of the PR body, before `## Original Swagger linter`** (use `Fixes <owner>/<repo>#<number>` across repositories). These lines are issue-closing declarations, not merely links; GitHub closes those issues when the PR merges into the default branch. Omit them for partial work and parent epics; do not auto-close those or imply an issue has already closed before merge. Use the literal filename `migration.md` as the migration-report link text, not a descriptive substitute such as “Full suitable-service comparison.” If validation is pending, preserve the same structure and use a concise, accurate status in the gap-summary paragraph without inventing results. Keep this order, all applicable `Fixes` lines, and the gap-summary paragraph on **every** description update, including reformatting and marking ready. Link the same verified report branch as evidence is updated; keep detailed cases in that report. Add `## Companion suppression PR` only when a verified companion exists. Base any proposed suppressions on findings attributed to the actual linter candidate in CI, not a speculative match or a Swagger false positive.

For the ready check, verify the description's section order, fully addressed issue-closing lines, all Swagger rule links, published report link, and gap summary against the current evidence and PR head. Preserve accurate pending or unresolved findings rather than inventing results. Verify the phase-appropriate title, complete description, published report, and current head. A draft or local check isn't a final CI result. Reconcile previously collected evidence with any later source change before claiming it was validated.

## Follow-up bugfix PRs

When fixing a rule or resolver issue surfaced after the initial implementation PR has merged (for example, a `TypeSpec rule / resolver issue` tracked under `#5861`):

1. **PR title and description format:**
   - **Title:** `[Swagger Linter Migration] Bugfix for <TypeSpecRuleName>: <short summary> (#<issue>)`
   - **Description:** Follow the same canonical structure as implementation PRs (`Fixes #<issue>` at the top, `## Original Swagger linter` with code and doc links, a link to the **original rule implementation PR**, and `## Migration report` with the post-fix `migration.md` link, concise gap summary, and disposition table):

```markdown
Fixes #<issue>

## Original Swagger linter

- linter code: [<SwaggerRuleId>](<verified implementation URL>)
- linter doc: [<documentation basename>](<verified documentation URL>)
- original implementation PR: #<original implementation PR number>

## Migration report

[migration.md](<verified post-fix report URL>)

**Gap analysis:** <summary of fix, full post-fix rerun totals, zero regressions confirmed, and before/after counts>

| Disposition | Swagger-only | TypeSpec-only | Tracked issue(s) |
| --- | ---: | ---: | --- |
| ... | ... | ... | ... |
```

2. **Full post-fix validation rerun (required):** Do not stop at a targeted replay of only the affected services. Rerun the **full TypeSpec population** on the fixed build (reusing hash-verified Swagger receipts when Swagger inputs did not change), diff all projects against the pre-fix baseline to verify **zero regressions** and confirm the rule issue cases are eliminated, record the follow-up fix PR in `scope.followUpFixPrs` in `data.json` (rendered as `- **Follow-up Fix PR:**` in `## Scope`) while keeping the report an idempotent snapshot of the current run, update `cases.md`, re-render `migration.md` with `render-report.mjs`, verify with `verify-report.mjs`, publish the post-fix report, and link that verified immutable URL in both the fix PR description and the coverage tracking issue.

## Own the checks

Use the contributor guide's external integration check: apply `int:azure-specs` to the implementation PR, or ask the user to apply it if permissions prevent it. Verify the resulting Azure REST API Specs run on the latest head. This check and the migration's scoped Swagger/TypeSpec comparison serve different purposes; neither replaces the other.

Before toggling an existing integration label, inspect the PR timeline and current-head runs for policy automation. In [#6188](https://github.com/Azure/typespec-azure/pull/6188), a policy bot repeatedly restored the label after removal; cancellations did not prevent a later run. Do not cancel external integration merely to enforce an optional comparison pilot.

### Integration branch and companion fixes

The implementation PR target, migration-comparison revision, and branch checked out by external integration are separate facts. Before diagnosing an integration failure or preparing a companion change in another repository:

1. Read the triggered workflow and its integration-suite configuration to identify the exact repository and branch used by the failing job. For TypeSpec Azure's specs integration, inspect `.typespec-integration/config.yaml` as well as the workflow invocation; do not infer the checkout branch from the implementation PR target or the spec repository's default branch.
2. If the required fix is in that external repository, target the branch actually consumed by the integration unless maintainers specify another landing path. A change merged only to a different branch does not fix the tested checkout; verify the change is present on the integration branch and rerun the integration before calling it resolved.
3. Before changing an existing companion PR's base, inspect the complete base-to-head commit and file diff. If the branches have diverged and retargeting would include unrelated commits, do not retarget, merge, or rebase that history into the fix. Instead, prepare a clean branch from the integration target and carry over only the narrowly scoped, authorized fix, then review the entire resulting diff and validate it against that checkout. Preserve repository contribution and review requirements; do not merge without authorization.

Record the integration branch and exact consumed SHA, companion PR base/head, and propagation or backport status in the migration evidence and PR description. After a companion merges, verify the fix is present on the consumer ref and rerun the affected resolver/linter case and integration. A passing check against another branch, or a proposed companion PR that has not reached the tested branch, is not a pass.

For a spec operation-association fix, verify the HTTP/Swagger contract, resolved operation classification and parent lifecycle, and generated SDK compatibility independently. Green TypeSpec or Swagger checks do not establish SDK compatibility: [azure-rest-api-specs#48894](https://github.com/Azure/azure-rest-api-specs/pull/48894#issuecomment-7577084260) passed those checks while Go SDK breaking changes and suppression approvals remained blocking.

Compare resolved resource presence, kind, and instance path before and after the fix against the applicable Bicep resource reference. For example, [Bicep documents `vaults/certificates` as a deployable child](https://learn.microsoft.com/en-us/azure/templates/microsoft.recoveryservices/vaults/certificates); moving its PUT under a parent action can remove a spurious parent warning while leaving the child absent from resolver output. Require evidence that the child is represented correctly or that the divergence is intentional; unchanged Swagger and resolver observations do not replace running the affected linter.

1. Watch CI for the **latest PR head** until required checks finish. Rebind the watch after every fix push or external head change. Keep run links and distinguish pending, skipped, canceled and failed checks from success.
2. Open the failing job and find the first actionable error. Reproduce the smallest relevant step from the workflow and compare the base if attribution is unclear. For generated-file cleanliness failures, run the related generator and include the reviewed intended artifacts; do not disable the check or patch unrelated output.
3. Fix only attributable failures, rerun targeted checks, and update the PR branch when authorized. Preserve unrelated work and keep the gap and issue summaries in the PR description. For infrastructure or upstream failures, document the evidence and use a bounded retry for a credible transient failure; don't change the rule to bypass CI.
4. Read back the newest checks and report the terminal status or exact remaining blocker. An old green run, a pending check, or a proposed companion is not a pass. Do not proceed to the next migration group without approval.
