import { existsSync, readFileSync, readdirSync, statSync, writeFileSync } from "node:fs";
import { parseArgs } from "node:util";
import { dirname, join, resolve } from "node:path";
import { runCopilot } from "./copilot.mjs";
import { evaluateCase } from "./evaluate.mjs";
import { captureCases } from "./capture.mjs";
import { digest, statuses, validateCase } from "./contracts.mjs";

function readJson(path) {
  return JSON.parse(readFileSync(path, "utf8"));
}

function writeJson(path, value) {
  writeFileSync(path, `${JSON.stringify(value, null, 2)}\n`, { flag: "wx" });
}

function main() {
  const { positionals, values } = parseArgs({
    allowPositionals: true,
    options: {
      out: { type: "string" },
      results: { type: "string" },
      reviews: { type: "string" },
      copilot: { type: "string" },
      approvals: { type: "string" },
      private: { type: "boolean" },
    },
  });
  const [command, target] = positionals;
  if (positionals.length !== 2 || !["analyze", "evaluate", "fingerprint", "capture"].includes(command) || (command !== "fingerprint" && !values.out)) {
    throw new Error("Usage: node tools\\gap-analyzer\\cli.mjs analyze <case.json> --out <result.json> [--copilot <executable>]\n       node tools\\gap-analyzer\\cli.mjs evaluate <case-directory> --results <result-directory> --out <report.json> [--reviews <reviews.json>]\n       node tools\\gap-analyzer\\cli.mjs fingerprint <draft.json>\n       node tools\\gap-analyzer\\cli.mjs capture <draft-directory> --approvals <approvals.json> --out <case-directory> [--private]");
  }
  if (command === "fingerprint") {
    if (Object.keys(values).length) throw new Error("fingerprint does not accept options");
    const draft = validateCase(readJson(resolve(target)));
    if (draft.reference.reviewStatus !== "pending" || draft.reference.reviewedBy.length) throw new Error("fingerprint requires an unreviewed draft");
    console.log(JSON.stringify({ caseId: draft.caseId, draftSha256: digest(draft) }, null, 2));
    return;
  }
  if (command === "capture") {
    if (!values.approvals || values.results || values.reviews || values.copilot) throw new Error("capture requires --approvals and does not accept analysis options");
    const result = captureCases(resolve(target), readJson(resolve(values.approvals)), resolve(values.out), { privateCases: values.private });
    console.log(JSON.stringify(result, null, 2));
    if (result.pending.length) process.exitCode = 2;
    return;
  }
  if (values.approvals || values.private) throw new Error(`${command} does not accept capture options`);
  const output = resolve(values.out);
  if (existsSync(output)) throw new Error(`Output already exists: ${output}`);
  if (!statSync(dirname(output)).isDirectory()) throw new Error("Output parent is not a directory");
  if (command === "analyze") {
    if (values.results || values.reviews) throw new Error("analyze does not accept --results or --reviews");
    const value = validateCase(readJson(resolve(target)));
    let receipt;
    try {
      receipt = runCopilot(value, { executable: values.copilot });
    } catch (error) {
      if (error.receipt) writeJson(output, error.receipt);
      throw error;
    }
    writeJson(output, receipt);
  } else {
    if (!values.results || values.copilot) throw new Error("evaluate requires --results and does not accept --copilot");
    const files = readdirSync(resolve(target)).filter((file) => file.endsWith(".json")).sort();
    if (files.length === 0) throw new Error("No JSON cases found");
    const cases = files.map((file) => validateCase(readJson(join(resolve(target), file))));
    const ids = new Set(cases.map((value) => value.caseId));
    if (ids.size !== cases.length) throw new Error("Duplicate case IDs");
    const predictions = new Map();
    for (const file of readdirSync(resolve(values.results)).filter((file) => file.endsWith(".json"))) {
      const prediction = readJson(join(resolve(values.results), file));
      if (!ids.has(prediction.caseId)) throw new Error(`Unknown result case ID in ${file}`);
      if (predictions.has(prediction.caseId)) throw new Error(`Duplicate result for ${prediction.caseId}`);
      predictions.set(prediction.caseId, prediction);
    }
    const reviews = values.reviews ? readJson(resolve(values.reviews)) : {};
    if (reviews === null || typeof reviews !== "object" || Array.isArray(reviews) || Object.keys(reviews).some((id) => !ids.has(id))) {
      throw new Error("Reviews must be an object keyed by known case IDs");
    }
    const results = cases.map((value) => evaluateCase(value, predictions.get(value.caseId), Object.hasOwn(reviews, value.caseId) ? reviews[value.caseId] : undefined));
    const report = {
      schemaVersion: 1,
      createdAt: new Date().toISOString(),
      automatedMismatches: results.filter((item) => item.automatedChecks && Object.values(item.automatedChecks).some((passed) => !passed)).length,
      analysisTotals: Object.fromEntries(statuses.map((status) => [status, results.filter((item) => item.actualAnswer?.classification.status === status).length])),
      unresolvedFindings: results.filter((item) => ["human_judgment_required", "insufficient_evidence"].includes(item.actualAnswer?.classification.status)).length,
      cases: results,
      totals: Object.fromEntries(["passed", "failed", "reference_needs_review", "explanation_needs_review", "missing_result", "execution_failed"].map((status) => [status, results.filter((item) => item.status === status).length])),
    };
    writeJson(output, report);
    if (results.some((item) => item.status !== "passed")) process.exitCode = 2;
  }
  console.log(`Wrote ${resolve(values.out)}`);
}

try {
  main();
} catch (error) {
  console.error(error instanceof Error ? error.message : String(error));
  process.exitCode = 1;
}
