import { existsSync, readFileSync, readdirSync, realpathSync, writeFileSync } from "node:fs";
import { dirname, isAbsolute, join, relative, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";
import { digest, validateCase } from "./contracts.mjs";

const publicRepository = realpathSync(resolve(dirname(fileURLToPath(import.meta.url)), "..", ".."));

export function captureCases(draftDirectory, approvals, destination, { privateCases = false } = {}) {
  if (!approvals || typeof approvals !== "object" || Array.isArray(approvals)) {
    throw new Error("Approvals must be an object keyed by case ID");
  }
  const output = realpathSync(destination);
  const rel = relative(publicRepository, output);
  if (privateCases && (rel === "" || (!rel.startsWith(`..${sep}`) && rel !== ".." && !isAbsolute(rel)))) {
    throw new Error("Private cases cannot be captured inside the public skill repository");
  }
  const files = readdirSync(draftDirectory).filter((file) => file.endsWith(".json")).sort();
  if (!files.length) throw new Error("No case drafts found");
  const drafts = files.map((file) => validateCase(JSON.parse(readFileSync(join(draftDirectory, file), "utf8"))));
  const ids = new Set(drafts.map((draft) => draft.caseId));
  if (ids.size !== drafts.length) throw new Error("Duplicate draft case IDs");
  if (Object.keys(approvals).some((id) => !ids.has(id))) throw new Error("Approval references an unknown draft");

  const pending = [];
  const saved = [];
  const existing = [];
  const writes = [];
  for (const draft of drafts) {
    if (draft.visibility !== (privateCases ? "private" : "public")) {
      throw new Error(`${draft.caseId}: case visibility does not match the selected destination`);
    }
    if (draft.reference.reviewStatus !== "pending" || draft.reference.reviewedBy.length !== 0) {
      throw new Error(`${draft.caseId}: capture requires an unreviewed draft`);
    }
    if (!Object.hasOwn(approvals, draft.caseId)) {
      pending.push(draft.caseId);
      continue;
    }
    const approval = approvals[draft.caseId];
    if (!approval || typeof approval !== "object" || Array.isArray(approval) ||
        Object.keys(approval).sort().join(",") !== "approvalEvidence,approvedBy,draftSha256" ||
        typeof approval.approvedBy !== "string" || !approval.approvedBy.trim() ||
        typeof approval.approvalEvidence !== "string" || !approval.approvalEvidence.trim()) {
      throw new Error(`${draft.caseId}: approval requires draftSha256, approvedBy and approvalEvidence`);
    }
    if (approval.draftSha256 !== digest(draft)) throw new Error(`${draft.caseId}: approval is stale`);
    const captured = structuredClone(draft);
    captured.reference.reviewStatus = "reviewed";
    captured.reference.reviewedBy = [approval.approvedBy.trim()];
    validateCase(captured);
    const path = join(output, `${draft.caseId}.json`);
    if (existsSync(path)) {
      const current = validateCase(JSON.parse(readFileSync(path, "utf8")));
      if (digest(current) !== digest(captured)) throw new Error(`${draft.caseId}: destination already contains a different case`);
      existing.push(draft.caseId);
    } else {
      writes.push({ path, value: captured });
    }
  }
  for (const { path, value } of writes) {
    try {
      writeFileSync(path, `${JSON.stringify(value, null, 2)}\n`, { flag: "wx" });
      saved.push(value.caseId);
    } catch (error) {
      throw new Error(`Could not capture ${value.caseId}: ${error.message}. Already captured: ${saved.join(", ") || "none"}.`);
    }
  }
  return { saved, existing, pending };
}
