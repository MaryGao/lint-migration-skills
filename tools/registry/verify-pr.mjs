#!/usr/bin/env node
import { execFileSync, spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import {
  issueNumber,
  loadRegistry,
  parsePrRef,
  queryByFiles,
  validateRegistry,
} from "./build-registry.mjs";

const ARM_PKG = "@azure-tools/typespec-azure-resource-manager";

function escapeRegExp(s) {
  return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

export function parseTspDiagnostics(output, ruleName) {
  const fullCode = `${ARM_PKG}/${ruleName}`;
  const codePattern = new RegExp(`(?:warning|error)\\s+${escapeRegExp(fullCode)}:\\s*(.+)$`);
  const locPattern = /^(.+?\.(?:tsp|yaml)):(\d+):(\d+)\s+-\s+(?:warning|error)\s+/;

  const lines = String(output ?? "").split(/\r?\n/);
  const diagnostics = [];
  for (let i = 0; i < lines.length; i += 1) {
    const line = lines[i];
    const codeMatch = line.match(codePattern);
    if (!codeMatch) continue;
    const locMatch = line.match(locPattern);
    diagnostics.push({
      file: locMatch ? locMatch[1].replace(/\\/g, "/") : "",
      line: locMatch ? Number(locMatch[2]) : null,
      message: codeMatch[1].trim(),
      raw: line.trim(),
    });
  }
  return diagnostics;
}

export function parseTargetDescriptor(target) {
  const m = String(target).match(/^([^\s(]+)\s*\(([^)]+)\)$/);
  if (m) return { symbol: m[1].trim(), file: m[2].trim().replace(/\\/g, "/") };
  return { symbol: String(target).trim(), file: null };
}

export function matchTargetDiagnostics(diagnostics, target) {
  const { symbol, file } = parseTargetDescriptor(target);
  const symRe = new RegExp(`\\b${escapeRegExp(symbol)}\\b`, "i");
  return diagnostics.filter((d) => {
    const fileMatches = file ? d.file.toLowerCase().endsWith(`/${file.toLowerCase()}`) || d.file.toLowerCase() === file.toLowerCase() : false;
    const msgMatches = symRe.test(d.message);
    if (file && symbol) {
      return msgMatches || (fileMatches && !/[A-Z][A-Za-z0-9]+/.test(d.message.replace(symbol, "")));
    }
    return msgMatches || fileMatches;
  });
}

export function classifyVerification(impact, baseCount, headCount) {
  if (impact.direction === "TypeSpec-only") {
    if (baseCount > 0 && headCount === 0) {
      return { verdict: "fixed", detail: `Cleared (${baseCount} -> 0)` };
    }
    if (baseCount > 0 && headCount < baseCount) {
      return { verdict: "partial", detail: `Reduced (${baseCount} -> ${headCount})` };
    }
    if (baseCount > 0 && headCount >= baseCount) {
      return { verdict: "still-open", detail: `Unchanged (${baseCount} -> ${headCount})` };
    }
    if (baseCount === 0 && headCount === 0) {
      return { verdict: "not-reproduced", detail: "0 on base & head (check rule build / base SHA)" };
    }
    return { verdict: "regressed", detail: `New diagnostic on head (0 -> ${headCount})` };
  }

  // Swagger-only: TypeSpec previously missed a real violation due to spec authoring.
  if (baseCount === 0 && headCount > 0) {
    return { verdict: "fixed", detail: `Now detected by TypeSpec (0 -> ${headCount}); confirm Swagger parity` };
  }
  if (baseCount === 0 && headCount === 0) {
    return { verdict: "still-open", detail: "Still not detected by TypeSpec (0 -> 0); verify Swagger side" };
  }
  return { verdict: "changed", detail: `TypeSpec count ${baseCount} -> ${headCount}; verify Swagger side` };
}

export function formatRunnablePlan(prMeta, fileQuery, opts = {}) {
  const specsRepo = opts.specsRepo || "<path-to-azure-rest-api-specs>";
  const prUrl = prMeta.url || `https://github.com/${prMeta.repo}/pull/${prMeta.number}`;
  const byProject = new Map();
  for (const row of fileQuery.matches) {
    if (!byProject.has(row.project)) byProject.set(row.project, new Set());
    byProject.get(row.project).add(row.rule);
  }

  const lines = [
    `# Verification Plan: ${prMeta.repo}#${prMeta.number}`,
    "",
    `- **PR:** [${prMeta.title}](${prUrl}) (${prMeta.state})`,
    `- **Impacted projects:** ${byProject.size}`,
    `- **Rules to verify:** ${fileQuery.rulesToVerify.map(([r, c]) => `\`${r}\` (${c} gap${c === 1 ? "" : "s"})`).join(", ") || "none"}`,
    `- **Tracked issues:** ${fileQuery.issuesToCheck.map(([id]) => `\`${id}\``).join(", ") || "none"}`,
    "",
    "## Option A — Run automated before/after verification",
    "",
    "```bash",
    `node tools/registry/verify-pr.mjs --pr ${prUrl} --run --specs-repo "${specsRepo}"`,
    "```",
    "",
    "## Option B — Manual step-by-step commands",
    "",
    "1. Fetch the PR head commit in your local `azure-rest-api-specs` checkout:",
    "```bash",
    `git -C "${specsRepo}" fetch origin pull/${prMeta.number}/head`,
    "```",
    "2. Enable only the impacted rule(s) in a temporary `tspconfig.yaml` and run `tsp compile --no-emit` on base vs PR head for each project:",
    "```bash",
  ];

  for (const [project, rules] of [...byProject.entries()].sort((a, b) => a[0].localeCompare(b[0]))) {
    const ruleList = [...rules].sort().join(", ");
    lines.push(`# Project: ${project}  (rules: ${ruleList})`);
    lines.push(`npx tsp compile "${project}/main.tsp" --no-emit --config <temp-tspconfig.yaml>`);
  }

  lines.push(
    "```",
    "3. Compare diagnostics per target and update `registry/shared-issues.json` + `registry/spec-impacts.jsonl`, then run `npm run registry:build`.",
    "",
    "## Targets to check",
    "",
    "| Project | Rule | Issue | Direction | Target | Gaps | Case link |",
    "| --- | --- | --- | --- | --- | ---: | --- |",
  );

  for (const row of fileQuery.matches) {
    lines.push(
      `| \`${row.project}\` | \`${row.rule}\` | ${row.issue} | ${row.direction} | \`${row.target}\` | ${row.gap_count} | ${row.case_link} |`,
    );
  }

  return lines.join("\n");
}

export function formatVerificationSummary(prMeta, results, issues) {
  const issueMap = new Map(issues.map((i) => [i.issue, i]));
  const prUrl = prMeta.url || `https://github.com/${prMeta.repo}/pull/${prMeta.number}`;

  const byIssue = new Map();
  for (const r of results) {
    if (!byIssue.has(r.impact.issue)) {
      byIssue.set(r.impact.issue, { fixed: 0, stillOpen: 0, other: 0, total: 0 });
    }
    const bucket = byIssue.get(r.impact.issue);
    bucket.total += r.impact.gap_count;
    if (r.verdict === "fixed") bucket.fixed += r.impact.gap_count;
    else if (r.verdict === "still-open" || r.verdict === "partial" || r.verdict === "regressed") {
      bucket.stillOpen += r.impact.gap_count;
    } else {
      bucket.other += r.impact.gap_count;
    }
  }

  const lines = [
    `# Spec Fix Verification Summary: ${prMeta.repo}#${prMeta.number}`,
    "",
    `- **PR:** [${prMeta.title}](${prUrl}) (${prMeta.state})`,
    `- **Base -> Head:** \`${(prMeta.baseRefOid || "").slice(0, 8)}\` -> \`${(prMeta.headRefOid || "").slice(0, 8)}\``,
    "",
    "## Issue summary (Fixed vs. Still open)",
    "",
    "| Issue | Kind | Fixed gaps | Still open | Other / unverified | Recommended status |",
    "| --- | --- | ---: | ---: | ---: | --- |",
  ];

  for (const [id, stats] of [...byIssue.entries()].sort((a, b) => issueNumber(a[0]) - issueNumber(b[0]))) {
    const meta = issueMap.get(id);
    let rec = "Keep open";
    if (stats.fixed === stats.total && stats.total > 0) rec = "Resolved (mark `fixed` after merge)";
    else if (stats.fixed > 0 && stats.stillOpen > 0) rec = "Partially fixed (keep open)";
    else if (stats.other === stats.total) rec = "Re-check with candidate rule build";
    lines.push(
      `| [${id}](${meta.url}) | \`${meta.kind}\` | ${stats.fixed} | ${stats.stillOpen} | ${stats.other} | ${rec} |`,
    );
  }

  lines.push(
    "",
    "## Per-target verification",
    "",
    "| Project | Rule | Issue | Target | Direction | Base -> Head | Verdict |",
    "| --- | --- | --- | --- | --- | --- | --- |",
  );

  for (const r of results) {
    lines.push(
      `| \`${r.impact.project}\` | \`${r.impact.rule}\` | ${r.impact.issue} | \`${r.impact.target}\` | ${r.impact.direction} | ${r.baseCount} -> ${r.headCount} | **${r.verdict}** (${r.detail}) |`,
    );
  }

  lines.push(
    "",
    "## Next steps after merge",
    "- Remove verified fixed rows from `registry/spec-impacts.jsonl` (or update counts after refreshing the rule's `migration.md`/`cases.md`).",
    "- Update resolved issues in `registry/shared-issues.json` to `status: \"fixed\"`.",
    "- Run `npm run registry:build` to regenerate `registry/README.md`.",
  );

  return lines.join("\n");
}

function findGitExecutable() {
  const candidates = [];
  if (process.env.LOCALAPPDATA) {
    try {
      const dirs = fs
        .readdirSync(process.env.LOCALAPPDATA)
        .filter((d) => d.startsWith("github-copilot-git-"))
        .sort()
        .reverse();
      for (const d of dirs) {
        candidates.push(path.join(process.env.LOCALAPPDATA, d, "cmd", "git.exe"));
      }
    } catch {
      // ignore
    }
  }
  candidates.push("git");
  for (const c of candidates) {
    if (c === "git" || fs.existsSync(c)) return c;
  }
  return "git";
}

function runGit(gitExe, cwd, args) {
  const res = spawnSync(gitExe, args, { cwd, encoding: "utf8" });
  if (res.status !== 0) {
    throw new Error(`git ${args.join(" ")} failed: ${res.stderr || res.stdout}`);
  }
  return res.stdout.trim();
}

function hasCommit(gitExe, repoDir, sha) {
  const res = spawnSync(gitExe, ["cat-file", "-e", `${sha}^{commit}`], { cwd: repoDir });
  return res.status === 0;
}

function createSparseWorktree(gitExe, repoDir, worktreeDir, sha, sparsePaths) {
  runGit(gitExe, repoDir, ["worktree", "add", "--detach", "--no-checkout", worktreeDir, sha]);
  runGit(gitExe, worktreeDir, ["sparse-checkout", "init", "--cone"]);
  runGit(gitExe, worktreeDir, ["sparse-checkout", "set", ...sparsePaths]);
  runGit(gitExe, worktreeDir, ["checkout", sha]);
}

function runTspRule(specsRepo, mainTspPath, rules) {
  const tspJs = path.join(specsRepo, "node_modules", "@typespec", "compiler", "cmd", "tsp.js");
  if (!fs.existsSync(tspJs)) {
    throw new Error(`TypeSpec compiler CLI not found at ${tspJs}`);
  }

  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "tsp-verify-cfg-"));
  const cfgPath = path.join(tmpDir, "tspconfig.yaml");
  const enableLines = rules.map((r) => `    "${ARM_PKG}/${r}": true`).join("\n");
  fs.writeFileSync(cfgPath, `linter:\n  enable:\n${enableLines}\n`, "utf8");

  try {
    const res = spawnSync(
      process.execPath,
      [tspJs, "compile", mainTspPath, "--no-emit", "--config", cfgPath],
      { cwd: specsRepo, encoding: "utf8", maxBuffer: 20 * 1024 * 1024 },
    );
    return {
      status: res.status,
      output: `${res.stdout || ""}\n${res.stderr || ""}`,
    };
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
}

function executePrVerification(prMeta, fileQuery, specsRepo) {
  const gitExe = findGitExecutable();
  const baseSha = prMeta.baseRefOid;
  const headSha = prMeta.headRefOid;
  if (!baseSha || !headSha) {
    throw new Error("PR metadata missing baseRefOid or headRefOid.");
  }

  if (!hasCommit(gitExe, specsRepo, headSha)) {
    runGit(gitExe, specsRepo, ["fetch", "origin", `pull/${prMeta.number}/head`]);
  }
  if (!hasCommit(gitExe, specsRepo, baseSha)) {
    runGit(gitExe, specsRepo, ["fetch", "origin", baseSha]);
  }

  const projectRules = new Map();
  for (const row of fileQuery.matches) {
    if (!projectRules.has(row.project)) projectRules.set(row.project, new Set());
    projectRules.get(row.project).add(row.rule);
  }

  const sparsePaths = ["specification/common-types", ...projectRules.keys()];
  const tmpRoot = fs.mkdtempSync(path.join(os.tmpdir(), `verify-pr-${prMeta.number}-`));
  const baseWt = path.join(tmpRoot, "base");
  const headWt = path.join(tmpRoot, "head");

  try {
    createSparseWorktree(gitExe, specsRepo, baseWt, baseSha, sparsePaths);
    createSparseWorktree(gitExe, specsRepo, headWt, headSha, sparsePaths);

    const diagCache = new Map();
    for (const [project, ruleSet] of projectRules.entries()) {
      const rules = [...ruleSet].sort();
      const baseRun = runTspRule(specsRepo, path.join(baseWt, project, "main.tsp"), rules);
      const headRun = runTspRule(specsRepo, path.join(headWt, project, "main.tsp"), rules);
      for (const rule of rules) {
        diagCache.set(`${project}\0${rule}`, {
          base: parseTspDiagnostics(baseRun.output, rule),
          head: parseTspDiagnostics(headRun.output, rule),
        });
      }
    }

    return fileQuery.matches.map((impact) => {
      const pair = diagCache.get(`${impact.project}\0${impact.rule}`);
      const baseMatches = matchTargetDiagnostics(pair.base, impact.target);
      const headMatches = matchTargetDiagnostics(pair.head, impact.target);
      const cls = classifyVerification(impact, baseMatches.length, headMatches.length);
      return {
        impact,
        baseCount: baseMatches.length,
        headCount: headMatches.length,
        verdict: cls.verdict,
        detail: cls.detail,
      };
    });
  } finally {
    try {
      runGit(gitExe, specsRepo, ["worktree", "remove", "--force", baseWt]);
    } catch {
      // ignore
    }
    try {
      runGit(gitExe, specsRepo, ["worktree", "remove", "--force", headWt]);
    } catch {
      // ignore
    }
    fs.rmSync(tmpRoot, { recursive: true, force: true });
  }
}

function parseArgs(argv) {
  const opts = { prs: [], run: false, specsRepo: null, dir: null, json: false };
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === "--pr" && i + 1 < argv.length) {
      opts.prs.push(argv[++i]);
    } else if (arg === "--run") {
      opts.run = true;
    } else if (arg === "--specs-repo" && i + 1 < argv.length) {
      opts.specsRepo = argv[++i];
    } else if (arg === "--dir" && i + 1 < argv.length) {
      opts.dir = argv[++i];
    } else if (arg === "--json") {
      opts.json = true;
    } else if (arg === "--help" || arg === "-h") {
      console.log(
        [
          "Usage: node tools/registry/verify-pr.mjs --pr <url-or-number> [--pr ...] [options]",
          "  --pr <url-or-number>   Spec PR to verify (repeatable; defaults to Azure/azure-rest-api-specs)",
          "  --run                  Run before/after TypeSpec lint via temporary sparse worktrees",
          "  --specs-repo <path>    Local azure-rest-api-specs checkout (required for --run)",
          "  --dir <path>           Registry directory (default: <repo>/registry)",
          "  --json                 Emit JSON output (with --run)",
        ].join("\n"),
      );
      process.exit(0);
    } else {
      throw new Error(`Unknown argument: ${arg}`);
    }
  }
  if (opts.prs.length === 0) {
    throw new Error("At least one --pr <url-or-number> is required.");
  }
  if (opts.run && !opts.specsRepo) {
    throw new Error("--run requires --specs-repo <path-to-azure-rest-api-specs>.");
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

    const allJson = [];
    for (const rawPr of opts.prs) {
      const ref = parsePrRef(rawPr);
      const prRaw = execFileSync(
        "gh",
        [
          "pr",
          "view",
          ref.number,
          "--repo",
          ref.repo,
          "--json",
          "number,title,state,url,baseRefOid,headRefOid,files",
        ],
        { encoding: "utf8" },
      );
      const pr = { ...JSON.parse(prRaw), repo: ref.repo };
      const changedFiles = (pr.files ?? []).map((f) => f.path);
      const fileQuery = queryByFiles(
        issues,
        impacts,
        changedFiles,
        `PR ${ref.repo}#${pr.number} [${pr.state}]`,
      );

      if (fileQuery.matches.length === 0) {
        console.log(fileQuery.text);
        continue;
      }

      if (!opts.run) {
        console.log(formatRunnablePlan(pr, fileQuery, { specsRepo: opts.specsRepo }));
        continue;
      }

      const results = executePrVerification(pr, fileQuery, path.resolve(opts.specsRepo));
      if (opts.json) {
        allJson.push({ pr: { repo: ref.repo, number: pr.number, title: pr.title, url: pr.url }, results });
      } else {
        console.log(formatVerificationSummary(pr, results, issues));
      }
    }

    if (opts.json) {
      console.log(JSON.stringify(allJson, null, 2));
    }
  } catch (err) {
    console.error(`Error: ${err.message}`);
    process.exit(1);
  }
}
