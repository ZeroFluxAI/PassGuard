import { describe, expect, it } from "vitest";
import { estimateGuessingCost } from "../../src/modules/guessing-cost-simulator.js";

describe("estimateGuessingCost", () => {
  it("calculates a small search space and average exhaustive-search position", () => {
    expect(estimateGuessingCost({ length: 1, characterPoolSize: 10, guessesPerSecond: 1 })).toEqual({
      length: 1,
      characterPoolSize: 10,
      guessesPerSecond: 1,
      combinations: "10",
      averageGuesses: "5.5",
      estimatedTime: "5.50 seconds",
      bits: 3.32
    });
  });

  it("calculates larger search spaces with exact BigInt combinations", () => {
    const result = estimateGuessingCost({ length: 20, characterPoolSize: 94, guessesPerSecond: 1_000_000_000 });
    expect(result.combinations).toBe((94n ** 20n).toString());
    expect(result.bits).toBe(131.09);
    expect(result.estimatedTime).toMatch(/years$/u);
  });

  it("supports the maximum configured length without numeric overflow", () => {
    const result = estimateGuessingCost({ length: 128, characterPoolSize: 94, guessesPerSecond: 1_000_000_000_000_000 });
    expect(result.combinations.length).toBeGreaterThan(200);
    expect(result.estimatedTime).toMatch(/e\+\d+ years$/u);
  });

  it.each([
    { length: 0, characterPoolSize: 10, guessesPerSecond: 1 },
    { length: 129, characterPoolSize: 10, guessesPerSecond: 1 },
    { length: 1.5, characterPoolSize: 10, guessesPerSecond: 1 },
    { length: 1, characterPoolSize: 1, guessesPerSecond: 1 },
    { length: 1, characterPoolSize: 1025, guessesPerSecond: 1 },
    { length: 1, characterPoolSize: 10, guessesPerSecond: 0 },
    { length: 1, characterPoolSize: 10, guessesPerSecond: 1.5 }
  ])("rejects invalid simulator parameters: $length / $characterPoolSize / $guessesPerSecond", (options) => {
    expect(() => estimateGuessingCost(options)).toThrow(RangeError);
  });
});
