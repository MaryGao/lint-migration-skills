# Implementation workflow: plan and implement

## 1. Scope and plan

Before designing or editing, read the [Tim and Mark reviewer checklist](reviewer-guidance.md) and apply its relevant guidance throughout implementation.

1. Freeze the original Swagger rule IDs in the requested order. Verify their implementation, documentation, relevant tracking issues, target audience, and default activation. Check each material behavior against existing TypeSpec rules, compiler restrictions, and standard templates. Record explicitly excluded behaviors and why.
2. Map each behavior to its owner in Azure Core, Resource Manager, or TCGC. Propose a new rule only for material uncovered behavior. Preserve released rule IDs and enablement; **new rules must be disabled by default**. Record the default ruleset/activation state and do not enable the new rule in default rulesets without explicit user approval. Choose the unqualified TypeSpec rule name using the destination package's conventions and explicit naming constraints; don't add an unnecessary `arm-` prefix.
3. Propose the smallest change and meaningful tests, along with the required comparison population: public `main` suitable services for resource rules, or the full public `main` population for non-resource rules. Identify policy choices and evidence gaps. Present the plan and stop for approval. Do not edit rule source or run real-spec validation yet.

## 2. Implement and prepare a draft PR

- Reuse a compatible clean task worktree, or isolate work on a branch based on canonical `main` and targeting `main` unless the brief says otherwise. Avoid unrelated files and respect existing user changes.
- Implement the approved behavior with existing compiler and package helpers. For ARM-only rules, identify registered ARM resources using the package's canonical helper; don't assume all GET responses or resource-shaped models are resources.
- Test rule-owned behavior: a representative compliant case, each distinct violation, and regressions that would fail without the intended behavior. Combine related models and diagnostic assertions when this makes the suite easier to read. Don't duplicate what the compiler, templates, shared helpers, suppression machinery, or test harness already test. Keep compatibility regressions even when the construct isn't recommended in documentation. See [Mark's consolidation feedback](https://github.com/Azure/typespec-azure/pull/5423#discussion_r4637733889) and [Tim's test-scope feedback](https://github.com/Azure/typespec-azure/pull/6038#discussion_r4696123481).
- Use one `❌ Incorrect` and one `✅ Correct` section, with scenario subtitles if needed. Prefer standard templates with concise assumptions; show only the context needed to trigger and fix the rule. Don't present tolerated but discouraged syntax (for example nullable ARM tags) as a recommended pattern. See [section grouping](https://github.com/Azure/typespec-azure/pull/5975#discussion_r4481166462) and [example focus](https://github.com/Azure/typespec-azure/pull/5904#discussion_r4481081629).
- Include the required `## LintDiff Equivalent` section in migrated rule documentation, naming and linking the original Swagger rule or rules. Preserve this section during documentation cleanup; keep it concise and omit implementation details.
- Register the rule while keeping it disabled by default. Update required rulesets, changelogs, and generated references per repository conventions; enabling it in a default ruleset requires explicit user approval. Run the package's documentation generator when registration or documentation changes affect generated output; include the intended files and verify regeneration leaves no further changes.
- Run focused tests, format/lint and appropriate package checks, and review the complete diff against the plan and the [reviewer checklist](reviewer-guidance.md). Revisit the checklist after substantive review or CI fixes. Disclose blocked checks rather than claiming they passed.
- Prepare the implementation PR with a descriptive draft title and the [standard description](pr-and-ci.md#pr-title-and-description). Apply the standard migration title only when the user explicitly authorizes marking the PR ready.

## 3. Compare, review, and refresh

- After preparing the PR, run the required public `main` comparison using [paired validation](paired-validation.md), then publish the [gap analysis and migration report](gap-analysis.md). Use suitable services for resource rules and the full eligible public population for non-resource rules. A pilot is optional when approved, not a substitute for the required report.
- Make the report available for PR review. Resolve review comments and revisit the reviewer checklist after substantive fixes. If changes affect the rule, dependencies, selected specs, settings, or conclusions, rerun affected checks and refresh the report and PR summary; identify any evidence no longer valid.
- Follow [PR and CI](pr-and-ci.md) for the implementation PR's title, description, and current-head checks. Do not claim completion while required evidence, review, or checks remain unresolved.
