import { afterEach, describe, expect, it, vi } from "vitest";
import { generatePasswordBatch } from "../../src/modules/password-batch-generator.js";

afterEach(() => vi.unstubAllGlobals());

const options = {
  length: 24,
  uppercase: true,
  lowercase: true,
  numbers: true,
  symbols: true
};

function useChangingCrypto() {
  let counter = 0;
  const getRandomValues = vi.fn((buffer) => {
    for (let index = 0; index < buffer.length; index += 1) {
      buffer[index] = (counter++ * 2654435761) >>> 0;
    }
    return buffer;
  });
  vi.stubGlobal("crypto", { getRandomValues });
  return getRandomValues;
}

describe("password batch generator", () => {
  it("generates the requested number of distinct passwords", () => {
    useChangingCrypto();
    const batch = generatePasswordBatch(options, 5);
    expect(batch).toHaveLength(5);
    expect(new Set(batch).size).toBe(5);
    expect(batch.every((password) => [...password].length === options.length)).toBe(true);
  });

  it("supports the minimum and maximum batch sizes", () => {
    useChangingCrypto();
    expect(generatePasswordBatch(options, 1)).toHaveLength(1);
    useChangingCrypto( );
    expect(generatePasswordBatch(options, 10)).toHaveLength(10);
  });

  it("rejects invalid batch sizes", () => {
    expect(() => generatePasswordBatch(options, 0)).toThrow(TypeError);
    expect(() => generatePasswordBatch(options, 11)).toThrow(TypeError);
    expect(() => generatePasswordBatch(options, 2.5)).toThrow(TypeError);
    expect(() => generatePasswordBatch(options, "3")).toThrow(TypeError);
  });

  it("stops safely when repeated candidates exhaust the retry budget", () => {
    vi.stubGlobal("crypto", { getRandomValues(buffer) { buffer.fill(0); return buffer; } });
    expect(() => generatePasswordBatch(options, 2)).toThrow("Could not generate enough distinct passwords.");
  });

  it("propagates secure-randomness failures without returning a partial batch", () => {
    vi.stubGlobal("crypto", { getRandomValues() { throw new Error("synthetic provider failure"); } });
    expect(() => generatePasswordBatch(options, 3)).toThrow("Secure randomness failed.");
  });
});
