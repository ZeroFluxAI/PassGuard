# PassGuard Shared JavaScript Interface Contract

Version: 1.1
Status: v1.1 ratified with comments by Antigravity; comments resolved for integration

## 1. General rules

- All modules use vanilla JavaScript ES modules.
- Core security modules must not depend on the DOM.
- Passwords are processed only in browser memory.
- Never log, persist, transmit, or expose password values.
- Never use Math.random() for security-sensitive random selection.
- Use crypto.getRandomValues() for security-sensitive randomness.
- Validate inputs and reject invalid options with descriptive TypeErrors.
- Do not silently weaken security settings to make an operation succeed.
- Functions must be independently testable.

## 2. Password generation — Codex

Module: src/modules/password-generator.js

### generatePassword(options)

Input:
- length: integer, minimum 8, maximum 128.
- uppercase: boolean.
- lowercase: boolean.
- numbers: boolean.
- symbols: boolean.
- excludeAmbiguous: boolean, optional.

Output:
- string containing the generated password.

Requirements:
- At least one character category must be enabled.
- The generated password must satisfy every enabled category.
- Use cryptographically secure random selection.
- Avoid modulo bias in random character selection.
- Reject impossible configurations.
- Never use Math.random().

## 3. Passphrase generation — Codex

Module: src/modules/passphrase-generator.js

### generatePassphrase(options)

Input:
- wordCount: integer, minimum 3, maximum 10.
- separator: string.
- capitalize: boolean, optional.
- includeNumber: boolean, optional.

Output:
- string containing the generated passphrase.

Requirements:
- Use a bundled local word list.
- Select words using cryptographically secure randomness.
- Avoid modulo bias.
- Never fetch words from an external service.
- Validate the word count and separator.
- Do not claim that a passphrase is unbreakable.

## 4. Password analysis — Antigravity

Module: src/modules/password-analyzer.js

### analyzePassword(password)

Input:
- password: string.

Output:
{
  score: number,          // 0 to 100
  strength: string,       // "very-weak", "weak", "moderate", "strong", "very-strong"
  length: number,          // Unicode code points (ECMAScript string iteration)
  characterClasses: {
    lowercase: boolean,
    uppercase: boolean,
    numbers: boolean,
    symbols: boolean
  },
  feedback: string[],
  warnings: string[]
}

Requirements:
- Analyse locally without network requests.
- Do not log or retain the supplied password.
- Do not claim that a score guarantees security.
- Avoid treating length or character variety as the only security factors.
- Do not send the password to any external breach-checking service.

## 5. Password policy audit — Antigravity

Module: src/modules/policy-auditor.js

### auditPasswordPolicy(password, policy)

Input policy (length values are Unicode code points):
{
  minLength: number,
  requireUppercase: boolean,
  requireLowercase: boolean,
  requireNumber: boolean,
  requireSymbol: boolean,
  maxLength: number,       // optional
  disallowWhitespace: boolean // optional
}

Output:
{
  passed: boolean,
  checks: [
    {
      rule: string,
      passed: boolean,
      message: string
    }
  ],
  failures: string[]
}

Length measurement: `minLength`, `maxLength`, and the returned current length use Unicode code points (ECMAScript string iteration). Combining marks count separately; grapheme clusters are not measured.

Requirements:
- Validate policy configuration.
- Report each configured rule independently.
- Do not modify the supplied password.
- Do not log or retain password values.
- Keep policy compliance separate from overall password strength.

## 6. Browser security diagnostics — Antigravity

Module: src/modules/security-diagnostics.js

### runSecurityDiagnostics()

Output:
{
  checks: [
    {
      id: string,
      status: string, // "pass", "warning", "unsupported"
      title: string,
      details: string
    }
  ]
}

Requirements:
- Inspect browser capabilities relevant to this application.
- Do not inspect unrelated user data.
- Do not transmit diagnostic results.
- Do not claim to detect every browser or device vulnerability.
- Clearly distinguish unsupported features from security failures.
- Capability checks must not claim to assess random output entropy, inspect user storage, or prove application-wide privacy behavior. Use `unsupported` when a condition cannot be verified non-invasively.

## 7. Error handling

- Invalid input must produce a descriptive error.
- No module may silently substitute insecure randomness.
- No module may return a misleading success result after a failed operation.
- User-facing error messages must not reveal sensitive password values.

## 8. Integration ownership

Codex owns:
- Application shell and navigation.
- Password generator integration.
- Passphrase generator integration.
- Application-level module integration.

Antigravity owns:
- Password analysis.
- Policy auditing.
- Browser diagnostics.
- Independent security and privacy test design.

Both agents must follow this contract. Any proposed interface change must be documented in DECISIONS.md and agreed upon before implementation.

## 9. Security acceptance conditions

- No password values in localStorage, sessionStorage, cookies, or IndexedDB.
- No password values in console output.
- No password values in network requests.
- No Math.random() for security-sensitive generation.
- No external service receives user-entered passwords.
- Tests must verify these requirements where technically testable.
