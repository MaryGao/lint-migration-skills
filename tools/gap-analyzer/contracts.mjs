import { createHash } from "node:crypto";

export const causes = [
  "implementation_bug",
  "resource_resolution_difference",
  "representation_difference",
  "rule_semantic_difference",
  "suppression_difference",
  "environment_problem",
  "expected_behavior",
];
export const statuses = ["classified", "human_judgment_required", "insufficient_evidence"];
export const sides = ["swagger", "typespec", "neither", "unknown"];
export const mechanismLayers = [
  "spec_authoring",
  "resolver",
  "typespec_linter",
  "swagger_validator",
  "comparison_setup",
  "none",
  "unknown",
];
export const diagnosticDispositions = [
  "false_positive",
  "false_negative",
  "valid_finding",
  "behavior_difference",
  "not_applicable",
  "unknown",
];
export const policyStatuses = ["established", "unresolved", "not_applicable", "unknown"];
export const resolutionStatuses = [
  "not_started",
  "proposed",
  "locally_verified",
  "merged",
  "consumer_verified",
  "not_applicable",
];
export const hypothesisStatuses = ["supported", "rejected", "open"];

function requireValue(condition, message) {
  if (!condition) throw new Error(message);
}

function object(value, keys, label) {
  requireValue(value !== null && typeof value === "object" && !Array.isArray(value), `${label}: expected object`);
  requireValue(Object.keys(value).every((key) => keys.includes(key)), `${label}: unexpected field`);
  requireValue(keys.every((key) => Object.hasOwn(value, key)), `${label}: missing field`);
}

function text(value, label) {
  requireValue(typeof value === "string" && value.trim().length > 0, `${label}: expected nonempty string`);
}

function strings(value, label, nonempty = false) {
  requireValue(Array.isArray(value), `${label}: expected array`);
  if (nonempty) requireValue(value.length > 0, `${label}: must not be empty`);
  value.forEach((item) => text(item, label));
  requireValue(new Set(value).size === value.length, `${label}: duplicate entries`);
}

function choice(value, choices, label) {
  requireValue(choices.includes(value), `${label}: expected one of ${choices.join(", ")}`);
}

function classification(value, label) {
  object(value, ["cause", "affectedSide", "status"], label);
  choice(value.status, statuses, `${label}.status`);
  choice(value.affectedSide, sides, `${label}.affectedSide`);
  if (value.status === "insufficient_evidence") {
    requireValue(value.cause === null && value.affectedSide === "unknown", `${label}: insufficient evidence requires null cause and unknown side`);
  } else {
    choice(value.cause, causes, `${label}.cause`);
  }
}

function evidenceIds(value, ids, label, nonempty = true) {
  strings(value, label, nonempty);
  requireValue(value.every((id) => ids.has(id)), `${label}: unknown evidence ID`);
}

export function digest(value) {
  return createHash("sha256").update(JSON.stringify(value)).digest("hex");
}

export function validateCase(value) {
  object(value, ["schemaVersion", "caseId", "visibility", "rule", "spec", "observedGap", "evidence", "reference"], "case");
  requireValue(value.schemaVersion === 1, "case: unsupported schema version");
  requireValue(typeof value.caseId === "string" && /^[a-z0-9][a-z0-9-]*$/.test(value.caseId), "caseId: use lowercase letters, numbers and hyphens");
  choice(value.visibility, ["public", "private"], "visibility");
  object(value.rule, ["swagger", "typespec", "candidateRevision"], "rule");
  strings(value.rule.swagger, "rule.swagger", true);
  text(value.rule.typespec, "rule.typespec");
  text(value.rule.candidateRevision, "rule.candidateRevision");
  object(value.spec, ["repository", "revision", "project", "apiVersion"], "spec");
  Object.entries(value.spec).forEach(([key, item]) => text(item, `spec.${key}`));
  object(value.observedGap, ["direction", "measurementUnit", "scope", "description", "swaggerCount", "typespecCount"], "observedGap");
  choice(value.observedGap.direction, ["swagger_only", "typespec_only", "mixed"], "observedGap.direction");
  choice(value.observedGap.measurementUnit, ["raw_diagnostics", "unique_source_warnings", "grouped_model_project_cases", "projects"], "observedGap.measurementUnit");
  text(value.observedGap.scope, "observedGap.scope");
  text(value.observedGap.description, "observedGap.description");
  for (const key of ["swaggerCount", "typespecCount"]) {
    requireValue(Number.isSafeInteger(value.observedGap[key]) && value.observedGap[key] >= 0, `observedGap.${key}: expected nonnegative integer`);
  }
  requireValue(Array.isArray(value.evidence), "evidence: expected array");
  const ids = new Set();
  for (const item of value.evidence) {
    object(item, ["id", "source", "locator", "excerpt"], "evidence item");
    Object.entries(item).forEach(([key, field]) => text(field, `evidence.${key}`));
    requireValue(!ids.has(item.id), `evidence: duplicate ID ${item.id}`);
    ids.add(item.id);
  }
  const reference = value.reference;
  object(reference, ["expectedClassification", "correctExplanation", "supportingEvidence", "wrongButPlausibleExplanation", "humanJudgmentRequired", "confidence", "reviewStatus", "reviewedBy", "provenance"], "reference");
  classification(reference.expectedClassification, "reference.expectedClassification");
  text(reference.correctExplanation, "reference.correctExplanation");
  evidenceIds(reference.supportingEvidence, ids, "reference.supportingEvidence", reference.expectedClassification.status !== "insufficient_evidence");
  strings(reference.wrongButPlausibleExplanation, "reference.wrongButPlausibleExplanation", true);
  requireValue(reference.humanJudgmentRequired === (reference.expectedClassification.status === "human_judgment_required"), "reference: inconsistent humanJudgmentRequired");
  choice(reference.confidence, ["low", "medium", "high"], "reference.confidence");
  choice(reference.reviewStatus, ["pending", "reviewed"], "reference.reviewStatus");
  strings(reference.reviewedBy, "reference.reviewedBy", reference.reviewStatus === "reviewed");
  text(reference.provenance, "reference.provenance");
  return value;
}

export function analyzerInput(value) {
  validateCase(value);
  const { schemaVersion, caseId, visibility, rule, spec, observedGap, evidence } = value;
  return structuredClone({ schemaVersion, caseId, visibility, rule, spec, observedGap, evidence });
}

export function validateAnalysis(value, input) {
  object(
    value,
    ["caseId", "classification", "investigation", "explanation", "claims", "missingEvidence", "confidence"],
    "analysis",
  );
  requireValue(value.caseId === input.caseId, "analysis: case ID mismatch");
  classification(value.classification, "analysis.classification");
  text(value.explanation, "analysis.explanation");
  choice(value.confidence, ["low", "medium", "high"], "analysis.confidence");
  strings(value.missingEvidence, "analysis.missingEvidence");
  requireValue(Array.isArray(value.claims), "analysis: claims must be an array");
  const ids = new Set(input.evidence.map((item) => item.id));
  for (const claim of value.claims) {
    object(claim, ["text", "evidenceIds"], "claim");
    text(claim.text, "claim.text");
    evidenceIds(claim.evidenceIds, ids, "claim.evidenceIds");
  }

  const investigation = value.investigation;
  object(
    investigation,
    [
      "observation",
      "hypotheses",
      "decisiveChecks",
      "causalChain",
      "mechanismLayer",
      "diagnosticDisposition",
      "policyStatus",
      "policyEvidenceIds",
      "resolutionStatus",
      "resolutionEvidenceIds",
      "remainingUncertainty",
    ],
    "investigation",
  );
  text(investigation.observation, "investigation.observation");
  choice(investigation.mechanismLayer, mechanismLayers, "investigation.mechanismLayer");
  choice(investigation.diagnosticDisposition, diagnosticDispositions, "investigation.diagnosticDisposition");
  choice(investigation.policyStatus, policyStatuses, "investigation.policyStatus");
  evidenceIds(investigation.policyEvidenceIds, ids, "investigation.policyEvidenceIds", false);
  choice(investigation.resolutionStatus, resolutionStatuses, "investigation.resolutionStatus");
  strings(investigation.remainingUncertainty, "investigation.remainingUncertainty");

  requireValue(
    Array.isArray(investigation.hypotheses) && investigation.hypotheses.length >= 2,
    "analysis: compare at least two plausible hypotheses",
  );
  for (const hypothesis of investigation.hypotheses) {
    object(hypothesis, ["layer", "status", "reason", "evidenceIds"], "hypothesis");
    choice(hypothesis.layer, mechanismLayers, "hypothesis.layer");
    choice(hypothesis.status, hypothesisStatuses, "hypothesis.status");
    text(hypothesis.reason, "hypothesis.reason");
    evidenceIds(hypothesis.evidenceIds, ids, "hypothesis.evidenceIds", hypothesis.status !== "open");
  }
  requireValue(
    investigation.hypotheses.some((hypothesis) => hypothesis.status !== "supported"),
    "analysis: retain at least one alternative that is rejected or remains open",
  );

  requireValue(
    Array.isArray(investigation.decisiveChecks) && investigation.decisiveChecks.length > 0,
    "analysis: identify at least one discriminating check",
  );
  for (const check of investigation.decisiveChecks) {
    object(check, ["question", "result", "evidenceIds"], "decisive check");
    text(check.question, "decisive check.question");
    text(check.result, "decisive check.result");
    evidenceIds(check.evidenceIds, ids, "decisive check.evidenceIds", false);
  }

  requireValue(Array.isArray(investigation.causalChain), "investigation.causalChain: expected array");
  for (const step of investigation.causalChain) {
    object(step, ["step", "evidenceIds"], "causal chain step");
    text(step.step, "causal chain step.step");
    evidenceIds(step.evidenceIds, ids, "causal chain step.evidenceIds");
  }
  evidenceIds(investigation.resolutionEvidenceIds, ids, "investigation.resolutionEvidenceIds", false);

  if (investigation.mechanismLayer !== "unknown") {
    requireValue(
      investigation.causalChain.length > 0 &&
        investigation.hypotheses.some(
          (hypothesis) => hypothesis.layer === investigation.mechanismLayer && hypothesis.status === "supported",
        ),
      "analysis: a known mechanism requires a supported hypothesis and evidence-backed causal link",
    );
  }
  if (investigation.diagnosticDisposition !== "unknown") {
    requireValue(value.claims.length > 0, "analysis: a known disposition requires evidence-linked claims");
  }
  if (investigation.policyStatus === "established") {
    requireValue(
      investigation.policyEvidenceIds.length > 0,
      "analysis: established policy requires linked authority evidence",
    );
  }
  if (["locally_verified", "merged", "consumer_verified"].includes(investigation.resolutionStatus)) {
    requireValue(
      investigation.resolutionEvidenceIds.length > 0,
      "analysis: verified resolution requires linked verification evidence",
    );
  }
  if (value.classification.status === "insufficient_evidence") {
    requireValue(value.missingEvidence.length > 0 && value.confidence === "low", "analysis: abstention requires missing evidence and low confidence");
    requireValue(
      investigation.remainingUncertainty.length > 0,
      "analysis: abstention requires explicit remaining uncertainty",
    );
  } else {
    requireValue(value.claims.length > 0, "analysis: attribution requires evidence-linked claims");
    requireValue(
      investigation.mechanismLayer !== "unknown" &&
        investigation.causalChain.length >= 2 &&
        investigation.hypotheses.some(
          (hypothesis) =>
            hypothesis.layer === investigation.mechanismLayer && hypothesis.status === "supported",
        ),
      "analysis: a category requires a supported mechanism and evidence-backed causal chain",
    );
    if (value.classification.status === "human_judgment_required") {
      requireValue(
        investigation.policyStatus === "unresolved" &&
          investigation.remainingUncertainty.length > 0 &&
          value.missingEvidence.length > 0,
        "analysis: identify the unresolved policy decision",
      );
    } else {
      requireValue(
        investigation.diagnosticDisposition !== "unknown" &&
          ["established", "not_applicable"].includes(investigation.policyStatus),
        "analysis: a classified result requires a known disposition and established or inapplicable policy",
      );
    }
  }
  return value;
}
