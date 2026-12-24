import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { ISSUE_CATALOG, renderMigrationReport, validateReportData } from "../report-renderer/render-report.mjs";

const REQUIRED_H2 = [
  "Scope",
  "Coverage",
  "Why diagnostic counts differ",
  "One-sided cases",
  "Function-level coverage",
  "Notes",
];

const REQUIRED_COMPARISON_ROWS = [
  "Equivalent cases",
  "Swagger False positives",
  "TypeSpec False Positives",
  "Functional issues",
  "TypeSpec Improvements",
  "Grouped cases (all observations)",
  "Raw diagnostics",
];

const REQUIRED_DISPOSITIONS = [
  "Swagger false positive",
  "TypeSpec false positive",
  "TypeSpec rule / resolver issue",
  "TypeSpec platform / policy gap",
  "TypeSpec spec authoring",
  "TypeSpec Improvements",
  "Needs investigation",
];

const FORBIDDEN_JARGON = [
  /\bresolveArmResources\b/,
  /\bgetArmResources\b/,
  /\bcreateMetadataInfo\b/,
  /\bVisibility\.(?:Read|Create|Update|Delete)\b/,
  /\bopenapiValidatorPluginFunc\b/,
  /\bspectralPluginFunc\b/,
  /\bOai2ToOai3\b/,
  /\bCustomAzureProxyResource\b/,
  /\barm-custom-resource-no-key\b/,
  /\bArmResourceAction\b/,
  /\bArmCustomPatch\b/,
  /\bArmResourceCreateOrReplace\b/,
  /\bArmResourceRead\b/,
  /\bArmProviderActionSync\b/,
  /\bLegacyOperations\b/,
  /\bgenericResourceInternal\b/,
  /\bgetAllResources\b/,
  /\bisResource\s*\(/,
  /\bhasPattern\s*\(/,
  /\bnoEmit\b/,
  /\bx-ms-long-running-operation-options\b/,
];

const FORBIDDEN_HISTORY_PHRASES = [
  /\bcounted (?:in|under)\b/i,
  /\brather than (?:the|a bug in the) rule\b/i,
  /\ball \d+ prior\b/i,
  /\ball \d+ previous\b/i,
  /\bwere eliminated by\b/i,
  /\bresolved by \[[^\]]+\]\([^)]+\/pull\/\d+\)/i,
  /\bfixed by \[[^\]]+\]\([^)]+\/pull\/\d+\)/i,
  /\bwere fixed in\b/i,
  /\bprevious (?:run|report|classification)/i,
];

function slugifyHeading(text) {
  return text
    .trim()
    .toLowerCase()
    .replace(/[`*_~]/g, "")
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/ /g, "-");
}

function splitSections(markdown) {
  const lines = markdown.split(/\r?\n/);
  const h1s = [];
  const sections = [];
  let current = null;
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const h1 = line.match(/^#\s+(.+)$/);
    if (h1) {
      h1s.push(h1[1].trim());
      continue;
    }
    const h2 = line.match(/^##\s+(.+)$/);
    if (h2) {
      current = { heading: h2[1].trim(), lines: [] };
      sections.push(current);
      continue;
    }
    if (current) current.lines.push(line);
  }
  return { h1s, sections };
}

function parseFirstTable(lines) {
  const tableLines = [];
  let inTable = false;
  for (const line of lines) {
    if (line.trim().startsWith("|")) {
      inTable = true;
      tableLines.push(line.trim());
    } else if (inTable) {
      break;
    }
  }
  if (tableLines.length < 3) return null;
  const splitRow = (row) =>
    row
      .replace(/^\|/, "")
      .replace(/\|$/, "")
      .split("|")
      .map((cell) => cell.trim());
  const headers = splitRow(tableLines[0]);
  const rows = tableLines.slice(2).map(splitRow);
  return { headers, rows };
}

function parseNumericToken(str) {
  const clean = str.replace(/,/g, "");
  if (!/^\d+$/.test(clean)) return null;
  return Number(clean);
}

function parseCountCell(cell) {
  const plain = cell.replace(/[*`]/g, "").trim();
  if (plain === "-") return { kind: "inapplicable", value: null, linked: false };
  const linkMatch = plain.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
  if (linkMatch) {
    const label = linkMatch[1].trim();
    const href = linkMatch[2].trim();
    if (/^N\/A$/i.test(label)) return { kind: "na", value: null, linked: true, href };
    const numPrefix = label.match(/^([\d,]+)(?:\*?)(?:\s+\([^)]+\))?$/);
    if (numPrefix) {
      return { kind: "number", value: parseNumericToken(numPrefix[1]), linked: true, href };
    }
    const pctMatch = label.match(/^([\d,]+(?:\.\d+)?)%$/);
    if (pctMatch) {
      return { kind: "percent", value: Number(pctMatch[1].replace(/,/g, "")), linked: true, href };
    }
    return { kind: "text", value: null, linked: true, href };
  }
  if (/^N\/A$/i.test(plain)) return { kind: "na", value: null, linked: false };
  const numOnly = plain.match(/^([\d,]+)(?:\*?)(?:\s+\([^)]+\))?$/);
  if (numOnly) {
    return { kind: "number", value: parseNumericToken(numOnly[1]), linked: false };
  }
  const pctOnly = plain.match(/^([\d,]+(?:\.\d+)?)%$/);
  if (pctOnly) {
    return { kind: "percent", value: Number(pctOnly[1].replace(/,/g, "")), linked: false };
  }
  return null;
}

function stripMarkdownLinks(text) {
  return text.replace(/\[[^\]]*\]\([^)]*\)/g, "");
}

function normalizeEol(s) {
  return s.replace(/\r\n/g, "\n");
}

export function verifyMigrationReport(migrationMarkdown, casesMarkdown, options = {}) {
  const errors = [];
  const { h1s, sections } = splitSections(migrationMarkdown);

  // 1. Check H1
  if (h1s.length !== 1 || !/^Migration report:\s+`[^`]+`$/.test(h1s[0])) {
    errors.push(
      `Expected exactly one H1 matching '# Migration report: \`<rule>\`', found: ${JSON.stringify(h1s)}`,
    );
  }

  // 2. Check exact 6 H2 headings in exact order
  const actualH2 = sections.map((s) => s.heading);
  if (
    actualH2.length !== REQUIRED_H2.length ||
    actualH2.some((heading, idx) => heading !== REQUIRED_H2[idx])
  ) {
    errors.push(
      `H2 sections must be exactly ${JSON.stringify(REQUIRED_H2)}, found ${JSON.stringify(actualH2)}`,
    );
  }

  const byHeading = Object.fromEntries(sections.map((s) => [s.heading, s.lines]));

  // 3. Check Scope section
  if (byHeading["Scope"]) {
    const scopeText = byHeading["Scope"].join("\n");
    if (!/\*If any terminology in this report is unfamiliar, refer to the \[shared glossary\]\([^)]+#terminology\) for definitions\.\*/.test(scopeText)) {
      errors.push("## Scope must start with the italic shared glossary link sentence pointing to #terminology.");
    }
    const bullets = byHeading["Scope"].filter((l) => l.trim().startsWith("- "));
    const findBullet = (prefix) => bullets.find((b) => new RegExp(`^-\\s+\\*\\*${prefix}:\\*\\*`).test(b.trim()));
    const swBullet = findBullet("Swagger rules");
    const tsBullet = findBullet("TypeSpec rule");
    const implBullet = findBullet("Implementation PR");
    const followUpBullet = findBullet("Follow-up Fix PR");
    const enBullet = findBullet("Enablement PR");
    if (!swBullet) errors.push("## Scope is missing '- **Swagger rules:**' bullet.");
    else if (!/\[[^\]]+\]\(https?:\/\/[^)]+\)/.test(swBullet)) {
      errors.push("## Scope 'Swagger rules' must link each rule to its documentation.");
    }
    if (!tsBullet) errors.push("## Scope is missing '- **TypeSpec rule:**' bullet.");
    else if (!/\[[^\]]+\]\(https?:\/\/[^)]+\)/.test(tsBullet)) {
      errors.push("## Scope 'TypeSpec rule' must link the rule to its documentation.");
    }
    if (!implBullet) errors.push("## Scope is missing '- **Implementation PR:**' bullet.");
    else if (/\/issues\/\d+/.test(implBullet)) {
      errors.push("## Scope 'Implementation PR' must contain only an implementation PR link, never a tracking issue.");
    }
    if (followUpBullet) {
      if (/\/issues\/\d+/.test(followUpBullet) || !/\/pull\/\d+/.test(followUpBullet)) {
        errors.push("## Scope 'Follow-up Fix PR' must contain only PR link(s) (/pull/N), never a tracking issue.");
      }
    }
    if (!enBullet) errors.push("## Scope is missing '- **Enablement PR:**' bullet.");
    else if (/\/issues\/\d+/.test(enBullet)) {
      errors.push("## Scope 'Enablement PR' must contain only an enablement PR link, never a tracking issue.");
    }
  }

  // 4. Check Coverage table (exact 5 columns, 1 data row, every cell linked)
  let covSwValid = null;
  let covTsValid = null;
  let covPct = null;
  let covImpacted = null;
  let covSpecFiles = null;
  if (byHeading["Coverage"]) {
    const table = parseFirstTable(byHeading["Coverage"]);
    if (!table) {
      errors.push("## Coverage is missing its 5-column summary table.");
    } else {
      const expectedHeaders = [
        "Swagger valid grouped findings",
        "TypeSpec valid grouped findings",
        "Percentage",
        "TypeSpec impacted projects",
        "TypeSpec spec files",
      ];
      if (JSON.stringify(table.headers) !== JSON.stringify(expectedHeaders)) {
        errors.push(
          `## Coverage headers must be ${JSON.stringify(expectedHeaders)}, found ${JSON.stringify(table.headers)}`,
        );
      }
      if (table.rows.length !== 1) {
        errors.push(`## Coverage table must have exactly 1 data row, found ${table.rows.length}.`);
      } else {
        const parsedCells = [];
        for (let i = 0; i < 5; i++) {
          const parsed = parseCountCell(table.rows[0][i] ?? "");
          parsedCells.push(parsed);
          if (!parsed) {
            errors.push(`## Coverage column '${expectedHeaders[i]}' has unparseable value '${table.rows[0][i]}'.`);
          } else if (!parsed.linked) {
            errors.push(
              `## Coverage column '${expectedHeaders[i]}' value '${table.rows[0][i]}' must be linked to its explanation.`,
            );
          }
        }
        if (parsedCells[0]?.kind === "number") covSwValid = parsedCells[0].value;
        else errors.push("## Coverage 'Swagger valid grouped findings' must be a number (not N/A).");
        if (parsedCells[1]?.kind === "number") covTsValid = parsedCells[1].value;
        else errors.push("## Coverage 'TypeSpec valid grouped findings' must be a number (not N/A).");
        if (parsedCells[2]?.kind === "percent") covPct = parsedCells[2].value;
        else if (covSwValid !== null && covSwValid > 0) {
          errors.push("## Coverage 'Percentage' must be a percentage (not N/A) when Swagger valid grouped findings > 0.");
        }
        if (parsedCells[3]?.kind === "number") covImpacted = parsedCells[3].value;
        else errors.push("## Coverage 'TypeSpec impacted projects' must be a number (not N/A).");
        if (parsedCells[4]?.kind === "number") covSpecFiles = parsedCells[4].value;
        else errors.push("## Coverage 'TypeSpec spec files' must be a number (not N/A).");
      }
    }
  }

  // 5. Check One-sided cases table
  let dispSwTotal = null;
  let dispTsTotal = null;
  let introShared = null;
  const oneSidedByParent = new Map();
  if (byHeading["One-sided cases"]) {
    const introText = byHeading["One-sided cases"].join("\n");
    const sharedIntroMatch = introText.match(/alongside\s+\*\*(?:\[([\d,]+)\]\([^)]+\)|([\d,]+))\*\*\s+shared keys/i);
    if (sharedIntroMatch) {
      introShared = parseNumericToken(sharedIntroMatch[1] ?? sharedIntroMatch[2]);
    }
    const table = parseFirstTable(byHeading["One-sided cases"]);
    if (!table) {
      errors.push("## One-sided cases is missing its disposition table.");
    } else {
      const expectedHeaders = ["Disposition", "Swagger-only", "TypeSpec-only"];
      if (JSON.stringify(table.headers) !== JSON.stringify(expectedHeaders)) {
        errors.push(
          `## One-sided cases table headers must be ${JSON.stringify(expectedHeaders)}, found ${JSON.stringify(table.headers)}`,
        );
      }
      const parentRows = table.rows.filter(
        (r) => !(r[0] ?? "").includes("↳") && !/Total \(unique observed cases\)/i.test(r[0] ?? ""),
      );
      const actualParentLabels = parentRows.map((r) =>
        (r[0] ?? "")
          .replace(/\s*\(\[[^\]]+\]\([^)]+\)\)/g, "")
          .replace(/[*`]/g, "")
          .trim(),
      );
      if (JSON.stringify(actualParentLabels) !== JSON.stringify(REQUIRED_DISPOSITIONS)) {
        errors.push(
          `## One-sided cases parent categories must be exactly ${JSON.stringify(REQUIRED_DISPOSITIONS)}, found ${JSON.stringify(actualParentLabels)}`,
        );
      }

      const totalRow = table.rows.find((r) => /Total \(unique observed cases\)/i.test(r[0] ?? ""));
      if (!totalRow) {
        errors.push("## One-sided cases table is missing a '**Total (unique observed cases)**' row.");
      } else {
        dispSwTotal = parseCountCell(totalRow[1] ?? "")?.value ?? null;
        dispTsTotal = parseCountCell(totalRow[2] ?? "")?.value ?? null;
        if (dispSwTotal === null || dispTsTotal === null) {
          errors.push("## One-sided cases total row counts must be numeric.");
        }
      }

      let currentParent = "";
      const subSums = new Map();
      for (const row of table.rows) {
        const label = row[0] ?? "";
        if (/Total \(unique observed cases\)/i.test(label)) continue;
        const isSub = label.includes("↳");
        const swParsed = parseCountCell(row[1] ?? "");
        const tsParsed = parseCountCell(row[2] ?? "");
        if (!isSub) {
          currentParent = label.replace(/\s*\(\[[^\]]+\]\([^)]+\)\)/g, "").replace(/[*`]/g, "").trim();
          oneSidedByParent.set(currentParent, { sw: swParsed?.value ?? 0, ts: tsParsed?.value ?? 0 });
        } else {
          const prev = subSums.get(currentParent) ?? { sw: 0, ts: 0 };
          subSums.set(currentParent, { sw: prev.sw + (swParsed?.value ?? 0), ts: prev.ts + (tsParsed?.value ?? 0) });
        }
        for (const [colName, parsed] of [
          ["Swagger-only", swParsed],
          ["TypeSpec-only", tsParsed],
        ]) {
          if (!parsed || parsed.kind !== "number") {
            errors.push(`## One-sided cases row '${label}' has unparseable ${colName} count '${row[colName === "Swagger-only" ? 1 : 2]}'.`);
          } else if (parsed.value > 0 && !parsed.linked) {
            errors.push(`## One-sided cases row '${label}' has non-zero ${colName} count ${parsed.value} without a cases.md link.`);
          }
        }
        if (!isSub && currentParent === "Swagger false positive" && tsParsed?.value !== 0) {
          errors.push(`## One-sided cases 'Swagger false positive' TypeSpec-only count must be 0, found ${tsParsed?.value}.`);
        }
        if (!isSub && currentParent === "TypeSpec false positive" && swParsed?.value !== 0) {
          errors.push(`## One-sided cases 'TypeSpec false positive' Swagger-only count must be 0, found ${swParsed?.value}.`);
        }
        if (!isSub && currentParent === "TypeSpec Improvements" && swParsed?.value !== 0) {
          errors.push(`## One-sided cases 'TypeSpec Improvements' Swagger-only count must be 0, found ${swParsed?.value}.`);
        }
        if (isSub && swParsed?.value === 0 && tsParsed?.value === 0) {
          errors.push(`## One-sided cases contains zero-only sub-row '${label}'; omit zero-only sub-rows.`);
        }
        if (
          isSub &&
          [
            "TypeSpec false positive",
            "TypeSpec rule / resolver issue",
            "TypeSpec platform / policy gap",
            "TypeSpec spec authoring",
          ].includes(currentParent) &&
          !/https:\/\/github\.com\/[^)]+\/issues\/\d+/.test(label)
        ) {
          errors.push(`## One-sided cases tracked sub-row '${label}' under '${currentParent}' must include a clickable GitHub issue link.`);
        }
        if (isSub && /issues\/5875\b/.test(label) && !/\bversion/i.test(label)) {
          errors.push(`## One-sided cases version-caused sub-row '${label}' (#5875) must explicitly mention 'version'.`);
        }
        if (
          isSub &&
          currentParent === "TypeSpec false positive" &&
          /issues\/(?:6300|6301|6303|6304|6372|6379|6381|6390|5886|5875|6392)\b/.test(label)
        ) {
          errors.push(
            `## One-sided cases 'TypeSpec false positive' sub-row '${label}' cites a spec-authoring, versioning, or shared-helper issue; TypeSpec FPs must only contain rule-introduced bugs.`,
          );
        }
        // Enforce canonical cross-rule issue-to-category alignment from registry/issue-catalog.json
        if (isSub) {
          const parentToKey = {
            "Swagger false positive": "swaggerFalsePositive",
            "TypeSpec false positive": "typespecFalsePositive",
            "TypeSpec rule / resolver issue": "ruleIssue",
            "TypeSpec platform / policy gap": "platformGap",
            "TypeSpec spec authoring": "specAuthoring",
            "TypeSpec Improvements": "typespecImprovements",
            "Needs investigation": "needsInvestigation",
          };
          const parentKey = parentToKey[currentParent];
          for (const [, ownerRepo, num] of label.matchAll(/https:\/\/github\.com\/([^/]+\/[^/]+)\/issues\/(\d+)/g)) {
            const issueKey = `${ownerRepo}#${num}`;
            const spec = ISSUE_CATALOG[issueKey];
            if (spec && parentKey && !spec.allowedCategories.includes(parentKey)) {
              errors.push(
                `## One-sided cases sub-row '${label}' places '${issueKey}' (${spec.type}) under '${currentParent}', but registry/issue-catalog.json requires ${JSON.stringify(spec.allowedCategories)}.`,
              );
            }
          }
        }
      }
      for (const [parentName, sums] of subSums.entries()) {
        const expected = oneSidedByParent.get(parentName);
        if (expected && (sums.sw !== expected.sw || sums.ts !== expected.ts)) {
          errors.push(
            `## One-sided cases '${parentName}' sub-rows sum to (${sums.sw}, ${sums.ts}) != parent (${expected.sw}, ${expected.ts}).`,
          );
        }
      }
    }
  }

  // 6. Check Why diagnostic counts differ table (exact 7 rows, exact order, '-' in inapplicable cells, linked counts)
  let rawSw = null;
  let rawTs = null;
  if (byHeading["Why diagnostic counts differ"]) {
    const table = parseFirstTable(byHeading["Why diagnostic counts differ"]);
    if (!table) {
      errors.push("## Why diagnostic counts differ is missing its comparison table.");
    } else {
      const expectedHeaders = ["Comparison", "Swagger", "TypeSpec", "Explanation"];
      if (JSON.stringify(table.headers) !== JSON.stringify(expectedHeaders)) {
        errors.push(
          `## Why diagnostic counts differ headers must be ${JSON.stringify(expectedHeaders)}, found ${JSON.stringify(table.headers)}`,
        );
      }
      const actualRowNames = table.rows.map((r) => (r[0] ?? "").replace(/[*`]/g, "").trim());
      if (JSON.stringify(actualRowNames) !== JSON.stringify(REQUIRED_COMPARISON_ROWS)) {
        errors.push(
          `## Why diagnostic counts differ rows must be exactly ${JSON.stringify(REQUIRED_COMPARISON_ROWS)}, found ${JSON.stringify(actualRowNames)}`,
        );
      } else {
        const rowByName = Object.fromEntries(table.rows.map((r) => [r[0].replace(/[*`]/g, "").trim(), r]));

        // Check '-' in inapplicable cells
        if ((rowByName["Swagger False positives"][2] ?? "").trim() !== "-") {
          errors.push("Swagger False positives TypeSpec column must be '-'.");
        }
        if ((rowByName["TypeSpec False Positives"][1] ?? "").trim() !== "-") {
          errors.push("TypeSpec False Positives Swagger column must be '-'.");
        }
        if ((rowByName["TypeSpec Improvements"][1] ?? "").trim() !== "-") {
          errors.push("TypeSpec Improvements Swagger column must be '-'.");
        }

        // Check every non-zero or N/A cell is linked; version-caused rows (#5875) must mention "version"
        for (const row of table.rows) {
          if (/issues\/5875\b/.test(row[3] ?? "") && !/\bversion/i.test(row[3] ?? "")) {
            errors.push(`## Why diagnostic counts differ row '${row[0]}' cites #5875 without explicitly mentioning 'version'.`);
          }
          for (const colIdx of [1, 2]) {
            const parsed = parseCountCell(row[colIdx] ?? "");
            if (!parsed) {
              errors.push(`## Why diagnostic counts differ row '${row[0]}' col ${colIdx} has unparseable value '${row[colIdx]}'.`);
            } else if ((parsed.kind === "na" || (parsed.kind === "number" && parsed.value > 0)) && !parsed.linked) {
              errors.push(
                `## Why diagnostic counts differ row '${row[0]}' value '${row[colIdx]}' must be linked to its explanation.`,
              );
            }
          }
        }

        const eqSwParsed = parseCountCell(rowByName["Equivalent cases"][1]);
        const eqTsParsed = parseCountCell(rowByName["Equivalent cases"][2]);
        const swFpVal = parseCountCell(rowByName["Swagger False positives"][1])?.value ?? null;
        const tsFpVal = parseCountCell(rowByName["TypeSpec False Positives"][2])?.value ?? null;
        const swFuncVal = parseCountCell(rowByName["Functional issues"][1])?.value ?? null;
        const tsFuncVal = parseCountCell(rowByName["Functional issues"][2])?.value ?? null;
        const tsImpVal = parseCountCell(rowByName["TypeSpec Improvements"][2])?.value ?? null;
        const grpSw = parseCountCell(rowByName["Grouped cases (all observations)"][1])?.value ?? null;
        const grpTs = parseCountCell(rowByName["Grouped cases (all observations)"][2])?.value ?? null;
        rawSw = parseCountCell(rowByName["Raw diagnostics"][1])?.value ?? null;
        rawTs = parseCountCell(rowByName["Raw diagnostics"][2])?.value ?? null;

        if (eqSwParsed?.kind !== "number" || eqTsParsed?.kind !== "number") {
          errors.push("## Why diagnostic counts differ 'Equivalent cases' must be numeric (not N/A).");
        } else if (eqSwParsed.value !== eqTsParsed.value) {
          errors.push(`Equivalent cases must match across columns (${eqSwParsed.value} vs ${eqTsParsed.value}).`);
        }

        if (
          eqSwParsed?.kind === "number" &&
          swFpVal !== null &&
          swFuncVal !== null &&
          grpSw !== null &&
          eqSwParsed.value + swFpVal + swFuncVal !== grpSw
        ) {
          errors.push(
            `Swagger comparison rows must sum to Grouped Swagger (${grpSw}): Equivalent (${eqSwParsed.value}) + Swagger FP (${swFpVal}) + Functional (${swFuncVal}) = ${eqSwParsed.value + swFpVal + swFuncVal}.`,
          );
        }
        if (
          eqTsParsed?.kind === "number" &&
          tsFpVal !== null &&
          tsFuncVal !== null &&
          tsImpVal !== null &&
          grpTs !== null &&
          eqTsParsed.value + tsFpVal + tsFuncVal + tsImpVal !== grpTs
        ) {
          errors.push(
            `TypeSpec comparison rows must sum to Grouped TypeSpec (${grpTs}): Equivalent (${eqTsParsed.value}) + TypeSpec FP (${tsFpVal}) + Functional (${tsFuncVal}) + Improvements (${tsImpVal}) = ${eqTsParsed.value + tsFpVal + tsFuncVal + tsImpVal}.`,
          );
        }
        // Cross-table alignment between Table 2 (Why) and Table 3 (One-sided)
        if (oneSidedByParent.size === REQUIRED_DISPOSITIONS.length) {
          const osSwFp = oneSidedByParent.get("Swagger false positive").sw;
          const osTsFp = oneSidedByParent.get("TypeSpec false positive").ts;
          const osSwFunc =
            oneSidedByParent.get("TypeSpec rule / resolver issue").sw +
            oneSidedByParent.get("TypeSpec platform / policy gap").sw +
            oneSidedByParent.get("TypeSpec spec authoring").sw;
          const osTsFunc =
            oneSidedByParent.get("TypeSpec rule / resolver issue").ts +
            oneSidedByParent.get("TypeSpec platform / policy gap").ts +
            oneSidedByParent.get("TypeSpec spec authoring").ts;
          const osTsImp = oneSidedByParent.get("TypeSpec Improvements").ts;
          if (swFpVal !== osSwFp) {
            errors.push(`Why table Swagger FP (${swFpVal}) != One-sided Swagger false positive (${osSwFp}).`);
          }
          if (tsFpVal !== osTsFp) {
            errors.push(`Why table TypeSpec FP (${tsFpVal}) != One-sided TypeSpec false positive (${osTsFp}).`);
          }
          if (swFuncVal !== osSwFunc) {
            errors.push(`Why table Swagger Functional issues (${swFuncVal}) != One-sided rule+platform+authoring Swagger (${osSwFunc}).`);
          }
          if (tsFuncVal !== osTsFunc) {
            errors.push(`Why table TypeSpec Functional issues (${tsFuncVal}) != One-sided rule+platform+authoring TypeSpec (${osTsFunc}).`);
          }
          if (tsImpVal !== osTsImp) {
            errors.push(`Why table TypeSpec Improvements (${tsImpVal}) != One-sided TypeSpec Improvements (${osTsImp}).`);
          }
        }

        if (introShared !== null && dispSwTotal !== null && grpSw !== null && grpSw !== introShared + dispSwTotal) {
          errors.push(
            `Grouped Swagger cases (${grpSw}) != shared (${introShared}) + Swagger-only (${dispSwTotal}).`,
          );
        }
        if (introShared !== null && dispTsTotal !== null && grpTs !== null && grpTs !== introShared + dispTsTotal) {
          errors.push(
            `Grouped TypeSpec cases (${grpTs}) != shared (${introShared}) + TypeSpec-only (${dispTsTotal}).`,
          );
        }
        if (covSwValid !== null && grpSw !== null && swFpVal !== null && covSwValid !== grpSw - swFpVal) {
          errors.push(
            `Coverage Swagger valid (${covSwValid}) != Grouped Swagger (${grpSw}) - Swagger FP (${swFpVal}).`,
          );
        }
        if (covTsValid !== null && grpTs !== null && tsFpVal !== null && covTsValid !== grpTs - tsFpVal) {
          errors.push(
            `Coverage TypeSpec valid (${covTsValid}) != Grouped TypeSpec (${grpTs}) - TypeSpec FP (${tsFpVal}).`,
          );
        }
        if (covImpacted !== null && grpTs !== null && grpTs > 0 && covImpacted <= 0) {
          errors.push(`Coverage TypeSpec impacted projects (${covImpacted}) must be > 0 when Grouped TypeSpec (${grpTs}) > 0.`);
        }
        if (covSpecFiles !== null && grpTs !== null) {
          if (grpTs > 0 && covSpecFiles <= 0) {
            errors.push(`Coverage TypeSpec spec files (${covSpecFiles}) must be > 0 when Grouped TypeSpec (${grpTs}) > 0.`);
          }
          if (grpTs === 0 && covSpecFiles !== 0) {
            errors.push(`Coverage TypeSpec spec files (${covSpecFiles}) must be 0 when Grouped TypeSpec is 0 (count impacted files, not all referenced files).`);
          }
        }
        if (
          covPct !== null &&
          covSwValid !== null &&
          covSwValid > 0 &&
          covTsValid !== null
        ) {
          const expectedPct = Math.round((covTsValid / covSwValid) * 1000) / 10;
          if (Math.abs(covPct - expectedPct) > 0.11) {
            errors.push(
              `Coverage Percentage (${covPct}%) != TypeSpec valid (${covTsValid}) / Swagger valid (${covSwValid}) = ${expectedPct}%.`,
            );
          }
        }
      }
    }
  }

  // 7. Check Function-level coverage table
  if (byHeading["Function-level coverage"]) {
    const table = parseFirstTable(byHeading["Function-level coverage"]);
    if (!table) {
      errors.push("## Function-level coverage is missing its mapping table.");
    } else {
      const expectedHeaders = ["Swagger behavior", "TypeSpec outcome and limit"];
      if (JSON.stringify(table.headers) !== JSON.stringify(expectedHeaders)) {
        errors.push(
          `## Function-level coverage headers must be ${JSON.stringify(expectedHeaders)}, found ${JSON.stringify(table.headers)}`,
        );
      }
      if (table.rows.length === 0) {
        errors.push("## Function-level coverage table must contain at least one row.");
      }
    }
  }

  // 8. Check Notes bullets & raw difference math
  if (byHeading["Notes"]) {
    const notesText = byHeading["Notes"].join("\n");
    for (const reqBullet of [
      "Count basis",
      "TypeSpec impact and files",
      "Percentage",
      "Difference",
      "Raw difference",
      "Population scope",
      "Revisions and run policy",
      "Evidence",
    ]) {
      if (!new RegExp(`^-\\s+\\*\\*${reqBullet}:\\*\\*`, "m").test(notesText)) {
        errors.push(`## Notes is missing required bullet '- **${reqBullet}:**'.`);
      }
    }
    const rawDiffLine = byHeading["Notes"].find((l) => /^-\s+\*\*Raw difference:\*\*/.test(l.trim()));
    if (rawDiffLine && rawSw !== null && rawTs !== null) {
      const diffMatch = rawDiffLine.match(/([\d,]+)\s*[−-]\s*([\d,]+)\s*=\s*([+−-]?[\d,]+)/);
      if (!diffMatch) {
        errors.push(`## Notes Raw difference must include '<R_s> - <R_t> = <diff>', found '${rawDiffLine}'.`);
      } else {
        const a = parseNumericToken(diffMatch[1]);
        const b = parseNumericToken(diffMatch[2]);
        const dStr = diffMatch[3].replace("−", "-").replace(/,/g, "");
        const d = Number(dStr);
        if (a !== rawSw || b !== rawTs || d !== rawSw - rawTs) {
          errors.push(
            `## Notes Raw difference math mismatch: expected ${rawSw} - ${rawTs} = ${rawSw - rawTs}, found '${diffMatch[0]}'.`,
          );
        }
      }
    }
  }

  // 9. Check no internal implementation jargon and no prior-run / defensive commentary in migration.md
  for (const re of FORBIDDEN_JARGON) {
    if (re.test(migrationMarkdown)) {
      errors.push(`migration.md contains internal implementation jargon matching ${re}; use plain English.`);
    }
  }
  for (const re of FORBIDDEN_HISTORY_PHRASES) {
    if (re.test(migrationMarkdown)) {
      errors.push(
        `migration.md contains prior-run or defensive cross-row wording matching ${re}; keep every report an idempotent snapshot of the current run only.`,
      );
    }
  }

  // 10. Check no bare unlinked GitHub issue numbers like `#6395` in migration.md
  const textWithoutLinks = stripMarkdownLinks(migrationMarkdown);
  for (const m of textWithoutLinks.matchAll(/(?:^|[\s(`"'(,])(#\d{3,6})\b/g)) {
    errors.push(`migration.md contains unlinked issue reference '${m[1]}'; use a clickable [owner/repo${m[1]}](https://...) link.`);
  }

  // 11. Check local-only filesystem paths
  const localPathRe = /(?:^|[\s(`"'])(?:[A-Za-z]:\\|file:\/\/\/[A-Za-z]:)/m;
  if (localPathRe.test(migrationMarkdown)) {
    errors.push("migration.md contains a local-only filesystem path.");
  }

  // 12. Check cases.md anchors and relative links
  if (casesMarkdown !== undefined) {
    if (localPathRe.test(casesMarkdown)) {
      errors.push("cases.md contains a local-only filesystem path.");
    }
    const anchors = new Set();
    for (const line of casesMarkdown.split(/\r?\n/)) {
      const m = line.match(/^#{1,6}\s+(.+)$/);
      if (m) anchors.add(slugifyHeading(m[1]));
    }
    for (const [, anchor] of migrationMarkdown.matchAll(/\(cases\.md#([^)]+)\)/g)) {
      if (!anchors.has(anchor)) {
        errors.push(`Link '(cases.md#${anchor})' in migration.md does not match any heading in cases.md.`);
      }
    }
  }

  if (options.baseDir) {
    for (const [, href] of migrationMarkdown.matchAll(/\]\(([^)]+)\)/g)) {
      if (/^https?:\/\//i.test(href) || href.startsWith("#")) continue;
      const [relPath, frag] = href.split("#");
      const fullPath = path.resolve(options.baseDir, relPath);
      if (!fs.existsSync(fullPath)) {
        errors.push(`Relative link '${href}' does not resolve to an existing file (${fullPath}).`);
      } else if (frag && fullPath.endsWith(".md")) {
        const targetMd = fs.readFileSync(fullPath, "utf8");
        const targetAnchors = new Set();
        for (const line of targetMd.split(/\r?\n/)) {
          const m = line.match(/^#{1,6}\s+(.+)$/);
          if (m) targetAnchors.add(slugifyHeading(m[1]));
        }
        if (!targetAnchors.has(frag)) {
          errors.push(`Relative link '${href}' anchor '#${frag}' not found in ${relPath}.`);
        }
      }
    }
  }

  // 13. Check data.json validity and zero drift when provided
  if (options.dataJson !== undefined) {
    if (localPathRe.test(JSON.stringify(options.dataJson))) {
      errors.push("data.json contains a local-only filesystem path.");
    }
    const dataCheck = validateReportData(options.dataJson);
    if (!dataCheck.ok) {
      for (const err of dataCheck.errors) errors.push(`data.json: ${err}`);
    } else {
      const rendered = renderMigrationReport(options.dataJson);
      if (normalizeEol(rendered) !== normalizeEol(migrationMarkdown)) {
        errors.push("migration.md has drifted from data.json; run render-report.mjs to regenerate.");
      }
    }
  }

  return { ok: errors.length === 0, errors };
}

const isMain = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isMain) {
  const args = process.argv.slice(2);
  const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..");

  if (args.includes("--all")) {
    const tasksDir = path.join(repoRoot, "migration-evidence", "tasks");
    const dirs = fs
      .readdirSync(tasksDir, { withFileTypes: true })
      .filter((d) => d.isDirectory())
      .map((d) => d.name)
      .sort();
    let failed = 0;
    for (const dir of dirs) {
      const dirPath = path.join(tasksDir, dir);
      const migFile = path.join(dirPath, "migration.md");
      const casesFile = path.join(dirPath, "cases.md");
      const dataFile = path.join(dirPath, "data.json");
      const migMd = fs.readFileSync(migFile, "utf8");
      const casesMd = fs.existsSync(casesFile) ? fs.readFileSync(casesFile, "utf8") : undefined;
      const dataJson = fs.existsSync(dataFile) ? JSON.parse(fs.readFileSync(dataFile, "utf8")) : undefined;
      const res = verifyMigrationReport(migMd, casesMd, { dataJson, baseDir: dirPath });
      if (!res.ok) {
        failed++;
        console.error(`FAILED: ${dir}`);
        for (const err of res.errors) console.error(`  - ${err}`);
      } else {
        console.log(`PASSED: ${dir}`);
      }
    }
    if (failed > 0) {
      console.error(`\n${failed} / ${dirs.length} reports failed verification.`);
      process.exit(2);
    }
    console.log(`\nAll ${dirs.length} published reports PASSED verification.`);
  } else {
    const migrationFile = args[0];
    if (!migrationFile) {
      console.error("Usage: node tools/report-verifier/verify-report.mjs <migration.md> [cases.md] | --all");
      process.exit(1);
    }
    const dirPath = path.dirname(path.resolve(migrationFile));
    const casesFile = args[1] ?? path.join(dirPath, "cases.md");
    const dataFile = path.join(dirPath, "data.json");
    const migrationMd = fs.readFileSync(migrationFile, "utf8");
    const casesMd = fs.existsSync(casesFile) ? fs.readFileSync(casesFile, "utf8") : undefined;
    const dataJson = fs.existsSync(dataFile) ? JSON.parse(fs.readFileSync(dataFile, "utf8")) : undefined;
    const result = verifyMigrationReport(migrationMd, casesMd, { dataJson, baseDir: dirPath });
    if (!result.ok) {
      console.error("Format conformance check FAILED:");
      for (const err of result.errors) console.error(`  - ${err}`);
      process.exit(2);
    }
    console.log(`Format conformance check PASSED: ${migrationFile}`);
  }
}
