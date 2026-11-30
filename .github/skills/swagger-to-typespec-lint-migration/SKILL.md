---
name: swagger-to-typespec-lint-migration
description: Migrate a Swagger lint rule or a group of rules to native TypeSpec. Use for rule intake, approval-gated implementation, scoped Swagger and TypeSpec comparison, migration evidence, and PR delivery through CI.
---

# Swagger-to-TypeSpec lint migration

Work on one rule or explicitly grouped set of rules at a time. Start from the user's task brief. Read only the reference for the current phase and any reference it calls for. Resume at the first incomplete phase using the recorded approvals, revisions, and artifacts.

For every rule, read the [Tim and Mark reviewer checklist](references/reviewer-guidance.md) before designing or editing, apply it while coding, and revisit it when reviewing the diff and after substantive fixes.

Whenever you push a TypeSpec rule rename to an existing PR, update and verify the [PR title](references/pr-and-ci.md#pr-title-and-description) in the same update. Do not wait for the PR to be ready.

| Phase | Deliverable | Gate |
| --- | --- | --- |
| 1. Scope and plan | Behavior mapping, proposed owner and rule name, focused test plan, comparison scope | Present the plan and stop for approval before implementation. |
| 2. Implement and prepare a draft PR | Rule or existing-rule change, focused tests and docs, draft PR | No real-spec validation during preparation. Stop for the user's PR review and pilot approval. |
| 3. Run a paired pilot | One comparison report per representative project, with both linter results | Stay within the approved pilot population. |
| 4. Review the gaps | Evidence-backed differences, unresolved findings, and proposed actions | Present the pilot findings and stop for approval before expanding. |
| 5. Validate the approved full scope | Reconciled migration report and linked evidence from both linters | Full means the approved population for this rule, not automatically the whole repository. |
| 6. Deliver and monitor CI | PR body with the gap summary, verified checks on the latest head | When the user explicitly says the PR is ready, check and correct its title and description before marking it ready; apply the standard title unless explicitly overridden. Fix attributable failures. Do not start the next group without approval. |

- [Phases 1 and 2: Plan and implement](references/plan-and-implement.md)
- [Phases 3 and 5: Run paired validation](references/paired-validation.md)
- [Phases 4 and 5: Analyze and report](references/gap-analysis.md)
- [Phase 6: Deliver the PR and monitor CI](references/pr-and-ci.md)

Record the task membership and decisions, approved populations, current phase, scoped approval receipts, specs and tool revisions, candidate source and artifact identity, run outputs, and PR head/check links in the task's working records. Do not ask again for an approval that clearly covers the current phase and scope. If scope or semantics change materially, return to the affected gate; reuse evidence only for claims it still supports. Never treat missing data, a failed run, or an approval to access a tool as approval to proceed.

If work is blocked, report the exact prerequisite or failing step and what remains unassessed. Do not substitute broader validation, change lint policy to equalize counts, or move to the next task to bypass a blocker.
