---
name: swagger-to-typespec-lint-migration
description: Implement and enable migrated Swagger lint rules in TypeSpec, or produce standalone coverage reports. Use for rule intake, scoped paired validation, shared gap analysis, and evidence-backed delivery.
---

# Swagger-to-TypeSpec lint migration

Scope each task to one rule or an explicitly grouped set of rules. Start from the user's task brief and identify the workflow, target repository, and rule category. Read only the references for that workflow and the shared steps it needs. Resume at the first incomplete step using recorded approvals, revisions, and artifacts.

| Workflow | PR and comparison target | Required gap report |
| --- | --- | --- |
| Implementation | Implement in `typespec-azure`; compare against public spec repository `main` | Resource rules: suitable-services population. Non-resource rules: full public population. |
| Public enablement | Enable in a PR targeting public spec repository `main` | Resource rules: full public population. Non-resource rules: no full report required. |
| Private enablement | Enable in the private `PRaaSMaster` repository | Full private population for all rules; keep the report and private evidence in the private repository. |
| Standalone coverage report | Requested repository and rule; no enablement change implied | Explicitly requested population; a full report covers every eligible input. |

These are migration PR and comparison targets, not assumptions about the branch checked out by external integration CI. For CI failures and companion fixes, use the workflow and suite configuration to establish the actual integration branch; see [PR and CI](references/pr-and-ci.md#integration-branch-and-companion-fixes).

Full means the eligible population in the specified repository, with the selection inventory and unassessed entries recorded; it does not mean the suitable-services subset. For implementation resource rules, use the suitable-services list instead. A narrower scope is not a full report; disclose and obtain approval for any exception. Mixed groups must meet the applicable requirement for each rule.

**Implementation:** plan and obtain approval; implement and prepare a PR; run the required comparison and publish its migration report; obtain PR review and resolve comments; refresh affected evidence if the candidate, inputs, or conclusions change. Follow [plan and implement](references/plan-and-implement.md) and [PR and CI](references/pr-and-ci.md). Before designing or editing a rule, read the [Tim and Mark reviewer checklist](references/reviewer-guidance.md), apply it while coding, and revisit it when reviewing the diff and after substantive fixes.

Read and follow the full [TypeSpec Azure linter contributor guide](https://github.com/Azure/typespec-azure/blob/main/website/src/content/docs/docs/howtos/contributing/creating-linter-rules.md) for rule planning, implementation, and validation, not just documentation. Apply this skill's migration requirements alongside it: approved Swagger behavior mapping, default-off rollout for new rules, scoped paired validation and gap reporting, and migration PR conventions.

**Implementation PRs are rule-only.** Include only the rule and directly required tests, registration, documentation, and release files. Publish `migration.md` and case evidence on a [separate branch of the user's personal fork](references/gap-analysis.md#publish-migrationmd), never on the implementation PR branch. Put the report link and gap summary in the PR description, not in the diff.

Commit and push approved code directly to the existing PR head branch once required local checks pass; do not leave it only in the worktree because comparison gaps remain open. Keep the PR draft where applicable, disclose the gaps, and keep fixes and readiness subject to their own approvals.

**Enablement:** verify the rule and package, prepare the enablement PR, run any required comparison and report, then handle review and CI. Follow [enablement](references/enablement.md). Public non-resource enablement still needs normal PR checks and review, but not a full gap report unless requested.

**Standalone coverage report:** use the [full-report procedure](references/paired-validation.md#standalone-full-population-report) when full coverage is requested for an existing rule, including an unreleased development build. When reports support future enablement, independent rule tasks can scan in parallel without an implementation-phase scan slot; follow the [enablement comparison guidance](references/enablement.md#compare-and-report). If only a report is requested, do not change rule implementation or enablement configuration. Do not equate development-build evidence with released-package validation or enablement approval.

Use [paired validation](references/paired-validation.md) and the shared [gap-analysis method](references/gap-analysis.md) whenever a comparison is required or approved. The gap-analysis method separates full-population coverage from case-level investigation, applies an evidence-driven classification gate, and allows unresolved findings to remain unresolved. Consult [gap-analysis cases](references/gap-analysis-cases.md) for investigation patterns, not automatic classifications. A pilot may be useful when approved, but is not a mandatory prerequisite for the required report.

Implement linter rules against the declaration view, not individual API-version snapshots. Do not enumerate API versions or emit per-version findings. For evidence-backed versioning differences in gap analysis, follow the [known-issue workflow](references/gap-analysis-cases.md#versioning-differences); do not change the linter to obtain version parity.

Structure migration reports in two steps — **Step 1 (data):** save per-case source evidence in `cases.md` and all structured facts/counts/links in one canonical `data.json` file; **Step 2 (format):** render `migration.md` deterministically from `data.json` (`node tools/report-renderer/render-report.mjs <data.json>`) and verify it (`node tools/report-verifier/verify-report.mjs <migration.md>`). Strictly follow the [report format contract](references/report-format.md), [template](references/report-authoring/migration.md), and [authoring guide & shared glossary](references/report-authoring/GUIDANCE.md): write `migration.md` in simple, direct plain English with no internal implementation details, and link every rule, issue, PR, and number to its explanation. Future format changes re-render directly from saved `data.json` files (`npm run render:all`) without re-running coverage scans.

When probing `(project, target)` cases during gap analysis, consult the shared [impact registry](../../../registry/README.md) (`registry/shared-issues.json`, `registry/spec-impacts.jsonl`) as a prior lead for known `spec-authoring` and `resolveArmResources` issues (still verify against current source). When a spec fix PR lands or is reviewed, run `node tools/registry/verify-pr.mjs --pr <pr-url> --run --specs-repo <path>` (or omit `--run` for the runnable plan) and report the result as a single short, plain-English table — avoid long prose and omit PR-author merge/label gates: for internal tracking use `Issue | Spec project | Target | Rule | Direction | Status in PR | Next action`; when posting a comment on the spec PR for the author, use `Issue | Target / Operation | Should be ARM resource? | Before fix | After fix | Original issue fixed?`. Whenever a published report adds or updates `spec-authoring` or `resolveArmResources` impacts, update `registry/shared-issues.json` and `registry/spec-impacts.jsonl` and regenerate `registry/README.md` with `npm run registry:build` (exclude Swagger false positives, TypeSpec rule bugs, and pure versioning differences).

After every real-spec validation run or rerun, show the user the gap analysis directly **in a Markdown table**, even if the run was partial, failed, or reused one side. State what ran, what remains unassessed, and whether the evidence supports a complete comparison; do not rely on a PR or report link alone.

When working from this repository, use the [executable gap analyzer and evaluator](../../../tools/gap-analyzer/README.md) to test evidence-backed cases. The adapter currently accepts only public inputs. If the skill is installed alone or the runner cannot be used, follow the shared analysis method manually; never substitute an unverified analyzer answer for case evidence.

Whenever you push a TypeSpec rule rename to an existing implementation PR, update and verify the [PR title](references/pr-and-ci.md#pr-title-and-description) in the same update. Do not wait for the PR to be ready.

Record task membership and decisions, workflow and target repository, selected population, scoped approvals, specs and tool revisions, candidate source and artifact identity, run outputs, report locations, and PR head/check links in the task's working records. Do not ask again for an approval that clearly covers the current step and scope. If scope or semantics change materially, return to the affected gate; reuse evidence only for claims it still supports. Never treat missing data, a failed run, or an approval to access a tool as approval to proceed.

If work is blocked, report the exact prerequisite or failing step and what remains unassessed. Do not substitute broader validation, change lint policy to equalize counts, or move to the next task to bypass a blocker.
