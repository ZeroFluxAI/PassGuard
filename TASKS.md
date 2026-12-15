# PassGuard — Project Status and Roadmap

## Current status

PassGuard is a browser-based password security laboratory built with HTML, CSS, JavaScript ES modules, and Vite.

Implemented capabilities:

- Configurable password generation.
- Configurable passphrase generation using a bundled local word list.
- Local password strength analysis.
- Editable password policy auditing.
- Browser capability diagnostics.
- Automated module, security, and browser-level tests.

The reviewed generator work has been integrated into `main`. See the Git history for the implementation and merge commits.

## Last recorded verification

The latest recorded integration verification reported:

- Vitest: 7 test files, 66 tests passed.
- Playwright: 8 browser tests passed.
- ESLint: passed.
- Production build: passed with Vite 8.3.8.
- Git whitespace check: passed.

These are historical results. Run the checks again before publishing a new release.

## Security limitations

- Browser privacy instrumentation covers tested workflows and the tested Chromium environment only.
- The passphrase list contains 256 words and samples with replacement.
- Duplicate passphrase words are possible.
- Strength scores are heuristic estimates.
- Browser extensions, password managers, and compromised devices are outside application control.

See SECURITY.md for the full scope and limitations.

## Future improvements

- [ ] Evaluate a larger, independently reviewed passphrase word list.
- [ ] Review short-passphrase choice space and strength guidance.
- [ ] Expand browser compatibility testing.
- [ ] Expand accessibility testing.
- [ ] Expand automated security testing.
- [ ] Add reviewed application screenshots.

## Development requirements

- Preserve the modular architecture.
- Use Web Crypto for security-sensitive random generation.
- Fail closed when secure randomness is unavailable.
- Never intentionally transmit, persist, or log password values.
- Validate user-controlled inputs.
- Add tests for new behavior.
- Document security assumptions and limitations.