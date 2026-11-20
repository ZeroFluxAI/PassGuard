# PassGuard

PassGuard is a browser-based password security laboratory. The current interface provides local password strength analysis, configurable policy auditing, and browser capability diagnostics. Password and passphrase generation are not yet available in the interface.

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

The E2E tests cover the three tool flows, tested network/storage/console behavior, and mobile/tablet/desktop layout constraints. They do not establish behavior in other browsers, extensions, or password managers.

## Security notes

Read [SECURITY.md](SECURITY.md) for the evidence scope, privacy boundaries, and known limitations. Strength scores are heuristics, not guarantees.
