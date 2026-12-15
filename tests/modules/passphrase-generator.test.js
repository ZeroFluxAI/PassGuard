import { afterEach, describe, expect, it, vi } from "vitest";
import { generatePassphrase } from "../../src/modules/passphrase-generator.js";
import { PASSPHRASE_WORDS } from "../../src/modules/passphrase-word-list.js";

afterEach(() => vi.unstubAllGlobals());

const options = { wordCount: 8, separator: "-" };

function useDeterministicCrypto(value = 0) {
  const getRandomValues = vi.fn((buffer) => { buffer.fill(value); return buffer; });
  vi.stubGlobal("crypto", { getRandomValues });
  return getRandomValues;
}

describe("passphrase generator", () => {
  it("uses the bundled local word list and honors the requested count", () => {
    useDeterministicCrypto();
    const generated = generatePassphrase({ ...options, wordCount: 6 });
    const parts = generated.split(options.separator);
    const valid = parts.length === 6 && parts.every((word) => PASSPHRASE_WORDS.includes(word));
    expect(PASSPHRASE_WORDS).toHaveLength(7776);
    expect(PASSPHRASE_WORDS).toContain("felt-tip");
    expect(new Set(PASSPHRASE_WORDS).size).toBe(7776);
    expect(valid).toBe(true);
  });

  it("supports separator and capitalization settings", () => {
    useDeterministicCrypto();
    const generated = generatePassphrase({ wordCount: 6, separator: ".", capitalize: true });
    const parts = generated.split(".");
    const valid = parts.length === 6 && parts.every((word) => /^[A-Z][a-z]+(?:-[a-z]+)*$/.test(word));
    expect(valid).toBe(true);
  });

  it("appends exactly four cryptographically selected digits when requested", () => {
    useDeterministicCrypto();
    const generated = generatePassphrase({ wordCount: 6, separator: "-", includeNumber: true });
    const parts = generated.split("-");
    const valid = parts.length === 7 && parts.slice(0, 6).every((word) => PASSPHRASE_WORDS.includes(word)) && /^\d{4}$/.test(parts[3]);
    expect(valid).toBe(true);
  });

  it("uses crypto.getRandomValues and does not call Math.random", () => {
    const getRandomValues = useDeterministicCrypto();
    const mathRandom = vi.spyOn(Math, "random").mockImplementation(() => { throw new Error("forbidden"); });
    generatePassphrase(options);
    expect(getRandomValues).toHaveBeenCalled();
    expect(mathRandom).not.toHaveBeenCalled();
  });

  it("rejects invalid word counts", () => {
    expect(() => generatePassphrase()).toThrow(TypeError);
    expect(() => generatePassphrase(null)).toThrow(TypeError);
    expect(() => generatePassphrase({ ...options, wordCount: 2 })).toThrow(TypeError);
    expect(() => generatePassphrase({ ...options, wordCount: 5 })).toThrow(TypeError);
    expect(() => generatePassphrase({ ...options, wordCount: 11 })).toThrow(TypeError);
    expect(() => generatePassphrase({ ...options, wordCount: 3.5 })).toThrow(TypeError);
  });

  it("validates separators as printable strings of at most eight code points", () => {
    expect(() => generatePassphrase({ ...options, separator: "" })).toThrow(TypeError);
    expect(() => generatePassphrase({ ...options, separator: 3 })).toThrow(TypeError);
    expect(() => generatePassphrase({ ...options, separator: "x".repeat(9) })).toThrow(TypeError);
    expect(() => generatePassphrase({ ...options, separator: "x\n" })).toThrow(TypeError);
    useDeterministicCrypto();
    const emojiSeparator = String.fromCodePoint(0x1f600);
    const generated = generatePassphrase({ wordCount: 6, separator: emojiSeparator.repeat(8) });
    expect(generated.includes(emojiSeparator.repeat(8))).toBe(true);
  });

  it("validates optional flags", () => {
    expect(() => generatePassphrase({ ...options, capitalize: "yes" })).toThrow(TypeError);
    expect(() => generatePassphrase({ ...options, includeNumber: 1 })).toThrow(TypeError);
  });

  it("fails safely when secure randomness is unavailable", () => {
    vi.stubGlobal("crypto", undefined);
    expect(() => generatePassphrase(options)).toThrow("Secure randomness is unavailable.");
  });

  it("fails safely when the secure random provider errors", () => {
    vi.stubGlobal("crypto", { getRandomValues() { throw new Error("synthetic provider failure"); } });
    expect(() => generatePassphrase(options)).toThrow("Secure randomness failed.");
  });
});
