# Contributing to PassGuard

Thank you for helping improve PassGuard.

## Before opening a change

1. Read ARCHITECTURE.md, SECURITY.md, and THREAT_MODEL.md.
2. Create a focused branch from main.
3. Preserve the modular JavaScript architecture.
4. Never use Math.random() for security-sensitive generation.
5. Do not add password transmission, logging, or persistence without a documented security review and explicit project decision.
6. Use DOM APIs and textContent for user-derived text.

## Verification

~~~bash
npm ci
npm test
npm run lint
npm run build
npx playwright install chromium
npm run test:e2e
~~~

Add or update tests for behavior changes. Do not claim a check passed unless it was actually run.

## Security reports

Do not publish exploitable details in a public issue. Use a private GitHub security advisory if enabled, or ask for a private reporting route.
