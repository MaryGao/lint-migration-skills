import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";
import {
  buildRegistryMarkdown,
  loadRegistry,
  parsePrRef,
  queryByFiles,
  queryByIssue,
  queryByProject,
  validateRegistry,
} from "../tools/registry/build-registry.mjs";
import {
  classifyVerification,
  formatVerificationSummary,
  matchTargetDiagnostics,
  parseTspDiagnostics,
} from "../tools/registry/verify-pr.mjs";

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const registryDir = path.join(repoRoot, "registry");

const sampleIssues = [
  {
    issue: "#5886",
    url: "https://github.com/Azure/typespec-azure/issues/5886",
    kind: "resolveArmResources",
    title: "Handle collection GETs authored as actions in ARM LIST linting",
    status: "open",
    fix_pr: null,
    summary: "Collection GETs authored as actions are not attached as LIST.",
  },
  {
    issue: "#6379",
    url: "https://github.com/Azure/typespec-azure/issues/6379",
    kind: "spec-authoring",
    title: "Multiple services: non-lifecycle sub-routes bound to parent models",
    status: "fix-pr",
    fix_pr: "https://github.com/Azure/azure-rest-api-specs/pull/99999",
    summary: "Sub-routes bound to parent resource models via lifecycle templates.",
  },
];

const sampleImpacts = [
  {
    project: "specification/app/resource-manager/Microsoft.App/ContainerApps",
    target: "AuthConfig (ContainerAppsAuthConfig.tsp)",
    issue: "#5886",
    rule: "resource-missing-list",
    direction: "TypeSpec-only",
    gap_count: 1,
    specs_sha: "9996ffa6a62e665a11e5acb40beee696ab46c5b5",
    case_link: "migration-evidence/tasks/resource-missing-list-6356/cases.md#anchor-5886",
  },
  {
    project: "specification/app/resource-manager/Microsoft.App/ContainerApps",
    target: "ContainerApp (Diagnostic.tsp)",
    issue: "#6379",
    rule: "tracked-resource-required-operations",
    direction: "TypeSpec-only",
    gap_count: 2,
    specs_sha: "9996ffa6a62e665a11e5acb40beee696ab46c5b5",
    case_link: "migration-evidence/tasks/tracked-resource-required-operations-6357/cases.md#non-lifecycle-get-paths",
  },
];

test("published registry data is valid and registry/README.md is up to date", () => {
  const { issues, impacts } = loadRegistry(registryDir);
  const res = validateRegistry(issues, impacts);
  assert.equal(res.ok, true, res.errors.join("\n"));

  const expected = buildRegistryMarkdown(issues, impacts);
  const actual = fs
    .readFileSync(path.join(registryDir, "README.md"), "utf8")
    .replace(/\r\n/g, "\n");
  assert.equal(actual, expected);
});

test("validateRegistry rejects excluded kinds, broken issue references, duplicates, and unsorted rows", () => {
  const badKind = validateRegistry(
    [{ ...sampleIssues[0], kind: "rule-bug" }, sampleIssues[1]],
    sampleImpacts,
  );
  assert.equal(badKind.ok, false);
  assert.ok(badKind.errors.some((e) => e.includes('kind must be "spec-authoring" or "resolveArmResources"')));

  const badRef = validateRegistry(sampleIssues, [
    { ...sampleImpacts[0], issue: "#9999" },
  ]);
  assert.equal(badRef.ok, false);
  assert.ok(badRef.errors.some((e) => e.includes("not defined in shared-issues.json")));

  const duplicate = validateRegistry(sampleIssues, [sampleImpacts[0], sampleImpacts[0]]);
  assert.equal(duplicate.ok, false);
  assert.ok(duplicate.errors.some((e) => e.includes("duplicate (project, target, issue, rule)")));

  const unsorted = validateRegistry(sampleIssues, [sampleImpacts[1], sampleImpacts[0]]);
  assert.equal(unsorted.ok, false);
  assert.ok(unsorted.errors.some((e) => e.includes("deterministically sorted")));

  const missingFixPr = validateRegistry(
    [sampleIssues[0], { ...sampleIssues[1], fix_pr: null }],
    sampleImpacts,
  );
  assert.equal(missingFixPr.ok, false);
  assert.ok(missingFixPr.errors.some((e) => e.includes('requires a non-null fix_pr')));
});

test("reverse-lookup markdown and CLI queries aggregate gaps by project and by issue", () => {
  const md = buildRegistryMarkdown(sampleIssues, sampleImpacts);
  assert.ok(md.includes("## By Spec Project"));
  assert.ok(md.includes("## By Issue"));
  assert.ok(md.includes("`resource-missing-list` (1), `tracked-resource-required-operations` (2) | 3 |"));
  assert.ok(md.includes("fix-pr ([PR](https://github.com/Azure/azure-rest-api-specs/pull/99999))"));

  const projRes = queryByProject(sampleIssues, sampleImpacts, "containerapps");
  assert.equal(projRes.matches.length, 2);
  assert.ok(projRes.text.includes("Total gaps: 3"));
  assert.ok(projRes.text.includes("resource-missing-list=1, tracked-resource-required-operations=2"));

  const issueRes = queryByIssue(sampleIssues, sampleImpacts, "6379");
  assert.equal(issueRes.meta?.issue, "#6379");
  assert.equal(issueRes.matches.length, 1);
  assert.ok(issueRes.text.includes("Total gaps: 2 across 1 project(s) and 1 rule(s)"));
});

test("parsePrRef and queryByFiles identify impacted rules and touched vs untouched target files", () => {
  assert.deepEqual(
    parsePrRef("https://github.com/Azure/azure-rest-api-specs/pull/48894"),
    { repo: "Azure/azure-rest-api-specs", number: "48894" },
  );
  assert.deepEqual(parsePrRef("48894"), { repo: "Azure/azure-rest-api-specs", number: "48894" });

  const prRes = queryByFiles(
    sampleIssues,
    sampleImpacts,
    ["specification/app/resource-manager/Microsoft.App/ContainerApps/Diagnostic.tsp"],
    "PR test",
  );
  assert.equal(prRes.matches.length, 2);
  assert.deepEqual(prRes.rulesToVerify, [
    ["resource-missing-list", 1],
    ["tracked-resource-required-operations", 2],
  ]);
  assert.ok(prRes.text.includes("ContainerApp (Diagnostic.tsp) [file touched]"));
  assert.ok(prRes.text.includes("AuthConfig (ContainerAppsAuthConfig.tsp) [same project, file not touched]"));
});

test("verify-pr parses tsp diagnostics, matches targets, and summarizes fixed vs still-open issues", () => {
  const sampleOut = [
    "specification/search/resource-manager/Microsoft.Search/Search/SearchService.tsp:16:1 - warning @azure-tools/typespec-azure-resource-manager/resource-missing-list: Resource 'SearchService' is missing a list operation.",
    "specification/recoveryservices/resource-manager/Microsoft.RecoveryServices/RecoveryServices/Vault.tsp:16:1 - warning @azure-tools/typespec-azure-resource-manager/resource-missing-list: Resource 'Vault' is missing a list operation.",
  ].join("\n");

  const diags = parseTspDiagnostics(sampleOut, "resource-missing-list");
  assert.equal(diags.length, 2);
  assert.equal(matchTargetDiagnostics(diags, "SearchService (SearchService.tsp)").length, 1);
  assert.equal(matchTargetDiagnostics(diags, "DeletedVault (models.tsp)").length, 0);

  assert.equal(classifyVerification(sampleImpacts[0], 1, 0).verdict, "fixed");
  assert.equal(classifyVerification(sampleImpacts[0], 1, 1).verdict, "still-open");
  assert.equal(
    classifyVerification({ ...sampleImpacts[0], direction: "Swagger-only" }, 0, 1).verdict,
    "fixed",
  );

  const summary = formatVerificationSummary(
    {
      repo: "Azure/azure-rest-api-specs",
      number: 48894,
      title: "Sample fix PR",
      state: "OPEN",
      url: "https://github.com/Azure/azure-rest-api-specs/pull/48894",
      baseRefOid: "11111111aaaa",
      headRefOid: "22222222bbbb",
    },
    [
      { impact: sampleImpacts[0], baseCount: 1, headCount: 0, verdict: "fixed", detail: "Cleared (1 -> 0)" },
      { impact: sampleImpacts[1], baseCount: 2, headCount: 2, verdict: "still-open", detail: "Unchanged (2 -> 2)" },
    ],
    sampleIssues,
  );
  assert.ok(summary.includes("## Issue summary (Fixed vs. Still open)"));
  assert.ok(summary.includes("Resolved (mark `fixed` after merge)"));
  assert.ok(summary.includes("Keep open"));
});
