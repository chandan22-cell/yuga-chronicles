# Uranium's Brain — Yuga Chronicles Health Report

- **Updated:** 2026-12-28 15:35 UTC
- **Overall Status:** HEALTHY
- **JS Modules Verified:** 10
- **Required Assets Verified:** 10/10
- **Playwright Smoke QA:** skipped (EYES_PLAYWRIGHT != true)

## Errors
- None

## Advisories / Next Brain Tickets
- External dependency in docs/index.html: https://fonts.googleapis.com/css2?family=Cinzel:wght@600;800&family=Inter:wght@400;600;700&display=swap
- External dependency in docs/arena.html: https://fonts.googleapis.com/css2?family=Cinzel:wght@600;800&family=Inter:wght@400;600;700&display=swap
- server.js path guard uses startsWith(DOCS_DIR) without path.sep boundary
