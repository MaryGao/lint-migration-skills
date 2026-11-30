# Lint Migration Skills

This repository contains agent skills for migrating Azure Swagger lint rules to native TypeSpec rules and validating their coverage.

## Available skills

- [Swagger-to-TypeSpec lint migration](.github/skills/swagger-to-typespec-lint-migration/SKILL.md) — approval-gated workflow for rule intake, implementation, paired validation, gap analysis, and PR delivery.

The skill's `references` directory contains the detailed guidance for planning and implementation, paired validation, gap analysis, reviewer guidance, and PR delivery.

## Using the skill

Copy `.github/skills/swagger-to-typespec-lint-migration` into the skills directory used by your agent. Start with the skill's `SKILL.md`; it directs you to the reference for the current phase.

Work in progress: implementation and enablement workflows, with a shared gap-analysis method, are being refined.
