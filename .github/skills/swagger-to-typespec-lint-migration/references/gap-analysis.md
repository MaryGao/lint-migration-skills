# Shared method: analyze and report gaps

Use this method for implementation and enablement comparisons. The workflow matrix in [SKILL.md](../SKILL.md) determines the repository, population, and whether a report is required; this method does not change those choices. Before sharing evidence, verify its destination is authorized for the source data. Private diagnostics, source links, reports, and artifacts stay private; do not post them to public issues or PRs.

## Reconcile the evidence

1. **Capture.** Record the candidate and inputs, selection inventory, raw results for each linter, suppression settings, exclusions, API version correspondence, and failed or skipped projects. Treat missing counterparts and failed runs as unassessed, not clean results.
2. **Match.** Create a case ledger linking every raw diagnostic to a matched, Swagger-only, TypeSpec-only, or unresolved case. Match by actual behavior and target, including the relevant service, model, operation/path and API version, not by count, model name or rule name alone. A name match is only a candidate, and different versions are not a confirmed match. Define grouping identity when multiple raw diagnostics describe one case. Investigate both directions even when service totals or the net difference match.
3. **Investigate and classify.** Prioritize [cases marked Needs investigation](#investigate-unresolved-cases) after matching. Link evidence for each case and distinguish confirmed migration gaps, false positives, already-covered behavior, intentional policy differences, duplication, known issues, and unresolved or unassessed cases. Consider the [case patterns](gap-analysis-cases.md) where applicable, without treating them as proof or copying their conclusions. A finding outside the planned TypeSpec scope is still a Swagger-only diagnostic; explain its cause without calling it a confirmed migration defect. Do not equate one-sided diagnostics with a confirmed rule defect.
4. **Reconcile.** Preserve raw diagnostic counts separately from grouped cases or equivalent defects. Show how every raw count and the signed Swagger-minus-TypeSpec difference reconcile, including any unresolved remainder. Keep both directions visible even when the net difference is zero. Do not claim version-matched or suppression-inclusive parity unless demonstrated.
5. **Publish and refresh.** Publish a report appropriate to the workflow and repository, with case evidence in an authorized location. When the rule, dependencies, specs, settings, or conclusions materially change, rerun affected checks and reconcile all affected report sections and PR summaries; do not append competing summaries or equalize counts by changing lint policy.

## Classify one-sided cases

For each Swagger-only or TypeSpec-only case, record **direction** (which linter reported it) separately from **disposition** (what the evidence shows). Use one current disposition per case:

| Disposition | Evidence needed |
|---|---|
| Swagger false positive | The matched contract complies with the Swagger rule or is outside its intended scope, and evidence shows the Swagger diagnostic is incorrect. TypeSpec silence alone is not proof. |
| TypeSpec issue | A matched contract and the expected TypeSpec behavior establish a false positive, missed finding, or other TypeSpec-side defect. Name the responsible rule or component, and link or describe the fix. |
| Known issue | The evidence matches the mechanism of an existing tracked issue. Link it and explain why it applies. |
| Needs investigation | The cause or expected behavior is not established. Say what is known, what is missing, and the next concrete check. |

Record confirmed comparison differences (for example, an unpaired API version or an approved policy difference) separately from defects and the dispositions above. A warning outside the compared Swagger version is not evidence of a Swagger miss, a TypeSpec false positive, or a known versioning bug; neither does it establish that the warning is correct. State any remaining investigation. For each case, link the run or source evidence and record the service, resource, operation/path, compared versions, expected/observed behavior, and next action when applicable. Distinguish the rule's executable behavior from its documentation or diagnostic wording.

### Investigate unresolved cases

1. **Start with the observation.** Pick a case marked **Needs investigation** in the requested direction. Pin the diagnostic or run receipt, both rule revisions, and the exact operation, resource, path and API version. If the versions do not pair, report that comparison limit separately; it does not determine whether the warning is correct.
2. **Trace what each rule actually checks.** Follow the diagnostic through the executable rule and its helpers to the input that triggered it. Compare the exact Swagger operation and response schema with the version-specific TypeSpec declaration, resolved lifecycle operation, or emitted contract, as applicable. Test plausible competing explanations against the source rather than relying on diagnostic wording, a matching model name, or the other linter's silence.
3. **Require evidence for the category.** Link the evidence that proves why the diagnostic is wrong for a **Swagger false positive**, establishes the expected versus actual TypeSpec behavior for a **TypeSpec issue**, or demonstrates the same mechanism as a linked **Known issue**. Record the observed behavior and the decisive evidence separately. A similar case or issue title is a lead, not proof.
4. **Report unknown when evidence is insufficient.** Keep the disposition **Needs investigation** and write **Cause: unknown** (or **Expected behavior: unknown**, as applicable). State what was verified, what evidence is missing, and the next concrete check if one is available. Do not assign a likely category or count it as confirmed.

## Use and improve the analyzer

The case analyzer is a separate project. Where authorized, run it with the observed gap and pinned evidence excerpts; do not edit the analyzer project or its case set without the necessary authorization. Only individually approved cases may be added to its case set. Keep its proposed cause separate from its decision status; insufficient evidence is an explicit unknown, not an explanation of the cause. Check every factual claim against the actual source and consider plausible competing explanations before accepting its conclusion.

For each real gap under discussion, prepare a case draft with an objective observation, supporting evidence, short reference explanation, plausible wrong explanations, and pending review status. Include false positives and known issues, not only new rule bugs. Keep drafts and approval receipts in authorized storage; private evidence must never enter the public skill repository.

When the user reviews a specific case and explicitly says its evidence and reference explanation are acceptable, record the exact approval and automatically run the [case capture command](../../../../tools/gap-analyzer/README.md#capture-reviewed-cases) for that draft. Bind the approval to the complete draft hash and identify the actual reviewer. Do not treat agreement with a PR, a report, access, or a proposed action as approval of every case. A case may record a known issue or unresolved policy decision if the user approves that bounded explanation; do not imply the issue is resolved.

Before an implementation or enablement PR is marked ready for review, reconcile the case ledger against the capture receipts and rerun capture for any already-approved cases. Report any cases still awaiting user review or blocked from capture; PR readiness alone does not approve them. If evidence or the reference changes after approval, request renewed approval before capturing the changed case. Never mark an AI-generated reference as human-reviewed without explicit approval. Evaluate without exposing the reference to the analyzer; label and citation checks do not replace human explanation review.

## Publish `migration.md`

Keep the main report short and put per-case details in linked evidence. Use the same selected population for both linters. Exclude synthetic control cases from the report and its counts.

For implementation, publish `migration.md` and its linked case evidence on a dedicated branch of the user's personal `typespec-azure` fork (for example, `migration-evidence/<rule>-<PR>`). This must not be the implementation PR's head branch, even if the PR also comes from that fork. Link the published report and give a brief gap summary in the PR description. Use the same evidence branch for refreshes. If authorized publication is blocked, report the blocker; do not commit the files to the implementation branch.

1. **One-sided cases:** Lead with Swagger-only and TypeSpec-only totals and a small disposition table with separate columns for each direction. Show zero for unconfirmed classifications, and link each nonzero count to its cases and next checks. Reconcile every one-sided case; keep unassessed inputs separate from observed but unresolved cases.
2. **Scope and coverage:** Identify the workflow, repository and pinned revisions; map each original Swagger rule to the TypeSpec owner and link the implementation or enablement PR. State the selected, assessed and unassessed populations and material comparison limits. For a many-to-one group, link per-member details when useful.
3. **Diagnostic totals:** Show observed raw counts and the signed Swagger-minus-TypeSpec difference separately from grouped case counts. Explain aggregation and version-selection differences, report shared findings separately, and do not infer parity from matching totals.
4. **Function-level coverage:** Map material Swagger behaviors to evidence-backed TypeSpec outcomes and limitations. Do not confuse a covered path or an authoring control with proven population-wide parity.

Link pinned revisions, activation and selection settings, validation receipts, and supporting evidence. Make case links lead directly to the details. Keep raw logs, receipts, and bulk run dumps in authorized working storage; publish only concise, traceable case evidence. Verify the report is published at the approved repository location and can be read back; record its immutable revision. For private enablement, publish only in the private repository and keep all evidence and links within authorized private locations. Do not include local-only paths or unpublished raw artifacts in a PR.
