import { test, expect } from "@playwright/test";

const analysisFixture = "synthetic-analysis-fixture-42!";
const policyFixture = "synthetic-policy-fixture-17!";


test("password generator honors selected classes and renders a plain-text result", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { name: "Password generator" })).toBeVisible();
  await page.locator("#password-length").fill("32");
  await page.getByLabel("Lowercase letters").uncheck();
  await page.getByLabel("Exclude I, l, 1, O, 0, and |").check();
  await page.getByLabel("Additional characters to exclude (optional)").fill("abcXYZ");
  await page.getByRole("button", { name: "Generate password", exact: true }).click();
  const metadata = await page.locator("#password-generation-result .generated-value").evaluate((output) => {
    const value = output.textContent;
    return {
      length: [...value].length,
      uppercase: /[A-Z]/.test(value),
      lowercase: /[a-z]/.test(value),
      numbers: /[0-9]/.test(value),
      symbols: /[^a-zA-Z0-9]/.test(value),
      ambiguous: /[Il1O0|]/.test(value),
      customExcluded: /[abcXYZ]/.test(value),
      textOnly: output.children.length === 0
    };
  });
  expect(metadata).toEqual({ length: 32, uppercase: true, lowercase: false, numbers: true, symbols: true, ambiguous: false, customExcluded: false, textOnly: true });
});

test("bulk password generator returns distinct values with individual and batch copy controls", async ({ page }) => {
  await page.goto("/");
  await page.locator("#password-length").fill("24");
  await page.locator("#password-batch-count").fill("4");
  await page.getByRole("button", { name: "Generate password batch" }).click();
  const values = await page.locator("#password-batch-result .generated-value").allTextContents();
  expect(values).toHaveLength(4);
  expect(new Set(values).size).toBe(4);
  await expect(page.locator("#password-batch-result")).toContainText("Copy all");
  await expect(page.locator("#password-batch-result .batch-password-item button")).toHaveCount(4);
});

test("PIN generator renders the requested numeric length and preserves leading zeroes", async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(window.crypto, "getRandomValues", {
      configurable: true,
      value(buffer) { buffer.fill(0); return buffer; }
    });
  });
  await page.goto("/");
  await page.locator("#pin-length").fill("6");
  await page.getByRole("button", { name: "Generate PIN" }).click();
  await expect(page.locator("#pin-generation-result .generated-value")).toHaveText("000000");
});

test("passphrase generator honors count, separator, capitalization, and number settings", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { name: "Passphrase generator" })).toBeVisible();
  await expect(page.locator("#passphrase-word-count")).toHaveAttribute("min", "6");
  await expect(page.locator("#passphrase-word-count")).toHaveAttribute("max", "10");
  await expect(page.locator("#passphrase-word-count")).toHaveAttribute("step", "1");
  await expect(page.locator("#passphrase-generator a")).toHaveAttribute("href", "https://www.eff.org/dice");
  await expect(page.locator("#passphrase-generator a")).toHaveAttribute("rel", "noopener noreferrer");
  await page.locator("#passphrase-word-count").fill("6");
  await page.locator("#passphrase-separator").fill(".");
  await page.getByLabel("Capitalize each word").check();
  await page.getByLabel("Add a four-digit suffix").check();
  await page.getByRole("button", { name: "Generate passphrase" }).click();
  const metadata = await page.locator("#passphrase-generation-result .generated-value").evaluate((output) => {
    const parts = output.textContent.split(".");
    const words = parts.slice(0, -1);
    return {
      wordCount: words.length,
      capitalized: words.every((word) => /^[A-Z][a-z]+(?:-[a-z]+)*$/.test(word)),
      numberSuffix: /^\d{4}$/.test(parts.at(-1)),
      textOnly: output.children.length === 0
    };
  });
  expect(metadata).toEqual({ wordCount: 6, capitalized: true, numberSuffix: true, textOnly: true });
});


test("all generators fail closed when Web Crypto throws", async ({ page }) => {
  await page.addInitScript(() => {
    window.__randomCalls = 0;
    Object.defineProperty(window.crypto, "getRandomValues", {
      configurable: true,
      value() { window.__randomCalls += 1; throw new Error("synthetic provider failure"); }
    });
  });
  await page.goto("/");
  await page.locator("#breach-password").fill("not-sent-without-consent");
  await page.getByRole("button", { name: "Check known breach data" }).click();
  await page.getByRole("button", { name: "Generate password", exact: true }).click();
  await page.getByRole("button", { name: "Generate passphrase" }).click();
  await page.getByRole("button", { name: "Generate PIN" }).click();
  await expect(page.locator("#password-generation-result")).toContainText("Secure randomness is unavailable or failed");
  await expect(page.locator("#passphrase-generation-result")).toContainText("Secure randomness is unavailable or failed");
  await expect(page.locator("#pin-generation-result")).toContainText("Secure randomness is unavailable or failed");
  const result = await page.evaluate(() => ({ calls: window.__randomCalls, outputs: document.querySelectorAll(".generated-value").length }));
  expect(result).toEqual({ calls: 3, outputs: 0 });
});

test("analysis section renders results without echoing the entered value", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { name: "Password analysis" })).toBeVisible();
  await page.getByLabel("Password to analyze").fill(analysisFixture);
  await page.getByRole("button", { name: "Analyze password" }).click();
  await expect(page.locator("#analysis-result")).toContainText("Heuristic score:");
  await expect(page.locator("#analysis-result")).toContainText("Unicode code points");
  await expect(page.locator("#analysis-result")).not.toContainText(analysisFixture);
});

test("candidate comparison ranks summaries without echoing candidate values", async ({ page }) => {
  const candidates = ["aaaaaaaa", "kP9#mX2$vL8!qZ4@wR7*", "aaaaaaaa"];
  await page.goto("/");
  await expect(page.getByRole("heading", { name: "Password candidate comparison" })).toBeVisible();
  await page.locator("#comparison-candidates").fill(candidates.join("\n"));
  await page.getByRole("button", { name: "Compare candidates" }).click();
  const result = page.locator("#comparison-result");
  await expect(result).toContainText("Rank 1: Candidate 2");
  await expect(result).toContainText("exact duplicate of candidate 1");
  for (const candidate of candidates) {
    await expect(result).not.toContainText(candidate);
  }
  await expect(result.locator(".comparison-item")).toHaveCount(3);
});

test("editable policy section reports individual rules without echoing input", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { name: "Password policy audit" })).toBeVisible();
  await page.getByLabel("Password to audit").fill(policyFixture);
  await page.getByLabel("Minimum length").fill("30");
  await page.getByRole("button", { name: "Audit against policy" }).click();
  await expect(page.locator("#policy-result")).toContainText("Policy requirements not met");
  await expect(page.locator("#policy-result")).toContainText("Must be at least 30 code points");
  await expect(page.locator("#policy-result")).not.toContainText(policyFixture);
});

test("policy simulator compares compliance without echoing candidate values", async ({ page }) => {
  await page.goto("/");
  const candidates = ["SyntheticCandidate1!", "weak"];
  await page.getByLabel("Test candidates (one per line)").fill(candidates.join("\n"));
  await page.getByRole("button", { name: "Simulate policy" }).click();
  const result = page.locator("#policy-simulator-result");
  await expect(result).toContainText("1 of 2 candidates meet this policy");
  await expect(result).toContainText("Policy rule coverage");
  for (const candidate of candidates) await expect(result).not.toContainText(candidate);
});


test("personal security audit combines local findings without echoing input", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { name: "Password security audit" })).toBeVisible();
  await page.getByLabel("Test password for local audit").fill(analysisFixture);
  await page.getByRole("button", { name: "Generate security audit" }).click();
  const report = page.locator("#security-audit-result");
  await expect(report).toContainText("Heuristic strength:");
  await expect(report).toContainText("Policy:");
  await expect(report).toContainText("Breach status: not checked");
  await expect(report).toContainText("Recommended next steps");
  await expect(report).not.toContainText(analysisFixture);
  await expect(page.locator("#security-audit-password")).toHaveValue("");
});

test("security audit exports a password-free JSON report", async ({ page }) => {
  await page.goto("/");
  const testValue = "synthetic-export-value-42!";
  await page.locator("#security-audit-password").fill(testValue);
  await page.getByRole("button", { name: "Generate security audit" }).click();
  const exportButton = page.getByRole("button", { name: "Export password-free JSON report" });
  await expect(exportButton).toBeVisible();
  const downloadPromise = page.waitForEvent("download");
  await exportButton.click();
  const download = await downloadPromise;
  expect(download.suggestedFilename()).toBe("passguard-security-audit.json");
  const downloadPath = await download.path();
  const { readFile } = await import("node:fs/promises");
  const report = JSON.parse(await readFile(downloadPath, "utf8"));
  expect(report.schemaVersion).toBe(1);
  expect(report.assessment).toBeTruthy();
  expect(JSON.stringify(report)).not.toContain(testValue);
  expect(report).not.toHaveProperty("password");
});

test("breach lookup sends only a five-character SHA-1 prefix after consent", async ({ page }) => {
  const fullHash = "5BAA61E4C9B93F3F0682250B6CF8331B7EE68FD8";
  const suffix = fullHash.slice(5);
  let observedUrl = "";
  let observedPadding = "";
  await page.route("https://api.pwnedpasswords.com/range/**", async (route) => {
    if (route.request().method() === "OPTIONS") {
      await route.fulfill({ status: 204, headers: {
        "access-control-allow-origin": "*",
        "access-control-allow-methods": "GET",
        "access-control-allow-headers": "add-padding"
      } });
      return;
    }
    observedUrl = route.request().url();
    observedPadding = route.request().headers()["add-padding"];
    await route.fulfill({ status: 200, contentType: "text/plain", headers: { "access-control-allow-origin": "*" }, body: suffix + ":42\n" });
  });
  await page.goto("/");
  await page.locator("#breach-password").fill("password");
  await page.getByRole("button", { name: "Check known breach data" }).click();
  await expect(page.locator("#breach-check-result")).toContainText("No online check has been performed");
  await page.getByLabel(/I understand that a five-character SHA-1 hash prefix/).check();
  await page.getByRole("button", { name: "Check known breach data" }).click();
  await expect(page.locator("#breach-check-result")).toContainText("Password found in known breach data");
  await expect(page.locator("#breach-check-result")).toContainText("42 times");
  expect(observedUrl).toBe("https://api.pwnedpasswords.com/range/5BAA6");
  expect(observedUrl).not.toContain(fullHash);
  expect(observedPadding).toBe("true");
  await expect(page.locator("#breach-password")).toHaveValue("");
  await expect(page.getByLabel(/I understand that a five-character SHA-1 hash prefix/)).not.toBeChecked();
});
test("comparison and policy simulator provide explicit input and result clearing", async ({ page }) => {
  await page.goto("/");
  const comparison = page.locator("#comparison-candidates");
  await comparison.fill("synthetic-candidate-one-123!\nsynthetic-candidate-two-456!");
  await page.getByRole("button", { name: "Compare candidates" }).click();
  await expect(page.locator("#comparison-result .comparison-item")).toHaveCount(2);
  await page.getByRole("button", { name: "Clear candidates" }).first().click();
  await expect(comparison).toHaveValue("");
  await expect(page.locator("#comparison-result")).toContainText("Comparison summaries will appear here.");
  await expect(comparison).toBeFocused();

  const simulator = page.locator("#policy-simulator-candidates");
  await simulator.fill("synthetic-candidate-one-123!\nsynthetic-candidate-two-456!");
  await page.getByRole("button", { name: "Simulate policy" }).click();
  await expect(page.locator("#policy-simulator-result")).toContainText("candidates meet this policy");
  await page.getByRole("button", { name: "Clear candidates" }).last().click();
  await expect(simulator).toHaveValue("");
  await expect(page.locator("#policy-simulator-result")).toContainText("Simulation summaries will appear here.");
  await expect(simulator).toBeFocused();
});

test("diagnostics section labels available and unverifiable checks", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { name: "Security diagnostics" })).toBeVisible();
  await page.getByRole("button", { name: "Run diagnostics" }).click();
  await expect(page.locator("#diagnostics-result")).toContainText("Available");
  await expect(page.locator("#diagnostics-result")).toContainText("Not verified");
  await expect(page.locator("#diagnostics-result")).toContainText("Password persistence behavior");
});

test("all tool actions avoid network, storage, and console side effects", async ({ page }) => {
  const externalRequests = [];
  const pageErrors = [];
  page.on("request", (request) => {
    if (!request.url().startsWith("http://127.0.0.1:4173/")) externalRequests.push(request.url());
  });
  page.on("pageerror", (error) => pageErrors.push(error.message));
  await page.addInitScript(() => {
    const counts = { network: 0, storage: 0, console: 0 };
    Object.defineProperty(window, "__passGuardChecks", { value: counts });

    for (const method of ["log", "info", "warn", "error", "debug"]) {
      console[method] = () => { counts.console += 1; };
    }
    window.fetch = () => { counts.network += 1; return Promise.reject(new Error("Blocked in test")); };
    XMLHttpRequest.prototype.open = function () { counts.network += 1; };
    XMLHttpRequest.prototype.send = function () { counts.network += 1; };
    const NativeWebSocket = window.WebSocket;
    window.WebSocket = new Proxy(NativeWebSocket, {
      construct(target, args, newTarget) {
        counts.network += 1;
        return Reflect.construct(target, args, newTarget);
      }
    });
    if (navigator.sendBeacon) {
      Object.defineProperty(navigator, "sendBeacon", {
        configurable: true,
        value: () => { counts.network += 1; return false; }
      });
    }

    for (const key of ["localStorage", "sessionStorage"]) {
      const storage = window[key];
      const proxy = new Proxy(storage, {
        get(target, property) {
          counts.storage += 1;
          const value = Reflect.get(target, property, target);
          return typeof value === "function" ? value.bind(target) : value;
        },
        set(target, property, value) {
          counts.storage += 1;
          return Reflect.set(target, property, value, target);
        }
      });
      Object.defineProperty(window, key, { configurable: true, get() { counts.storage += 1; return proxy; } });
    }
    const cookieDescriptor = Object.getOwnPropertyDescriptor(Document.prototype, "cookie");
    if (cookieDescriptor?.configurable) {
      Object.defineProperty(document, "cookie", {
        configurable: true,
        get() { counts.storage += 1; return cookieDescriptor.get.call(document); },
        set(value) { counts.storage += 1; cookieDescriptor.set.call(document, value); }
      });
    }
    if (window.indexedDB) {
      const indexedDB = window.indexedDB;
      Object.defineProperty(window, "indexedDB", {
        configurable: true,
        get() { counts.storage += 1; return indexedDB; }
      });
    }
  });

  await page.goto("/");
  await page.getByRole("button", { name: "Generate password", exact: true }).click();
  await page.getByRole("button", { name: "Generate passphrase" }).click();
  await page.getByRole("button", { name: "Generate PIN" }).click();
  await page.getByLabel("Password to analyze").fill(analysisFixture);
  await page.getByRole("button", { name: "Analyze password" }).click();
  await page.locator("#comparison-candidates").fill("synthetic-first-candidate-111\nsynthetic-second-candidate-222");
  await page.getByRole("button", { name: "Compare candidates" }).click();
  await page.getByLabel("Password to audit").fill(policyFixture);
  await page.getByRole("button", { name: "Audit against policy" }).click();
  await page.getByLabel("Test password for local audit").fill("SyntheticAuditCandidate-44!");
  await page.getByRole("button", { name: "Generate security audit" }).click();
  await page.getByRole("button", { name: "Run diagnostics" }).click();

  const counts = await page.evaluate(() => window.__passGuardChecks);
  expect(counts).toEqual({ network: 0, storage: 0, console: 0 });
  expect(externalRequests).toEqual([]);
  expect(pageErrors).toEqual([]);
});


test("responsive layouts fit mobile, tablet, and desktop viewports", async ({ page }, testInfo) => {
  const viewports = [
    { name: "mobile", width: 390, height: 844, columns: 1 },
    { name: "tablet", width: 768, height: 1024, columns: 2 },
    { name: "desktop", width: 1440, height: 900, columns: 2 }
  ];

  for (const viewport of viewports) {
    await page.setViewportSize({ width: viewport.width, height: viewport.height });
    await page.goto("/");
    await page.getByRole("button", { name: "Generate password", exact: true }).click();
    await page.getByRole("button", { name: "Generate passphrase" }).click();
    await expect(page.locator("#password-generation-result .generated-value")).toBeVisible();
    await expect(page.locator("#passphrase-generation-result .generated-value")).toBeVisible();
    await page.getByRole("button", { name: "Generate PIN" }).click();
    await expect(page.locator("#pin-generation-result .generated-value")).toBeVisible();
    await page.getByLabel("Password to analyze").fill(analysisFixture);
    await page.getByRole("button", { name: "Analyze password" }).click();
    await page.getByLabel("Password to audit").fill(policyFixture);
    await page.getByRole("button", { name: "Audit against policy" }).click();
    await page.getByRole("button", { name: "Run diagnostics" }).click();

    const measurements = await page.evaluate(() => ({
      viewportWidth: window.innerWidth,
      documentWidth: document.documentElement.scrollWidth,
      overflowElements: [...document.querySelectorAll("body *")].map((element) => {
        const rect = element.getBoundingClientRect();
        return { tag: element.tagName, id: element.id, className: typeof element.className === "string" ? element.className : "", left: Math.round(rect.left), right: Math.round(rect.right), width: Math.round(rect.width) };
      }).filter((element) => element.right > window.innerWidth + 1 || element.left < -1).slice(0, 12),
      toolColumns: getComputedStyle(document.querySelector(".tool-grid")).gridTemplateColumns.split(" ").length,
      diagnosticColumns: getComputedStyle(document.querySelector(".diagnostic-list")).gridTemplateColumns.split(" ").length,
      navLabelsStayOnOneLine: [...document.querySelectorAll(".site-nav a")].every((link) => getComputedStyle(link).whiteSpace === "nowrap")
    }));
    if (measurements.documentWidth > measurements.viewportWidth) console.log("Horizontal overflow diagnostic:", JSON.stringify(measurements.overflowElements));
    expect(measurements.documentWidth).toBeLessThanOrEqual(measurements.viewportWidth);
    expect(measurements.toolColumns).toBe(viewport.columns);
    expect(measurements.diagnosticColumns).toBe(viewport.columns);
    expect(measurements.navLabelsStayOnOneLine).toBe(true);
    await expect(page.locator("#password-generation-result .generated-value")).toBeVisible();
    await expect(page.locator("#passphrase-generation-result .generated-value")).toBeVisible();
    await expect(page.locator("#pin-generation-result .generated-value")).toBeVisible();
    await expect(page.locator("#analysis-result .result-heading")).toBeVisible();
    await expect(page.locator("#policy-result .result-heading")).toBeVisible();
    await expect(page.locator("#diagnostics-result .diagnostic-list")).toBeVisible();
    await page.reload();
    await page.screenshot({ path: testInfo.outputPath(`layout-${viewport.name}.png`), fullPage: true });
  }
});


test("URL inspector reports local indicators without exposing URL secrets or making requests", async ({ page }) => {
  const requests = [];
  await page.goto("/");
  page.on("request", (request) => requests.push(request.url()));
  const before = requests.length;
  await page.locator("#url-inspector-input").fill("http://alice:secret@xn--e1afmkfd.example.a.b.c.d.e:8080/private?token=private-value");
  await page.getByRole("button", { name: "Inspect URL locally" }).click();
  await expect(page.locator("#url-inspector-result")).toContainText("Multiple or high-priority warning signs");
  await expect(page.locator("#url-inspector-result")).toContainText("xn--e1afmkfd.example.a.b.c.d.e");
  await expect(page.locator("#url-inspector-result")).toContainText("Embedded sign-in information");
  const report = await page.locator("#url-inspector-result").innerText();
  expect(report).not.toContain("secret");
  expect(report).not.toContain("private-value");
  expect(report).not.toContain("/private");
  expect(requests).toHaveLength(before);
  await expect(page.locator("#url-inspector-input")).toHaveValue("");
});

test("URL inspector distinguishes no obvious indicators from a safety guarantee", async ({ page }) => {
  await page.goto("/");
  await page.locator("#url-inspector-input").fill("https://example.com/path");
  await page.getByRole("button", { name: "Inspect URL locally" }).click();
  await expect(page.locator("#url-inspector-result")).toContainText("No obvious indicators found");
  await expect(page.locator("#url-inspector-result")).toContainText("No indicators in this limited local checklist");
  await expect(page.locator("#url-inspector")).toContainText("not a reputation service");
});


test("guessing-cost simulator calculates a theoretical scenario without password input", async ({ page }) => {
  await page.goto("/");
  await page.locator("#guessing-lab-length").fill("2");
  await page.locator("#guessing-lab-pool").selectOption("26");
  await page.locator("#guessing-lab-rate").selectOption("1000");
  await page.getByRole("button", { name: "Calculate theoretical search space" }).click();
  await expect(page.locator("#guessing-lab-result")).toContainText("676");
  await expect(page.locator("#guessing-lab-result")).toContainText("9.4 bits");
  await expect(page.locator("#guessing-lab-result")).toContainText("less than 1 second");
  await expect(page.locator("#guessing-lab")).toContainText("never attempts password guesses");
});

test("guessing-cost simulator applies native length constraints", async ({ page }) => {
  await page.goto("/");
  const lengthInput = page.locator("#guessing-lab-length");
  await expect(lengthInput).toHaveAttribute("min", "1");
  await expect(lengthInput).toHaveAttribute("max", "128");
  await lengthInput.fill("0");
  const isBelowMinimum = await lengthInput.evaluate((input) => input.validity.rangeUnderflow);
  expect(isBelowMinimum).toBe(true);
});


test("security audit exposes print-to-PDF only after generating a report", async ({ page }) => {
  await page.addInitScript(() => {
    window.__printCalled = false;
    window.print = () => { window.__printCalled = true; };
  });
  await page.goto("/");
  const printButton = page.locator("#print-security-audit");
  await expect(printButton).toBeHidden();
  await page.locator("#security-audit-password").fill("synthetic-print-report-42!");
  await page.getByRole("button", { name: "Generate security audit" }).click();
  await expect(printButton).toBeVisible();
  await printButton.click();
  expect(await page.evaluate(() => window.__printCalled)).toBe(true);
});


test("security learning center grades the offline quiz and explains each answer", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator("#security-quiz-questions fieldset")).toHaveCount(6);
  for (let index = 0; index < 6; index += 1) {
    await page.locator(`input[name="question-${index}"]`).first().check();
  }
  await page.getByRole("button", { name: "Grade my answers" }).click();
  await expect(page.locator("#security-quiz-result")).toContainText("Your score:");
  await expect(page.locator("#security-quiz-result .result-list li")).toHaveCount(6);
  await expect(page.locator("#security-quiz-result")).toContainText("HTTPS protects data in transit");
  await page.getByRole("button", { name: "Reset quiz" }).click();
  await expect(page.locator("#security-quiz-result")).toContainText("Answer all questions");
  await expect(page.locator('input[name="question-0"]:checked')).toHaveCount(0);
});


test("production document declares restrictive script and referrer policies", async ({ page }) => {
  await page.goto("/");
  const csp = await page.locator('meta[http-equiv="Content-Security-Policy"]').getAttribute("content");
  expect(csp).toContain("default-src 'self'");
  expect(csp).toContain("script-src 'self'");
  expect(csp).toContain("object-src 'none'");
  expect(csp).toContain("https://api.pwnedpasswords.com");
  expect(csp).not.toContain("ws://localhost");
  expect(csp).not.toContain("ws://127.0.0.1");
  expect(csp).not.toContain("wss://localhost");
  expect(csp).not.toContain("wss://127.0.0.1");
  await expect(page.locator('meta[name="referrer"]')).toHaveAttribute("content", "no-referrer");
  await expect(page.locator("#page-title")).toBeVisible();
});


test("interactive controls have accessible names and form fields have labels", async ({ page }) => {
  await page.goto("/");
  const unnamedButtons = await page.locator("button").evaluateAll((buttons) => buttons
    .filter((button) => !button.innerText.trim() && !button.getAttribute("aria-label") && !button.getAttribute("title"))
    .map((button) => button.outerHTML));
  expect(unnamedButtons).toEqual([]);
  const unlabeledFields = await page.locator("input:not([type=hidden]), textarea, select").evaluateAll((fields) => fields
    .filter((field) => !field.labels?.length && !field.getAttribute("aria-label") && !field.getAttribute("aria-labelledby"))
    .map((field) => field.outerHTML));
  expect(unlabeledFields).toEqual([]);
  await expect(page.locator(".skip-link")).toHaveAttribute("href", "#main-content");
  await expect(page.locator("main#main-content")).toBeVisible();
});


test("dashboard shortcuts navigate to the primary PassGuard tools", async ({ page }) => {
  await page.goto("/");
  const shortcuts = page.locator(".dashboard-shortcuts a");
  await expect(shortcuts).toHaveCount(5);
  await expect(shortcuts.nth(0)).toHaveAttribute("href", "#password-generator");
  await expect(shortcuts.nth(1)).toHaveAttribute("href", "#analysis");
  await expect(shortcuts.nth(2)).toHaveAttribute("href", "#security-audit");
  await expect(shortcuts.nth(3)).toHaveAttribute("href", "#guessing-lab");
  await expect(shortcuts.nth(4)).toHaveAttribute("href", "#learning-center");
  await shortcuts.nth(2).click();
  await expect(page.locator("#security-audit-title")).toBeInViewport();
});


test("dashboard and learning cards retain readable contrast in light theme", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator(".theme-toggle")).toHaveCount(1);
  await page.locator("#theme-toggle").click();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
  const colors = await page.evaluate(() => ({
    dashboard: getComputedStyle(document.querySelector(".dashboard-link")).color,
    lesson: getComputedStyle(document.querySelector(".lesson-card p")).color
  }));
  expect(colors.dashboard).toBe("rgb(23, 34, 53)");
  expect(colors.lesson).toBe("rgb(94, 109, 128)");
});


test("tool sections retain their assigned sequential numbers", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator("#password-generator .step-number")).toHaveText("01");
  await expect(page.locator("#passphrase-generator .step-number")).toHaveText("02");
  await expect(page.locator("#pin-generator .step-number")).toHaveText("03");
  await expect(page.locator("#analysis .step-number")).toHaveText("04");
  await expect(page.locator("#comparison .step-number")).toHaveText("05");
  await expect(page.locator("#policy .step-number")).toHaveText("06");
  await expect(page.locator("#security-audit .step-number")).toHaveText("07");
  await expect(page.locator("#breach-check .step-number")).toHaveText("08");
  await expect(page.locator("#guessing-lab .step-number")).toHaveText("09");
  await expect(page.locator("#url-inspector .step-number")).toHaveText("10");
  await expect(page.locator("#crypto-lab .step-number")).toHaveText("11");
  await expect(page.locator("#learning-center .step-number")).toHaveText("12");
  await expect(page.locator("#diagnostics .step-number")).toHaveText("13");
});
