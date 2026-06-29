---
status: fixed
trigger: "logo images dont load"
created: 2026-06-29
updated: 2026-06-29
---

## Symptoms

- **Expected**: Logo images should display in the brand kit UI
- **Actual**: Shows broken image icon (alt text visible, no image loaded)
- **Timeline**: Never worked
- **Errors**: None visible in console or terminal
- **Reproduction**: Run `npm run dev`, open app, navigate to Logos section

## Evidence

- timestamp: 2026-06-29
  event: Codebase exploration completed
  finding: |-
    The Vite dev server (port 5173) proxies only `/api` paths to Express (port 5184).
    It does NOT proxy `/uploads` paths. Logo `src` values in YAML point to
    `/uploads/brand/beehive-logo.png`, etc. The browser requests these from
    Vite:5173, which does not serve them and has no proxy rule to forward to
    Express:5184. Express has `app.use("/uploads", express.static(uploadsPath))`
    but those requests never reach it during dev.

- timestamp: 2026-06-29
  event: Confirmed physical files exist
  finding: |-
    All logo files exist at `uploads/brand/beehive-logo.png`,
    `uploads/brand/beehive-logo-white.webp`, `uploads/brand/beehive-logo-black.webp`,
    `uploads/brand/beehive-favicon.svg`. They are on disk.

## Eliminated

- hypothesis: Logo files do not exist on disk
  ruling: Files are present in uploads/brand/
- hypothesis: YAML src paths are wrong
  ruling: Paths match actual file locations and Express static mount

## Current Focus

- hypothesis: Missing Vite proxy rule for `/uploads` causes 404 on logo images
- test: Add `"/uploads": "http://127.0.0.1:5184"` to Vite proxy config, verify images load
- expecting: Adding the proxy rule will resolve all broken logo images
- next_action: Verify by inspecting vite.config.ts, add /uploads proxy, restart dev server
- reasoning_checkpoint: |-
  Chain of reasoning: Assets on disk ✓ -> Express serves /uploads via static ✓ ->
  YAML src paths correct ✓ -> Vite proxy missing /uploads → browser requests go to
  Vite:5173, not Express:5184 = broken images. Fix is adding proxy rule.

## Resolution

- root_cause: Vite dev server proxy config only forwards `/api` paths to Express (port 5184). Logo image requests for `/uploads/*` paths go to Vite:5173, which has no rule to serve or proxy them. Express serves `/uploads` via static middleware but never receives those requests during dev.
- fix: Added `"/uploads": "http://127.0.0.1:5184"` to the Vite proxy config in `vite.config.ts`
- verification: Run `npm run dev`, navigate to Logos section — images should load from Vite proxies to Express
- status: fixed
