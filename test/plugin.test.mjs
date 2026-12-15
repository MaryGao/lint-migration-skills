import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import test from "node:test";

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const readJson = (file) => JSON.parse(fs.readFileSync(file, "utf8"));

test("marketplace plugin includes the skill, its references and analyzer", () => {
  const marketplace = readJson(path.join(root, ".github", "plugin", "marketplace.json"));
  const plugin = readJson(path.join(root, "plugin.json"));
  const entry = marketplace.plugins.find((item) => item.name === plugin.name);
  assert.ok(entry, "The marketplace must list the plugin.");
  assert.equal(path.resolve(root, entry.source), root);
  const skill = path.join(root, plugin.skills, "swagger-to-typespec-lint-migration");
  const contents = fs.readFileSync(path.join(skill, "SKILL.md"), "utf8");
  assert.match(contents, /name: swagger-to-typespec-lint-migration/);
  for (const [, target] of contents.matchAll(/\]\(([^)#]+)(?:#[^)]*)?\)/g)) {
    if (/^[a-z]+:/i.test(target)) continue;
    assert.ok(fs.existsSync(path.resolve(skill, target)), `Missing bundled reference: ${target}`);
  }

  const enablementSkill = path.join(root, plugin.skills, "typespec-rule-enablement-pr");
  const enablementContents = fs.readFileSync(path.join(enablementSkill, "SKILL.md"), "utf8");
  assert.match(enablementContents, /name: typespec-rule-enablement-pr/);
  for (const [, target] of enablementContents.matchAll(/\]\(([^)#]+)(?:#[^)]*)?\)/g)) {
    if (/^[a-z]+:/i.test(target)) continue;
    assert.ok(
      fs.existsSync(path.resolve(enablementSkill, target)),
      `Missing bundled reference in typespec-rule-enablement-pr: ${target}`,
    );
  }
});

test("report format reference encodes the required 7-section migration.md contract", () => {
  const skill = path.join(root, ".github", "skills", "swagger-to-typespec-lint-migration");
  const reportFormatPath = path.join(skill, "references", "report-format.md");
  const reportFormat = fs.readFileSync(reportFormatPath, "utf8");
  const requiredSections = [
    "# Migration report: \\`<rule>\\`",
    "## One-sided cases",
    "## Scope",
    "## Coverage",
    "## Why diagnostic counts differ",
    "## Function-level coverage",
    "## Run settings and evidence",
  ];
  let cursor = -1;
  for (const heading of requiredSections) {
    const idx = reportFormat.indexOf(heading, cursor + 1);
    assert.ok(idx > cursor, `Missing or out-of-order section in report-format.md: ${heading}`);
    cursor = idx;
  }
  const gapAnalysis = fs.readFileSync(path.join(skill, "references", "gap-analysis.md"), "utf8");
  assert.match(gapAnalysis, /report-format\.md/);
  const pairedValidation = fs.readFileSync(
    path.join(skill, "references", "paired-validation.md"),
    "utf8",
  );
  assert.match(pairedValidation, /report-format\.md/);
});
