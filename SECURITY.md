# Security and privacy notes

## Processing scope

Password analysis and policy auditing run in the page using JavaScript modules. Results are built with DOM nodes and `textContent`; the application does not intentionally copy the entered value into its result text. The tested flows do not call network or storage APIs in the Playwright Chromium run.

These are implementation and test observations, not a universal guarantee about the full browser environment. Browser extensions, password managers, operating-system input tools, and compromised browsers are outside the application's control. The password fields use `autocomplete=off`, which is a browser hint and not a control over extensions or browser-specific behavior.

The application code does not use `localStorage`, `sessionStorage`, cookies, IndexedDB, `fetch`, `XMLHttpRequest`, `WebSocket`, or `sendBeacon` for password processing. The E2E checks instrument these APIs while exercising the three current tool flows. Those checks cover the tested Chromium version and interactions only; run them again for release changes.

## Diagnostics scope

Diagnostics report availability or callability of selected browser APIs. They do not assess random-output entropy, inspect existing user storage, prove application-wide data flow, or detect all browser or device vulnerabilities. Conditions the module cannot verify non-invasively are labeled **Not verified**.

## Strength and policy results

The strength score is a heuristic based on length, character classes, and recognizable patterns. It is not a guarantee of resistance to guessing, phishing, malware, reuse, or targeted attacks. Policy compliance reports only whether the selected rules were met; it is not a strength assessment. Length is counted in Unicode code points. Combining marks count separately from their base characters.

No external password breach-checking service is used. Do not interpret a high score or a passing policy audit as proof that a password is safe to reuse or has never been exposed.

## Scope limitations

This release does not include password generation, account storage, backend processing, or breach lookup. Privacy tests use synthetic input and do not validate every browser, extension, application state, or future code path.
