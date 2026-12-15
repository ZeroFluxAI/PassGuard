import { describe, expect, it } from "vitest";
import { inspectUrl } from "../../src/modules/url-inspector.js";

describe("inspectUrl", () => {
  it("returns a minimal summary for a conventional HTTPS URL", () => {
    expect(inspectUrl("https://example.com/account?token=private#section")).toEqual({
      protocol: "https",
      hostname: "example.com",
      port: null,
      indicatorCount: 0,
      risk: "no-obvious-indicators",
      indicators: []
    });
  });

  it("flags plain HTTP without calling the destination", () => {
    const result = inspectUrl("http://example.com/login");
    expect(result.risk).toBe("caution");
    expect(result.indicators.map(({ code }) => code)).toContain("http");
  });

  it("flags embedded credentials and omits them from the result", () => {
    const result = inspectUrl("https://alice:secret@example.com/login");
    expect(result.risk).toBe("high");
    expect(result.indicators.map(({ code }) => code)).toContain("userinfo");
    expect(JSON.stringify(result)).not.toContain("secret");
    expect(JSON.stringify(result)).not.toContain("/login");
  });

  it("flags punycode, IP hosts, deep subdomains, and unusual ports", () => {
    const result = inspectUrl("http://xn--e1afmkfd.example.a.b.c.d.e:8080/");
    const codes = result.indicators.map(({ code }) => code);
    expect(codes).toEqual(expect.arrayContaining(["http", "punycode", "many-subdomains", "unusual-port"]));
    expect(result.risk).toBe("high");
    expect(inspectUrl("https://192.0.2.1/").indicators.map(({ code }) => code)).toContain("ip-host");
  });

  it("does not treat a benign at-sign in a query as credentials", () => {
    const result = inspectUrl("https://example.com/search?q=person@example.com");
    expect(result.indicators).toHaveLength(0);
  });

  it.each(["", "   ", "example.com", "http:example.com", "javascript:alert(1)", "ftp://example.com", "https://example.com/\u0000"])(
    "rejects unsupported or malformed input: %s",
    (value) => expect(() => inspectUrl(value)).toThrow()
  );

  it("rejects non-string and overlong input", () => {
    expect(() => inspectUrl(null)).toThrow(TypeError);
    expect(() => inspectUrl(`https://example.com/${"a".repeat(2048)}`)).toThrow(RangeError);
  });
});
