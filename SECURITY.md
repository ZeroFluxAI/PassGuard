# Security and privacy notes

## Processing scope

Password and passphrase generation, password analysis, and policy auditing run in the page using JavaScript modules. Results are built with DOM nodes and `textContent`; the application does not intentionally copy the entered value into its result text. Both generators use `crypto.getRandomValues()` with 32-bit rejection sampling and fail closed if the API is missing or throws. Generated values are shown in the current page and are not intentionally saved, logged, or sent by application code. The tested flows did not call network or storage APIs in the Playwright Chromium run.

These are implementation and test observations, not a universal guarantee about the full browser environment. Browser extensions, password managers, operating-system input tools, and compromised browsers are outside the application's control. The password fields use `autocomplete=off`, which is a browser hint and not a control over extensions or browser-specific behavior.

The application code does not use `localStorage`, `sessionStorage`, cookies, IndexedDB, `fetch`, `XMLHttpRequest`, `WebSocket`, or `sendBeacon` for password processing. The E2E checks instrument these APIs while exercising the three current tool flows. Those checks cover the tested Chromium version and interactions only; run them again for release changes.

## Diagnostics scope

Diagnostics report availability or callability of selected browser APIs. They do not assess random-output entropy, inspect existing user storage, prove application-wide data flow, or detect all browser or device vulnerabilities. Conditions the module cannot verify non-invasively are labeled **Not verified**.

## Strength and policy results

The passphrase generator uses a bundled 256-word list and samples words with replacement, so duplicate words can occur. The default UI count is eight, but users can select three through ten words; short phrases have a smaller choice space. The optional number is a four-digit suffix. No generated password or phrase is described as unbreakable.

The strength score is a heuristic based on length, character classes, and recognizable patterns. It is not a guarantee of resistance to guessing, phishing, malware, reuse, or targeted attacks. Policy compliance reports only whether the selected rules were met; it is not a strength assessment. Length is counted in Unicode code points. Combining marks count separately from their base characters.

No external password breach-checking service is used. Do not interpret a high score or a passing policy audit as proof that a password is safe to reuse or has never been exposed.

## Scope limitations

This release does not include account storage, backend processing, or breach lookup. Privacy tests use synthetic input and do not validate every browser, extension, application state, or future code path.
