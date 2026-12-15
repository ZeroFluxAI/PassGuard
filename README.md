# PassGuard

**A browser-based password security laboratory built with JavaScript and the Web Crypto API.**

PassGuard brings password generation, passphrase generation, password analysis, policy auditing, and browser capability diagnostics together in one browser-based application.

The application is designed to process passwords locally in the page, without an application backend or cloud password-processing service.

[![JavaScript](https://img.shields.io/badge/JavaScript-ES_Modules-yellow?logo=javascript)](https://developer.mozilla.org/en-US/docs/Web/JavaScript)
[![Vite](https://img.shields.io/badge/Built_with-Vite-646CFF?logo=vite&logoColor=white)](https://vite.dev/)
[![License: ISC](https://img.shields.io/badge/License-ISC-blue.svg)](LICENSE)

## Features

### Password Generator
- Configurable password length from 8 to 128 characters.
- Selectable uppercase, lowercase, numeric, and special-character classes.
- Optional exclusion of ambiguous characters.
- Cryptographically secure random selection through the Web Crypto API.

### Passphrase Generator
- Generates configurable phrases containing 3–10 words.
- Uses a bundled local 256-word list.
- Supports configurable separators and capitalization.
- Optional four-digit numeric suffix.
- Samples words with replacement, so repeated words are possible.

### Password Strength Analysis
- Local password analysis.
- Heuristic strength scoring.
- Recognition of selected patterns and character classes.
- Results are guidance, not a security guarantee.

### Password Policy Auditor
- Audits passwords against editable policy requirements.
- Reports policy compliance separately from strength analysis.

### Browser Diagnostics
- Reports the availability or callability of selected browser capabilities.
- Identifies conditions that cannot be verified non-invasively.

## Technology

| Technology | Purpose |
|---|---|
| HTML5 | Application structure |
| CSS3 | Interface styling and responsive layout |
| JavaScript ES Modules | Application logic |
| Web Crypto API | Secure random generation |
| Vite | Development server and production build |
| Vitest | Unit and module testing |
| Playwright | Browser-level testing |
| ESLint | Static code analysis |

## Getting Started

### Requirements

- Node.js 20.19+ or 22.12+.
- npm.
- A modern browser supporting the required Web Crypto APIs.

### Installation

Clone the repository and enter the project directory:

```bash
git clone https://github.com/ZeroFluxAI/PassGuard.git
cd PassGuard
```

Install the locked dependencies:

```bash
npm ci
```

Start the development server:

```bash
npm run dev
```

Open the local URL printed by Vite.

### Production Build

```bash
npm run build
npm run preview
```

The production output is generated in `dist/`.

## Testing and Quality Checks

Run the unit tests:

```bash
npm test
```

Run ESLint:

```bash
npm run lint
```

Build the production application:

```bash
npm run build
```

### Browser Tests

Install the matching Playwright Chromium browser:

```bash
npx playwright install chromium
```

Build the application and run the browser tests:

```bash
npm run build
npm run test:e2e
```

The browser tests exercise the application workflows, selected privacy instrumentation, failure handling, and responsive layout checks. Their evidence is limited to the tested workflows and Chromium environment.

### Windows PowerShell

If PowerShell blocks npm script shims, use the Windows command wrappers:

```powershell
npm.cmd ci
npm.cmd run dev
npm.cmd test
npm.cmd run lint
npm.cmd run build
npm.cmd run test:e2e
```

## Project Structure

```text
PassGuard/
├── src/
│   ├── main.js
│   ├── modules/
│   │   ├── password-generator.js
│   │   ├── passphrase-generator.js
│   │   ├── passphrase-word-list.js
│   │   ├── password-analyzer.js
│   │   ├── policy-auditor.js
│   │   ├── secure-random.js
│   │   └── security-diagnostics.js
│   └── styles/
│       └── main.css
├── tests/
│   ├── security/
│   └── e2e/
├── index.html
├── package.json
├── package-lock.json
├── playwright.config.js
├── eslint.config.js
├── SECURITY.md
├── ARCHITECTURE.md
├── PROJECT.md
├── TASKS.md
├── DECISIONS.md
├── INTERFACES.md
├── AGENTS.md
└── LICENSE
```

## Security and Privacy

Security-sensitive generation uses `crypto.getRandomValues()` with rejection sampling. Both generators fail closed when secure randomness is unavailable.

The application does not intentionally transmit, persist, or log password values through its application code.

Important limitations:

- Strength scores are heuristic estimates, not proof of security.
- The passphrase word list contains 256 words and samples with replacement.
- Shorter passphrases have a smaller choice space.
- Combining Unicode marks are counted separately from their base characters.
- No external password breach lookup is provided.
- Browser extensions, password managers, compromised devices, and browser-specific behavior are outside the application's control.
- Automated privacy tests do not establish universal browser privacy guarantees.

Read [SECURITY.md](SECURITY.md) before relying on the application's security claims.

## Roadmap

- [ ] Evaluate a larger, independently reviewed passphrase word list.
- [ ] Review short-passphrase strength guidance.
- [ ] Expand browser compatibility testing.
- [ ] Expand accessibility and automated security testing.
- [ ] Add reviewed application screenshots to the documentation.

## Contributing

Contributions and security-focused reviews are welcome.

1. Review the project architecture and security documentation.
2. Create a focused feature branch.
3. Preserve the existing modular structure.
4. Add or update tests for behavioral changes.
5. Run tests, lint, and the production build.
6. Document security limitations accurately.

Never commit real passwords, credentials, tokens, or other secrets.

## License

This project is licensed under the ISC License. See [LICENSE](LICENSE).

---

**PassGuard — Password security tools that run in your browser.**