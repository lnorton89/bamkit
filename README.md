# Bamkit

YAML-backed brand kit editor built with TypeScript, React, Vite, and Material UI.

## What It Does

Bamkit reads brand settings from `config/brand.yml`, renders them as a browsable brand kit with inline-editable fields, and saves changes back to the YAML file through a local Express API. Project-level configuration (ports, default theme) is stored in `config/project.yml` and editable from the Settings page.

## Project Structure

```text
public/index.html            Vite HTML entry point
src/app/                     React app shell and route-level UI
src/lib/                     API client and brand utility functions
src/types/                   Shared TypeScript and MUI type declarations
server/                      Local Express API for reading and writing YAML
config/example.brand.yml     Example brand settings — copy to brand.yml to start
config/project.yml           Project config (ports, default theme)
uploads/                     Uploaded image assets (gitignored)
.planning/                   GSD planning artifacts
```

## Development

Install dependencies:

```bash
npm install
```

Start the app:

```bash
npm run dev
```

Ports are read from `config/project.yml` — update that file to change them. The `API_PORT` environment variable overrides the API port.

## Commands

```bash
npm run dev        # Start Vite and the YAML settings API
npm run typecheck  # Run TypeScript checks
npm run lint       # Run ESLint
npm run build      # Typecheck and build production assets
```

## Setup

Copy the example brand settings to get started:

```bash
cp config/example.brand.yml config/brand.yml
```

Brand settings autosave to `config/brand.yml` (gitignored). Project settings (ports, default theme) are stored in `config/project.yml` and tracked in git.

## URL Navigation

Each section is addressable by URL hash — `/overview`, `/colors`, `/typography`, `/logos`, `/spacing`, `/voice`, `/tokens`, `/settings`. Browser back/forward navigation works between sections.
