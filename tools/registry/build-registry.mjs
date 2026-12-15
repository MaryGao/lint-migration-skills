#!/usr/bin/env node
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const VALID_KINDS = new Set(["spec-authoring", "resolveArmResources"]);
const VALID_STATUSES = new Set(["open", "fix-pr", "fixed"]);
const VALID_DIRECTIONS = new Set(["Swagger-only", "TypeSpec-only"]);
const ISSUE_KEYS = ["issue", "url", "kind", "title", "status", "fix_pr", "summary"];
const IMPACT_KEYS = [
  "project",
  "target",
  "issue",
  "rule",
  "direction",
  "gap_count",
  "specs_sha",
  "case_link",
];

export function issueNumber(id) {
  return Number(String(id).replace(/^#/, ""));
}

export function normalizeIssueId(raw) {
  const trimmed = String(raw ?? "").trim();
  if (/^#\d+$/.test(trimmed)) return trimmed;
  if (/^\d+$/.test(trimmed)) return `#${trimmed}`;
  return trimmed;
}

export function parseJsonl(text) {
  const rows = [];
  const lines = text.split(/\r?\n/);
  for (let i = 0; i < lines.length; i += 1) {
    const line = lines[i].trim();
    if (!line) continue;
    try {
      rows.push(JSON.parse(line));
    } catch (err) {
      throw new Error(`Invalid JSON on line ${i + 1}: ${err.message}`);
    }
  }
  return rows;
}

export function compareImpacts(a, b) {
  return (
    a.project.localeCompare(b.project) ||
    a.target.localeCompare(b.target) ||
    issueNumber(a.issue) - issueNumber(b.issue) ||
    a.rule.localeCompare(b.rule)
  );
}

function isPlainObject(v) {
  return v !== null && typeof v === "object" && !Array.isArray(v);
}

function hasExactKeys(obj, expectedKeys) {
  const actual = Object.keys(obj);
  if (actual.length !== expectedKeys.length) return false;
  return expectedKeys.every((k) => Object.prototype.hasOwnProperty.call(obj, k));
}

function isHttpsUrl(v) {
  return typeof v === "string" && /^https:\/\/\S+$/.test(v);
}

export function validateRegistry(issues, impacts) {
  const errors = [];

  if (!Array.isArray(issues) || issues.length === 0) {
    errors.push("shared-issues.json must be a non-empty array.");
    return { ok: false, errors };
  }
  if (!Array.isArray(impacts)) {
    errors.push("spec-impacts.jsonl must parse to an array.");
    return { ok: false, errors };
  }

  const issueMap = new Map();
  let prevIssueNum = -1;
  issues.forEach((entry, idx) => {
    const loc = `shared-issues.json[${idx}]`;
    if (!isPlainObject(entry)) {
      errors.push(`${loc}: entry must be a JSON object.`);
      return;
    }
    if (!hasExactKeys(entry, ISSUE_KEYS)) {
      errors.push(`${loc}: must have exact keys [${ISSUE_KEYS.join(", ")}].`);
    }
    if (typeof entry.issue !== "string" || !/^#\d+$/.test(entry.issue)) {
      errors.push(`${loc}: issue must match /^#\\d+$/ (got ${JSON.stringify(entry.issue)}).`);
    } else {
      if (issueMap.has(entry.issue)) {
        errors.push(`${loc}: duplicate issue ${entry.issue}.`);
      }
      issueMap.set(entry.issue, entry);
      const num = issueNumber(entry.issue);
      if (num <= prevIssueNum) {
        errors.push(`${loc}: issues must be sorted ascending by issue number (${entry.issue}).`);
      }
      prevIssueNum = num;
    }
    if (!isHttpsUrl(entry.url)) {
      errors.push(`${loc}: url must be an https:// URL.`);
    }
    if (!VALID_KINDS.has(entry.kind)) {
      errors.push(
        `${loc}: kind must be "spec-authoring" or "resolveArmResources" (got ${JSON.stringify(entry.kind)}; Swagger FPs, rule bugs, and versioning diffs are excluded).`,
      );
    }
    if (typeof entry.title !== "string" || !entry.title.trim()) {
      errors.push(`${loc}: title must be a non-empty string.`);
    }
    if (!VALID_STATUSES.has(entry.status)) {
      errors.push(`${loc}: status must be "open", "fix-pr", or "fixed".`);
    }
    if (entry.fix_pr !== null && !isHttpsUrl(entry.fix_pr)) {
      errors.push(`${loc}: fix_pr must be null or an https:// URL.`);
    }
    if (entry.status === "fix-pr" && !entry.fix_pr) {
      errors.push(`${loc}: status "fix-pr" requires a non-null fix_pr URL.`);
    }
    if (typeof entry.summary !== "string" || !entry.summary.trim()) {
      errors.push(`${loc}: summary must be a non-empty string.`);
    }
  });

  const seenKeys = new Set();
  for (let i = 0; i < impacts.length; i += 1) {
    const row = impacts[i];
    const loc = `spec-impacts.jsonl:${i + 1}`;
    if (!isPlainObject(row)) {
      errors.push(`${loc}: row must be a JSON object.`);
      continue;
    }
    if (!hasExactKeys(row, IMPACT_KEYS)) {
      errors.push(`${loc}: must have exact keys [${IMPACT_KEYS.join(", ")}].`);
    }
    if (typeof row.project !== "string" || !row.project.startsWith("specification/")) {
      errors.push(`${loc}: project must start with "specification/".`);
    }
    if (typeof row.target !== "string" || !row.target.trim()) {
      errors.push(`${loc}: target must be a non-empty string.`);
    }
    if (typeof row.issue !== "string" || !issueMap.has(row.issue)) {
      errors.push(`${loc}: issue ${JSON.stringify(row.issue)} is not defined in shared-issues.json.`);
    }
    if (typeof row.rule !== "string" || !row.rule.trim()) {
      errors.push(`${loc}: rule must be a non-empty string.`);
    }
    if (!VALID_DIRECTIONS.has(row.direction)) {
      errors.push(`${loc}: direction must be "Swagger-only" or "TypeSpec-only".`);
    }
    if (!Number.isInteger(row.gap_count) || row.gap_count <= 0) {
      errors.push(`${loc}: gap_count must be a positive integer.`);
    }
    if (typeof row.specs_sha !== "string" || !/^[0-9a-f]{7,40}$/.test(row.specs_sha)) {
      errors.push(`${loc}: specs_sha must be a 7-40 char lowercase hex SHA.`);
    }
    if (typeof row.case_link !== "string" || !row.case_link.trim()) {
      errors.push(`${loc}: case_link must be a non-empty string.`);
    }

    const key = `${row.project}\0${row.target}\0${row.issue}\0${row.rule}`;
    if (seenKeys.has(key)) {
      errors.push(`${loc}: duplicate (project, target, issue, rule) key (${row.project}, ${row.target}, ${row.issue}, ${row.rule}).`);
    }
    seenKeys.add(key);

    if (i > 0 && compareImpacts(impacts[i - 1], row) > 0) {
      errors.push(`${loc}: rows must be deterministically sorted by (project, target, issue, rule).`);
    }
  }

  return { ok: errors.length === 0, errors };
}

function shortProjectName(project) {
  const parts = project.split("/");
  if (parts[2] === "resource-manager" && parts.length >= 5) {
    return parts.slice(3).join("/");
  }
  return parts.slice(1).join("/");
}

function reportLinkFromCaseLink(caseLink) {
  const filePart = caseLink.split("#")[0];
  if (filePart.endsWith("/cases.md")) {
    return `../${filePart.slice(0, -"/cases.md".length)}/migration.md`;
  }
  return `../${filePart}`;
}

function formatIssueLink(issueEntry) {
  return `[${issueEntry.issue}](${issueEntry.url})`;
}

export function buildRegistryMarkdown(issues, impacts) {
  const issueMap = new Map(issues.map((i) => [i.issue, i]));
  const totalGaps = impacts.reduce((sum, r) => sum + r.gap_count, 0);
  const uniqueProjects = new Set(impacts.map((r) => r.project));
  const uniqueRules = new Set(impacts.map((r) => r.rule));
  const specAuthoringCount = issues.filter((i) => i.kind === "spec-authoring").length;
  const helperCount = issues.filter((i) => i.kind === "resolveArmResources").length;

  // 1. Aggregate by spec project
  const byProject = new Map();
  for (const row of impacts) {
    let entry = byProject.get(row.project);
    if (!entry) {
      entry = {
        project: row.project,
        issues: new Set(),
        ruleCounts: new Map(),
        ruleReports: new Map(),
        totalGaps: 0,
      };
      byProject.set(row.project, entry);
    }
    entry.issues.add(row.issue);
    entry.ruleCounts.set(row.rule, (entry.ruleCounts.get(row.rule) ?? 0) + row.gap_count);
    if (!entry.ruleReports.has(row.rule)) {
      entry.ruleReports.set(row.rule, reportLinkFromCaseLink(row.case_link));
    }
    entry.totalGaps += row.gap_count;
  }

  const projectRows = [...byProject.values()].sort(
    (a, b) => b.totalGaps - a.totalGaps || a.project.localeCompare(b.project),
  );

  // 2. Aggregate by issue
  const byIssue = new Map();
  for (const issue of issues) {
    byIssue.set(issue.issue, {
      meta: issue,
      projects: new Map(),
      ruleCounts: new Map(),
      totalGaps: 0,
    });
  }
  for (const row of impacts) {
    const entry = byIssue.get(row.issue);
    entry.projects.set(row.project, (entry.projects.get(row.project) ?? 0) + row.gap_count);
    entry.ruleCounts.set(row.rule, (entry.ruleCounts.get(row.rule) ?? 0) + row.gap_count);
    entry.totalGaps += row.gap_count;
  }

  const issueRows = [...byIssue.values()].sort(
    (a, b) => b.totalGaps - a.totalGaps || issueNumber(a.meta.issue) - issueNumber(b.meta.issue),
  );

  const lines = [
    "# Shared Spec-Authoring & `resolveArmResources` Impact Registry",
    "",
    "<!-- Generated by tools/registry/build-registry.mjs — do not edit manually. -->",
    "",
    "Tracks **`spec-authoring`** and **`resolveArmResources`** issues across migrated TypeSpec lint rules and Azure ARM spec projects for reverse impact lookup (`spec / helper -> impacted rules & gap counts`). Excludes Swagger false positives, TypeSpec rule bugs, and pure versioning differences.",
    "",
    `- **Tracked issues:** ${issues.length} (${specAuthoringCount} \`spec-authoring\`, ${helperCount} \`resolveArmResources\`)`,
    `- **Impacted spec projects:** ${uniqueProjects.size}`,
    `- **Impacted rules:** ${uniqueRules.size} (${[...uniqueRules].sort().map((r) => `\`${r}\``).join(", ")})`,
    `- **Impact entries / total gap occurrences:** ${impacts.length} normalized entries / **${totalGaps}** grouped gaps`,
    "",
    "```bash",
    "npm run registry:build                                          # validate and regenerate this file",
    "node tools/registry/build-registry.mjs --project ContainerApps  # reverse lookup by spec project",
    "node tools/registry/build-registry.mjs --issue 6379             # reverse lookup by issue",
    "node tools/registry/build-registry.mjs --pr https://github.com/Azure/azure-rest-api-specs/pull/48894  # list impacted rules for a spec PR",
    "node tools/registry/verify-pr.mjs --pr 48894 --run --specs-repo <path-to-azure-rest-api-specs>        # run before/after lint & summarize fixed vs open",
    "```",
    "",
    "## By Spec Project (`Spec -> Issues -> Impacted Rules & Gap Count`)",
    "",
    "| Spec project | Issues | Impacted rules & gap count | Total gaps | Reports to refresh |",
    "| --- | --- | --- | ---: | --- |",
  ];

  for (const p of projectRows) {
    const issueLinks = [...p.issues]
      .sort((a, b) => issueNumber(a) - issueNumber(b))
      .map((id) => formatIssueLink(issueMap.get(id)))
      .join(", ");
    const rulesSummary = [...p.ruleCounts.entries()]
      .sort((a, b) => a[0].localeCompare(b[0]))
      .map(([rule, count]) => `\`${rule}\` (${count})`)
      .join(", ");
    const reports = [...p.ruleReports.entries()]
      .sort((a, b) => a[0].localeCompare(b[0]))
      .map(([rule, href]) => `[${rule}](${href})`)
      .join(", ");
    lines.push(
      `| \`${p.project}\` | ${issueLinks} | ${rulesSummary} | ${p.totalGaps} | ${reports} |`,
    );
  }

  lines.push(
    "",
    "## By Issue (`Issue -> Kind -> Impacted Specs -> Impacted Rules & Gap Count`)",
    "",
    "| Issue | Kind | Status | Impacted specs | Impacted rules & gap count | Total gaps |",
    "| --- | --- | --- | --- | --- | ---: |",
  );

  for (const item of issueRows) {
    const { meta, projects, ruleCounts, totalGaps } = item;
    const statusCell = meta.fix_pr ? `${meta.status} ([PR](${meta.fix_pr}))` : meta.status;
    let specsCell = "—";
    if (projects.size > 0) {
      const sortedSpecs = [...projects.entries()].sort(
        (a, b) => b[1] - a[1] || a[0].localeCompare(b[0]),
      );
      const preview = sortedSpecs
        .slice(0, 5)
        .map(([proj, count]) => `\`${shortProjectName(proj)}\` (${count})`)
        .join(", ");
      const remainder = sortedSpecs.length > 5 ? `, +${sortedSpecs.length - 5} more` : "";
      specsCell = `${projects.size}: ${preview}${remainder}`;
    }
    const rulesCell =
      ruleCounts.size > 0
        ? [...ruleCounts.entries()]
            .sort((a, b) => a[0].localeCompare(b[0]))
            .map(([rule, count]) => `\`${rule}\` (${count})`)
            .join(", ")
        : "— *(umbrella epic)*";
    lines.push(
      `| ${formatIssueLink(meta)} | \`${meta.kind}\` | ${statusCell} | ${specsCell} | ${rulesCell} | ${totalGaps} |`,
    );
  }

  lines.push("");
  return lines.join("\n");
}

export function queryByProject(issues, impacts, substring) {
  const needle = String(substring ?? "").trim().toLowerCase();
  const issueMap = new Map(issues.map((i) => [i.issue, i]));
  const matches = impacts.filter(
    (r) =>
      r.project.toLowerCase().includes(needle) || r.target.toLowerCase().includes(needle),
  );
  if (matches.length === 0) {
    return { matches: [], text: `No registry impacts found matching project "${substring}".` };
  }

  const byProject = new Map();
  for (const row of matches) {
    if (!byProject.has(row.project)) byProject.set(row.project, []);
    byProject.get(row.project).push(row);
  }

  const totalGaps = matches.reduce((s, r) => s + r.gap_count, 0);
  const out = [
    `Project query "${substring}": ${byProject.size} project(s), ${matches.length} entry(s), ${totalGaps} gap(s)`,
  ];

  for (const [project, rows] of [...byProject.entries()].sort((a, b) =>
    a[0].localeCompare(b[0]),
  )) {
    const ruleTotals = new Map();
    const issueSet = new Set();
    let projGaps = 0;
    for (const r of rows) {
      projGaps += r.gap_count;
      issueSet.add(r.issue);
      ruleTotals.set(r.rule, (ruleTotals.get(r.rule) ?? 0) + r.gap_count);
    }
    const ruleStr = [...ruleTotals.entries()]
      .sort((a, b) => a[0].localeCompare(b[0]))
      .map(([rule, c]) => `${rule}=${c}`)
      .join(", ");
    const issueStr = [...issueSet]
      .sort((a, b) => issueNumber(a) - issueNumber(b))
      .map((id) => `${id} (${issueMap.get(id).kind})`)
      .join(", ");
    out.push(`\nProject: ${project}`);
    out.push(`  Total gaps: ${projGaps}`);
    out.push(`  Issues: ${issueStr}`);
    out.push(`  Impacted rules: ${ruleStr}`);
    for (const r of rows) {
      out.push(
        `    - ${r.rule} | ${r.issue} | ${r.direction} | gaps=${r.gap_count} | ${r.target} | ${r.case_link}`,
      );
    }
  }

  return { matches, text: out.join("\n") };
}

export function queryByIssue(issues, impacts, rawIssue) {
  const id = normalizeIssueId(rawIssue);
  const meta = issues.find((i) => i.issue === id);
  if (!meta) {
    return { meta: null, matches: [], text: `Issue ${id} not found in shared-issues.json.` };
  }
  const matches = impacts.filter((r) => r.issue === id);
  const totalGaps = matches.reduce((s, r) => s + r.gap_count, 0);
  const byRule = new Map();
  const byProject = new Map();
  for (const r of matches) {
    byRule.set(r.rule, (byRule.get(r.rule) ?? 0) + r.gap_count);
    byProject.set(r.project, (byProject.get(r.project) ?? 0) + r.gap_count);
  }

  const out = [
    `${meta.issue} [${meta.kind}] (${meta.status}) — ${meta.title}`,
    `  URL: ${meta.url}`,
    `  Summary: ${meta.summary}`,
    `  Total gaps: ${totalGaps} across ${byProject.size} project(s) and ${byRule.size} rule(s)`,
  ];
  if (byRule.size > 0) {
    out.push(
      `  Impacted rules: ${[...byRule.entries()]
        .sort((a, b) => a[0].localeCompare(b[0]))
        .map(([rule, c]) => `${rule}=${c}`)
        .join(", ")}`,
    );
    out.push("  Impacted projects:");
    for (const [project, count] of [...byProject.entries()].sort(
      (a, b) => b[1] - a[1] || a[0].localeCompare(b[0]),
    )) {
      const rules = matches
        .filter((r) => r.project === project)
        .reduce((acc, r) => {
          acc.set(r.rule, (acc.get(r.rule) ?? 0) + r.gap_count);
          return acc;
        }, new Map());
      const rStr = [...rules.entries()]
        .sort((a, b) => a[0].localeCompare(b[0]))
        .map(([rule, c]) => `${rule}=${c}`)
        .join(", ");
      out.push(`    - ${project}: ${count} (${rStr})`);
    }
  }
  return { meta, matches, text: out.join("\n") };
}

export function parsePrRef(raw, defaultRepo = "Azure/azure-rest-api-specs") {
  const s = String(raw ?? "").trim();
  const urlMatch = s.match(/^https:\/\/github\.com\/([^/]+\/[^/]+)\/pull\/(\d+)/i);
  if (urlMatch) return { repo: urlMatch[1], number: urlMatch[2] };
  const shortMatch = s.match(/^([^/\s#]+\/[^/\s#]+)#(\d+)$/);
  if (shortMatch) return { repo: shortMatch[1], number: shortMatch[2] };
  const numMatch = s.match(/^#?(\d+)$/);
  if (numMatch) return { repo: defaultRepo, number: numMatch[1] };
  throw new Error(`Invalid PR reference: ${raw}`);
}

function extractTargetFile(target) {
  const m = String(target).match(/\(([^)]+\.tsp)\)$/);
  return m ? m[1] : null;
}

export function queryByFiles(issues, impacts, changedFiles, label = "Changed files") {
  const normalizedFiles = changedFiles.map((f) => String(f).replace(/\\/g, "/").replace(/^\/+/, ""));
  const fileSet = new Set(normalizedFiles);
  const issueMap = new Map(issues.map((i) => [i.issue, i]));

  const matches = impacts.filter((row) =>
    normalizedFiles.some((f) => f === row.project || f.startsWith(`${row.project}/`)),
  );
  if (matches.length === 0) {
    return {
      matches: [],
      rulesToVerify: [],
      issuesToCheck: [],
      text: `${label}: no registry impacts match the ${normalizedFiles.length} changed file(s).`,
    };
  }

  const byProject = new Map();
  const byRule = new Map();
  const byIssue = new Map();
  for (const row of matches) {
    const targetFile = extractTargetFile(row.target);
    const fullTargetFile = targetFile ? `${row.project}/${targetFile}` : null;
    const touched = fullTargetFile ? fileSet.has(fullTargetFile) : false;

    if (!byProject.has(row.project)) byProject.set(row.project, []);
    byProject.get(row.project).push({ ...row, touched });

    byRule.set(row.rule, (byRule.get(row.rule) ?? 0) + row.gap_count);
    if (!byIssue.has(row.issue)) {
      byIssue.set(row.issue, { gaps: 0, touchedGaps: 0, totalEntries: 0, touchedEntries: 0 });
    }
    const iss = byIssue.get(row.issue);
    iss.gaps += row.gap_count;
    iss.totalEntries += 1;
    if (touched) {
      iss.touchedGaps += row.gap_count;
      iss.touchedEntries += 1;
    }
  }

  const totalGaps = matches.reduce((s, r) => s + r.gap_count, 0);
  const rulesToVerify = [...byRule.entries()].sort((a, b) => a[0].localeCompare(b[0]));
  const issuesToCheck = [...byIssue.entries()].sort((a, b) => issueNumber(a[0]) - issueNumber(b[0]));

  const out = [
    `${label}: ${byProject.size} impacted project(s), ${rulesToVerify.length} rule(s) to verify, ${totalGaps} tracked gap(s)`,
    `  Rules to verify: ${rulesToVerify.map(([rule, c]) => `${rule} (${c} gap${c === 1 ? "" : "s"})`).join(", ")}`,
    "  Issues to re-evaluate:",
  ];

  for (const [id, stats] of issuesToCheck) {
    const meta = issueMap.get(id);
    const scopeNote =
      stats.touchedEntries === stats.totalEntries
        ? "all target .tsp files touched"
        : `${stats.touchedEntries}/${stats.totalEntries} target .tsp file(s) touched`;
    out.push(
      `    - ${id} [${meta.kind}, ${meta.status}] (${stats.gaps} gap(s); ${scopeNote}) — ${meta.url}`,
    );
  }

  for (const [project, rows] of [...byProject.entries()].sort((a, b) => a[0].localeCompare(b[0]))) {
    const projRules = [...new Set(rows.map((r) => r.rule))].sort().join(", ");
    out.push(`\nProject: ${project}`);
    out.push(`  Verify rules: ${projRules}`);
    for (const r of rows) {
      const marker = r.touched ? "file touched" : "same project, file not touched";
      out.push(
        `    - ${r.rule} | ${r.issue} | ${r.direction} | gaps=${r.gap_count} | ${r.target} [${marker}] | ${r.case_link}`,
      );
    }
  }

  return { matches, rulesToVerify, issuesToCheck, text: out.join("\n") };
}

export function loadRegistry(registryDir) {
  const issuesPath = path.join(registryDir, "shared-issues.json");
  const impactsPath = path.join(registryDir, "spec-impacts.jsonl");
  const issues = JSON.parse(fs.readFileSync(issuesPath, "utf8"));
  const impacts = parseJsonl(fs.readFileSync(impactsPath, "utf8"));
  return { issues, impacts, issuesPath, impactsPath };
}

function parseArgs(argv) {
  const opts = { dir: null, check: false, project: null, issue: null, pr: null, files: null };
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === "--check") {
      opts.check = true;
    } else if (arg === "--dir" && i + 1 < argv.length) {
      opts.dir = argv[++i];
    } else if (arg === "--project" && i + 1 < argv.length) {
      opts.project = argv[++i];
    } else if (arg === "--issue" && i + 1 < argv.length) {
      opts.issue = argv[++i];
    } else if (arg === "--pr" && i + 1 < argv.length) {
      opts.pr = argv[++i];
    } else if (arg === "--files" && i + 1 < argv.length) {
      opts.files = argv[++i]
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean);
    } else if (arg === "--help" || arg === "-h") {
      console.log(
        [
          "Usage: node tools/registry/build-registry.mjs [options]",
          "  --dir <path>           Registry directory (default: <repo>/registry)",
          "  --check                Validate data files and verify registry/README.md is up to date",
          "  --project <substring>  Print reverse impact for matching spec projects",
          "  --issue <id>           Print reverse impact for a specific issue (#6379 or 6379)",
          "  --pr <url-or-number>   Inspect a GitHub spec PR via gh CLI and list rules/issues to verify",
          "  --files <p1,p2,...>    List rules/issues to verify for a comma-separated list of changed spec files",
        ].join("\n"),
      );
      process.exit(0);
    } else {
      throw new Error(`Unknown argument: ${arg}`);
    }
  }
  return opts;
}

const isMain = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);

if (isMain) {
  try {
    const opts = parseArgs(process.argv.slice(2));
    const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
    const registryDir = opts.dir ? path.resolve(opts.dir) : path.join(repoRoot, "registry");
    const { issues, impacts } = loadRegistry(registryDir);
    const validation = validateRegistry(issues, impacts);
    if (!validation.ok) {
      console.error("Registry validation failed:");
      for (const e of validation.errors) console.error(`  - ${e}`);
      process.exit(1);
    }

    if (opts.project !== null) {
      console.log(queryByProject(issues, impacts, opts.project).text);
      process.exit(0);
    }
    if (opts.issue !== null) {
      console.log(queryByIssue(issues, impacts, opts.issue).text);
      process.exit(0);
    }
    if (opts.files !== null) {
      console.log(queryByFiles(issues, impacts, opts.files).text);
      process.exit(0);
    }
    if (opts.pr !== null) {
      const ref = parsePrRef(opts.pr);
      const raw = execFileSync(
        "gh",
        ["pr", "view", ref.number, "--repo", ref.repo, "--json", "number,title,state,url,files"],
        { encoding: "utf8" },
      );
      const pr = JSON.parse(raw);
      const changedFiles = (pr.files ?? []).map((f) => f.path);
      const label = `PR ${ref.repo}#${pr.number} [${pr.state}] — ${pr.title}`;
      console.log(queryByFiles(issues, impacts, changedFiles, label).text);
      process.exit(0);
    }

    const readmePath = path.join(registryDir, "README.md");
    const expected = buildRegistryMarkdown(issues, impacts);
    if (opts.check) {
      const actual = fs.existsSync(readmePath)
        ? fs.readFileSync(readmePath, "utf8").replace(/\r\n/g, "\n")
        : "";
      if (actual !== expected) {
        console.error("registry/README.md is out of date. Run `npm run registry:build`.");
        process.exit(1);
      }
      console.log("Registry valid and registry/README.md is up to date.");
      process.exit(0);
    }

    fs.writeFileSync(readmePath, expected, "utf8");
    const totalGaps = impacts.reduce((s, r) => s + r.gap_count, 0);
    const projectCount = new Set(impacts.map((r) => r.project)).size;
    const ruleCount = new Set(impacts.map((r) => r.rule)).size;
    console.log(
      `Registry valid. Wrote ${path.relative(repoRoot, readmePath)} (${issues.length} issues, ${projectCount} projects, ${ruleCount} rules, ${totalGaps} gaps).`,
    );
  } catch (err) {
    console.error(`Error: ${err.message}`);
    process.exit(1);
  }
}
