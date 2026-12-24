import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const REPO_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..");
const ISSUE_CATALOG_PATH = path.join(REPO_ROOT, "registry", "issue-catalog.json");
export const ISSUE_CATALOG = fs.existsSync(ISSUE_CATALOG_PATH)
  ? JSON.parse(fs.readFileSync(ISSUE_CATALOG_PATH, "utf8")).issues
  : {};

export const CANONICAL_DISPOSITIONS = [
  { key: "swaggerFalsePositive", label: "**Swagger false positive**" },
  { key: "typespecFalsePositive", label: "**TypeSpec false positive**" },
  { key: "ruleIssue", label: "**TypeSpec rule / resolver issue**" },
  { key: "platformGap", label: "**TypeSpec platform / policy gap**" },
  {
    key: "specAuthoring",
    label:
      "**TypeSpec spec authoring** ([Azure/typespec-azure#6300](https://github.com/Azure/typespec-azure/issues/6300))",
  },
  { key: "typespecImprovements", label: "**TypeSpec Improvements**" },
  { key: "needsInvestigation", label: "**Needs investigation**" },
];

export function formatNumber(value) {
  if (typeof value !== "number" || !Number.isFinite(value)) return String(value);
  return Math.abs(value) >= 1000 ? value.toLocaleString("en-US") : String(value);
}

export function formatPercent(numerator, denominator) {
  if (!denominator || denominator <= 0) return null;
  const pct = (numerator / denominator) * 100;
  const rounded = Math.round(pct * 10) / 10;
  if (Number.isInteger(rounded)) {
    return `${rounded >= 1000 ? rounded.toLocaleString("en-US") : rounded}%`;
  }
  const [intPart, decPart] = rounded.toFixed(1).split(".");
  const intNum = Number(intPart);
  return `${intNum >= 1000 ? intNum.toLocaleString("en-US") : intPart}.${decPart}%`;
}

function formatSignedDiff(diff) {
  if (diff > 0) return `+${formatNumber(diff)}`;
  if (diff < 0) return `-${formatNumber(Math.abs(diff))}`;
  return "0";
}

function renderCellLink(text, link) {
  if (!link) return text;
  return `[${text}](${link})`;
}

function renderCoverageCell(cell) {
  if (!cell || cell.value === null || cell.value === undefined) {
    return renderCellLink("N/A", cell?.link ?? "#notes");
  }
  const formatted = typeof cell.value === "number" ? formatNumber(cell.value) : String(cell.value);
  return renderCellLink(formatted, cell.link ?? "#notes");
}

function renderComparisonValue(value, { qualifier, link, caseEvidenceFile } = {}) {
  if (value === "-") return "-";
  if (value === null || value === undefined) {
    return renderCellLink("N/A", link ?? "#notes");
  }
  if (value === 0) return "0";
  const base = typeof value === "number" ? formatNumber(value) : String(value);
  const text = qualifier ? `${base} (${qualifier})` : base;
  const resolvedLink = link ?? caseEvidenceFile ?? "#notes";
  return renderCellLink(text, resolvedLink);
}

function renderOneSidedCount(count, anchor, caseEvidenceFile, bold = false) {
  if (!count) return "0";
  const num = formatNumber(count);
  const target = anchor ? `${caseEvidenceFile}#${anchor}` : caseEvidenceFile;
  const linked = `[${num}](${target})`;
  return bold ? `**${linked}**` : linked;
}

function formatIssueList(issues) {
  if (!issues || issues.length === 0) return "";
  const links = issues.map((item) => `[${item.label}](${item.url})`).join(", ");
  return ` (${links})`;
}

export function validateReportData(data) {
  const errors = [];
  if (!data || typeof data !== "object") {
    return { ok: false, errors: ["data.json must be a JSON object."] };
  }
  if (data.schemaVersion !== 1) {
    errors.push(`Expected schemaVersion 1, found ${JSON.stringify(data.schemaVersion)}.`);
  }
  if (!data.rule || typeof data.rule !== "string") {
    errors.push("Missing required string field 'rule'.");
  }
  if (!data.scope?.swaggerRules?.length) {
    errors.push("scope.swaggerRules must be a non-empty array.");
  } else {
    for (const r of data.scope.swaggerRules) {
      if (!r.name || !r.docUrl) {
        errors.push(`Swagger rule entry must include 'name' and 'docUrl': ${JSON.stringify(r)}`);
      }
    }
  }
  if (!data.scope?.typespecRule?.name || !data.scope?.typespecRule?.docUrl) {
    errors.push("scope.typespecRule must include 'name' and 'docUrl'.");
  }
  if (
    data.scope?.implementationPr?.url &&
    !/\/(?:pull\/\d+|commit\/[0-9a-f]{7,40})/.test(data.scope.implementationPr.url)
  ) {
    errors.push(
      `scope.implementationPr must link to a PR (/pull/N) or initial import commit (/commit/SHA), found: ${data.scope.implementationPr.url}`,
    );
  }
  if (data.scope?.followUpFixPrs !== undefined) {
    if (!Array.isArray(data.scope.followUpFixPrs)) {
      errors.push("scope.followUpFixPrs must be an array when provided.");
    } else {
      for (const pr of data.scope.followUpFixPrs) {
        if (!pr?.label || !pr?.url || !/\/pull\/\d+/.test(pr.url)) {
          errors.push(`scope.followUpFixPrs entry must have 'label' and a PR 'url' (/pull/N): ${JSON.stringify(pr)}`);
        }
      }
    }
  }
  if (data.scope?.enablementPr?.url && !/\/pull\/\d+/.test(data.scope.enablementPr.url)) {
    errors.push(`scope.enablementPr must link to a PR (/pull/N), found: ${data.scope.enablementPr.url}`);
  }
  if (!data.population?.groupingKey) {
    errors.push("population.groupingKey is required.");
  }
  for (const field of ["rawSwagger", "rawTypespec", "sharedKeys", "swaggerOnly", "typespecOnly"]) {
    if (typeof data.counts?.[field] !== "number" || data.counts[field] < 0) {
      errors.push(`counts.${field} must be a non-negative number.`);
    }
  }
  const catMap = new Map((data.oneSided?.categories ?? []).map((c) => [c.key, c]));
  for (const canonical of CANONICAL_DISPOSITIONS) {
    if (!catMap.has(canonical.key)) {
      errors.push(`oneSided.categories is missing canonical key '${canonical.key}'.`);
    }
  }
  let sumSw = 0;
  let sumTs = 0;
  for (const cat of data.oneSided?.categories ?? []) {
    sumSw += cat.swagger ?? 0;
    sumTs += cat.typespec ?? 0;
    if (cat.key === "swaggerFalsePositive" && (cat.typespec ?? 0) !== 0) {
      errors.push(`oneSided category 'swaggerFalsePositive' must have typespec=0 (found ${cat.typespec}).`);
    }
    if (cat.key === "typespecFalsePositive" && (cat.swagger ?? 0) !== 0) {
      errors.push(`oneSided category 'typespecFalsePositive' must have swagger=0 (found ${cat.swagger}).`);
    }
    if (cat.key === "typespecImprovements" && (cat.swagger ?? 0) !== 0) {
      errors.push(
        `oneSided category 'typespecImprovements' must have swagger=0 (found ${cat.swagger}); place Swagger-only version/policy differences under 'platformGap' so comparison columns sum cleanly.`,
      );
    }
    if (cat.swagger > 0 && !cat.swaggerAnchor) {
      errors.push(`oneSided category '${cat.key}' has swagger=${cat.swagger} without swaggerAnchor.`);
    }
    if (cat.typespec > 0 && !cat.typespecAnchor) {
      errors.push(`oneSided category '${cat.key}' has typespec=${cat.typespec} without typespecAnchor.`);
    }
    if ((cat.subrows ?? []).length > 0) {
      const subSw = cat.subrows.reduce((a, b) => a + (b.swagger ?? 0), 0);
      const subTs = cat.subrows.reduce((a, b) => a + (b.typespec ?? 0), 0);
      if (subSw !== (cat.swagger ?? 0) || subTs !== (cat.typespec ?? 0)) {
        errors.push(
          `oneSided category '${cat.key}' subrows sum to (${subSw}, ${subTs}) != parent (${cat.swagger ?? 0}, ${cat.typespec ?? 0}).`,
        );
      }
    }
    for (const sub of cat.subrows ?? []) {
      if ((sub.swagger ?? 0) === 0 && (sub.typespec ?? 0) === 0) {
        errors.push(`oneSided category '${cat.key}' has zero-only subrow '${sub.label}'.`);
      }
      if (["typespecFalsePositive", "ruleIssue", "platformGap", "specAuthoring"].includes(cat.key)) {
        if (!sub.issues || sub.issues.length === 0) {
          errors.push(`Tracked category '${cat.key}' subrow '${sub.label}' must include at least one tracking issue link.`);
        } else {
          for (const iss of sub.issues) {
            const spec = ISSUE_CATALOG[iss.label];
            if (spec && !spec.allowedCategories.includes(cat.key)) {
              errors.push(
                `Issue '${iss.label}' (${spec.type}) is placed in '${cat.key}', but registry/issue-catalog.json requires one of ${JSON.stringify(spec.allowedCategories)}.`,
              );
            }
          }
        }
      }
    }
  }
  if (!data.oneSided?.allowCategoryOverlap) {
    if (typeof data.counts?.swaggerOnly === "number" && sumSw !== data.counts.swaggerOnly) {
      errors.push(`Sum of oneSided Swagger-only categories (${sumSw}) != counts.swaggerOnly (${data.counts.swaggerOnly}).`);
    }
    if (typeof data.counts?.typespecOnly === "number" && sumTs !== data.counts.typespecOnly) {
      errors.push(`Sum of oneSided TypeSpec-only categories (${sumTs}) != counts.typespecOnly (${data.counts.typespecOnly}).`);
    }
  }
  if (!data.functionCoverage?.length) {
    errors.push("functionCoverage must be a non-empty array.");
  }
  if (!data.notes?.countBasis || !data.notes?.impactAndFiles || !data.notes?.percentage || !data.notes?.difference) {
    errors.push("notes must include countBasis, impactAndFiles, percentage, and difference.");
  }
  if (
    typeof data.counts?.sharedKeys === "number" &&
    typeof data.counts?.swaggerOnly === "number" &&
    typeof data.counts?.typespecOnly === "number"
  ) {
    const groupedSw = data.counts.sharedKeys + data.counts.swaggerOnly;
    const groupedTs = data.counts.sharedKeys + data.counts.typespecOnly;
    const eqSw = data.comparison?.equivalent?.swagger;
    const eqTs = data.comparison?.equivalent?.typespec;
    const swFp = data.comparison?.swaggerFalsePositives?.swagger;
    const tsFp = data.comparison?.typespecFalsePositives?.typespec;
    const swFunc = data.comparison?.functionalIssues?.swagger;
    const tsFunc = data.comparison?.functionalIssues?.typespec;
    const tsImp = data.comparison?.typespecImprovements?.typespec;
    if (eqSw !== data.counts.sharedKeys || eqTs !== data.counts.sharedKeys) {
      errors.push(
        `comparison.equivalent (${eqSw}, ${eqTs}) must both equal counts.sharedKeys (${data.counts.sharedKeys}).`,
      );
    }
    if (typeof swFp !== "number" || swFp < 0) {
      errors.push(`comparison.swaggerFalsePositives.swagger must be a non-negative number, found ${JSON.stringify(swFp)}.`);
    }
    if (typeof tsFp !== "number" || tsFp < 0) {
      errors.push(`comparison.typespecFalsePositives.typespec must be a non-negative number, found ${JSON.stringify(tsFp)}.`);
    }
    if (typeof swFunc === "number" && typeof swFp === "number" && eqSw + swFp + swFunc !== groupedSw) {
      errors.push(
        `Comparison Swagger column must sum to Grouped Swagger (${groupedSw}): Equivalent (${eqSw}) + Swagger FP (${swFp}) + Functional (${swFunc}) = ${eqSw + swFp + swFunc}.`,
      );
    }
    if (
      typeof tsFunc === "number" &&
      typeof tsFp === "number" &&
      typeof tsImp === "number" &&
      eqTs + tsFp + tsFunc + tsImp !== groupedTs
    ) {
      errors.push(
        `Comparison TypeSpec column must sum to Grouped TypeSpec (${groupedTs}): Equivalent (${eqTs}) + TypeSpec FP (${tsFp}) + Functional (${tsFunc}) + Improvements (${tsImp}) = ${eqTs + tsFp + tsFunc + tsImp}.`,
      );
    }
    // Cross-table 1-to-1 alignment between Why diagnostic counts differ and One-sided cases
    const osSwFp = catMap.get("swaggerFalsePositive")?.swagger ?? 0;
    const osTsFp = catMap.get("typespecFalsePositive")?.typespec ?? 0;
    const osSwFunc =
      (catMap.get("ruleIssue")?.swagger ?? 0) +
      (catMap.get("platformGap")?.swagger ?? 0) +
      (catMap.get("specAuthoring")?.swagger ?? 0);
    const osTsFunc =
      (catMap.get("ruleIssue")?.typespec ?? 0) +
      (catMap.get("platformGap")?.typespec ?? 0) +
      (catMap.get("specAuthoring")?.typespec ?? 0);
    const osTsImp = catMap.get("typespecImprovements")?.typespec ?? 0;
    if (swFp !== osSwFp) {
      errors.push(`Comparison Swagger FP (${swFp}) != One-sided Swagger false positive (${osSwFp}).`);
    }
    if (tsFp !== osTsFp) {
      errors.push(`Comparison TypeSpec FP (${tsFp}) != One-sided TypeSpec false positive (${osTsFp}).`);
    }
    if (swFunc !== osSwFunc) {
      errors.push(`Comparison Swagger Functional issues (${swFunc}) != One-sided rule+platform+authoring Swagger (${osSwFunc}).`);
    }
    if (tsFunc !== osTsFunc) {
      errors.push(`Comparison TypeSpec Functional issues (${tsFunc}) != One-sided rule+platform+authoring TypeSpec (${osTsFunc}).`);
    }
    if (tsImp !== osTsImp) {
      errors.push(`Comparison TypeSpec Improvements (${tsImp}) != One-sided TypeSpec Improvements (${osTsImp}).`);
    }
    if (typeof swFp === "number" && data.coverage?.swaggerValid?.value !== groupedSw - swFp) {
      errors.push(
        `coverage.swaggerValid.value (${data.coverage?.swaggerValid?.value}) must equal Grouped Swagger (${groupedSw}) - Swagger FP (${swFp}) = ${groupedSw - swFp}.`,
      );
    }
    if (typeof tsFp === "number" && data.coverage?.typespecValid?.value !== groupedTs - tsFp) {
      errors.push(
        `coverage.typespecValid.value (${data.coverage?.typespecValid?.value}) must equal Grouped TypeSpec (${groupedTs}) - TypeSpec FP (${tsFp}) = ${groupedTs - tsFp}.`,
      );
    }
    if (groupedTs > 0 && !(data.coverage?.impactedProjects?.value > 0)) {
      errors.push(
        `coverage.impactedProjects.value (${data.coverage?.impactedProjects?.value}) must be > 0 when Grouped TypeSpec (${groupedTs}) > 0.`,
      );
    }
    if (
      typeof data.population?.diagnosticSourceFiles === "number" &&
      data.coverage?.specFiles?.value !== data.population.diagnosticSourceFiles
    ) {
      errors.push(
        `coverage.specFiles.value (${data.coverage?.specFiles?.value}) must equal impacted TypeSpec files population.diagnosticSourceFiles (${data.population.diagnosticSourceFiles}), not total assessed/referenced files.`,
      );
    }
    if (typeof swFp === "number" && typeof tsFp === "number") {
      const swValid = groupedSw - swFp;
      const tsValid = groupedTs - tsFp;
      const expectedPct = formatPercent(tsValid, swValid);
      if (swValid > 0 && data.coverage?.percentage?.value !== expectedPct) {
        errors.push(
          `coverage.percentage.value (${data.coverage?.percentage?.value}) must equal TypeSpecValid/SwaggerValid (${tsValid}/${swValid}) = ${expectedPct}.`,
        );
      }
      if (swValid === 0 && data.coverage?.percentage?.value !== null) {
        errors.push(`coverage.percentage.value must be null (N/A) when swaggerValid is 0.`);
      }
    }
  }
  return { ok: errors.length === 0, errors };
}

export function renderMigrationReport(data) {
  const validation = validateReportData(data);
  if (!validation.ok) {
    throw new Error(`Invalid report data:\n  - ${validation.errors.join("\n  - ")}`);
  }

  const caseFile = data.caseEvidenceFile ?? "cases.md";
  const glossaryHref = `${data.glossaryPath ?? "../../../.github/skills/swagger-to-typespec-lint-migration/references/report-authoring/GUIDANCE.md"}#terminology`;

  const swaggerRulesText = data.scope.swaggerRules
    .map((r) => {
      const display = r.code ? `${r.name} / ${r.code}` : r.name;
      return `[\`${display}\`](${r.docUrl})`;
    })
    .join(", ");

  const typespecRuleText = `[\`${data.scope.typespecRule.name}\`](${data.scope.typespecRule.docUrl})`;
  const implPrText = data.scope.implementationPr
    ? `[${data.scope.implementationPr.label}](${data.scope.implementationPr.url})`
    : "";
  const followUpFixPrs = data.scope.followUpFixPrs ?? [];
  const followUpPrText = followUpFixPrs.map((pr) => `[${pr.label}](${pr.url})`).join(", ");
  const enablePrText = data.scope.enablementPr
    ? `[${data.scope.enablementPr.label}](${data.scope.enablementPr.url})`
    : "";

  const groupedSw = data.counts.sharedKeys + data.counts.swaggerOnly;
  const groupedTs = data.counts.sharedKeys + data.counts.typespecOnly;
  const rawDiff = data.counts.rawSwagger - data.counts.rawTypespec;

  const comp = data.comparison;
  const eqSw = renderComparisonValue(comp.equivalent.swagger, {
    qualifier: comp.equivalent.swaggerQualifier,
    link: comp.equivalent.swaggerLink ?? (comp.equivalent.swagger ? `${caseFile}#shared-cases` : "#notes"),
    caseEvidenceFile: caseFile,
  });
  const eqTs = renderComparisonValue(comp.equivalent.typespec, {
    qualifier: comp.equivalent.typespecQualifier,
    link: comp.equivalent.typespecLink ?? (comp.equivalent.typespec ? `${caseFile}#shared-cases` : "#notes"),
    caseEvidenceFile: caseFile,
  });
  const swFp = renderComparisonValue(comp.swaggerFalsePositives.swagger, {
    qualifier: comp.swaggerFalsePositives.qualifier,
    link: comp.swaggerFalsePositives.link ?? `${caseFile}#swagger-only-false-positives`,
    caseEvidenceFile: caseFile,
  });
  const tsFp = renderComparisonValue(comp.typespecFalsePositives.typespec, {
    qualifier: comp.typespecFalsePositives.qualifier,
    link: comp.typespecFalsePositives.link ?? "#one-sided-cases",
    caseEvidenceFile: caseFile,
  });
  const funcSw = renderComparisonValue(comp.functionalIssues.swagger, {
    qualifier: comp.functionalIssues.swaggerQualifier,
    link: comp.functionalIssues.swaggerLink ?? "#one-sided-cases",
    caseEvidenceFile: caseFile,
  });
  const funcTs = renderComparisonValue(comp.functionalIssues.typespec, {
    qualifier: comp.functionalIssues.typespecQualifier,
    link: comp.functionalIssues.typespecLink ?? "#one-sided-cases",
    caseEvidenceFile: caseFile,
  });
  const tsImp = renderComparisonValue(comp.typespecImprovements.typespec, {
    qualifier: comp.typespecImprovements.qualifier,
    link: comp.typespecImprovements.link ?? `${caseFile}#typespec-only-valid-findings`,
    caseEvidenceFile: caseFile,
  });
  const grpSwCell = renderComparisonValue(groupedSw, { link: caseFile, caseEvidenceFile: caseFile });
  const grpTsCell = renderComparisonValue(groupedTs, { link: caseFile, caseEvidenceFile: caseFile });
  const rawSwCell = renderComparisonValue(data.counts.rawSwagger, { link: "#notes", caseEvidenceFile: caseFile });
  const rawTsCell = renderComparisonValue(data.counts.rawTypespec, { link: "#notes", caseEvidenceFile: caseFile });

  const sharedIntro =
    data.counts.sharedKeys > 0
      ? `**[${formatNumber(data.counts.sharedKeys)}](${caseFile}#shared-cases)**`
      : "**0**";

  const catByKey = new Map(data.oneSided.categories.map((c) => [c.key, c]));
  const oneSidedRows = [];
  for (const canonical of CANONICAL_DISPOSITIONS) {
    const cat = catByKey.get(canonical.key);
    const swVal = renderOneSidedCount(cat.swagger ?? 0, cat.swaggerAnchor, caseFile, true);
    const tsVal = renderOneSidedCount(cat.typespec ?? 0, cat.typespecAnchor, caseFile, true);
    oneSidedRows.push(`| ${canonical.label} | ${swVal} | ${tsVal} |`);
    for (const sub of cat.subrows ?? []) {
      const subSw = renderOneSidedCount(sub.swagger ?? 0, sub.swaggerAnchor ?? cat.swaggerAnchor, caseFile, false);
      const subTs = renderOneSidedCount(sub.typespec ?? 0, sub.typespecAnchor ?? cat.typespecAnchor, caseFile, false);
      const issueSuffix = formatIssueList(sub.issues);
      oneSidedRows.push(`| &nbsp;&nbsp;↳ ${sub.label}${issueSuffix} | ${subSw} | ${subTs} |`);
    }
  }
  oneSidedRows.push(
    `| **Total (unique observed cases)** | **${formatNumber(data.counts.swaggerOnly)}** | **${formatNumber(data.counts.typespecOnly)}** |`,
  );

  const oneSidedFootnotes = [];
  if (data.oneSided.overlapNote) {
    oneSidedFootnotes.push(`*Overlap note:* ${data.oneSided.overlapNote}`);
  }
  if (data.oneSided.comparisonLimitNote) {
    oneSidedFootnotes.push(
      `*Comparison limit (overlapping, not additional cases):* ${data.oneSided.comparisonLimitNote}`,
    );
  }

  const funcRows = data.functionCoverage.map(
    (row) => `| ${row.behavior} | **${row.status}** — ${row.outcome} |`,
  );

  const notesLines = [
    `- **Count basis:** ${data.notes.countBasis}`,
    `- **TypeSpec impact and files:** ${data.notes.impactAndFiles}`,
  ];
  for (const extra of data.notes.extraBullets ?? []) {
    notesLines.push(`- **${extra.title}:** ${extra.text}`);
  }
  notesLines.push(`- **Percentage:** ${data.notes.percentage}`);
  notesLines.push(`- **Difference:** ${data.notes.difference}`);
  const rawEq = `Swagger minus TypeSpec: ${formatNumber(data.counts.rawSwagger)} - ${formatNumber(data.counts.rawTypespec)} = ${formatSignedDiff(rawDiff)} emitted warnings.`;
  notesLines.push(
    `- **Raw difference:** ${rawEq}${data.notes.rawDifferenceNote ? ` ${data.notes.rawDifferenceNote}` : ""}`,
  );
  notesLines.push(`- **Population scope:** ${data.notes.populationScope}`);

  const rev = data.notes.revisions;
  const revParts = [
    `Candidate [${rev.candidate.label}](${rev.candidate.url})`,
    `specs [${rev.specs.label}](${rev.specs.url})`,
  ];
  if (data.trackingIssue) {
    revParts.push(`tracking issue [${data.trackingIssue.label}](${data.trackingIssue.url})`);
  }
  notesLines.push(`- **Revisions and run policy:** ${revParts.join("; ")}. ${rev.policy}`);
  notesLines.push(
    `- **Evidence:** [Detailed cases](${caseFile}); [structured report data](data.json).${data.notes.evidence ? ` ${data.notes.evidence}` : ""}`,
  );

  const lines = [
    `# Migration report: \`${data.rule}\``,
    "",
    "## Scope",
    "",
    `*If any terminology in this report is unfamiliar, refer to the [shared glossary](${glossaryHref}) for definitions.*`,
    "",
    `- **Swagger rules:** ${swaggerRulesText}.`,
    `- **TypeSpec rule:** ${typespecRuleText}.`,
    implPrText ? `- **Implementation PR:** ${implPrText}` : "- **Implementation PR:**",
    ...(followUpPrText ? [`- **Follow-up Fix PR:** ${followUpPrText}`] : []),
    enablePrText ? `- **Enablement PR:** ${enablePrText}` : "- **Enablement PR:**",
    "",
    "## Coverage",
    "",
    "| Swagger valid grouped findings | TypeSpec valid grouped findings | Percentage | TypeSpec impacted projects | TypeSpec spec files |",
    "| ---: | ---: | ---: | ---: | ---: |",
    `| ${renderCoverageCell(data.coverage.swaggerValid)} | ${renderCoverageCell(data.coverage.typespecValid)} | ${renderCoverageCell(data.coverage.percentage)} | ${renderCoverageCell(data.coverage.impactedProjects)} | ${renderCoverageCell(data.coverage.specFiles)} |`,
    "",
    "## Why diagnostic counts differ",
    "",
    `Supporting observations below use grouped cases (keyed by ${data.population.groupingKey}) for all rows except Raw diagnostics, combining duplicate warnings at the same root target into one effective violation.`,
    "",
    "| Comparison | Swagger | TypeSpec | Explanation |",
    "| --- | ---: | ---: | --- |",
    `| Equivalent cases | ${eqSw} | ${eqTs} | ${comp.equivalent.explanation} |`,
    `| Swagger False positives | ${swFp} | - | ${comp.swaggerFalsePositives.explanation} |`,
    `| TypeSpec False Positives | - | ${tsFp} | ${comp.typespecFalsePositives.explanation} |`,
    `| Functional issues | ${funcSw} | ${funcTs} | ${comp.functionalIssues.explanation} |`,
    `| TypeSpec Improvements | - | ${tsImp} | ${comp.typespecImprovements.explanation} |`,
    `| Grouped cases (all observations) | ${grpSwCell} | ${grpTsCell} | ${comp.groupedExplanation} |`,
    `| Raw diagnostics | ${rawSwCell} | ${rawTsCell} | ${comp.rawExplanation} |`,
    "",
    `Matching grouped totals do not imply individual warnings pair one-to-one, and shared ${data.population.groupingKey} keys do not prove operation-level, path-level, or API-version-level equivalence.`,
    "",
    "## One-sided cases",
    "",
    `Grouping warnings by ${data.population.groupingKey} produces **${formatNumber(data.counts.swaggerOnly)} Swagger-only** and **${formatNumber(data.counts.typespecOnly)} TypeSpec-only** observed cases alongside ${sharedIntro} shared keys. These categories explain why warnings differ and are not validity totals.`,
    "",
    "| Disposition | Swagger-only | TypeSpec-only |",
    "| --- | ---: | ---: |",
    ...oneSidedRows,
  ];

  if (oneSidedFootnotes.length > 0) {
    lines.push("", ...oneSidedFootnotes);
  }

  lines.push(
    "",
    "## Function-level coverage",
    "",
    "| Swagger behavior | TypeSpec outcome and limit |",
    "| --- | --- |",
    ...funcRows,
    "",
    "## Notes",
    "",
    ...notesLines,
    "",
  );

  return lines.join("\n");
}

export function renderEvidenceIndex(entries) {
  const rows = entries.map(({ dir, data }) => {
    const ruleLink = `[\`${data.rule}\`](tasks/${dir}/migration.md)`;
    const tracking = data.trackingIssue
      ? `[${data.trackingIssue.label}](${data.trackingIssue.url})`
      : "-";
    const impl = data.scope.implementationPr
      ? `[${data.scope.implementationPr.label}](${data.scope.implementationPr.url})`
      : "-";
    const followUps = (data.scope.followUpFixPrs ?? [])
      .map((pr) => `[${pr.label}](${pr.url})`)
      .join(", ");
    const implCol = followUps ? `${impl}; fix: ${followUps}` : impl;
    const enable = data.scope.enablementPr
      ? `[${data.scope.enablementPr.label}](${data.scope.enablementPr.url})`
      : "-";
    const swValid =
      data.coverage.swaggerValid?.value === null || data.coverage.swaggerValid?.value === undefined
        ? "N/A"
        : formatNumber(data.coverage.swaggerValid.value);
    const tsValid =
      data.coverage.typespecValid?.value === null || data.coverage.typespecValid?.value === undefined
        ? "N/A"
        : formatNumber(data.coverage.typespecValid.value);
    const pct =
      data.coverage.percentage?.value === null || data.coverage.percentage?.value === undefined
        ? "N/A"
        : String(data.coverage.percentage.value);
    const impacted = formatNumber(data.coverage.impactedProjects?.value ?? 0);
    const specFiles = formatNumber(data.coverage.specFiles?.value ?? 0);
    const files = `[cases](tasks/${dir}/cases.md) · [data](tasks/${dir}/data.json)`;
    return `| ${ruleLink} | ${tracking} | ${implCol} | ${enable} | ${swValid} | ${tsValid} | ${pct} | ${impacted} | ${specFiles} | ${files} |`;
  });

  return [
    "# Published migration coverage reports",
    "",
    "*If any terminology in these reports is unfamiliar, refer to the [shared glossary](../.github/skills/swagger-to-typespec-lint-migration/references/report-authoring/GUIDANCE.md#terminology) for definitions.*",
    "",
    "Each task directory keeps its structured facts in `data.json`, per-case source evidence in `cases.md`, and rendered summary in `migration.md`. To update all report formats without re-running coverage scans, edit the renderer and run `npm run render:all`.",
    "",
    "| TypeSpec rule | Tracking issue | Implementation PR | Enablement PR | Swagger valid | TypeSpec valid | Percentage | Impacted projects | Spec files | Evidence |",
    "| --- | --- | --- | --- | ---: | ---: | ---: | ---: | ---: | --- |",
    ...rows,
    "",
  ].join("\n");
}

function normalizeEol(s) {
  return s.replace(/\r\n/g, "\n");
}

const isMain = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isMain) {
  const args = process.argv.slice(2);
  const checkOnly = args.includes("--check");
  const renderAll = args.includes("--all");
  const positional = args.filter((a) => !a.startsWith("--"));

  const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..");

  if (renderAll) {
    const tasksDir = path.join(repoRoot, "migration-evidence", "tasks");
    const dirs = fs
      .readdirSync(tasksDir, { withFileTypes: true })
      .filter((d) => d.isDirectory())
      .map((d) => d.name)
      .sort();
    const drifted = [];
    const entries = [];
    for (const dir of dirs) {
      const dataPath = path.join(tasksDir, dir, "data.json");
      if (!fs.existsSync(dataPath)) {
        console.error(`Missing data.json: ${dataPath}`);
        process.exit(1);
      }
      const data = JSON.parse(fs.readFileSync(dataPath, "utf8"));
      entries.push({ dir, data });
      const rendered = renderMigrationReport(data);
      const outPath = path.join(tasksDir, dir, "migration.md");
      const current = fs.existsSync(outPath) ? normalizeEol(fs.readFileSync(outPath, "utf8")) : "";
      if (checkOnly) {
        if (current !== normalizeEol(rendered)) drifted.push(outPath);
      } else {
        fs.writeFileSync(outPath, rendered, "utf8");
        console.log(`Rendered: ${path.relative(repoRoot, outPath)}`);
      }
    }
    const indexPath = path.join(repoRoot, "migration-evidence", "README.md");
    const renderedIndex = renderEvidenceIndex(entries);
    const currentIndex = fs.existsSync(indexPath) ? normalizeEol(fs.readFileSync(indexPath, "utf8")) : "";
    if (checkOnly) {
      if (currentIndex !== normalizeEol(renderedIndex)) drifted.push(indexPath);
      if (drifted.length > 0) {
        console.error("Report render check FAILED (drift detected):");
        for (const f of drifted) console.error(`  - ${f}`);
        process.exit(2);
      }
      console.log(`Render check PASSED for ${dirs.length} reports + migration-evidence/README.md.`);
    } else {
      fs.writeFileSync(indexPath, renderedIndex, "utf8");
      console.log(`Rendered: ${path.relative(repoRoot, indexPath)}`);
    }
  } else {
    const dataPath = positional[0];
    if (!dataPath) {
      console.error("Usage: node tools/report-renderer/render-report.mjs <data.json> [--check] | --all [--check]");
      process.exit(1);
    }
    const data = JSON.parse(fs.readFileSync(dataPath, "utf8"));
    const rendered = renderMigrationReport(data);
    const outPath = positional[1] ?? path.join(path.dirname(dataPath), "migration.md");
    if (checkOnly) {
      const current = fs.existsSync(outPath) ? normalizeEol(fs.readFileSync(outPath, "utf8")) : "";
      if (current !== normalizeEol(rendered)) {
        console.error(`Report render check FAILED (drift detected): ${outPath}`);
        process.exit(2);
      }
      console.log(`Render check PASSED: ${outPath}`);
    } else {
      fs.writeFileSync(outPath, rendered, "utf8");
      console.log(`Rendered: ${outPath}`);
    }
  }
}
