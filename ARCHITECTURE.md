# PassGuard Architecture

## Overview

PassGuard is a browser-based application built with HTML, CSS, and vanilla JavaScript ES modules.

Vite provides local development and production builds. Application functionality runs in the browser without an application backend.

## Application components

### Application entry point
- `src/main.js`: application initialization and user-interface integration.
- `index.html`: document structure.
- `src/styles/main.css`: application presentation.

### Functional modules
- `password-generator.js`: configurable password generation.
- `passphrase-generator.js`: configurable passphrase generation.
- `passphrase-word-list.js`: bundled local word list.
- `password-analyzer.js`: local strength analysis.
- `policy-auditor.js`: password policy evaluation.
- `secure-random.js`: secure random selection utilities.
- `security-diagnostics.js`: browser capability diagnostics.

### Quality assurance
- Vitest: unit and module tests.
- Playwright: browser-level and end-to-end tests.
- ESLint: static code analysis.

## Security design

- Use `crypto.getRandomValues()` for security-sensitive random selection.
- Use rejection sampling where unbiased bounded selection is required.
- Fail closed if secure randomness is unavailable.
- Do not use `Math.random()` for password generation.
- Avoid intentionally transmitting, persisting, or logging password values.
- Use safe DOM APIs and `textContent` for user-derived text.

## Build and verification

Development:

`npm run dev`

Production build:

`npm run build`

Unit tests:

`npm test`

Lint:

`npm run lint`

Browser tests:

`npm run test:e2e`

See SECURITY.md for the boundaries of the application's security and privacy claims.