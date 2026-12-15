import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const REQUIRED_H2 = [
  "Scope",
  "Coverage",
  "Why diagnostic counts differ",
  "One-sided cases",
  "Function-level coverage",
  "Run settings and evidence",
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

function parseCountCell(cell) {
  const plain = cell.replace(/[*`]/g, "").trim();
  const linkMatch = plain.match(/^\[(\d+)\*?\]\([^)]+\)$/);
  if (linkMatch) return { value: Number(linkMatch[1]), linked: true };
  const numMatch = plain.match(/^(\d+)\*?$/);
  if (numMatch) return { value: Number(numMatch[1]), linked: false };
  return null;
}

export function verifyMigrationReport(migrationMarkdown, casesMarkdown) {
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

  // 3. Check One-sided cases table
  let dispSwTotal = null;
  let dispTsTotal = null;
  if (byHeading["One-sided cases"]) {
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
      const totalRow = table.rows.find((r) => /Total \(unique cases\)/i.test(r[0] ?? ""));
      if (!totalRow) {
        errors.push("## One-sided cases table is missing a '**Total (unique cases)**' row.");
      } else {
        dispSwTotal = parseCountCell(totalRow[1] ?? "")?.value ?? null;
        dispTsTotal = parseCountCell(totalRow[2] ?? "")?.value ?? null;
        if (dispSwTotal === null || dispTsTotal === null) {
          errors.push("## One-sided cases total row counts must be numeric.");
        }
      }
      for (const row of table.rows) {
        if (/Total/i.test(row[0] ?? "")) continue;
        for (const colIdx of [1, 2]) {
          const parsed = parseCountCell(row[colIdx] ?? "");
          if (!parsed) {
            errors.push(`## One-sided cases row '${row[0]}' has unparseable count '${row[colIdx]}'.`);
          } else if (parsed.value > 0 && !parsed.linked) {
            errors.push(
              `## One-sided cases row '${row[0]}' has nonzero count ${parsed.value} without a cases.md link.`,
            );
          }
        }
      }
    }
  }

  // 4. Check Coverage table
  let covSwTotal = null;
  let covTsTotal = null;
  if (byHeading["Coverage"]) {
    const table = parseFirstTable(byHeading["Coverage"]);
    if (!table) {
      errors.push("## Coverage is missing its diagnostics table.");
    } else {
      if (table.headers[0] !== "Evidence" || table.headers[table.headers.length - 1] !== "Total") {
        errors.push(
          `## Coverage table must start with 'Evidence' and end with 'Total', found ${JSON.stringify(table.headers)}`,
        );
      }
      const swRow = table.rows.find((r) => r[0] === "Swagger");
      const tsRow = table.rows.find((r) => r[0] === "TypeSpec");
      if (!swRow || !tsRow) {
        errors.push("## Coverage table must contain 'Swagger' and 'TypeSpec' rows.");
      } else {
        covSwTotal = parseCountCell(swRow[swRow.length - 1] ?? "")?.value ?? null;
        covTsTotal = parseCountCell(tsRow[tsRow.length - 1] ?? "")?.value ?? null;
      }
    }
  }

  // 5. Check Why diagnostic counts differ table & reconciliation math
  if (byHeading["Why diagnostic counts differ"]) {
    const table = parseFirstTable(byHeading["Why diagnostic counts differ"]);
    if (!table) {
      errors.push("## Why diagnostic counts differ is missing its reconciliation table.");
    } else {
      const expectedHeaders = ["Comparison", "Swagger", "TypeSpec", "Explanation"];
      if (JSON.stringify(table.headers) !== JSON.stringify(expectedHeaders)) {
        errors.push(
          `## Why diagnostic counts differ headers must be ${JSON.stringify(expectedHeaders)}, found ${JSON.stringify(table.headers)}`,
        );
      }
      const findRow = (re) => table.rows.find((r) => re.test(r[0] ?? ""));
      const rawRow = findRow(/^Raw diagnostics$/i);
      const sharedRow = findRow(/Shared case keys/i);
      const swOnlyRow = findRow(/Swagger-only cases/i);
      const tsOnlyRow = findRow(/TypeSpec-only cases/i);
      const groupedRow = findRow(/^Total grouped cases$/i);
      const diffRow = findRow(/^Raw difference$/i);
      for (const [label, row] of [
        ["Raw diagnostics", rawRow],
        ["Shared case keys", sharedRow],
        ["Swagger-only cases", swOnlyRow],
        ["TypeSpec-only cases", tsOnlyRow],
        ["Total grouped cases", groupedRow],
        ["Raw difference", diffRow],
      ]) {
        if (!row) errors.push(`## Why diagnostic counts differ is missing required row '${label}'.`);
      }

      if (rawRow && sharedRow && swOnlyRow && tsOnlyRow && groupedRow && diffRow) {
        const rawSw = parseCountCell(rawRow[1])?.value;
        const rawTs = parseCountCell(rawRow[2])?.value;
        const sharedSw = parseCountCell(sharedRow[1])?.value;
        const sharedTs = parseCountCell(sharedRow[2])?.value;
        const soSw = parseCountCell(swOnlyRow[1])?.value;
        const soTs = parseCountCell(swOnlyRow[2])?.value;
        const toSw = parseCountCell(tsOnlyRow[1])?.value;
        const toTs = parseCountCell(tsOnlyRow[2])?.value;
        const grpSw = parseCountCell(groupedRow[1])?.value;
        const grpTs = parseCountCell(groupedRow[2])?.value;

        if (covSwTotal !== null && rawSw !== covSwTotal) {
          errors.push(`Raw Swagger count (${rawSw}) does not match Coverage Total (${covSwTotal}).`);
        }
        if (covTsTotal !== null && rawTs !== covTsTotal) {
          errors.push(`Raw TypeSpec count (${rawTs}) does not match Coverage Total (${covTsTotal}).`);
        }
        if (sharedSw !== sharedTs) {
          errors.push(`Shared case keys must match across columns (${sharedSw} vs ${sharedTs}).`);
        }
        if (soTs !== 0) errors.push(`Swagger-only cases TypeSpec column must be 0, found ${soTs}.`);
        if (toSw !== 0) errors.push(`TypeSpec-only cases Swagger column must be 0, found ${toSw}.`);
        if (dispSwTotal !== null && soSw !== dispSwTotal) {
          errors.push(`Swagger-only cases (${soSw}) != One-sided cases total (${dispSwTotal}).`);
        }
        if (dispTsTotal !== null && toTs !== dispTsTotal) {
          errors.push(`TypeSpec-only cases (${toTs}) != One-sided cases total (${dispTsTotal}).`);
        }
        if (grpSw !== sharedSw + soSw) {
          errors.push(`Total grouped Swagger (${grpSw}) != shared (${sharedSw}) + Swagger-only (${soSw}).`);
        }
        if (grpTs !== sharedTs + toTs) {
          errors.push(`Total grouped TypeSpec (${grpTs}) != shared (${sharedTs}) + TypeSpec-only (${toTs}).`);
        }
        const expectedDiff = rawSw - rawTs;
        const diffMatch = (diffRow[3] ?? "").match(/(\d+)\s*[−-]\s*(\d+)\s*=\s*([+−-]?\d+)/);
        if (!diffMatch) {
          errors.push(`Raw difference row must include '<R_s> − <R_t> = <diff>', found '${diffRow[3]}'.`);
        } else {
          const parsedDiff = Number(diffMatch[3].replace("−", "-"));
          if (Number(diffMatch[1]) !== rawSw || Number(diffMatch[2]) !== rawTs || parsedDiff !== expectedDiff) {
            errors.push(
              `Raw difference math mismatch: expected ${rawSw} − ${rawTs} = ${expectedDiff}, found '${diffMatch[0]}'.`,
            );
          }
        }
      }
    }
  }

  // 6. Check Function-level coverage table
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
    }
  }

  // 7. Check local-only filesystem paths
  const localPathRe = /(?:^|[\s(`"'])(?:[A-Za-z]:\\|file:\/\/\/[A-Za-z]:)/m;
  if (localPathRe.test(migrationMarkdown)) {
    errors.push("migration.md contains a local-only filesystem path.");
  }

  // 8. Check cases.md anchors if provided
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

  return { ok: errors.length === 0, errors };
}

const isMain = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isMain) {
  const migrationFile = process.argv[2];
  if (!migrationFile) {
    console.error("Usage: node tools/report-verifier/verify-report.mjs <migration.md> [cases.md]");
    process.exit(1);
  }
  const casesFile = process.argv[3] ?? path.join(path.dirname(migrationFile), "cases.md");
  const migrationMd = fs.readFileSync(migrationFile, "utf8");
  const casesMd = fs.existsSync(casesFile) ? fs.readFileSync(casesFile, "utf8") : undefined;
  const result = verifyMigrationReport(migrationMd, casesMd);
  if (!result.ok) {
    console.error("Format conformance check FAILED:");
    for (const err of result.errors) console.error(`  - ${err}`);
    process.exit(2);
  }
  console.log(`Format conformance check PASSED: ${migrationFile}`);
}
