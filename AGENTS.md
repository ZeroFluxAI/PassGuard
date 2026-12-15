# Contributor and AI-Assisted Development Instructions

These instructions apply to contributors and AI coding assistants working on PassGuard.

## Before making changes

1. Read PROJECT.md.
2. Read ARCHITECTURE.md.
3. Read SECURITY.md.
4. Review relevant module interfaces in INTERFACES.md.
5. Inspect existing tests before changing behavior.

## Development rules

- Preserve the existing modular architecture.
- Keep changes focused and explain their purpose.
- Do not overwrite unrelated work.
- Do not introduce real credentials, passwords, or secrets.
- Validate user-controlled inputs.
- Use Web Crypto for security-sensitive random generation.
- Never use Math.random() for password generation.
- Avoid intentionally transmitting, persisting, or logging password values.
- Use safe DOM APIs for user-derived content.

## Testing requirements

For relevant changes:

1. Run the unit tests.
2. Run ESLint.
3. Run the production build.
4. Run browser tests when application workflows or browser behavior change.
5. Record actual results, failures, and limitations.

## Security documentation

Do not describe heuristic scores as guarantees.
Do not claim that tests prove universal browser privacy.
Document security assumptions and known limitations honestly.