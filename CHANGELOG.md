# Changelog

All notable changes to PassGuard are documented here.

## [1.2.0] - Unreleased

### Added
- Dark/light theme toggle with page-session-only state.
- GitHub Actions quality workflow for unit tests, lint, and production builds.
- Expanded release and security documentation.

### Changed
- Passphrase selection now samples distinct words without replacement.
- Package version metadata updated to 1.2.0.
- Security language continues to distinguish heuristic scoring from measured entropy.

### Security
- No password breach lookup, remote password processing, or password storage has been introduced.
- Theme preference is not written to browser storage.
- Release remains subject to local and CI verification before publication.
