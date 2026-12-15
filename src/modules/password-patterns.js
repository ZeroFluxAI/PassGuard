/**
 * Additional local password-pattern checks for the advanced analyzer.
 *
 * This module reports recognizable structure only. It does not estimate
 * entropy, identify every dictionary word, or guarantee resistance to guessing.
 */

const KEYBOARD_RUNS = Object.freeze([
  "qwerty", "asdfgh", "zxcvbn", "qwert", "asdf", "zxcv",
  "ytrewq", "hgfdsa", "nbvcxz"
]);

const DATE_LIKE_PATTERNS = Object.freeze([
  /(?:19|20)\d{2}(?:[-/.]?\d{1,2}){0,2}/u,
  /\d{1,2}[-/.]\d{1,2}[-/.](?:19|20)?\d{2}/u
]);

function repeatedChunk(password) {
  // A single repeated character is already handled by the core analyzer.
  if (new Set(password).size < 2) return null;

  // Detect a short block repeated consecutively, e.g. "abcabc" or "7x7x7x".
  for (let size = 2; size <= Math.min(6, Math.floor(password.length / 2)); size += 1) {
    const chunk = password.slice(0, size);
    if (chunk.repeat(Math.floor(password.length / size)) === password.slice(0, size * Math.floor(password.length / size))
      && password.length % size === 0) {
      const repetitions = password.length / size;
      if (repetitions >= 2) return { chunkLength: size, repetitions };
    }
  }
  return null;
}

/**
 * Identifies selected predictable structures in a password.
 * @param {string} password
 * @returns {{findings: Array<{code: string, severity: "warning", message: string}>}}
 */
export function inspectPasswordPatterns(password) {
  if (typeof password !== "string") {
    throw new TypeError("Password must be a string.");
  }

  const normalized = password.toLowerCase();
  const findings = [];
  const add = (code, message) => findings.push({ code, severity: "warning", message });

  if (KEYBOARD_RUNS.some((run) => normalized.includes(run))) {
    add("keyboard-run", "Contains a recognizable keyboard-row sequence.");
  }

  if (DATE_LIKE_PATTERNS.some((pattern) => pattern.test(password))) {
    add("date-like", "May contain a year or date-like sequence that could be guessed from personal information.");
  }

  const repeated = repeatedChunk(password);
  if (repeated) {
    add("repeated-block", `Repeats a ${repeated.chunkLength}-character block ${repeated.repetitions} times.`);
  }

  return { findings };
}
