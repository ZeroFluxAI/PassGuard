import { afterEach, describe, expect, it, vi } from "vitest";
import { randomIndexBelow } from "../../src/modules/secure-random.js";

afterEach(() => vi.unstubAllGlobals());

describe("unbiased secure random selection", () => {
  it("rejects out-of-range samples before reducing modulo the range", () => {
    const samples = [0xffff_ffff, 5];
    const getRandomValues = vi.fn((buffer) => {
      buffer[0] = samples.shift();
      return buffer;
    });
    vi.stubGlobal("crypto", { getRandomValues });

    const result = randomIndexBelow(3);
    expect(result).toBe(2);
    expect(getRandomValues).toHaveBeenCalledTimes(2);
  });

  it("returns a number inside the requested range", () => {
    vi.stubGlobal("crypto", {
      getRandomValues(buffer) { buffer[0] = 0xffff_fffe; return buffer; }
    });
    expect(randomIndexBelow(17)).toBeLessThan(17);
    expect(randomIndexBelow(17)).toBeGreaterThanOrEqual(0);
  });

  it("rejects invalid ranges", () => {
    expect(() => randomIndexBelow(0)).toThrow(TypeError);
    expect(() => randomIndexBelow(1.5)).toThrow(TypeError);
    expect(() => randomIndexBelow(0x1_0000_0001)).toThrow(TypeError);
  });

  it("fails when Web Crypto is unavailable", () => {
    vi.stubGlobal("crypto", undefined);
    expect(() => randomIndexBelow(10)).toThrow("Secure randomness is unavailable.");
  });

  it("fails when Web Crypto throws instead of falling back", () => {
    const getRandomValues = vi.fn(() => { throw new Error("synthetic provider failure"); });
    vi.stubGlobal("crypto", { getRandomValues });
    expect(() => randomIndexBelow(10)).toThrow("Secure randomness failed.");
    expect(getRandomValues).toHaveBeenCalledTimes(1);
  });

  it("stops after the bounded rejection limit", () => {
    const getRandomValues = vi.fn((buffer) => { buffer[0] = 0xffff_ffff; return buffer; });
    vi.stubGlobal("crypto", { getRandomValues });
    expect(() => randomIndexBelow(3)).toThrow("could not produce an unbiased selection");
    expect(getRandomValues).toHaveBeenCalledTimes(128);
  });
});
