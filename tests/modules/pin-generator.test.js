import { afterEach, describe, expect, it, vi } from "vitest";
import { generatePin } from "../../src/modules/pin-generator.js";

afterEach(() => vi.unstubAllGlobals());

describe("PIN generator", () => {
  it("generates a numeric PIN with the requested length", () => {
    vi.stubGlobal("crypto", { getRandomValues(buffer) { buffer.fill(7); return buffer; } });
    expect(generatePin({ length: 6 })).toBe("777777");
  });

  it("preserves leading zeroes", () => {
    vi.stubGlobal("crypto", { getRandomValues(buffer) { buffer.fill(0); return buffer; } });
    expect(generatePin({ length: 4 })).toBe("0000");
  });

  it("supports the documented minimum and maximum lengths", () => {
    vi.stubGlobal("crypto", { getRandomValues(buffer) { buffer.fill(9); return buffer; } });
    expect(generatePin({ length: 4 })).toHaveLength(4);
    expect(generatePin({ length: 12 })).toHaveLength(12);
  });

  it("rejects invalid options and lengths", () => {
    expect(() => generatePin()).toThrow(TypeError);
    expect(() => generatePin(null)).toThrow(TypeError);
    expect(() => generatePin({ length: 3 })).toThrow(TypeError);
    expect(() => generatePin({ length: 13 })).toThrow(TypeError);
    expect(() => generatePin({ length: 4.5 })).toThrow(TypeError);
  });

  it("fails closed when secure randomness is unavailable or fails", () => {
    vi.stubGlobal("crypto", undefined);
    expect(() => generatePin({ length: 6 })).toThrow("Secure randomness is unavailable.");
    vi.stubGlobal("crypto", { getRandomValues() { throw new Error("provider failure"); } });
    expect(() => generatePin({ length: 6 })).toThrow("Secure randomness failed.");
  });
});
