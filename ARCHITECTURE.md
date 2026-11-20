# PassGuard Architecture

## Application architecture

Browser-only application using HTML, CSS and vanilla JavaScript ES modules.

Vite provides local development and production builds.

## Module ownership

Codex:
- Password generation engine.
- Passphrase generation engine.
- Core application shell and integration.
- Application build configuration.

Antigravity:
- Password strength analysis engine.
- Password policy auditing engine.
- Security diagnostics.
- Independent security and privacy test design.

## Shared interfaces

Agree on these interfaces before implementation:

generatePassword(options)
generatePassphrase(options)
analyzePassword(password)
auditPasswordPolicy(password, policy)

Each module must document its inputs, outputs, errors and security assumptions.

## Security architecture

All password processing stays inside the browser.

Use crypto.getRandomValues() for security-sensitive random selection.

Never use Math.random() for password generation.

Never persist passwords in localStorage, sessionStorage, cookies or IndexedDB.

Never log password values.

Do not send password values over network requests.

Use safe DOM APIs and avoid unsafe HTML insertion.

## Integration

Codex owns the application shell and final integration.

Antigravity owns its assigned modules and independent audit.

Integration occurs through Git branches and reviewed commits.
