import { afterEach, describe, expect, it, vi } from "vitest";
import { generatePassword } from "../../src/modules/password-generator.js";

afterEach(() => vi.unstubAllGlobals());

const options = {
  length: 24,
  uppercase: true,
  lowercase: true,
  numbers: true,
  symbols: true
};

function useDeterministicCrypto(value = 0) {
  const getRandomValues = vi.fn((buffer) => { buffer.fill(value); return buffer; });
  vi.stubGlobal("crypto", { getRandomValues });
  return getRandomValues;
}

describe("password generator", () => {
  it("returns the requested length and includes every enabled category", () => {
    useDeterministicCrypto();
    const generated = generatePassword(options);
    const checks = {
      length: [...generated].length === options.length,
      uppercase: /[A-Z]/.test(generated),
      lowercase: /[a-z]/.test(generated),
      numbers: /[0-9]/.test(generated),
      symbols: /[^a-zA-Z0-9]/.test(generated)
    };
    expect(checks).toEqual({ length: true, uppercase: true, lowercase: true, numbers: true, symbols: true });
  });

  it("supports a single selected category and boundary lengths", () => {
    useDeterministicCrypto();
    const short = generatePassword({ ...options, length: 8, uppercase: false, lowercase: true, numbers: false, symbols: false });
    const long = generatePassword({ ...options, length: 128 });
    expect([...short].length).toBe(8);
    expect([...long].length).toBe(128);
    expect(/^[a-z]+$/.test(short)).toBe(true);
  });

  it("omits the documented ambiguous characters when requested", () => {
    useDeterministicCrypto();
    const generated = generatePassword({ ...options, excludeAmbiguous: true });
    expect(/[Il1O0|]/.test(generated)).toBe(false);
  });

  it("excludes user-selected characters from every enabled class", () => {
    useDeterministicCrypto();
    const generated = generatePassword({ ...options, excludeCharacters: "aA0!" });
    expect(/[aA0!]/.test(generated)).toBe(false);
    expect([...generated]).toHaveLength(options.length);
  });

  it("combines ambiguous and custom exclusions", () => {
    useDeterministicCrypto();
    const generated = generatePassword({ ...options, excludeAmbiguous: true, excludeCharacters: "abcXYZ" });
    expect(/[Il1O0|abcXYZ]/.test(generated)).toBe(false);
  });

  it("rejects exclusions that empty a selected character class", () => {
    expect(() => generatePassword({
      ...options, uppercase: false, lowercase: false, numbers: true, symbols: false,
      excludeCharacters: "0123456789"
    })).toThrow("Your exclusions remove every character from a selected class.");
  });

  it("rejects malformed or excessively long exclusion input", () => {
    expect(() => generatePassword({ ...options, excludeCharacters: 123 })).toThrow(TypeError);
    expect(() => generatePassword({ ...options, excludeCharacters: "x".repeat(65) })).toThrow(TypeError);
  });

  it("uses crypto.getRandomValues and does not call Math.random", () => {
    const getRandomValues = useDeterministicCrypto();
    const mathRandom = vi.spyOn(Math, "random").mockImplementation(() => { throw new Error("forbidden"); });
    generatePassword(options);
    expect(getRandomValues).toHaveBeenCalled();
    expect(mathRandom).not.toHaveBeenCalled();
  });

  it("rejects missing or invalid options", () => {
    expect(() => generatePassword()).toThrow(TypeError);
    expect(() => generatePassword(null)).toThrow(TypeError);
    expect(() => generatePassword({ ...options, length: 7 })).toThrow(TypeError);
    expect(() => generatePassword({ ...options, length: 129 })).toThrow(TypeError);
    expect(() => generatePassword({ ...options, length: 8.5 })).toThrow(TypeError);
    expect(() => generatePassword({ ...options, uppercase: "yes" })).toThrow(TypeError);
    expect(() => generatePassword({ ...options, excludeAmbiguous: "true" })).toThrow(TypeError);
  });

  it("requires at least one enabled category", () => {
    const noneEnabled = { ...options, uppercase: false, lowercase: false, numbers: false, symbols: false };
    expect(() => generatePassword(noneEnabled)).toThrow("Enable at least one character class.");
  });

  it("fails safely when secure randomness is unavailable", () => {
    vi.stubGlobal("crypto", undefined);
    expect(() => generatePassword(options)).toThrow("Secure randomness is unavailable.");
  });

  it("fails safely when the secure random provider errors", () => {
    vi.stubGlobal("crypto", { getRandomValues() { throw new Error("synthetic provider failure"); } });
    expect(() => generatePassword(options)).toThrow("Secure randomness failed.");
  });
});
