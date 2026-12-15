/**
 * Mathematical guessing-cost simulator for cybersecurity education.
 * It estimates exhaustive-search space only; it never attempts guesses.
 *
 * @module guessing-cost-simulator
 */

const SECONDS_PER_MINUTE = 60;
const SECONDS_PER_HOUR = 3600;
const SECONDS_PER_DAY = 86400;
const SECONDS_PER_YEAR = 31557600;

function scientificFromLog10(log10Value) {
  const exponent = Math.floor(log10Value);
  const mantissa = 10 ** (log10Value - exponent);
  return `${mantissa.toFixed(2)}e+${exponent}`;
}

function formatDuration(log10Seconds) {
  if (log10Seconds < 0) return "less than 1 second";
  if (log10Seconds < Math.log10(SECONDS_PER_MINUTE)) {
    return `${(10 ** log10Seconds).toFixed(2)} seconds`;
  }
  if (log10Seconds < Math.log10(SECONDS_PER_HOUR)) {
    return `${(10 ** (log10Seconds - Math.log10(SECONDS_PER_MINUTE))).toFixed(2)} minutes`;
  }
  if (log10Seconds < Math.log10(SECONDS_PER_DAY)) {
    return `${(10 ** (log10Seconds - Math.log10(SECONDS_PER_HOUR))).toFixed(2)} hours`;
  }
  const log10Days = log10Seconds - Math.log10(SECONDS_PER_DAY);
  if (log10Days < 3) return `${(10 ** log10Days).toFixed(2)} days`;
  const log10Years = log10Seconds - Math.log10(SECONDS_PER_YEAR);
  if (log10Years < 6) return `${(10 ** log10Years).toFixed(2)} years`;
  return `${scientificFromLog10(log10Years)} years`;
}

/**
 * Estimate the theoretical search space for a uniform character pool.
 * Average guesses assume the target is equally likely at any position.
 */
export function estimateGuessingCost({ length, characterPoolSize, guessesPerSecond }) {
  if (!Number.isInteger(length) || length < 1 || length > 128) {
    throw new RangeError("Length must be a whole number from 1 to 128.");
  }
  if (!Number.isInteger(characterPoolSize) || characterPoolSize < 2 || characterPoolSize > 1024) {
    throw new RangeError("Character-pool size must be a whole number from 2 to 1,024.");
  }
  if (!Number.isSafeInteger(guessesPerSecond) || guessesPerSecond < 1 || guessesPerSecond > 1_000_000_000_000_000) {
    throw new RangeError("Guess rate must be a whole number from 1 to 1,000,000,000,000,000 per second.");
  }

  const combinations = BigInt(characterPoolSize) ** BigInt(length);
  const averageNumerator = combinations + 1n;
  const averageGuesses = averageNumerator % 2n === 0n
    ? (averageNumerator / 2n).toString()
    : `${averageNumerator / 2n}.5`;
  const log10Combinations = length * Math.log10(characterPoolSize);
  const log10Average = log10Combinations < 15
    ? Math.log10(Number(averageNumerator) / 2)
    : log10Combinations - Math.log10(2);
  const log10Seconds = log10Average - Math.log10(guessesPerSecond);

  return {
    length,
    characterPoolSize,
    guessesPerSecond,
    combinations: combinations.toString(),
    averageGuesses,
    estimatedTime: formatDuration(log10Seconds),
    bits: Number((length * Math.log2(characterPoolSize)).toFixed(2))
  };
}
