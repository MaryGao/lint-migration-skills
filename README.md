# Lint Migration Skills

This repository contains an agent skill for implementing Azure Swagger lint rules in TypeSpec, enabling migrated rules in spec repositories, and analyzing coverage gaps.

## Available skills

- [Swagger-to-TypeSpec lint migration](.github/skills/swagger-to-typespec-lint-migration/SKILL.md) — implementation and public/private enablement workflows with shared paired validation and gap analysis.

The skill's `references` directory contains workflow guidance, validation and gap-analysis methods, investigation patterns, reviewer guidance, and PR delivery guidance.

## Using the skill

Copy `.github/skills/swagger-to-typespec-lint-migration` into the skills directory used by your agent. Start with the skill's `SKILL.md`; it directs you to the reference for the current phase.

## Gap analyzer

The [executable analyzer and evaluation runner](tools/gap-analyzer/README.md) use Copilot CLI and evidence-linked cases. Requires Node.js 22 or later. Run `npm test` for local behavior checks.

The initial cases come from historical PR #6038, #6093, and #5904 migration evidence and await human reference review. Automated label and citation checks are not a substitute for reviewing the explanation.
