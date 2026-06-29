# Bamkit Agent Guide

## Project

Bamkit is a TypeScript, React, Vite, and Material UI brand kit app. It reads and writes brand settings from `config/brand.yml` through a small local Express API.

## Commands

- `npm run dev` starts the API and Vite frontend.
- `npm run build` typechecks and builds the frontend.
- `npm run typecheck` runs TypeScript checks.
- `npm run lint` runs ESLint.
- The settings API defaults to `http://127.0.0.1:5184`.

## Conventions

- Keep YAML as the source of truth for brand settings.
- Prefer Material UI components and icons for UI.
- Keep cards at 8px radius or less.
- Do not replace user-authored changes in `config/brand.yml` without reading them first.
