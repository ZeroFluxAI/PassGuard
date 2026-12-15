import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("../../src/modules/secure-random.js", () => ({
  randomIndexBelow: vi.fn(() => 0)
}));

import { generatePassphrase } from "../../src/modules/passphrase-generator.js";

describe("generatePassphrase", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("selects distinct words when sampling without replacement", () => {
    const phrase = generatePassphrase({
      wordCount: 8,
      separator: "-",
      capitalize: false,
      includeNumber: false
    });
    const words = phrase.split("-");
    expect(words).toHaveLength(8);
    expect(new Set(words).size).toBe(8);
  });

  it("supports the optional four-digit suffix", () => {
    const phrase = generatePassphrase({
      wordCount: 3,
      separator: "-",
      includeNumber: true
    });
    expect(phrase.split("-")).toHaveLength(4);
    expect(phrase.split("-").at(-1)).toMatch(/^\d{4}$/);
  });

  it("rejects a word count outside the supported range", () => {
    expect(() => generatePassphrase({
      wordCount: 2,
      separator: "-"
    })).toThrow(/word count/i);
  });
});
