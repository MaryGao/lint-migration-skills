# Lint Migration Skills

This repository contains an agent skill for implementing Azure Swagger lint rules in TypeSpec, enabling migrated rules in spec repositories, and analyzing coverage gaps.

## Available skills

- [Swagger-to-TypeSpec lint migration](.github/skills/swagger-to-typespec-lint-migration/SKILL.md) — implementation and public/private enablement workflows with shared paired validation and gap analysis.
- [TypeSpec rule enablement PR](.github/skills/typespec-rule-enablement-pr/SKILL.md) — step-by-step playbook for creating and validating single-rule Draft enablement PRs in both `Azure/azure-rest-api-specs` (`main`) and `Azure/azure-rest-api-specs-pr` (`RPSaaSMaster`), including dev-version preparation for unreleased rules and standard PR title/description formatting.

The skill's `references` directory contains workflow guidance, validation and gap-analysis methods, investigation patterns, reviewer guidance, and PR delivery guidance.

## Using the skill

Install the Copilot CLI plugin from this repository's marketplace:

```powershell
copilot plugin marketplace add MaryGao/lint-migration-skills
copilot plugin install lint-migration@marygao-lint-migration
```

In the user Copilot settings, set `autoUpdate: true` on the `marygao-lint-migration` entry under `extraKnownMarketplaces`. With global auto-update enabled, Copilot updates the plugin at the start of interactive and prompt sessions. Alternatively, run `copilot plugin update lint-migration@marygao-lint-migration`. Avoid registering a separate copy of the same skill, which can shadow the plugin.

The plugin uses the skill in `.github/skills` directly. Its `SKILL.md` directs you to the reference for the current phase.

## Report renderer and verifier

Migration reports separate structured evidence (`data.json` + `cases.md`) from presentation (`migration.md`). When report formatting requirements change, update the template/renderer and re-render all reports directly from `data.json` without re-running coverage scans:

```powershell
npm run render:all   # Re-render all migration-evidence/tasks/*/migration.md from data.json
npm run verify:all   # Verify all data.json, migration.md, and cases.md files (including drift check)
```

## Gap analyzer

The [executable analyzer and evaluation runner](tools/gap-analyzer/README.md) use Copilot CLI and evidence-linked cases. Requires Node.js 22 or later. Run `npm test` for local behavior checks.

The initial cases come from historical PR #6038, #6093, and #5904 migration evidence and await human reference review. Automated label and citation checks are not a substitute for reviewing the explanation.
