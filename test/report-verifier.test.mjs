import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import test from "node:test";
import { renderMigrationReport } from "../tools/report-renderer/render-report.mjs";
import { verifyMigrationReport } from "../tools/report-verifier/verify-report.mjs";

const repoRoot = path.dirname(path.dirname(fileURLToPath(import.meta.url)));

const sampleData = {
  schemaVersion: 1,
  rule: "sample-rule",
  trackingIssue: {
    label: "Azure/typespec-azure#6399",
    url: "https://github.com/Azure/typespec-azure/issues/6399",
  },
  glossaryPath: "../../../.github/skills/swagger-to-typespec-lint-migration/references/report-authoring/GUIDANCE.md",
  caseEvidenceFile: "cases.md",
  scope: {
    swaggerRules: [
      {
        name: "SampleSwaggerRule",
        code: "R9999",
        docUrl: "https://github.com/Azure/azure-openapi-validator/blob/55717c46eebaa1e25b403510c9f131f3aaa395e9/docs/sample.md",
      },
    ],
    typespecRule: {
      name: "sample-rule",
      docUrl: "https://github.com/Azure/typespec-azure/blob/d0ec0f0542435993d0d303fd37cd3c6b22dc59e9/packages/typespec-azure-resource-manager/src/rules/sample-rule.md",
    },
    implementationPr: {
      label: "Azure/typespec-azure#6200",
      url: "https://github.com/Azure/typespec-azure/pull/6200",
    },
    enablementPr: null,
  },
  population: {
    scopeType: "full-public-arm",
    assessedProjects: 497,
    impactedProjects: 2,
    assessedSpecFiles: 5034,
    diagnosticSourceFiles: 2,
    assessedSwaggerDocs: 750,
    suppressionsInSource: 0,
    groupingKey: "`(service, path)`",
  },
  coverage: {
    swaggerValid: { value: 2, link: "#notes" },
    typespecValid: { value: 2, link: "#notes" },
    percentage: { value: "100%", link: "#notes" },
    impactedProjects: { value: 2, link: "#notes" },
    specFiles: { value: 2, link: "#notes" },
  },
  counts: {
    rawSwagger: 3,
    rawTypespec: 2,
    sharedKeys: 2,
    swaggerOnly: 1,
    typespecOnly: 0,
  },
  comparison: {
    equivalent: {
      swagger: 2,
      typespec: 2,
      swaggerLink: "cases.md#shared-cases",
      typespecLink: "cases.md#shared-cases",
      explanation: "Both linters flagged the same 2 valid violations.",
    },
    swaggerFalsePositives: {
      swagger: 1,
      link: "cases.md#swagger-only-false-positives",
      explanation: "[1 confirmed Swagger false positive](cases.md#swagger-only-false-positives) on a non-resource response.",
    },
    typespecFalsePositives: {
      typespec: 0,
      explanation: "No TypeSpec false positives were observed.",
    },
    functionalIssues: {
      swagger: 0,
      typespec: 0,
      explanation: "No rule, platform, or spec-authoring gaps were observed.",
    },
    typespecImprovements: {
      typespec: 0,
      explanation: "No extra TypeSpec-only findings were observed.",
    },
    groupedExplanation: "Swagger: 2 shared + 1 Swagger-only = 3; TypeSpec: 2 shared + 0 TypeSpec-only = 2.",
    rawExplanation: "One warning per operation on both sides.",
  },
  oneSided: {
    categories: [
      {
        key: "swaggerFalsePositive",
        swagger: 1,
        swaggerAnchor: "swagger-only-false-positives",
        typespec: 0,
        typespecAnchor: null,
        subrows: [
          {
            label: "Non-resource response model flagged by Swagger",
            issues: [],
            swagger: 1,
            swaggerAnchor: "swagger-only-false-positives",
            typespec: 0,
            typespecAnchor: null,
          },
        ],
      },
      { key: "typespecFalsePositive", swagger: 0, swaggerAnchor: null, typespec: 0, typespecAnchor: null, subrows: [] },
      { key: "ruleIssue", swagger: 0, swaggerAnchor: null, typespec: 0, typespecAnchor: null, subrows: [] },
      { key: "platformGap", swagger: 0, swaggerAnchor: null, typespec: 0, typespecAnchor: null, subrows: [] },
      { key: "specAuthoring", swagger: 0, swaggerAnchor: null, typespec: 0, typespecAnchor: null, subrows: [] },
      { key: "typespecImprovements", swagger: 0, swaggerAnchor: null, typespec: 0, typespecAnchor: null, subrows: [] },
      { key: "needsInvestigation", swagger: 0, swaggerAnchor: null, typespec: 0, typespecAnchor: null, subrows: [] },
    ],
    overlapNote: null,
    comparisonLimitNote: null,
  },
  functionCoverage: [
    {
      behavior: "Check GET 200 response schema ([R9999](#scope))",
      status: "Covered",
      outcome: "Checks the required response properties across all API versions.",
    },
  ],
  notes: {
    countBasis: "Distinct `(service, path)` keys with a confirmed violation.",
    impactAndFiles: "2 impacted projects out of 497 assessed projects; 5,034 unique TypeSpec input files checked.",
    extraBullets: [],
    percentage: "100% Swagger baseline recall (2 / 2 equivalent valid findings).",
    difference: "Swagger minus TypeSpec: 2 - 2 = 0 valid grouped findings.",
    rawDifferenceNote: "This is not a difference between valid grouped findings.",
    populationScope: "Full eligible public Azure Resource Manager TypeSpec population (497 projects / 750 Swagger files).",
    revisions: {
      candidate: { label: "d0ec0f05", url: "https://github.com/Azure/typespec-azure/commit/d0ec0f0542435993d0d303fd37cd3c6b22dc59e9" },
      specs: { label: "9996ffa6", url: "https://github.com/Azure/azure-rest-api-specs/commit/9996ffa6a62e665a11e5acb40beee696ab46c5b5" },
      policy: "TypeSpec checked all versions together with source suppressions kept; Swagger checked the latest selected version with README suppressions off.",
    },
    evidence: "Per-case dual source links are published in cases.md.",
  },
};

const validCases = `# Sample rule migration case evidence

## Swagger-only false positives

**1 case.**

## Shared cases

**2 cases.**
`;

test("renderMigrationReport produces a strictly conforming migration.md verified against data.json and cases.md", () => {
  const rendered = renderMigrationReport(sampleData);
  const res = verifyMigrationReport(rendered, validCases, { dataJson: sampleData });
  assert.equal(res.ok, true, res.errors.join("\n"));
});

test("verifyMigrationReport catches unlinked counts, wrong inapplicable cells, jargon, bare issue numbers, broken anchors, and drift", () => {
  const rendered = renderMigrationReport(sampleData);
  const broken = rendered
    .replace("[2](#notes)", "2")
    .replace("| - |", "| 0 |")
    .replace("**[1](cases.md#swagger-only-false-positives)**", "**1**")
    .replace("cases.md#shared-cases", "cases.md#nonexistent-anchor")
    .replace("No TypeSpec false positives were observed.", "Missed by resolveArmResources in #6399.");
  const res = verifyMigrationReport(broken, validCases, { dataJson: sampleData });
  assert.equal(res.ok, false);
  assert.ok(res.errors.some((e) => e.includes("must be linked")));
  assert.ok(res.errors.some((e) => e.includes("must be '-'")));
  assert.ok(res.errors.some((e) => e.includes("without a cases.md link")));
  assert.ok(res.errors.some((e) => e.includes("nonexistent-anchor")));
  assert.ok(res.errors.some((e) => e.includes("internal implementation jargon")));
  assert.ok(res.errors.some((e) => e.includes("unlinked issue reference '#6399'")));
  assert.ok(res.errors.some((e) => e.includes("drifted from data.json")));
});

test("all published migration reports under migration-evidence/tasks pass verification and match data.json", () => {
  const tasksDir = path.join(repoRoot, "migration-evidence", "tasks");
  const dirs = fs
    .readdirSync(tasksDir, { withFileTypes: true })
    .filter((d) => d.isDirectory())
    .map((d) => d.name)
    .sort();
  assert.ok(dirs.length >= 15, `Expected at least 15 task report directories, found ${dirs.length}`);
  for (const dir of dirs) {
    const dirPath = path.join(tasksDir, dir);
    const migMd = fs.readFileSync(path.join(dirPath, "migration.md"), "utf8");
    const casesMd = fs.readFileSync(path.join(dirPath, "cases.md"), "utf8");
    const dataJson = JSON.parse(fs.readFileSync(path.join(dirPath, "data.json"), "utf8"));
    const res = verifyMigrationReport(migMd, casesMd, { dataJson, baseDir: dirPath });
    assert.equal(res.ok, true, `${dir} failed verification:\n${res.errors.join("\n")}`);
  }
});
