import { randomIndexBelow } from './secure-random.js';

const CHARACTER_CLASSES = Object.freeze([
  ['uppercase', 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'],
  ['lowercase', 'abcdefghijklmnopqrstuvwxyz'],
  ['numbers', '0123456789'],
  ['symbols', '!@#$%^&*()-_=+[]{};:,.<>?|']
]);
const AMBIGUOUS_CHARACTERS = new Set(['I', 'l', '1', 'O', '0', '|']);
const MAX_EXCLUDED_CODE_POINTS = 64;

function validateOptions(options) {
  if (typeof options !== 'object' || options === null || Array.isArray(options)) {
    throw new TypeError('Options must be a non-null object.');
  }
  if (!Number.isInteger(options.length) || options.length < 8 || options.length > 128) {
    throw new TypeError('Password length must be an integer from 8 through 128.');
  }

  for (const [name] of CHARACTER_CLASSES) {
    if (typeof options[name] !== 'boolean') {
      throw new TypeError(`The ${name} option must be a boolean.`);
    }
  }
  if (options.excludeAmbiguous !== undefined && typeof options.excludeAmbiguous !== 'boolean') {
    throw new TypeError('The excludeAmbiguous option must be a boolean.');
  }
  if (options.excludeCharacters !== undefined && typeof options.excludeCharacters !== 'string') {
    throw new TypeError('The excludeCharacters option must be a string.');
  }
  if ([...(options.excludeCharacters ?? '')].length > MAX_EXCLUDED_CODE_POINTS) {
    throw new TypeError('You can exclude at most 64 characters.');
  }
  if (!CHARACTER_CLASSES.some(([name]) => options[name])) {
    throw new TypeError('Enable at least one character class.');
  }
}

/**
 * Generates a password using Web Crypto and unbiased character selection.
 * The returned value exists only in the caller's memory.
 * @param {{length: number, uppercase: boolean, lowercase: boolean, numbers: boolean, symbols: boolean, excludeAmbiguous?: boolean, excludeCharacters?: string}} options
 * @returns {string}
 * @throws {TypeError} For invalid options.
 * @throws {Error} If secure randomness is unavailable or fails.
 */
export function generatePassword(options) {
  validateOptions(options);
  const excludeAmbiguous = options.excludeAmbiguous ?? false;
  const excludedCharacters = new Set([...(options.excludeCharacters ?? '')]);
  if (excludeAmbiguous) {
    for (const character of AMBIGUOUS_CHARACTERS) excludedCharacters.add(character);
  }

  const selectedPools = CHARACTER_CLASSES
    .filter(([name]) => options[name])
    .map(([, characters]) => [...characters].filter((character) => !excludedCharacters.has(character)).join(''));

  if (selectedPools.some((pool) => pool.length === 0)) {
    throw new TypeError('Your exclusions remove every character from a selected class. Adjust the exclusions or class selection.');
  }

  const combinedPool = selectedPools.join('');
  const characters = selectedPools.map((pool) => pool[randomIndexBelow(pool.length)]);
  while (characters.length < options.length) {
    characters.push(combinedPool[randomIndexBelow(combinedPool.length)]);
  }

  for (let index = characters.length - 1; index > 0; index -= 1) {
    const swapIndex = randomIndexBelow(index + 1);
    [characters[index], characters[swapIndex]] = [characters[swapIndex], characters[index]];
  }

  return characters.join('');
}
