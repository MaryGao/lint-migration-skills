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
  object(value, ["caseId", "classification", "explanation", "claims", "alternatives", "missingEvidence", "confidence"], "analysis");
  requireValue(value.caseId === input.caseId, "analysis: case ID mismatch");
  classification(value.classification, "analysis.classification");
  text(value.explanation, "analysis.explanation");
  choice(value.confidence, ["low", "medium", "high"], "analysis.confidence");
  strings(value.missingEvidence, "analysis.missingEvidence");
  requireValue(Array.isArray(value.claims) && Array.isArray(value.alternatives), "analysis: claims and alternatives must be arrays");
  const ids = new Set(input.evidence.map((item) => item.id));
  for (const claim of value.claims) {
    object(claim, ["text", "evidenceIds"], "claim");
    text(claim.text, "claim.text");
    evidenceIds(claim.evidenceIds, ids, "claim.evidenceIds");
  }
  for (const alternative of value.alternatives) {
    object(alternative, ["explanation", "disposition", "evidenceIds"], "alternative");
    text(alternative.explanation, "alternative.explanation");
    choice(alternative.disposition, ["rejected", "possible"], "alternative.disposition");
    evidenceIds(alternative.evidenceIds, ids, "alternative.evidenceIds", alternative.disposition === "rejected");
  }
  if (value.classification.status === "insufficient_evidence") {
    requireValue(value.missingEvidence.length > 0 && value.confidence === "low", "analysis: abstention requires missing evidence and low confidence");
  } else {
    requireValue(value.claims.length > 0, "analysis: attribution requires evidence-linked claims");
    if (value.classification.status === "human_judgment_required") {
      requireValue(value.missingEvidence.length > 0, "analysis: identify the decision requiring human judgment");
    }
  }
  return value;
}
