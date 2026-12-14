import { analyzerInput, digest, validateAnalysis } from "./contracts.mjs";

export function evaluateCase(value, prediction, review) {
  const input = analyzerInput(value);
  const inputSha256 = digest(input);
  const referenceSha256 = digest(value.reference);
  if (!prediction) {
    return { caseId: value.caseId, status: "missing_result", inputSha256, referenceSha256 };
  }
  if (prediction.schemaVersion !== 1 || prediction.caseId !== value.caseId || prediction.inputSha256 !== inputSha256) {
    throw new Error(`${value.caseId}: result identity does not match current case input`);
  }
  if (prediction.executionStatus === "failed") {
    if (review) throw new Error(`${value.caseId}: cannot review a failed execution as an answer`);
    return { caseId: value.caseId, status: "execution_failed", inputSha256, referenceSha256, failure: prediction };
  }
  if (prediction.executionStatus !== "completed") {
    throw new Error(`${value.caseId}: missing or unsupported execution status`);
  }
  const analysis = validateAnalysis(prediction.analysis, input);
  const analysisSha256 = digest(analysis);
  const reference = value.reference;
  const expected = reference.expectedClassification;
  const actual = analysis.classification;
  const cited = new Set(analysis.claims.flatMap((claim) => claim.evidenceIds));
  const reasoningEvidence = new Set([
    ...analysis.investigation.hypotheses
      .filter((hypothesis) => hypothesis.status === "supported")
      .flatMap((hypothesis) => hypothesis.evidenceIds),
    ...analysis.investigation.decisiveChecks.flatMap((check) => check.evidenceIds),
    ...analysis.investigation.causalChain.flatMap((step) => step.evidenceIds),
  ]);
  const checks = {
    cause: actual.cause === expected.cause,
    affectedSide: actual.affectedSide === expected.affectedSide,
    status: actual.status === expected.status,
    requiredEvidence: reference.supportingEvidence.every((id) => cited.has(id)),
    causalEvidence: reference.supportingEvidence.every((id) => reasoningEvidence.has(id)),
  };
  let humanReview = null;
  if (review) {
    if (review.inputSha256 !== inputSha256 || review.referenceSha256 !== referenceSha256 || review.analysisSha256 !== analysisSha256) {
      throw new Error(`${value.caseId}: human review is stale`);
    }
    if (!["correct", "incorrect"].includes(review.verdict) || typeof review.reviewedBy !== "string" || !review.reviewedBy.trim() || typeof review.explanation !== "string" || !review.explanation.trim()) {
      throw new Error(`${value.caseId}: human review needs a verdict, reviewer, and explanation`);
    }
    humanReview = review;
  }
  const automatedPassed = Object.values(checks).every(Boolean);
  let status;
  if (reference.reviewStatus !== "reviewed") status = "reference_needs_review";
  else if (!automatedPassed || humanReview?.verdict === "incorrect") status = "failed";
  else if (!humanReview) status = "explanation_needs_review";
  else status = "passed";
  return {
    caseId: value.caseId,
    status,
    inputSha256,
    referenceSha256,
    analysisSha256,
    predictionIdentity: {
      promptSha256: prediction.promptSha256,
      backend: prediction.backend,
    },
    automatedChecks: checks,
    humanReview,
    referenceAnswer: {
      classification: expected,
      explanation: reference.correctExplanation,
      wrongButPlausibleExplanation: reference.wrongButPlausibleExplanation,
      humanJudgmentRequired: reference.humanJudgmentRequired,
      confidence: reference.confidence,
      reviewedBy: reference.reviewedBy,
      provenance: reference.provenance,
    },
    actualAnswer: analysis,
  };
}
