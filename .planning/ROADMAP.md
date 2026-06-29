# Roadmap: Bamkit

### Phase 1: YAML-Backed Brand Kit MVP
**Goal:** Deliver a working local Bamkit app that renders the brand kit from YAML and saves edits back to disk.
**Mode:** mvp
**Requirements:** APP-01, APP-02, APP-03, YAML-01, YAML-02, YAML-03, YAML-04, YAML-05, KIT-01, KIT-02, KIT-03, KIT-04, KIT-05, KIT-06, KIT-07, KIT-08
**UI hint:** yes

**Success Criteria**:
1. `npm run dev` starts a Vite frontend and local settings API.
2. The app loads `config/brand.yml` and renders every v1 brand kit section.
3. Editing the YAML panel and pressing Save updates `config/brand.yml`.
4. Invalid YAML shows a clear error without overwriting the file.
5. `npm run build` completes successfully.

### Phase 2: Editing Ergonomics
**Goal:** Add structured editing controls for common brand settings while keeping YAML as the source of truth.
**Mode:** mvp
**Requirements:** v2 candidate
**UI hint:** yes

**Success Criteria**:
1. Users can edit common fields through forms without hand-editing YAML.
2. Structured edits update the YAML preview before save.
3. The app preserves unknown YAML fields where practical.

### Phase 3: Export and Assets
**Goal:** Add practical export and real asset workflows.
**Mode:** mvp
**Requirements:** ASSET-01, ASSET-02
**UI hint:** yes

**Success Criteria**:
1. Users can reference logo files in YAML and preview them.
2. Users can export CSS tokens and a static brand guide package.

## Coverage

All v1 requirements are covered by Phase 1.
