# Technical Decisions

## Initial decisions

1. Use vanilla JavaScript ES modules.
2. Use Vite for development and production builds.
3. Use Vitest for unit testing.
4. Use Playwright for browser testing.
5. Keep all password processing client-side.
6. Do not introduce a backend.
7. Use Web Crypto API for security-sensitive randomness.
8. Use Git branches for independent development.
9. Codex owns application integration.
10. Antigravity independently audits security.

## Change management

Every significant architecture change must include:
- Decision.
- Reason.
- Alternatives considered.
- Security implications.
- Affected modules.
- Approval status.
