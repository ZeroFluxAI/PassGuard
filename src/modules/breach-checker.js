/**
 * Optional Have I Been Pwned Pwned Passwords range lookup.
 * The password is SHA-1 hashed locally; only its first five hex characters
 * are sent to the range endpoint. Full-hash comparison stays in this module.
 */
export async function checkPasswordExposure(password, {
  cryptoApi = globalThis.crypto,
  fetchImpl = globalThis.fetch,
  signal
} = {}) {
  if (typeof password !== "string" || password.length === 0) {
    throw new TypeError("Enter a non-empty test password.");
  }
  if (!cryptoApi?.subtle || typeof cryptoApi.subtle.digest !== "function") {
    throw new Error("Web Crypto SHA-1 support is unavailable in this browser.");
  }
  if (typeof fetchImpl !== "function") {
    throw new Error("The browser network request API is unavailable.");
  }

  const bytes = new TextEncoder().encode(password);
  let digest;
  try {
    digest = await cryptoApi.subtle.digest("SHA-1", bytes);
  } catch {
    throw new Error("The password could not be hashed locally.");
  }
  const fullHash = Array.from(new Uint8Array(digest), (byte) =>
    byte.toString(16).padStart(2, "0")
  ).join("").toUpperCase();
  const prefix = fullHash.slice(0, 5);
  const suffix = fullHash.slice(5);

  let response;
  try {
    response = await fetchImpl(`https://api.pwnedpasswords.com/range/${prefix}`, {
      method: "GET",
      headers: { "Add-Padding": "true" },
      cache: "no-store",
      credentials: "omit",
      referrerPolicy: "no-referrer",
      signal
    });
  } catch {
    throw new Error("The breach lookup could not reach Have I Been Pwned. Check your connection and try again.");
  }
  if (!response?.ok) {
    throw new Error("The breach lookup service returned an unsuccessful response. Try again later.");
  }

  let body;
  try {
    body = await response.text();
  } catch {
    throw new Error("The breach lookup response could not be read.");
  }

  const entries = body.split(/\r?\n/).map((line) => line.trim()).filter(Boolean);
  if (entries.length === 0) {
    throw new Error("The breach lookup returned an empty or invalid response.");
  }

  let occurrences = 0;
  for (const line of entries) {
    const match = /^([A-F0-9]{35}):(\d+)$/i.exec(line);
    if (!match) throw new Error("The breach lookup returned an invalid response format.");
    const count = Number(match[2]);
    if (!Number.isSafeInteger(count)) throw new Error("The breach lookup returned an invalid occurrence count.");
    if (match[1].toUpperCase() === suffix) occurrences = count;
  }

  return {
    found: occurrences > 0,
    occurrences
  };
}
