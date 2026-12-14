import assert from "node:assert/strict";
import test from "node:test";
import { verifyMigrationReport } from "../tools/report-verifier/verify-report.mjs";

const validMigration = `# Migration report: \`sample-rule\`

## One-sided cases

Found **1 Swagger-only** and **0 TypeSpec-only** cases.

| Disposition | Swagger-only | TypeSpec-only |
|---|---:|---:|
| Confirmed Swagger false positive | [1](cases.md#swagger-only-false-positives) | 0 |
| Confirmed TypeSpec issue | 0 | 0 |
| Needs investigation | 0 | 0 |
| **Total (unique cases)** | **1** | **0** |

## Scope

- Swagger rules: \`SampleSwaggerRule\`
- TypeSpec rule: \`sample-rule\`

## Coverage

All 10 projects assessed.

| Evidence | Total |
| --- | ---: |
| Swagger | 3 |
| TypeSpec | 2 |

## Why diagnostic counts differ

| Comparison | Swagger | TypeSpec | Explanation |
|---|---:|---:|---|
| Raw diagnostics | 3 | 2 | One diagnostic per operation. |
| [Shared case keys](cases.md#shared-cases) | 2 | 2 | Grouped by service and path. |
| [Swagger-only cases](cases.md#swagger-only-false-positives) | 1 | 0 | Reported only by Swagger. |
| TypeSpec-only cases | 0 | 0 | None. |
| Total grouped cases | 3 | 2 | Swagger: 2 + 1; TypeSpec: 2 + 0. |
| Raw difference | | | Swagger minus TypeSpec: **3 − 2 = 1**. |

## Function-level coverage

| Swagger behavior | TypeSpec outcome and limit |
| --- | --- |
| Check GET 200 schema | Preserved in declaration view. |

## Run settings and evidence

- TypeSpec and Swagger settings recorded. [Case evidence](cases.md).
`;

const validCases = `# Sample rule migration case evidence

## Swagger-only false positives

**1 case.**

## Shared cases

**2 cases.**
`;

test("verifyMigrationReport accepts a strictly conforming migration.md and cases.md", () => {
  const res = verifyMigrationReport(validMigration, validCases);
  assert.equal(res.ok, true, res.errors.join("\n"));
});

test("verifyMigrationReport catches missing sections, math mismatches, unlinked nonzero counts, and broken anchors", () => {
  const broken = validMigration
    .replace("[1](cases.md#swagger-only-false-positives)", "1")
    .replace("3 − 2 = 1", "3 − 2 = 0")
    .replace("cases.md#shared-cases", "cases.md#nonexistent-anchor");
  const res = verifyMigrationReport(broken, validCases);
  assert.equal(res.ok, false);
  assert.ok(res.errors.some((e) => e.includes("without a cases.md link")));
  assert.ok(res.errors.some((e) => e.includes("Raw difference math mismatch")));
  assert.ok(res.errors.some((e) => e.includes("nonexistent-anchor")));
});
