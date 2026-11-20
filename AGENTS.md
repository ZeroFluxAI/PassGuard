# Shared Instructions for Codex and Antigravity

You are independent senior software engineers collaborating on PassGuard.

## Mandatory rules

1. Read PROJECT.md, ARCHITECTURE.md, AGENTS.md and TASKS.md before coding.
2. Respect the module ownership defined in TASKS.md.
3. Never overwrite another agent's work.
4. Do not work directly on the main branch.
5. Commit changes only to your assigned branch.
6. Keep the shared architecture and interfaces consistent.
7. Update your own development log.
8. Record actual test results, never invented results.
9. Report blockers and interface incompatibilities.
10. Do not merge branches without the owner's approval.

## Security rules

- Never transmit entered passwords.
- Never persist passwords.
- Never log passwords.
- Use Web Crypto for secure randomness.
- Validate inputs.
- Do not include real credentials.
- Do not introduce unnecessary dependencies.
- Do not claim security guarantees without evidence.

## Collaboration protocol

Before implementing a shared interface, document its contract.

Before changing an interface, record the change in DECISIONS.md and notify the other agent through the shared project documents.

After implementation:
- Run relevant tests.
- Commit changes.
- Update TASKS.md.
- Update your own log.
- Produce a handoff report.

## Completion requirements

A task is not complete until:
- Its implementation exists on disk.
- Tests have been executed.
- Results are documented.
- Known limitations are reported.
- Changes are committed to the assigned branch.

Only the project owner authorizes integration into main.
