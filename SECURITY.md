# Security and privacy notes

## Document security policy

The HTML document declares a Content Security Policy that restricts scripts to the same origin, disallows plugin objects, limits form actions and base URLs, and permits outbound connections only to the same origin, the Pwned Passwords endpoint, and WebSocket connections to localhost/loopback hosts for Vite development tooling. The Vite production build removes those development-only WebSocket sources from the shipped document policy. Inline styles are permitted for the current Vite/theme implementation. A no-referrer policy is also declared. Because this project is hosted as a static site, response headers that cannot be set through HTML metadata (including frame-ancestors and several defense-in-depth headers) must be configured at the hosting layer if the deployment platform supports them. Browser extensions and user-installed software remain outside the application's control.

## Processing scope

Password and passphrase generation, password analysis, and policy auditing run in the page using JavaScript modules. Results are built with DOM nodes and `textContent`; the application does not intentionally copy entered values into result text. Both generators use `crypto.getRandomValues()` with 32-bit rejection sampling and fail closed if the API is missing or throws.

Generated values are shown in the current page and are not intentionally saved, logged, or sent by application code. The application does not use `localStorage`, `sessionStorage`, cookies, IndexedDB, `XMLHttpRequest`, `WebSocket`, or `sendBeacon` for password processing. The separate optional breach checker uses `fetch` only after an explicit user consent checkbox and submit action. These are code-scope statements, not a guarantee about the full browser environment.

Browser extensions, password managers, operating-system input tools, clipboard managers, compromised browsers, and compromised devices are outside the application's control.

## Security learning center

Learning content and quiz grading are bundled in local JavaScript. The quiz does not submit answers to a server or persist them in browser storage. It is introductory awareness material and should not be treated as a certification, a full security curriculum, or a replacement for current organizational procedures.

## Audit report JSON export

The JSON serializer builds a versioned report from an explicit field allowlist. It validates the report's numeric summaries, policy counts, ISO timestamp, and generated finding/recommendation text against known safe templates. Arbitrary nested text is rejected rather than copied into the report, reducing the chance that a password is smuggled into a supposedly password-free export. The report contains derived strength, policy, and breach-status summaries only. The download is initiated locally by the browser; users remain responsible for protecting exported report files.

## Audit report printing

The personal audit report can be sent to the browser's native print dialog using a user-initiated action. A print stylesheet limits the printed page to the audit summary and hides the password input and report controls. The browser or operating system controls printing and PDF creation; PassGuard does not transmit the report to a PDF service.

## Guessing-cost simulator

The guessing-cost simulator accepts only a length, character-pool size, and assumed guesses-per-second rate. It calculates a theoretical exhaustive-search space with integer arithmetic; it does not accept or process a password, execute guesses, contact another system, or test an account. Its estimates assume uniformly random strings and a simplified search order. Human-selected passwords, real password-hashing costs, service rate limits, lockouts, and attacker capabilities can differ substantially. The selectable rates are illustrative scenarios, not measured benchmarks.

## Local URL inspection

The URL inspector parses only HTTP and HTTPS URLs with the browser URL parser. It does not fetch submitted URLs, follow redirects, resolve DNS, contact reputation services, or open links. Its result includes the parsed hostname and limited heuristic indicators, while omitting the path, query, fragment, and embedded credentials. URL input is processed in page memory, cleared from the input after each attempt, and is not intentionally persisted or transmitted by this module.

Indicators such as HTTP, punycode, IP-address hosts, many hostname labels, embedded user information, and selected non-standard ports are warning signals for user review, not proof of phishing. Attackers can use other techniques that this checklist does not detect. A result with no indicators is not a safety certification. Users should avoid pasting private URLs containing access tokens or personal information.

## Random generation

Security-sensitive selection uses `crypto.getRandomValues()` and rejection sampling for bounded integers. Generation fails closed when secure randomness is unavailable or repeatedly fails.

The password generator ensures each selected character class is represented before filling remaining positions from the combined pool, then shuffles the result. Its output distribution follows that selection process; do not assume every possible string over the combined pool is equally likely.

## Character exclusions

The password generator can remove ambiguous characters and up to 64 user-selected Unicode code points from its enabled character pools. It rejects configurations that leave any enabled class empty. Exclusions reduce the available character pool; they do not increase randomness or make a password stronger. The generator still guarantees at least one character from each enabled class before filling remaining positions from the combined pool and shuffling.

## Bulk password generation

Bulk generation reuses the password generator's Web Crypto selection for every candidate. It keeps candidates in page memory, discards duplicates, and stops after a bounded number of attempts rather than looping indefinitely. A batch is returned only when the requested number of distinct candidates has been generated; a failed attempt does not expose a partial batch. This does not make the individual passwords stronger than the selected length and character-pool settings. Individual or batch copying transfers values to the system clipboard, which is outside the page's control.

## Passphrase choice space

The bundled EFF long wordlist contains 7,776 unique entries. Passphrase generation selects 6-10 distinct words without replacement using a partial Fisher-Yates shuffle and Web Crypto-backed unbiased selection. EFF recommends at least six words from its long list. For a list of 7,776 distinct words and an ordered phrase of (k) words, the word-sequence choice space is:

`7776 × 7775 × ... × (7776 - k + 1)`

For six words, this gives approximately 77.55 bits under the idealized assumption that each ordered selection is equally likely. This is a model of the implemented selection procedure, not a measured entropy test or a guarantee of resistance to guessing. Capitalization, separators, and the optional four-digit suffix do not justify treating a phrase as more secure than the underlying word-selection assumptions warrant. The EFF wordlist attribution and license are recorded in THIRD_PARTY_NOTICES.md.

## Candidate comparison

Candidate comparison accepts 2-5 newline-separated strings and analyzes them in memory with the existing heuristic analyzer. Its returned summaries contain candidate numbers, ranks, scores, lengths, warnings, suggestions, and duplicate references; they do not contain the candidate strings. The input remains in the textarea until the user clears it or leaves the page. Users should compare test candidates rather than passwords currently protecting real accounts. The feature does not check breach status, reuse on external services, or account security.

## Policy simulation

The policy simulator evaluates 2-5 newline-separated candidate strings against the currently configured policy. It returns candidate numbers, compliance counts, rule coverage, failure explanations, and duplicate positions, but not candidate values. Candidate text remains in the input textarea until the user clears it or leaves the page. Use synthetic examples rather than passwords protecting real accounts. The simulator applies policy rules only; it does not estimate entropy, check breach status, or establish account security.

## Strength and policy results

The password strength score is a heuristic based on length, character classes, common-password patterns, repetition, sequences, and selected structural patterns such as date-like strings and repeated multi-character blocks. The interface exposes the score's length and character-class contributions, penalties, and any hard cap so users can inspect how the heuristic produced its result. It is not an entropy measurement and does not guarantee resistance to guessing, phishing, malware, reuse, or targeted attacks.

Policy compliance reports whether configured rules were met. It is separate from password strength. Length is counted in Unicode code points; combining marks count separately from their base characters.

## Combined personal security audit\n\nThe local audit composer combines the heuristic analyzer and configured policy auditor. Its result contains summary metadata, findings, and recommendations; it does not include the submitted password. The UI clears the audit input after report generation. Breach status is explicitly reported as not checked because the audit does not silently initiate a network request. Users must use the separate consent-based breach checker if they choose to query the external corpus. The combined assessment is guidance only and does not prove account security.\n\n## Optional Pwned Passwords lookup

The optional breach checker uses the Have I Been Pwned Pwned Passwords range API. It computes a SHA-1 digest in the browser, sends only the first five hexadecimal characters over HTTPS, and compares the returned suffixes locally. Requests include the `Add-Padding: true` header; zero-count padding entries are ignored. The password itself and complete hash are not included in the request URL or request body. The form requires explicit consent and does not query while the user types. After the request, the password input and consent checkbox are cleared.

This is k-anonymity, not zero disclosure: the five-character hash prefix is sent to an external service, and the browser must receive a range of hash suffixes. Users should use test values rather than passwords protecting important accounts. A match means the password hash appears in the service's corpus; a no-match means only that the hash was not found in the returned corpus at lookup time. It does not prove a password is secret, unique, or safe. Availability depends on the external service and network.

Do not interpret a high score or a passing policy audit as proof that a password is safe to reuse or has never been exposed.

## Browser diagnostics

Diagnostics report availability or callability of selected browser APIs. They do not assess random-output entropy, inspect existing user storage, prove application-wide data flow, or detect all browser or device vulnerabilities. Conditions the module cannot verify non-invasively are labeled **Not verified**.

## Cryptography laboratory\n\nThe educational crypto lab uses Web Crypto for SHA-256/384/512 digests, PBKDF2 key derivation, and AES-256-GCM authenticated encryption. PBKDF2 uses a random salt of at least 16 bytes, SHA-256, a 256-bit derived key, and a bounded configurable iteration count (100,000–2,000,000; default 310,000). These parameters are a demonstration baseline, not a universal password-storage policy.\n\nAES-GCM uses a fresh 12-byte IV and a generated 256-bit key for each encryption operation. The UI displays the key so the user can perform the corresponding decryption exercise. Consequently, this is not a secure vault or protected file-encryption workflow. Do not enter real credentials or confidential data. Inputs and outputs exist in page memory until cleared or the page is closed; the application does not intentionally persist or transmit them.\n\n## Reporting a vulnerability

Please do not publish exploitable details in a public issue. Use a private GitHub security advisory if enabled for the repository, or request a private contact route before sharing sensitive details.

## Scope limitations

PassGuard is an educational browser-based tool, not an enterprise password manager, identity provider, password vault, or breach-monitoring service. Automated tests cover defined workflows and environments only; they do not prove universal security.
