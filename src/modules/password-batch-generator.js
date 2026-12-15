import { generatePassword } from './password-generator.js';

const MIN_BATCH_SIZE = 1;
const MAX_BATCH_SIZE = 10;
const MAX_ATTEMPTS_PER_PASSWORD = 20;

/**
 * Generates a batch of distinct passwords. Duplicate candidates are discarded
 * and regenerated with a bounded retry budget to avoid an unbounded loop.
 * @param {object} passwordOptions Options accepted by generatePassword.
 * @param {number} count Number of distinct passwords to generate (1-10).
 * @returns {string[]} Distinct generated passwords, in generation order.
 * @throws {TypeError} If count is outside the supported range.
 * @throws {Error} If secure randomness fails or distinct output cannot be produced.
 */
export function generatePasswordBatch(passwordOptions, count) {
  if (!Number.isInteger(count) || count < MIN_BATCH_SIZE || count > MAX_BATCH_SIZE) {
    throw new TypeError('Batch size must be an integer from 1 through 10.');
  }

  const passwords = [];
  const seen = new Set();
  const maxAttempts = count * MAX_ATTEMPTS_PER_PASSWORD;
  let attempts = 0;

  while (passwords.length < count && attempts < maxAttempts) {
    attempts += 1;
    const candidate = generatePassword(passwordOptions);
    if (seen.has(candidate)) continue;
    seen.add(candidate);
    passwords.push(candidate);
  }

  if (passwords.length !== count) {
    throw new Error('Could not generate enough distinct passwords. Increase the password length or character pool and try again.');
  }

  return passwords;
}
