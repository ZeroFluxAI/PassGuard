import { describe, expect, it } from "vitest";
import {
  decryptAesGcm,
  derivePbkdf2Key,
  encryptAesGcm,
  generateCryptoSalt,
  hashText
} from "../../src/modules/crypto-lab.js";

describe("cryptography lab", () => {
  it("computes known SHA-256, SHA-384, and SHA-512 digests", async () => {
    await expect(hashText("abc", { algorithm: "SHA-256" })).resolves.toBe(
      "ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad"
    );
    await expect(hashText("abc", { algorithm: "SHA-384" })).resolves.toHaveLength(96);
    await expect(hashText("abc", { algorithm: "SHA-512" })).resolves.toHaveLength(128);
  });

  it("rejects unsupported digest algorithms and oversized input", async () => {
    await expect(hashText("abc", { algorithm: "MD5" })).rejects.toThrow("Choose SHA-256");
    await expect(hashText("x".repeat(1_000_001))).rejects.toThrow("1,000,000");
  });

  it("generates a random salt of the requested valid length", () => {
    const salt = generateCryptoSalt({ length: 24 });
    expect(salt).toMatch(/^[\da-f]{48}$/);
    expect(() => generateCryptoSalt({ length: 8 })).toThrow("16 to 64 bytes");
  });

  it("derives a repeatable 256-bit PBKDF2 key for identical inputs", async () => {
    const options = { saltHex: "00112233445566778899aabbccddeeff", iterations: 100_000 };
    const first = await derivePbkdf2Key("correct horse battery staple", options);
    const second = await derivePbkdf2Key("correct horse battery staple", options);
    expect(first).toBe(second);
    expect(first).toMatch(/^[\da-f]{64}$/);
    await expect(derivePbkdf2Key("different phrase", options)).resolves.not.toBe(first);
  });

  it("rejects invalid PBKDF2 parameters", async () => {
    await expect(derivePbkdf2Key("phrase", { saltHex: "0011", iterations: 100_000 })).rejects.toThrow("16 and 64 bytes");
    await expect(derivePbkdf2Key("phrase", { saltHex: "00112233445566778899aabbccddeeff", iterations: 99_999 })).rejects.toThrow("100,000");
    await expect(derivePbkdf2Key("", { saltHex: "00112233445566778899aabbccddeeff" })).rejects.toThrow("Enter a password");
  });

  it("encrypts and decrypts text with AES-256-GCM", async () => {
    const encrypted = await encryptAesGcm("PassGuard crypto lab");
    expect(encrypted.ivHex).toHaveLength(24);
    expect(encrypted.keyHex).toHaveLength(64);
    await expect(decryptAesGcm(encrypted.ciphertextHex, encrypted)).resolves.toBe("PassGuard crypto lab");
  });

  it("rejects altered ciphertext and invalid AES parameters", async () => {
    const encrypted = await encryptAesGcm("integrity check");
    const altered = encrypted.ciphertextHex.slice(0, -2) + (encrypted.ciphertextHex.endsWith("00") ? "01" : "00");
    await expect(decryptAesGcm(altered, encrypted)).rejects.toThrow("Decryption failed");
    await expect(decryptAesGcm("00", { ...encrypted, ivHex: "00" })).rejects.toThrow("12 bytes");
    await expect(decryptAesGcm("00", { ...encrypted, keyHex: "00" })).rejects.toThrow("32 bytes");
  });
});
