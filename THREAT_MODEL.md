# PassGuard Threat Model

## Scope

This document describes the intended security boundary of the browser-only PassGuard application. It is a lightweight project threat model, not a formal security assessment or certification.

## Assets

- Passwords and passphrases entered or generated during the current page session.
- Password analysis and policy audit inputs.
- The integrity of application code and release artifacts.
- The user's understanding of the application's security claims.

## Trust boundaries

- The browser page and its JavaScript modules are the application boundary.
- The browser, extensions, password managers, operating system, clipboard, and device are external dependencies outside the application's control.
- The repository, dependency registry, build tooling, and GitHub Actions are part of the software supply chain.

## Threats and controls

| Threat | Existing or intended control | Residual limitation |
|---|---|---|
| Predictable generated values | Web Crypto API and rejection sampling | Browser or OS compromise is out of scope |
| Random API unavailable or throws | Fail-closed generation | Does not validate the browser's entropy source |
| Biased bounded random selection | Rejection sampling | Implementation still requires review and testing |
| Password reflected into UI output | DOM construction and textContent | Browser extensions and page instrumentation can observe input |
| Accidental application persistence or disclosure | Password operations remain local except the explicit opt-in breach check; that check sends only a five-character SHA-1 prefix | k-anonymity is not zero disclosure; browser extensions and the external service remain outside the app boundary |
| Breach lookup used without informed consent | Required consent checkbox, explicit submit, no incremental requests, input cleared after lookup | User still discloses a partial hash prefix to Have I Been Pwned; network availability and service corpus are external dependencies |
| Misleading strength claims | Heuristic score is explicitly labeled | Heuristics can miss patterns and cannot model every attack |
| Weak passphrase choice space | EFF 7,776-word long list, six-word minimum, and distinct-word selection | List size is limited and should be independently reviewed |
| Policy compliance mistaken for strength | Separate policy audit and analyzer | Users may still misinterpret a pass result |
| Cryptography demo misuse | Clear educational warnings; Web Crypto primitives; fresh AES-GCM IV/key per operation | Demo key is displayed and data is not protected storage; user can copy sensitive values from the page |
| Phishing link misjudged as safe | Local URL parser reports selected explainable indicators and never visits the destination | Heuristics cannot establish reputation, inspect redirects, or detect every deceptive hostname |
| Guessing-time estimate misunderstood | Simulator states its uniform-random and hypothetical-rate assumptions; it never attempts guesses | Actual attacker rates and password distributions vary widely |
| Quiz answers disclosed | Quiz grading runs locally without persistence or network submission | Browser extensions and device-level monitoring are outside the app boundary |
| Audit report disclosed through printing | Print action is explicit and print stylesheet omits the input form | Browser print destinations, printer queues, and saved PDFs are outside app control |
| Browser policy bypass or unsupported headers | CSP and no-referrer metadata are declared in the document | Meta policies cannot provide all response-header protections; hosting configuration remains necessary |
| Supply-chain compromise | Lockfile, lint, tests, build, and CI | Dependency and CI provider compromise remain possible |

## Security invariants

1. Do not replace Web Crypto with Math.random() for security-sensitive generation.
2. Fail closed if secure randomness is unavailable or fails.
3. Do not transmit, log, or persist password inputs through application code; the explicitly consented breach lookup may send only the first five SHA-1 hash characters.
4. Do not insert user-controlled password content using unsafe HTML APIs.
5. Keep policy compliance distinct from strength analysis.
6. Label heuristic scores and diagnostic limitations accurately.
7. Keep URL inspection local; do not fetch or open submitted destinations.
8. Label guessing-cost results as theoretical and assumption-dependent.
9. Never claim automated tests prove universal security.

## Out of scope

PassGuard is not a password manager, vault, authentication service, breach-monitoring service, or enterprise identity product. It does not protect against phishing, malware, keyloggers, compromised endpoints, malicious extensions, shoulder surfing, or password reuse. The optional Pwned Passwords check is a point-in-time lookup against an external corpus, not continuous breach monitoring.

## Review checklist

For each release, review generator modules, analyzer, policy auditor, diagnostics, dependency changes, privacy-related tests, build output, and documentation claims. Record unresolved risks rather than silently implying they are solved.
