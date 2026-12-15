/**
 * Compare a small set of password candidates without returning their values.
 *
 * The module performs analysis in memory only. Results contain candidate labels,
 * heuristic scores, warnings, and suggestions, never the supplied passwords.
 *
 * @module password-candidate-comparison
 */
import { analyzePassword } from "./password-analyzer.js";

const MIN_CANDIDATES = 2;
const MAX_CANDIDATES = 5;

/**
 * Analyze and rank between two and five candidate passwords.
 * Equal scores retain their original input order.
 *
 * @param {string[]} candidates
 * @returns {Array<{candidate: number, rank: number, score: number, strength: string, length: number, warnings: string[], feedback: string[], duplicateOf: number|null}>}
 */
export function comparePasswordCandidates(candidates) {
  if (!Array.isArray(candidates)) {
    throw new TypeError("Candidates must be an array.");
  }
  if (candidates.length < MIN_CANDIDATES || candidates.length > MAX_CANDIDATES) {
    throw new TypeError("Compare between 2 and 5 password candidates.");
  }

  const seen = new Map();
  const results = candidates.map((password, index) => {
    if (typeof password !== "string" || password.length === 0) {
      throw new TypeError(`Candidate ${index + 1} must be a non-empty string.`);
    }

    const duplicateOf = seen.has(password) ? seen.get(password) : null;
    if (duplicateOf === null) seen.set(password, index + 1);

    const analysis = analyzePassword(password);
    return {
      candidate: index + 1,
      rank: 0,
      score: analysis.score,
      strength: analysis.strength,
      length: analysis.length,
      warnings: duplicateOf === null
        ? analysis.warnings
        : [...analysis.warnings, `This is an exact duplicate of candidate ${duplicateOf}.`],
      feedback: analysis.feedback,
      duplicateOf
    };
  });

  return results
    .sort((left, right) => right.score - left.score || left.candidate - right.candidate)
    .map((result, index) => ({ ...result, rank: index + 1 }));
}
