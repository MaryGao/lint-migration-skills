# Enablement workflow

Enable one migrated rule or an explicitly grouped set in the requested public or private spec repository. Confirm the target and rule category before selecting the population; use the matrix in [SKILL.md](../SKILL.md). Do not assume that implementation's suitable-services report satisfies a full enablement report.

## Verify and prepare

1. Verify the implementation is merged and that the target repository can use a released or otherwise explicitly approved package containing the intended rule. Identify the qualified rule ID, package version, configuration, target branch, and current activation state. If the required package is unavailable, report the blocker rather than claiming enablement.
2. Identify the repository's existing enablement and suppression conventions, applicable checks, and any compatibility impact. Propose the intended configuration change and report scope. Do not change unrelated rules or suppress diagnostics without evidence and authorization.
3. Prepare the enablement PR against the target repository's intended branch: public `main`, or the approved branch in the private `PRaaSMaster` repository. Enable the rule using that repository's conventions and run the applicable focused checks. Record the PR head, package and configuration actually used.

## Compare and report

- **Public resource rules:** run the full eligible public `main` population and publish a reconciled gap report. The suitable-services subset alone is insufficient.
- **Public non-resource rules:** no full gap report is required by default. Run the normal enablement checks and any narrower or full comparison explicitly requested; do not claim a full comparison was performed if it was not.
- **Private enablement:** run the full eligible private population for all rules and publish the report in the private repository. Keep private source, diagnostics, baselines, outputs, and links in authorized private locations; never copy them to public issues, PRs, or reports.

For report-only work supporting a future enablement, the requested deliverable is the coverage report; do not infer authorization to change rule implementation or enablement configuration. Independent full-population reports for different rules may run concurrently after each rule's inputs and runtime are verified. Do not impose an implementation-phase scan-slot queue or require a handoff for enablement reports. Keep rule outputs and writable runtimes isolated, reuse shared inventories or baselines only after verifying their identity and compatibility, and serialize only when a concrete shared-resource conflict or explicit execution limit requires it.

Where comparison is required or approved, use [paired validation](paired-validation.md) and [gap analysis](gap-analysis.md). Pin the spec baseline and the enablement PR candidate, identify how both linters' inputs correspond, and report unassessed entries. Verify the candidate's actual rule activation; do not substitute a different build or configuration.

For private enablement, consult the same [shared case set](gap-analysis-cases.md#using-the-case-set) used for public work, plus previously approved cases from the authorized private corpus when available. Neither case set replaces the full private comparison or evidence for the current finding.

## Review and refresh

Make required reports available to reviewers, resolve review comments, and monitor the latest PR head's required checks. If review or CI changes affect the rule package, enablement configuration, inputs, or conclusions, rerun affected validation and refresh the report and PR summary. Preserve unresolved findings and blockers rather than claiming successful coverage or completion.

Capture individually approved cases under the shared [gap-analysis method](gap-analysis.md), including false positives and known issues. Before marking the PR ready, reconcile the reviewed-case ledger and capture any approved cases still outstanding. Keep private cases and receipts in an authorized private location.
