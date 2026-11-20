import { test, expect } from "@playwright/test";

const analysisFixture = "synthetic-analysis-fixture-42!";
const policyFixture = "synthetic-policy-fixture-17!";

test("analysis section renders results without echoing the entered value", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { name: "Password analysis" })).toBeVisible();
  await page.getByLabel("Password to analyze").fill(analysisFixture);
  await page.getByRole("button", { name: "Analyze password" }).click();
  await expect(page.locator("#analysis-result")).toContainText("Heuristic score:");
  await expect(page.locator("#analysis-result")).toContainText("Unicode code points");
  await expect(page.locator("#analysis-result")).not.toContainText(analysisFixture);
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
  await page.getByLabel("Password to analyze").fill(analysisFixture);
  await page.getByRole("button", { name: "Analyze password" }).click();
  await page.getByLabel("Password to audit").fill(policyFixture);
  await page.getByRole("button", { name: "Audit against policy" }).click();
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
    await page.getByLabel("Password to analyze").fill(analysisFixture);
    await page.getByRole("button", { name: "Analyze password" }).click();
    await page.getByLabel("Password to audit").fill(policyFixture);
    await page.getByRole("button", { name: "Audit against policy" }).click();
    await page.getByRole("button", { name: "Run diagnostics" }).click();

    const measurements = await page.evaluate(() => ({
      viewportWidth: window.innerWidth,
      documentWidth: document.documentElement.scrollWidth,
      toolColumns: getComputedStyle(document.querySelector(".tool-grid")).gridTemplateColumns.split(" ").length,
      diagnosticColumns: getComputedStyle(document.querySelector(".diagnostic-list")).gridTemplateColumns.split(" ").length
    }));
    expect(measurements.documentWidth).toBeLessThanOrEqual(measurements.viewportWidth);
    expect(measurements.toolColumns).toBe(viewport.columns);
    expect(measurements.diagnosticColumns).toBe(viewport.columns);
    await expect(page.locator("#analysis-result .result-heading")).toBeVisible();
    await expect(page.locator("#policy-result .result-heading")).toBeVisible();
    await expect(page.locator("#diagnostics-result .diagnostic-list")).toBeVisible();
    await page.screenshot({ path: testInfo.outputPath(`layout-${viewport.name}.png`), fullPage: true });
  }
});
