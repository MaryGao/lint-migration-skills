# Shared method: analyze and report gaps

Use this method for implementation and enablement comparisons. The workflow matrix in [SKILL.md](../SKILL.md) determines the repository, population, and whether a report is required; this method does not change those choices. Before sharing evidence, verify its destination is authorized for the source data. Private diagnostics, source links, reports, and artifacts stay private; do not post them to public issues or PRs.

## Reconcile the evidence

1. **Capture.** Record the candidate and inputs, selection inventory, raw results for each linter, suppression settings, exclusions, API version correspondence, and failed or skipped projects. Treat missing counterparts and failed runs as unassessed, not clean results.
2. **Match.** Create a case ledger linking every raw diagnostic to a matched, Swagger-only, TypeSpec-only, or unresolved case. Match by actual behavior and target, such as source schema, operation and path, not by count or rule name alone. Define grouping identity when multiple raw diagnostics describe one case. Investigate both directions even when service totals or the net difference match.
3. **Investigate and classify.** Link evidence for each case and distinguish confirmed migration gaps, false positives, already-covered behavior, intentional policy differences, duplication, known issues, and unresolved or unassessed cases. Consider the [case patterns](gap-analysis-cases.md) where applicable, without treating them as proof or copying their conclusions. Do not equate one-sided diagnostics with a confirmed rule defect.
4. **Reconcile.** Preserve raw diagnostic counts separately from grouped cases or equivalent defects. Show how every raw count and the signed Swagger-minus-TypeSpec difference reconcile, including any unresolved remainder. Keep both directions visible even when the net difference is zero. Do not claim version-matched or suppression-inclusive parity unless demonstrated.
5. **Publish and refresh.** Publish a report appropriate to the workflow and repository, with case evidence in an authorized location. When the rule, dependencies, specs, settings, or conclusions materially change, rerun affected checks and reconcile all affected report sections and PR summaries; do not append competing summaries or equalize counts by changing lint policy.

## Use and improve the analyzer

Where authorized, run the executable analyzer with the observed gap and pinned evidence excerpts. Keep its proposed cause separate from its decision status; insufficient evidence is an explicit unknown, not an explanation of the cause. Check every factual claim against the actual source and consider plausible competing explanations before accepting its conclusion.

For each real gap under discussion, prepare a case draft with an objective observation, supporting evidence, short reference explanation, plausible wrong explanations, and pending review status. Include false positives and known issues, not only new rule bugs. Keep drafts and approval receipts in authorized storage; private evidence must never enter the public skill repository.

When the user reviews a specific case and explicitly says its evidence and reference explanation are acceptable, record the exact approval and automatically run the [case capture command](../../../../tools/gap-analyzer/README.md#capture-reviewed-cases) for that draft. Bind the approval to the complete draft hash and identify the actual reviewer. Do not treat agreement with a PR, a report, access, or a proposed action as approval of every case. A case may record a known issue or unresolved policy decision if the user approves that bounded explanation; do not imply the issue is resolved.

Before an implementation or enablement PR is marked ready for review, reconcile the case ledger against the capture receipts and rerun capture for any already-approved cases. Report any cases still awaiting user review or blocked from capture; PR readiness alone does not approve them. If evidence or the reference changes after approval, request renewed approval before capturing the changed case. Never mark an AI-generated reference as human-reviewed without explicit approval. Evaluate without exposing the reference to the analyzer; label and citation checks do not replace human explanation review.

## Publish `migration.md`

Keep the main report short and put per-case details in linked evidence. Use the same selected population for both linters. Exclude synthetic control cases from the report and its counts.

1. **Scope:** Identify the workflow, repository and pinned revisions; map each original Swagger rule to the TypeSpec owner and link the implementation or enablement PR. For a many-to-one group, link per-member details when useful.
2. **Coverage:** State the selected, assessed and unassessed populations. Show observed raw diagnostic counts for both linters in a small table, then give the final gap analysis. State what was confirmed and any material limits.
3. **Why diagnostic counts differ:** Use a short table with one row per overall category, its diagnostic counts, and a brief explanation. Derive categories from the comparison rather than copying another report. Link each category directly to evidence listing its cases. Keep case details such as model names, GET paths, and investigation notes in the evidence report. Include signed reconciliation and unresolved remainder.
4. **Function-level coverage:** Map material Swagger behaviors to evidence-backed TypeSpec outcomes and limitations. Do not confuse a covered path or an authoring control with proven population-wide parity.

Link pinned revisions, activation and selection settings, validation receipts, and supporting evidence. Make case links lead directly to the details. Verify the report is published at the approved repository location and can be read back; record its immutable revision. For private enablement, publish only in the private repository and keep all evidence and links within authorized private locations. Do not include local-only paths or unpublished raw artifacts in a PR.
