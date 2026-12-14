import assert from "node:assert/strict";
import { mkdtempSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { test } from "node:test";
import { analyzerInput, digest, validateAnalysis, validateCase } from "../tools/gap-analyzer/contracts.mjs";
import { parseResponse, runCopilot } from "../tools/gap-analyzer/copilot.mjs";
import { evaluateCase } from "../tools/gap-analyzer/evaluate.mjs";
import { captureCases } from "../tools/gap-analyzer/capture.mjs";

function fixture() {
  return JSON.parse(readFileSync(new URL("../cases/default-response-spectral-selector.json", import.meta.url), "utf8"));
}

function answer(value) {
  const expected = value.reference.expectedClassification;
  const insufficient = expected.status === "insufficient_evidence";
  const mechanismLayer = insufficient
    ? "unknown"
    : expected.cause === "implementation_bug"
      ? expected.affectedSide === "swagger"
        ? "swagger_validator"
        : "typespec_linter"
      : expected.cause === "resource_resolution_difference"
        ? "resolver"
        : expected.cause === "representation_difference"
          ? "comparison_setup"
          : expected.cause === "rule_semantic_difference"
            ? "spec_authoring"
            : "none";
  const evidenceIds = value.evidence.map((item) => item.id);
  return {
    caseId: value.caseId,
    classification: structuredClone(expected),
    investigation: {
      observation: value.observedGap.description,
      hypotheses: insufficient
        ? [
            { layer: "spec_authoring", status: "open", reason: "The case evidence is incomplete.", evidenceIds: [] },
            { layer: "typespec_linter", status: "open", reason: "The case evidence is incomplete.", evidenceIds: [] },
          ]
        : [
            { layer: mechanismLayer, status: "supported", reason: "Synthetic evidence-backed hypothesis.", evidenceIds },
            { layer: "unknown", status: "open", reason: "A competing explanation remains possible.", evidenceIds: [] },
          ],
      decisiveChecks: [
        {
          question: "Does the evidence distinguish the competing explanations?",
          result: insufficient ? "The supplied evidence does not establish a cause." : "Synthetic fixture result.",
          evidenceIds: insufficient ? [] : evidenceIds,
        },
      ],
      causalChain: insufficient
        ? []
        : [
            { step: "Synthetic causal step from input to mechanism.", evidenceIds },
            { step: "Synthetic causal step from mechanism to diagnostic.", evidenceIds },
          ],
      mechanismLayer,
      diagnosticDisposition: insufficient
        ? "unknown"
        : expected.status === "human_judgment_required"
          ? "behavior_difference"
          : expected.cause === "implementation_bug"
            ? "false_positive"
            : expected.cause === "expected_behavior"
              ? "valid_finding"
              : "behavior_difference",
      policyStatus: insufficient
        ? "unknown"
        : expected.status === "human_judgment_required"
          ? "unresolved"
          : "established",
      policyEvidenceIds: insufficient || expected.status === "human_judgment_required" ? [] : evidenceIds,
      resolutionStatus: "not_started",
      resolutionEvidenceIds: [],
      remainingUncertainty: insufficient
        ? ["The causal mechanism is not established."]
        : expected.status === "human_judgment_required"
          ? ["The applicable policy decision is unresolved."]
          : [],
    },
    explanation: "Synthetic test answer; semantic correctness is not automatically established.",
    claims: insufficient ? [] : [{ text: "Synthetic claim", evidenceIds }],
    missingEvidence: insufficient
      ? ["The decisive source or execution evidence is missing."]
      : expected.status === "human_judgment_required"
        ? ["The applicable policy decision is not recorded."]
        : [],
    confidence: insufficient ? "low" : "high",
  };
}

function prediction(value, analysis = answer(value)) {
  return { schemaVersion: 1, executionStatus: "completed", caseId: value.caseId, inputSha256: digest(analyzerInput(value)), analysis };
}

test("every committed historical case conforms to the evidence-first contract", () => {
  const directory = new URL("../cases/", import.meta.url);
  const files = readdirSync(directory).filter((file) => file.endsWith(".json"));
  assert.equal(files.length, 12);
  for (const file of files) {
    const value = JSON.parse(readFileSync(new URL(file, directory), "utf8"));
    assert.equal(validateCase(value), value, file);
    assert.equal(value.reference.reviewStatus, "pending", file);
  }
});

test("evaluation input hides every reference field and does not share objects", () => {
  const value = fixture();
  const input = analyzerInput(value);
  assert.equal(Object.hasOwn(input, "reference"), false);
  assert.equal(JSON.stringify(input).includes(value.reference.correctExplanation), false);
  assert.equal(JSON.stringify(input).includes(value.reference.wrongButPlausibleExplanation[0]), false);
  input.rule.swagger.push("changed");
  assert.equal(value.rule.swagger.length, 1);
  value.observedGap.expectedClassification = "leak";
  assert.throws(() => analyzerInput(value), /unexpected field/);
});

test("historical grouped counts state their unit and scope", () => {
  const value = JSON.parse(readFileSync(new URL("../cases/nested-list-singleton-exemption.json", import.meta.url), "utf8"));
  assert.equal(value.observedGap.measurementUnit, "grouped_model_project_cases");
  assert.match(value.observedGap.scope, /one representative/);
  delete value.observedGap.measurementUnit;
  assert.throws(() => validateCase(value), /missing field/);
});

test("private-link synthetic list-only control is blind and remains outside the real case corpus", () => {
  const control = JSON.parse(readFileSync(new URL("./fixtures/private-link-list-only.json", import.meta.url), "utf8"));
  const input = analyzerInput(control);
  assert.match(input.observedGap.scope, /synthetic.*exclude/i);
  assert.equal(Object.hasOwn(input, "reference"), false);
  const analysis = answer(control);
  analysis.investigation.diagnosticDisposition = "false_negative";
  analysis.investigation.mechanismLayer = "resolver";
  analysis.investigation.hypotheses[0].layer = "resolver";
  assert.equal(validateAnalysis(analysis, input), analysis);
  assert.equal(evaluateCase(control, prediction(control, analysis)).status, "reference_needs_review");
});

test("rejects duplicate and fabricated evidence and unsupported causes", () => {
  const value = fixture();
  const input = analyzerInput(value);
  const analysis = answer(value);
  analysis.claims[0].evidenceIds = ["invented"];
  assert.throws(() => validateAnalysis(analysis, input), /unknown evidence/);
  value.evidence.push(value.evidence[0]);
  assert.throws(() => validateCase(value), /duplicate ID/);
  const invalid = answer(fixture());
  invalid.classification.cause = "no_gap";
  assert.throws(() => validateAnalysis(invalid, input), /expected one of/);
});

test("supports honest abstention but rejects unsupported confident attribution", () => {
  const value = fixture();
  const input = analyzerInput(value);
  const analysis = answer(value);
  analysis.investigation.mechanismLayer = "unknown";
  analysis.investigation.diagnosticDisposition = "unknown";
  analysis.investigation.causalChain = [];
  analysis.investigation.hypotheses = [
    { layer: "spec_authoring", status: "open", reason: "Not enough evidence.", evidenceIds: [] },
    { layer: "typespec_linter", status: "open", reason: "Not enough evidence.", evidenceIds: [] },
  ];
  analysis.classification = { cause: null, affectedSide: "unknown", status: "insufficient_evidence" };
  analysis.claims = [];
  analysis.missingEvidence = ["The exact run activation is unavailable."];
  analysis.investigation.remainingUncertainty = ["The cause is not established."];
  analysis.confidence = "low";
  assert.equal(validateAnalysis(analysis, input), analysis);
  analysis.investigation.hypotheses[0].status = "supported";
  analysis.investigation.hypotheses[0].evidenceIds = [value.evidence[0].id];
  analysis.investigation.mechanismLayer = "spec_authoring";
  assert.throws(() => validateAnalysis(analysis, input), /known mechanism requires/);
  analysis.investigation.causalChain = [
    { step: "The declaration uses a resource lifecycle template.", evidenceIds: [value.evidence[0].id] },
  ];
  assert.equal(validateAnalysis(analysis, input), analysis);
  analysis.classification.cause = "implementation_bug";
  assert.throws(() => validateAnalysis(analysis, input), /null cause and unknown side/);
  analysis.classification.cause = null;
  analysis.investigation.hypotheses[0].status = "open";
  analysis.investigation.hypotheses[0].evidenceIds = [];
  analysis.investigation.mechanismLayer = "swagger_validator";
  assert.throws(() => validateAnalysis(analysis, input), /known mechanism requires/);
  analysis.confidence = "high";
  analysis.investigation.mechanismLayer = "unknown";
  assert.throws(() => validateAnalysis(analysis, input), /low confidence/);
  analysis.classification = { cause: "implementation_bug", affectedSide: "typespec", status: "classified" };
  assert.throws(() => validateAnalysis(analysis, input), /evidence-linked claims/);
});

test("keeps a known action-authored mechanism separate from unresolved LIST policy", () => {
  const value = JSON.parse(readFileSync(new URL("../cases/nested-list-action-authored.json", import.meta.url), "utf8"));
  const input = analyzerInput(value);
  const analysis = answer(value);
  assert.equal(analysis.investigation.mechanismLayer, "spec_authoring");
  assert.equal(analysis.investigation.diagnosticDisposition, "behavior_difference");
  assert.equal(analysis.investigation.policyStatus, "unresolved");
  assert.equal(validateAnalysis(analysis, input), analysis);

  analysis.investigation.diagnosticDisposition = "unknown";
  assert.equal(validateAnalysis(analysis, input), analysis);
  analysis.investigation.policyStatus = "established";
  analysis.investigation.policyEvidenceIds = [value.evidence[0].id];
  assert.throws(() => validateAnalysis(analysis, input), /unresolved policy decision/);
});

test("represents a missed expected diagnostic without calling it a false positive", () => {
  const value = fixture();
  const analysis = answer(value);
  analysis.investigation.diagnosticDisposition = "false_negative";
  assert.equal(validateAnalysis(analysis, analyzerInput(value)), analysis);
});

test("requires explicit authority evidence before claiming policy is established", () => {
  const value = fixture();
  const input = analyzerInput(value);
  const analysis = answer(value);
  analysis.investigation.policyEvidenceIds = [];
  assert.throws(() => validateAnalysis(analysis, input), /established policy requires/);
});

test("does not turn a historical unresolved case into a confident mechanism", () => {
  const value = JSON.parse(readFileSync(new URL("../cases/nested-list-mixed-template-identities.json", import.meta.url), "utf8"));
  const input = analyzerInput(value);
  const analysis = answer(value);
  assert.equal(analysis.classification.status, "insufficient_evidence");
  assert.equal(analysis.investigation.mechanismLayer, "unknown");
  assert.deepEqual(analysis.investigation.causalChain, []);
  assert.equal(validateAnalysis(analysis, input), analysis);
});

test("requires evidence for causal steps and verified resolution claims", () => {
  const value = fixture();
  const input = analyzerInput(value);
  const analysis = answer(value);
  analysis.investigation.causalChain[0].evidenceIds = ["invented"];
  assert.throws(() => validateAnalysis(analysis, input), /unknown evidence ID/);
  const verified = answer(value);
  verified.investigation.resolutionStatus = "merged";
  assert.throws(() => validateAnalysis(verified, input), /verified resolution requires/);
  verified.investigation.resolutionEvidenceIds = [value.evidence[0].id];
  assert.equal(validateAnalysis(verified, input), verified);
  verified.classification = { cause: null, affectedSide: "unknown", status: "insufficient_evidence" };
  verified.confidence = "low";
  verified.missingEvidence = ["The expected policy is not established."];
  verified.investigation.remainingUncertainty = ["The disposition needs confirmation."];
  verified.investigation.resolutionEvidenceIds = [];
  assert.throws(() => validateAnalysis(verified, input), /verified resolution requires/);
});

test("matching labels and citations do not certify reference or explanation correctness", () => {
  const value = fixture();
  const result = prediction(value);
  assert.equal(evaluateCase(value, result).status, "reference_needs_review");
  value.reference.reviewStatus = "reviewed";
  value.reference.reviewedBy = ["Synthetic test reviewer"];
  assert.equal(evaluateCase(value, result).status, "explanation_needs_review");
  result.analysis.classification.affectedSide = "typespec";
  assert.equal(evaluateCase(value, result).status, "failed");
});

test("evidence cited in claims must also support the causal reasoning", () => {
  const value = fixture();
  const result = prediction(value);
  const requiredId = value.reference.supportingEvidence[0];
  const otherId = value.evidence.find((item) => item.id !== requiredId).id;
  for (const hypothesis of result.analysis.investigation.hypotheses) {
    if (hypothesis.status === "supported") hypothesis.evidenceIds = [otherId];
  }
  result.analysis.investigation.decisiveChecks[0].evidenceIds = [otherId];
  for (const step of result.analysis.investigation.causalChain) step.evidenceIds = [otherId];
  value.reference.reviewStatus = "reviewed";
  value.reference.reviewedBy = ["Synthetic test reviewer"];
  const assessment = evaluateCase(value, result);
  assert.equal(assessment.automatedChecks.requiredEvidence, true);
  assert.equal(assessment.automatedChecks.causalEvidence, false);
  assert.equal(assessment.status, "failed");
});

test("human review is tied to exact input, reference and answer", () => {
  const value = fixture();
  value.reference.reviewStatus = "reviewed";
  value.reference.reviewedBy = ["Synthetic reference reviewer"];
  const result = prediction(value);
  const assessment = evaluateCase(value, result);
  const review = {
    inputSha256: assessment.inputSha256,
    referenceSha256: assessment.referenceSha256,
    analysisSha256: assessment.analysisSha256,
    verdict: "correct",
    reviewedBy: "Synthetic answer reviewer",
    explanation: "Synthetic acceptance for testing the review gate.",
  };
  assert.equal(evaluateCase(value, result, review).status, "passed");
  review.verdict = "incorrect";
  assert.equal(evaluateCase(value, result, review).status, "failed");
  result.analysis.explanation += " changed";
  assert.throws(() => evaluateCase(value, result, review), /stale/);
});

test("missing, stale and unsupported results cannot pass", () => {
  const value = fixture();
  assert.equal(evaluateCase(value).status, "missing_result");
  const result = prediction(value);
  result.inputSha256 = "wrong";
  assert.throws(() => evaluateCase(value, result), /identity/);
  assert.throws(() => parseResponse("```json\n{}\n```", analyzerInput(value)), SyntaxError);
});

test("an insufficient-evidence reference evaluates honest unknowns instead of forcing a cause", () => {
  const value = fixture();
  value.evidence = [];
  value.reference.expectedClassification = { cause: null, affectedSide: "unknown", status: "insufficient_evidence" };
  value.reference.supportingEvidence = [];
  value.reference.confidence = "low";
  const analysis = answer(value);
  analysis.claims = [];
  analysis.missingEvidence = ["No implementation, spec or execution evidence was supplied."];
  analysis.confidence = "low";
  const result = evaluateCase(value, prediction(value, analysis));
  assert.equal(Object.values(result.automatedChecks).every(Boolean), true);
  assert.equal(result.status, "reference_needs_review");
});

test("CLI reports pending-reference mismatches, refuses duplicate outputs, and fails missing results", () => {
  const directory = mkdtempSync(join(tmpdir(), "lint-gap-cli-test-"));
  try {
    const cases = join(directory, "cases");
    const results = join(directory, "results");
    mkdirSync(cases);
    mkdirSync(results);
    const value = fixture();
    writeFileSync(join(cases, "case.json"), JSON.stringify(value));
    const cli = fileURLToPath(new URL("../tools/gap-analyzer/cli.mjs", import.meta.url));
    const output = join(directory, "evaluation.json");
    const first = spawnSync(process.execPath, [cli, "evaluate", cases, "--results", results, "--out", output], { encoding: "utf8" });
    assert.equal(first.status, 2, first.stderr);
    assert.equal(JSON.parse(readFileSync(output, "utf8")).totals.missing_result, 1);
    const duplicate = spawnSync(process.execPath, [cli, "analyze", join(cases, "case.json"), "--out", output, "--copilot", "does-not-exist"], { encoding: "utf8" });
    assert.equal(duplicate.status, 1);
    assert.match(duplicate.stderr, /Output already exists/);
    const result = prediction(value);
    result.analysis.classification.affectedSide = "typespec";
    writeFileSync(join(results, "result.json"), JSON.stringify(result));
    const secondOutput = join(directory, "second.json");
    const second = spawnSync(process.execPath, [cli, "evaluate", cases, "--results", results, "--out", secondOutput], { encoding: "utf8" });
    assert.equal(second.status, 2, second.stderr);
    const report = JSON.parse(readFileSync(secondOutput, "utf8"));
    assert.equal(report.totals.reference_needs_review, 1);
    assert.equal(report.automatedMismatches, 1);
    result.analysis.classification.status = "human_judgment_required";
    result.analysis.investigation.policyStatus = "unresolved";
    result.analysis.investigation.diagnosticDisposition = "unknown";
    result.analysis.investigation.remainingUncertainty = ["Should this action satisfy LIST?"];
    result.analysis.missingEvidence = ["An explicit policy decision."];
    writeFileSync(join(results, "result.json"), JSON.stringify(result));
    const policyOutput = join(directory, "policy.json");
    const policy = spawnSync(process.execPath, [cli, "evaluate", cases, "--results", results, "--out", policyOutput], { encoding: "utf8" });
    assert.equal(policy.status, 2, policy.stderr);
    const policyReport = JSON.parse(readFileSync(policyOutput, "utf8"));
    assert.equal(policyReport.analysisTotals.human_judgment_required, 1);
    assert.equal(policyReport.unresolvedFindings, 1);
    assert.equal(policyReport.totals.reference_needs_review, 1);
  } finally {
    rmSync(directory, { recursive: true });
  }
});

test("capture saves only explicitly approved exact drafts and can be repeated safely", () => {
  const directory = mkdtempSync(join(tmpdir(), "lint-gap-capture-test-"));
  try {
    const drafts = join(directory, "drafts");
    const corpus = join(directory, "corpus");
    mkdirSync(drafts);
    mkdirSync(corpus);
    const approved = fixture();
    const pending = fixture();
    pending.caseId = "pending-case";
    writeFileSync(join(drafts, "approved.json"), JSON.stringify(approved));
    writeFileSync(join(drafts, "pending.json"), JSON.stringify(pending));
    const approvals = {
      [approved.caseId]: {
        draftSha256: digest(approved),
        approvedBy: "Synthetic reviewer",
        approvalEvidence: "Synthetic test approval",
      },
    };
    const result = captureCases(drafts, approvals, corpus);
    assert.deepEqual(result, { saved: [approved.caseId], existing: [], pending: [pending.caseId] });
    const saved = JSON.parse(readFileSync(join(corpus, `${approved.caseId}.json`), "utf8"));
    assert.equal(saved.reference.reviewStatus, "reviewed");
    assert.deepEqual(saved.reference.reviewedBy, ["Synthetic reviewer"]);
    assert.equal(JSON.stringify(saved).includes("Synthetic test approval"), false);
    assert.deepEqual(captureCases(drafts, approvals, corpus), { saved: [], existing: [approved.caseId], pending: [pending.caseId] });
    approved.reference.correctExplanation += " changed";
    writeFileSync(join(drafts, "approved.json"), JSON.stringify(approved));
    assert.throws(() => captureCases(drafts, approvals, corpus), /approval is stale/);
    approvals[approved.caseId].draftSha256 = digest(approved);
    assert.throws(() => captureCases(drafts, approvals, corpus), /different case/);
  } finally {
    rmSync(directory, { recursive: true });
  }
});

test("capture CLI fingerprints drafts and refuses private cases in the public repository", () => {
  const directory = mkdtempSync(join(tmpdir(), "lint-gap-capture-private-test-"));
  try {
    const drafts = join(directory, "drafts");
    const corpus = join(directory, "corpus");
    mkdirSync(drafts);
    mkdirSync(corpus);
    const value = fixture();
    value.visibility = "private";
    const draftPath = join(drafts, "draft.json");
    writeFileSync(draftPath, JSON.stringify(value));
    const cli = fileURLToPath(new URL("../tools/gap-analyzer/cli.mjs", import.meta.url));
    const fingerprint = spawnSync(process.execPath, [cli, "fingerprint", draftPath], { encoding: "utf8" });
    assert.equal(fingerprint.status, 0, fingerprint.stderr);
    assert.equal(JSON.parse(fingerprint.stdout).draftSha256, digest(value));
    const approval = { [value.caseId]: { draftSha256: digest(value), approvedBy: "Synthetic reviewer", approvalEvidence: "Synthetic approval" } };
    assert.throws(() => captureCases(drafts, approval, corpus), /visibility/);
    const publicCorpus = fileURLToPath(new URL("../cases/", import.meta.url));
    assert.throws(() => captureCases(drafts, approval, publicCorpus, { privateCases: true }), /public skill repository/);
    const approvalPath = join(directory, "approvals.json");
    writeFileSync(approvalPath, JSON.stringify(approval));
    const captured = spawnSync(process.execPath, [cli, "capture", drafts, "--approvals", approvalPath, "--out", corpus, "--private"], { encoding: "utf8" });
    assert.equal(captured.status, 0, captured.stderr);
    assert.deepEqual(JSON.parse(captured.stdout).saved, [value.caseId]);
  } finally {
    rmSync(directory, { recursive: true });
  }
});

test("Copilot receives observations only, with no tools and an isolated working directory", () => {
  const value = fixture();
  const calls = [];
  const spawn = (executable, args, options) => {
    calls.push({ executable, args, options });
    return { status: 0, stdout: args.includes("--version") ? "test-version" : JSON.stringify(answer(value)), stderr: "" };
  };
  const result = runCopilot(value, { spawn });
  assert.equal(result.caseId, value.caseId);
  assert.equal(calls[1].args.at(-1), "--available-tools");
  assert.equal(calls[1].args.includes("--sync-session=off"), true);
  assert.equal(calls[1].args[1].endsWith(JSON.stringify(analyzerInput(value))), true);
  assert.equal(calls[1].args[1].includes(value.reference.correctExplanation), false);
  assert.equal(calls[1].options.cwd.includes("lint-gap-analyzer-"), true);
  value.visibility = "private";
  assert.throws(() => runCopilot(value, { spawn }), /Private input/);
});

test("Copilot process and malformed response failures surface rather than becoming abstentions", () => {
  const value = fixture();
  const version = { status: 0, stdout: "test-version", stderr: "" };
  const failed = (executable, args) => args.includes("--version") ? version : { status: 1, stdout: "", stderr: "authentication failed" };
  assert.throws(() => runCopilot(value, { spawn: failed }), (error) => {
    assert.match(error.message, /authentication failed/);
    assert.equal(evaluateCase(value, error.receipt).status, "execution_failed");
    return true;
  });
  const malformed = (executable, args) => args.includes("--version") ? version : { status: 0, stdout: "not JSON", stderr: "" };
  assert.throws(() => runCopilot(value, { spawn: malformed }), (error) => {
    assert.equal(error instanceof SyntaxError, true);
    assert.equal(error.receipt.rawOutput, "not JSON");
    return true;
  });
});
