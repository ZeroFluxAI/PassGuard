# Changelog

All notable changes to PassGuard are documented here.

## [2.0.0] - Unreleased

### Added
- Replaced the small passphrase vocabulary with the EFF long wordlist (7,776 unique entries), with attribution and a six-word minimum.
- Responsive dashboard shortcuts for the main generation, analysis, audit, and learning workflows.
- Offline cybersecurity learning center with practical awareness lessons and an explanatory six-question quiz.
- Print-friendly personal audit report that can be saved as PDF using the browser's print dialog.
- Educational guessing-cost simulator that calculates theoretical search-space size and illustrative exhaustive-search time without attempting guesses.
- Local phishing-awareness URL inspector with hostname-focused summaries, explainable heuristic indicators, input validation, and no destination requests.
- Explainable password-score breakdown showing length and character-class contributions, penalties, subtotal, and hard caps.
- Optional Have I Been Pwned Pwned Passwords lookup using local SHA-1 hashing, a five-character k-anonymity range request with padding, and local suffix comparison; requires explicit consent.
- Policy simulator for comparing 2-5 test candidates against one configured policy, with per-candidate results and aggregate rule coverage that do not echo candidate values.
- Local comparison and ranking for 2-5 password candidates, returning summary metadata without echoing candidate values.
- Bulk generation of 1-10 distinct passwords, with duplicate rejection, bounded retries, and individual/batch copy controls.
- Custom password-generator character exclusions, with validation that preserves every selected character class.
- Numeric PIN generator for 4-12 digits, using Web Crypto and preserving leading zeroes.
- Additional local password-pattern checks for date-like sequences and repeated multi-character blocks, integrated into analyzer warnings.
- Unit coverage for the new pattern inspection module.

### Security
- Added a restrictive document Content Security Policy and no-referrer metadata; production builds strip development-only loopback WebSocket allowances, while static-hosting header limitations are documented.
- Expanded CI with an explicit high-severity dependency audit, production artifact checks for source maps and environment files, and a verified GitHub Pages project-site build.
- Added a gated GitHub Pages deployment workflow that runs unit, lint, dependency, and browser checks before publishing from `main`.
- Pattern findings are heuristic warnings; they do not constitute entropy measurements or guarantees.

## [1.2.0] - 2026-12-14

### Added
- Dark/light theme toggle with page-session-only state.
- Keyboard skip navigation and explicit clipboard copy controls for generated values.
- Editable starter templates for long-passphrase and mixed-character policy checks.
- GitHub Actions quality workflow for unit tests, lint, production builds, and Playwright browser tests.
- Expanded release and security documentation.

### Changed
- Passphrase selection now samples distinct words without replacement.
- Package version metadata updated to 1.2.0.
- Security language continues to distinguish heuristic scoring from measured entropy.

### Security
- No password breach lookup, remote password processing, or password storage has been introduced.
- Theme preference is not written to browser storage.
- GitHub Actions verification passed: unit tests, ESLint, production build, and Playwright browser tests.
