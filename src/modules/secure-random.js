const UINT32_RANGE = 0x1_0000_0000;
const MAX_REJECTIONS = 128;

/**
 * Returns a uniformly selected integer in [0, exclusiveUpperBound).
 * Uses rejection sampling so modulo reduction cannot bias the result.
 * @internal
 */
export function randomIndexBelow(exclusiveUpperBound) {
  if (
    !Number.isSafeInteger(exclusiveUpperBound) ||
    exclusiveUpperBound < 1 ||
    exclusiveUpperBound > UINT32_RANGE
  ) {
    throw new TypeError('Selection range must be an integer from 1 through 2^32.');
  }

  let cryptoApi;
  try {
    cryptoApi = globalThis.crypto;
  } catch {
    throw new Error('Secure randomness is unavailable.');
  }

  if (!cryptoApi || typeof cryptoApi.getRandomValues !== 'function') {
    throw new Error('Secure randomness is unavailable.');
  }

  const acceptedLimit = UINT32_RANGE - (UINT32_RANGE % exclusiveUpperBound);
  const sample = new Uint32Array(1);

  for (let attempt = 0; attempt < MAX_REJECTIONS; attempt += 1) {
    try {
      cryptoApi.getRandomValues(sample);
    } catch {
      throw new Error('Secure randomness failed.');
    }

    const value = sample[0];
    if (value < acceptedLimit) return value % exclusiveUpperBound;
  }

  throw new Error('Secure randomness could not produce an unbiased selection.');
}
