const HASH_ALGORITHMS = new Set(["SHA-256", "SHA-384", "SHA-512"]);
const MAX_TEXT_LENGTH = 1_000_000;
const MIN_PBKDF2_ITERATIONS = 100_000;
const MAX_PBKDF2_ITERATIONS = 2_000_000;

function getSubtle(cryptoApi) {
  if (!cryptoApi?.subtle) throw new Error("Web Crypto is unavailable in this browser context.");
  return cryptoApi.subtle;
}

function validateText(value, label) {
  if (typeof value !== "string") throw new TypeError(`${label} must be a string.`);
  if (value.length > MAX_TEXT_LENGTH) throw new RangeError(`${label} must not exceed 1,000,000 UTF-16 code units.`);
}

function validateHash(algorithm) {
  if (!HASH_ALGORITHMS.has(algorithm)) throw new TypeError("Choose SHA-256, SHA-384, or SHA-512.");
}

function toHex(bytes) {
  return Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0")).join("");
}

function fromHex(value, label) {
  if (typeof value !== "string" || value.length === 0 || value.length % 2 !== 0 || !/^[\da-f]+$/i.test(value)) {
    throw new TypeError(`${label} must be a non-empty, even-length hexadecimal string.`);
  }
  return Uint8Array.from(value.match(/.{2}/g), (pair) => Number.parseInt(pair, 16));
}

export function generateCryptoSalt({ cryptoApi = globalThis.crypto, length = 16 } = {}) {
  if (!Number.isInteger(length) || length < 16 || length > 64) {
    throw new RangeError("Salt length must be an integer from 16 to 64 bytes.");
  }
  if (!cryptoApi || typeof cryptoApi.getRandomValues !== "function") {
    throw new Error("Secure randomness is unavailable.");
  }
  const salt = new Uint8Array(length);
  try {
    cryptoApi.getRandomValues(salt);
  } catch {
    throw new Error("Secure randomness failed. No salt was generated.");
  }
  return toHex(salt);
}

export async function hashText(text, { algorithm = "SHA-256", cryptoApi = globalThis.crypto } = {}) {
  validateText(text, "Text");
  validateHash(algorithm);
  const subtle = getSubtle(cryptoApi);
  const digest = await subtle.digest(algorithm, new TextEncoder().encode(text));
  return toHex(new Uint8Array(digest));
}

export async function derivePbkdf2Key(password, {
  saltHex,
  iterations = 310_000,
  algorithm = "SHA-256",
  cryptoApi = globalThis.crypto
} = {}) {
  validateText(password, "Password");
  if (password.length === 0) throw new TypeError("Enter a password or test phrase.");
  validateHash(algorithm);
  if (!Number.isInteger(iterations) || iterations < MIN_PBKDF2_ITERATIONS || iterations > MAX_PBKDF2_ITERATIONS) {
    throw new RangeError("PBKDF2 iterations must be between 100,000 and 2,000,000.");
  }
  const salt = fromHex(saltHex, "Salt");
  if (salt.length < 16 || salt.length > 64) throw new RangeError("Salt must be between 16 and 64 bytes.");
  const subtle = getSubtle(cryptoApi);
  const material = await subtle.importKey("raw", new TextEncoder().encode(password), "PBKDF2", false, ["deriveBits"]);
  const bits = await subtle.deriveBits({ name: "PBKDF2", hash: algorithm, salt, iterations }, material, 256);
  return toHex(new Uint8Array(bits));
}

export async function encryptAesGcm(plaintext, { cryptoApi = globalThis.crypto } = {}) {
  validateText(plaintext, "Plaintext");
  const subtle = getSubtle(cryptoApi);
  if (!cryptoApi || typeof cryptoApi.getRandomValues !== "function") throw new Error("Secure randomness is unavailable.");
  const iv = new Uint8Array(12);
  try {
    cryptoApi.getRandomValues(iv);
  } catch {
    throw new Error("Secure randomness failed. Encryption was not performed.");
  }
  const key = await subtle.generateKey({ name: "AES-GCM", length: 256 }, true, ["encrypt", "decrypt"]);
  const ciphertext = await subtle.encrypt({ name: "AES-GCM", iv }, key, new TextEncoder().encode(plaintext));
  const rawKey = await subtle.exportKey("raw", key);
  return {
    ciphertextHex: toHex(new Uint8Array(ciphertext)),
    ivHex: toHex(iv),
    keyHex: toHex(new Uint8Array(rawKey))
  };
}

export async function decryptAesGcm(ciphertextHex, { ivHex, keyHex, cryptoApi = globalThis.crypto } = {}) {
  const ciphertext = fromHex(ciphertextHex, "Ciphertext");
  const iv = fromHex(ivHex, "IV");
  const rawKey = fromHex(keyHex, "AES key");
  if (iv.length !== 12) throw new RangeError("AES-GCM IV must be exactly 12 bytes.");
  if (rawKey.length !== 32) throw new RangeError("AES-256 key must be exactly 32 bytes.");
  const subtle = getSubtle(cryptoApi);
  const key = await subtle.importKey("raw", rawKey, { name: "AES-GCM" }, false, ["decrypt"]);
  try {
    const plaintext = await subtle.decrypt({ name: "AES-GCM", iv }, key, ciphertext);
    return new TextDecoder().decode(plaintext);
  } catch {
    throw new Error("Decryption failed. Check the key, IV, and ciphertext; the data may have been changed.");
  }
}
