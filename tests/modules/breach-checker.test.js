import { describe, it, vi } from "vitest";
import assert from "node:assert/strict";
import { checkPasswordExposure } from "../../src/modules/breach-checker.js";

const knownHash = "5BAA61E4C9B93F3F0682250B6CF8331B7EE68FD8";
const prefix = knownHash.slice(0, 5);
const suffix = knownHash.slice(5);
const cryptoApi = globalThis.crypto;

describe("Pwned Passwords breach checker", () => {
  it("sends only the first five SHA-1 characters and matches the suffix locally", async () => {
    const fetchImpl = vi.fn().mockResolvedValue({
      ok: true,
      text: async () => `${suffix}:42\nAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA:0`
    });
    const result = await checkPasswordExposure("password", { cryptoApi, fetchImpl });
    assert.deepEqual(result, { found: true, occurrences: 42 });
    assert.equal(fetchImpl.mock.calls.length, 1);
    const [url, options] = fetchImpl.mock.calls[0];
    assert.equal(url, `https://api.pwnedpasswords.com/range/${prefix}`);
    assert.equal(url.includes(knownHash), false);
    assert.equal(options.headers["Add-Padding"], "true");
    assert.equal(options.credentials, "omit");
    assert.equal(options.referrerPolicy, "no-referrer");
    assert.equal(options.cache, "no-store");
  });

  it("returns not found when the full suffix is absent or only padded", async () => {
    const fetchImpl = vi.fn().mockResolvedValue({
      ok: true,
      text: async () => `AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA:0`
    });
    assert.deepEqual(await checkPasswordExposure("password", { cryptoApi, fetchImpl }), {
      found: false,
      occurrences: 0
    });
  });

  it("rejects empty or non-string input without making a request", async () => {
    const fetchImpl = vi.fn();
    await assert.rejects(checkPasswordExposure("", { cryptoApi, fetchImpl }), /non-empty/);
    await assert.rejects(checkPasswordExposure(null, { cryptoApi, fetchImpl }), /non-empty/);
    assert.equal(fetchImpl.mock.calls.length, 0);
  });

  it("fails closed if Web Crypto SHA-1 is unavailable", async () => {
    const fetchImpl = vi.fn();
    await assert.rejects(checkPasswordExposure("password", {
      cryptoApi: {},
      fetchImpl
    }), /unavailable/);
    assert.equal(fetchImpl.mock.calls.length, 0);
  });

  it("does not make a request if local hashing fails", async () => {
    const fetchImpl = vi.fn();
    const brokenCrypto = { subtle: { digest: vi.fn().mockRejectedValue(new Error("blocked")) } };
    await assert.rejects(checkPasswordExposure("password", {
      cryptoApi: brokenCrypto,
      fetchImpl
    }), /hashed locally/);
    assert.equal(fetchImpl.mock.calls.length, 0);
  });

  it("reports network and unsuccessful HTTP responses without exposing input", async () => {
    const networkFailure = vi.fn().mockRejectedValue(new Error("network detail"));
    await assert.rejects(checkPasswordExposure("synthetic-secret", {
      cryptoApi,
      fetchImpl: networkFailure
    }), /could not reach/);
    const httpFailure = vi.fn().mockResolvedValue({ ok: false });
    await assert.rejects(checkPasswordExposure("synthetic-secret", {
      cryptoApi,
      fetchImpl: httpFailure
    }), /unsuccessful response/);
  });

  it("rejects malformed response lines rather than reporting a false no-match", async () => {
    const fetchImpl = vi.fn().mockResolvedValue({
      ok: true,
      text: async () => `not-a-hash:999\n${suffix}:invalid`
    });
    await assert.rejects(checkPasswordExposure("password", { cryptoApi, fetchImpl }), /invalid response format/);
  });

  it("rejects an empty response rather than reporting a false no-match", async () => {
    const fetchImpl = vi.fn().mockResolvedValue({ ok: true, text: async () => "" });
    await assert.rejects(checkPasswordExposure("password", { cryptoApi, fetchImpl }), /empty or invalid response/);
  });
});
