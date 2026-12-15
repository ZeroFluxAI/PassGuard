/**
 * Local URL inspection for phishing-awareness education.
 *
 * This module parses a supplied URL but never fetches it, follows redirects,
 * resolves DNS, or claims to establish that a destination is safe.
 *
 * @module url-inspector
 */

const MAX_URL_LENGTH = 2048;
const SUSPICIOUS_PORTS = new Set(["81", "444", "591", "8080", "8443", "8888"]);
const CONTROL_CHARACTERS = /[\u0000-\u001f\u007f]/u;
const IPV4_PATTERN = /^(?:\d{1,3}\.){3}\d{1,3}$/u;

function isIpAddress(hostname) {
  const host = hostname.startsWith("[") && hostname.endsWith("]")
    ? hostname.slice(1, -1)
    : hostname;
  if (IPV4_PATTERN.test(host)) {
    return host.split(".").every((part) => Number(part) <= 255);
  }
  return host.includes(":");
}

function addIndicator(indicators, code, severity, title, detail) {
  indicators.push({ code, severity, title, detail });
}

/**
 * Inspect a URL using explainable local heuristics.
 * The returned summary deliberately excludes path, query, fragment, and credentials.
 */
export function inspectUrl(input) {
  if (typeof input !== "string") throw new TypeError("Enter a URL as text.");
  const candidate = input.trim();
  if (!candidate) throw new TypeError("Enter a URL to inspect.");
  if (candidate.length > MAX_URL_LENGTH) throw new RangeError("The URL must be 2,048 characters or fewer.");
  if (CONTROL_CHARACTERS.test(candidate)) throw new TypeError("The URL contains control characters.");

  let parsed;
  try {
    parsed = new URL(candidate);
  } catch {
    throw new TypeError("Enter a complete URL, including http:// or https://.");
  }
  if (!["http:", "https:"].includes(parsed.protocol)) {
    throw new TypeError("Only HTTP and HTTPS URLs can be inspected.");
  }
  if (!parsed.hostname) throw new TypeError("The URL must include a hostname.");

  const hostname = parsed.hostname.toLowerCase();
  const indicators = [];
  if (parsed.protocol !== "https:") {
    addIndicator(indicators, "http", "warning", "Connection is not HTTPS", "The URL uses HTTP, so transport encryption is not indicated by the URL.");
  }
  if (parsed.username || parsed.password) {
    addIndicator(indicators, "userinfo", "high", "Embedded sign-in information", "The URL contains user information before the hostname, a pattern that can disguise the actual destination.");
  }
  if (candidate.includes("@") && !parsed.username && candidate.slice(0, candidate.indexOf("@")).includes("://")) {
    addIndicator(indicators, "at-sign", "warning", "At-sign in URL", "An at-sign can make a URL harder to read; check the parsed hostname rather than text before it.");
  }
  if (hostname.startsWith("xn--") || hostname.includes(".xn--")) {
    addIndicator(indicators, "punycode", "warning", "Internationalized hostname", "The hostname contains a punycode label. Inspect the spelling carefully for look-alike characters.");
  }
  if (isIpAddress(hostname)) {
    addIndicator(indicators, "ip-host", "warning", "IP address used as hostname", "The destination is written as an IP address rather than a conventional domain name.");
  }
  const labels = hostname.split(".");
  if (labels.length > 5) {
    addIndicator(indicators, "many-subdomains", "warning", "Many hostname labels", "The hostname has more than five dot-separated labels. Read it from right to left to identify the registrable-looking portion.");
  }
  if (parsed.port && SUSPICIOUS_PORTS.has(parsed.port)) {
    addIndicator(indicators, "unusual-port", "warning", "Non-standard web port", `The URL uses port ${parsed.port}; verify that this is expected for the service.`);
  }
  if (hostname.length > 50) {
    addIndicator(indicators, "long-hostname", "warning", "Unusually long hostname", "Long hostnames can make destination inspection more difficult.");
  }
  if (hostname.includes("--")) {
    addIndicator(indicators, "double-hyphen", "info", "Repeated hyphens in hostname", "Repeated hyphens are not proof of abuse, but deserve a careful spelling check.");
  }

  const score = indicators.reduce((total, item) => total + (item.severity === "high" ? 3 : item.severity === "warning" ? 2 : 1), 0);
  const risk = indicators.some((item) => item.severity === "high") || score >= 5
    ? "high"
    : score >= 2 ? "caution" : "no-obvious-indicators";
  return {
    protocol: parsed.protocol.slice(0, -1),
    hostname,
    port: parsed.port || null,
    indicatorCount: indicators.length,
    risk,
    indicators
  };
}
