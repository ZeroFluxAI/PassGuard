import { PASSPHRASE_WORDS } from './passphrase-word-list.js';
import { randomIndexBelow } from './secure-random.js';

const MIN_WORDS = 6;
const MAX_WORDS = 10;
const MAX_SEPARATOR_CODE_POINTS = 8;

function validateOptions(options) {
  if (typeof options !== 'object' || options === null || Array.isArray(options)) {
    throw new TypeError('Options must be a non-null object.');
  }
  if (!Number.isInteger(options.wordCount) || options.wordCount < MIN_WORDS || options.wordCount > MAX_WORDS) {
    throw new TypeError('Word count must be an integer from 6 through 10.');
  }
  if (typeof options.separator !== 'string') {
    throw new TypeError('Separator must be a string.');
  }
  const separatorCodePoints = [...options.separator];
  const separatorLength = separatorCodePoints.length;
  const containsControlCharacter = separatorCodePoints.some((character) => {
    const codePoint = character.codePointAt(0);
    return codePoint <= 0x1f || codePoint === 0x7f;
  });
  if (
    separatorLength < 1 ||
    separatorLength > MAX_SEPARATOR_CODE_POINTS ||
    containsControlCharacter
  ) {
    throw new TypeError('Separator must contain 1 through 8 printable code points.');
  }
  for (const name of ['capitalize', 'includeNumber']) {
    if (options[name] !== undefined && typeof options[name] !== 'boolean') {
      throw new TypeError(`The ${name} option must be a boolean.`);
    }
  }
}

/**
 * Generates a passphrase from the bundled local word list using Web Crypto.
 * Words are selected uniformly without replacement, so a phrase contains no
 * duplicate words. The list size and word-selection assumptions limit the
 * maximum choice space; see SECURITY.md.
 * @param {{wordCount: number, separator: string, capitalize?: boolean, includeNumber?: boolean}} options
 * @returns {string}
 * @throws {TypeError} For invalid options.
 * @throws {Error} If secure randomness is unavailable or fails.
 */
export function generatePassphrase(options) {
  validateOptions(options);
  const availableWords = [...PASSPHRASE_WORDS];
  const words = [];

  // Partial Fisher-Yates shuffle: uniformly select distinct words.
  for (let index = 0; index < options.wordCount; index += 1) {
    const selectedIndex = index + randomIndexBelow(availableWords.length - index);
    [availableWords[index], availableWords[selectedIndex]] = [
      availableWords[selectedIndex],
      availableWords[index]
    ];
    const word = availableWords[index];
    words.push(options.capitalize ? word[0].toUpperCase() + word.slice(1) : word);
  }

  if (options.includeNumber) {
    words.push(String(randomIndexBelow(10_000)).padStart(4, '0'));
  }

  return words.join(options.separator);
}
