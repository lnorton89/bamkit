# Bamkit

## What This Is

Bamkit is a TypeScript and Material UI brand kit workspace. It turns one YAML settings file into a browsable, editable brand system covering overview copy, color values, typography, logo usage, spacing tokens, voice guidance, and CSS token output.

## Core Value

Users can change brand settings in YAML and immediately see a useful, copyable brand kit.

## Requirements

### Validated

(None yet. Ship to validate.)

### Active

- [ ] Build a Material UI app shell around the brand kit concept from `.planning/code/mock.jsx`.
- [ ] Read all brand kit content from a YAML file.
- [ ] Save edits back to the YAML file.
- [ ] Render brand overview, colors, typography, logos, spacing, voice, and design tokens.

### Out of Scope

- Hosted multi-user collaboration - v1 is a local single-project tool.
- Authentication - not needed for local YAML editing.
- Asset upload and image management - logo guidance can be represented before binary asset workflows exist.

## Context

The source idea lives in `.planning/code/mock.jsx`, which sketches a single-page brand kit. The implementation should preserve that product direction while moving away from hardcoded React constants to YAML-backed settings.

## Constraints

- **Tech stack**: TypeScript, React, Vite, Material UI - requested directly.
- **Persistence**: Settings must be read from and saved to YAML - use `config/brand.yml` as the source of truth.
- **Workflow**: Move with little human intervention - use recommended GSD defaults and MVP-style phases.

## Key Decisions

| Decision | Rationale | Outcome |
|----------|-----------|---------|
| Use a small Express API for YAML persistence | Browsers cannot safely write local files directly; the API makes save/read literal on disk. | Pending |
| Keep one YAML source file | Simple mental model and easy version control. | Pending |
| Use Material UI v7 with Vite | Current MUI setup supports TypeScript and fast local iteration. | Pending |

---
*Last updated: 2026-06-29 after project initialization*
