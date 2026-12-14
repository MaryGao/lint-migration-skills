# Evidence-first gap analyzer

A Node.js CLI using Copilot CLI to analyze a supplied diagnostic difference. The evaluator compares its answer with an independently reviewed case. This is an initial development corpus and runner, not a certified analyzer or a full-spec validation tool.

## Run

Requires Node.js 22 or later and an authenticated Copilot CLI. No npm dependencies are needed. Model calls consume your Copilot allowance.

```powershell
npm test
New-Item -ItemType Directory -Path runs\example\results -Force
npm run gap -- analyze cases\default-response-spectral-selector.json --out runs\example\results\selector.json
npm run gap -- analyze cases\default-response-keyvault-source-only.json --out runs\example\results\keyvault.json
npm run gap -- evaluate cases --results runs\example\results --out runs\example\evaluation.json
```

Each output path must be new and its parent directory must exist. Failures retain an error receipt when a Copilot execution started; they do not become "insufficient evidence" answers. Use a separate results directory for each run.

If `copilot` resolves to a Windows shim that cannot launch the underlying command, select the standalone executable explicitly:

```powershell
npm run gap -- analyze cases\default-response-spectral-selector.json --out runs\example\results\selector.json --copilot "$env:LOCALAPPDATA\GitHubCopilotCLI\copilot.exe"
```

The adapter supplies the evidence in `--prompt`, starts in an empty temporary directory, disables custom instructions and built-in MCPs, and exposes no tools. It disables auto-updates and account history sync for the call. It does **not** promise no local Copilot session persistence, no server-side retention, or complete isolation from all user configuration. The result records CLI version, timestamps, input and prompt hashes, and raw output. The configured model is used; actual model identity is not captured.

Private inputs are rejected by this adapter. Private case storage and model execution require a separately approved private environment; never commit private cases or results to this public repository. `runs` is ignored by Git, but that is not a confidentiality boundary.

## Case contract

The cases include evidence from [PR #6038](https://github.com/Azure/typespec-azure/pull/6038), [PR #6093](https://github.com/Azure/typespec-azure/pull/6093), and the historical [PR #5904](https://github.com/Azure/typespec-azure/pull/5904) gap analysis. They retain the candidate/spec revisions and old rule identifiers actually used; they do not represent the current PR heads. PR #5904's grouped counts are explicitly marked as `grouped_model_project_cases`, not raw diagnostics or per-case labels; one example does not validate every item in its aggregate category. The mixed-template case is explicitly unresolved because it was marked for revalidation. PR #6093's selector case records its API-version and source-versus-emitted comparison limits.

All imported references are **pending human review**. Historical comments and a past agent evidence review do not approve these newly encoded case answers.

Private enablement uses this public corpus as a read-only reference, plus an authorized private corpus for cases from the private repository. Use the same case format and review process for both. Evaluate public and private corpora separately: `evaluate` works locally with saved result JSON, but `analyze` with the bundled Copilot adapter accepts public cases only. If there is no approved private execution backend, review private gaps manually. Keep private evaluation inputs and outputs in authorized private storage.

For each real gap, save:

| Field | Purpose |
| --- | --- |
| `caseId`, `rule`, `spec`, `visibility` | Stable identity, historical inputs and confidentiality |
| `observedGap` | Objective direction, description and raw counts; no inferred cause |
| `evidence` | Named source, precise locator and an excerpt the analyzer can actually read |
| `reference.expectedClassification` | Expected cause, affected side and decision status |
| `reference.correctExplanation` | Short human-approved reference answer |
| `reference.supportingEvidence` | Evidence IDs necessary to establish that answer |
| `reference.wrongButPlausibleExplanation` | Misleading explanations the answer reviewer must check |
| `reference.humanJudgmentRequired`, `confidence` | Policy decision requirement and reference certainty |
| `reference.reviewStatus`, `reviewedBy`, `provenance` | Reference approval and origin; never invent a reviewer |

Use the existing cases as format examples. The runner validates field names and evidence IDs. A source URL is provenance, not proof of its contents: provide the necessary excerpt and review its accuracy against the pinned source. Store interpretations in the reference, not in the observed gap or raw evidence.

The cause taxonomy is intentionally small: implementation bug, resource resolution difference, representation difference, rule semantic difference, suppression difference, environment problem, and expected behavior. Causes use snake-case identifiers in JSON. `affectedSide` identifies the demonstrated faulty side, including source authoring, not only the validator implementation. A TypeSpec declaration defect can affect `typespec` with a `spec_authoring` mechanism even when its resolver and linter behave correctly; do not call that an implementation bug. An unresolved policy alone does not demonstrate a faulty side.

Distinguish population/representation differences from intentionally different checks on corresponding targets. Resource resolution requires actual resource-identity evidence, not a resource-shaped path. An implementation bug requires evidence of violating the intended check; additional native diagnostics alone do not establish one. Suppression and environment classifications require effective settings or execution evidence. For a difference without a demonstrated faulty side, use `neither`; `unknown` is for insufficient evidence.

Decision status is separate: `classified`, `human_judgment_required`, or `insufficient_evidence`. Insufficient evidence requires a null cause, unknown affected side, low confidence, and a description of missing evidence. Confidence is self-reported, not calibrated.

The analyzer also returns a mandatory `investigation` record. It separates:

- The neutral observation from causal hypotheses.
- The **mechanism layer** (`spec_authoring`, `resolver`, `typespec_linter`, `swagger_validator`, `comparison_setup`, `none`, or `unknown`) from the broader gap cause and affected side. A layer identifies where behavior originates; it does not assign blame by itself.
- The diagnostic disposition (`false_positive`, `false_negative` for a missed expected diagnostic, `valid_finding`, `behavior_difference`, `not_applicable`, or `unknown`) from the unresolved policy status.
- The technical explanation from fix status (`not_started`, `proposed`, `locally_verified`, `merged`, `consumer_verified`, or `not_applicable`).

Every answer must compare at least two plausible hypotheses, name a discriminating check, and cite evidence for supported/rejected hypotheses and each causal-chain link. A definitive classification requires a supported mechanism, a known diagnostic disposition, and a multi-step evidence-backed causal chain. An established policy requires cited authority evidence. A policy-dependent answer must remain `human_judgment_required`; its diagnostic disposition may remain unknown. Missing causal evidence must remain `insufficient_evidence`, with null final cause, unknown affected side and low confidence, but independently supported partial facts may remain in the investigation. A known mechanism still requires a supported hypothesis and causal link; uncertainty must identify what prevents a final conclusion. A representative finding may guide triage, but does not classify unverified members of its group.

Proof obligations follow the bounded claim, not a universal checklist. For example, a Swagger helper excluding a PUT with only a 202 response can establish a missing-PUT false positive on that Swagger document without TypeSpec resolver evidence. It does not settle response-code compliance. A historical run summary supports only its stated observation and revision, not current execution. Diagnose the mechanism separately from verifying a fix: missing replay evidence blocks a fix claim, not an otherwise established diagnosis.

These are structural and evidence-reference gates, not semantic proof. The validator cannot tell whether an excerpt truly supports a claim or whether an alternative was fairly rejected. Evaluation checks that reference-required evidence appears in causal reasoning as well as general claims, but a reviewer must still verify the causal chain, policy basis, and resolution claim against pinned sources. Keep resolution separate from cause: a merged change is not `consumer_verified` without evidence from the exact consuming revision.

## Capture reviewed cases

The skill prepares a pending case draft during investigation and runs capture **after the user explicitly approves that case's evidence and reference answer**. At PR readiness it reconciles the case ledger and captures any individually approved cases still outstanding. A general PR approval does not approve a case. Include approved false positives, known issues and bounded unresolved decisions; keep unapproved drafts out of the reviewed corpus.

Place draft JSON files in an authorized draft directory. Use `fingerprint` on each exact draft, then record the user's actual approval, reviewer and returned hash in a local approvals JSON file keyed by case ID:

```powershell
npm run gap -- fingerprint runs\example\drafts\case.json
npm run gap -- capture runs\example\drafts --approvals runs\example\approvals.json --out cases
```

```json
{
  "<caseId>": {
    "draftSha256": "<fingerprint of the exact approved draft>",
    "approvedBy": "<actual reviewer>",
    "approvalEvidence": "<explicit case-specific approval and where it was recorded>"
  }
}
```

The caller is responsible for ensuring the receipt reflects the user's actual approval; the command checks identity and structure, not the authenticity of the reviewer or source. It validates drafts and approvals before writing, captures approved cases with `reviewStatus: reviewed`, and lists unapproved drafts as pending (exit code `2`). Repeating the same capture is safe; a changed draft needs a new approval, and a different existing case is never overwritten. Keep receipts for later audit; their content is not copied into the published case.

For private cases, use `--private` with an **authorized private destination outside this public skill repository**, and keep drafts and approvals private too. The command rejects mixed visibility and private capture into this repository, but cannot verify that an external destination is actually authorized or private. When the skill is installed without this runner, retain the approved draft and receipt and report that automatic capture is blocked.

## Blind evaluation and review

`analyze` strips the entire reference before making the model call. It validates the investigation structure and evidence IDs but cannot establish that a cited excerpt actually supports a claim.

`evaluate` checks input identity, expected cause, affected side, status, necessary evidence citations, and whether reference-required evidence is cited in causal reasoning. It reports automated mismatches even when a reference is pending review. `analysisTotals` counts decision statuses separately from review-workflow `totals`; `unresolvedFindings` includes both insufficient evidence and unresolved policy, even for an accepted explanation. Missing results and execution failures remain separate, not clean findings. These are case counts, not raw diagnostic or population totals. Matching a label and citing the right IDs do **not** prove the explanation is correct.

Use case capture after explicit approval to set `reference.reviewStatus` to `reviewed` and record the actual approving reviewer in `reviewedBy`. Separately review each answer against the facts, causal chain, competing hypotheses, expected-behavior authority, resolution evidence, misleading explanations, and uncertainty requirements. A correct answer need not use identical wording, but must not invent evidence, misattribute the defect, force parity, or settle an unresolved rollout decision.

To record an answer review, use the hashes from the evaluation report in a local JSON file keyed by case ID:

```json
{
  "<caseId>": {
    "inputSha256": "<from evaluation>",
    "referenceSha256": "<from evaluation>",
    "analysisSha256": "<from evaluation>",
    "verdict": "correct",
    "reviewedBy": "<actual reviewer>",
    "explanation": "<why the answer is correct, including misleading alternatives>"
  }
}
```

Rerun evaluation with `--reviews <reviews.json>` and a new `--out` path. Review hashes bind approval to the exact input, reference and answer; stale approvals are rejected. `passed` requires a reviewed reference, all automated checks, and a correct human explanation review. A human evaluation review is distinct from the domain-policy decision recorded by `humanJudgmentRequired`.

Exit codes: `0` means the analysis command completed or all evaluated cases passed; `1` means an invalid input or execution error; `2` means evaluation contains failures, missing results, or outstanding reviews. Read the per-case statuses rather than treating exit code `0` from `analyze` as proof of correctness.

Keep synthetic controls in tests, not in migration counts. Use contrasting controls to test both attribution and abstention: an action incorrectly declared with a resource-create template (spec-authoring mechanism), an HTTP operation omitted by a validator association helper (validator mechanism), an action-authored collection with unresolved policy (known mechanism but no final policy verdict), and a proposed fix that hides a warning by dropping a documented resource (not sufficient resolution evidence). Do not add these examples to the reviewed case corpus without case-specific approval. Grow the development corpus from verified real cases; reserve a separately reviewed holdout set before making claims about general analyzer reliability.

The [private-link list-only fixture](../../test/fixtures/private-link-list-only.json) reproduces the historical synthetic provider-operation false negative for the analyzer; it is not a real-service case or a reviewed reference. Its expected answer remains pending review, and it must not enter service-report counts.
