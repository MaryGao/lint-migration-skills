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
});
