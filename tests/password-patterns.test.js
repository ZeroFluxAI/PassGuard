import { describe, expect, it } from "vitest";
import { inspectPasswordPatterns } from "../src/modules/password-patterns.js";

describe("inspectPasswordPatterns", () => {
  it("rejects non-string input", () => {
    expect(() => inspectPasswordPatterns(null)).toThrow(TypeError);
  });

  it("detects common keyboard-row sequences without case sensitivity", () => {
    expect(inspectPasswordPatterns("MyQWERTY!94").findings)
      .toContainEqual(expect.objectContaining({ code: "keyboard-run" }));
  });

  it("detects year and date-like sequences", () => {
    expect(inspectPasswordPatterns("River-2004!").findings)
      .toContainEqual(expect.objectContaining({ code: "date-like" }));
    expect(inspectPasswordPatterns("12/05/2001").findings)
      .toContainEqual(expect.objectContaining({ code: "date-like" }));
  });

  it("detects repeated multi-character blocks", () => {
    expect(inspectPasswordPatterns("abcabcabc").findings)
      .toContainEqual(expect.objectContaining({ code: "repeated-block" }));
  });

  it("does not flag ordinary varied strings without these patterns", () => {
    expect(inspectPasswordPatterns("v9#Lq2!mT7@p").findings).toEqual([]);
  });

  it("does not mistake a single repeated character for a repeated block", () => {
    expect(inspectPasswordPatterns("aaaaaaaa").findings).toEqual([]);
  });
});
