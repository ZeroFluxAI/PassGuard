# PassGuard

PassGuard is a browser-based password security laboratory. The interface provides:

- Configurable password generation with length, character-class, and ambiguous-character controls.
- Passphrase generation from a bundled local word list, with word count, separator, capitalization, and optional four-digit suffix controls.
- Local password strength analysis, editable policy auditing, and browser capability diagnostics.

Both generators require Web Crypto randomness and fail closed if it is unavailable. The app does not promise that every generated value is strong or unbreakable.

## Requirements

- Node.js 20.19 or newer, or Node.js 22.12 or newer (required by the pinned Vite 8 toolchain).
- npm.

## Setup

```sh
npm ci
npm run dev
```

Vite prints the local development URL after startup. For a production preview, run:

```sh
npm run build
npm run preview
```

On Windows PowerShell systems that block script shims, use `npm.cmd` or `npx.cmd` in place of `npm` or `npx` (for example, `npm.cmd ci` and `npx.cmd playwright install chromium`).

## Checks

```sh
npm test
npm run lint
npm run build
```

The browser tests use Playwright and the production preview. Install the matching Playwright Chromium browser once, then run:

```sh
npx playwright install chromium
npm run build
npm run test:e2e
```

The E2E tests cover both generators, analysis, policy auditing, diagnostics, tested network/storage/console behavior, secure-randomness failure handling, and mobile/tablet/desktop layout constraints. They do not establish behavior in other browsers, extensions, or password managers.

## Security notes

Read [SECURITY.md](SECURITY.md) for the evidence scope, privacy boundaries, and known limitations. Strength scores are heuristics, not guarantees.
