# PassGuard Development Tasks

## Codex ownership — branch codex/generator

C01: Establish Vite project and application structure.
C02: Build responsive application shell and navigation.
C03: Implement secure password generation.
C04: Implement secure passphrase generation.
C05: Integrate modules into the application.
C06: Implement production build and application documentation.

## Antigravity ownership — branch antigravity/auditor

A01: Independently analyse architecture and security assumptions.
A02: Implement local password strength analysis.
A03: Implement password policy auditing.
A04: Implement browser security diagnostics.
A05: Develop independent security and privacy tests.
A06: Conduct final security audit.

## Shared contracts

Agree on module interfaces before implementation.

Required interfaces:

generatePassword(options)
generatePassphrase(options)
analyzePassword(password)
auditPasswordPolicy(password, policy)

## Integration sequence

1. Both agents read the shared specifications.
2. Both confirm their assigned responsibilities.
3. Both agree on interfaces.
4. Codex and Antigravity develop independently.
5. Each commits to its own branch.
6. The owner reviews both handoff reports.
7. The owner merges changes into main.
8. Run the complete test suite and production build.
9. Resolve all integration failures.
10. Complete final independent security review.

## Status

All tasks initially pending.

Agents must update this file with evidence and completion status.
