import { randomIndexBelow } from "./secure-random.js";

const MIN_PIN_LENGTH = 4;
const MAX_PIN_LENGTH = 12;

/**
 * Generate a numeric PIN with cryptographically secure random digits.
 * Leading zeroes are preserved; treat the result as a string, not a number.
 * A PIN alone may not be suitable as an account password.
 * @param {{length: number}} options
 * @returns {string}
 */
export function generatePin(options) {
  if (typeof options !== "object" || options === null || Array.isArray(options)) {
    throw new TypeError("Options must be a non-null object.");
  }
  if (!Number.isInteger(options.length) || options.length < MIN_PIN_LENGTH || options.length > MAX_PIN_LENGTH) {
    throw new TypeError("PIN length must be an integer from 4 through 12.");
  }

  let pin = "";
  for (let index = 0; index < options.length; index += 1) {
    pin += String(randomIndexBelow(10));
  }
  return pin;
}
