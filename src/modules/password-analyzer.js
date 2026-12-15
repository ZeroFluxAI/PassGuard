/**
 * PassGuard Password Analyzer Module
 *
 * Implements local, browser-only password strength analysis.
 * Analyzes length, character variety, common patterns, repetition, and sequences
 * without persisting, logging, or transmitting user input.
 *
 * @module password-analyzer
 */

import { inspectPasswordPatterns } from "./password-patterns.js";

const passwordLength = (password) => [...password].length;

const COMMON_PASSWORDS = new Set([
  'password',
  '123456',
  '12345678',
  '123456789',
  'qwerty',
  'admin',
  'welcome',
  'letmein',
  'monkey',
  'dragon',
  'master',
  'football',
  'iloveyou',
  'superman',
  'trustno1',
  'sunshine',
  'princess',
  'starwars',
  'passw0rd',
  'admin123',
  'secret',
  'default',
  'root',
  'guest',
  'access',
  'hello',
  'shadow',
  'orange',
  'yellow',
  'purple',
  'testing',
  '111111',
  '000000',
  'abc123',
  'password123',
  'qwerty123',
  'charlie',
  'michael',
  'jordan',
  'mustang'
]);

const KEYBOARD_SEQUENCES = [
  'qwe', 'wer', 'ert', 'rty', 'tyu', 'yui', 'uio', 'iop',
  'asd', 'sdf', 'dfg', 'fgh', 'ghj', 'hjk', 'jkl',
  'zxc', 'xcv', 'cvb', 'vbn', 'bnm',
  'ewq', 'rew', 'tre', 'ytr', 'uyt', 'iuy', 'oiu', 'poi',
  'dsa', 'fds', 'gfd', 'hgf', 'jhg', 'kjh', 'lkj',
  'cxz', 'vcx', 'bvc', 'nbv', 'mbn'
];

/**
 * Normalizes leetspeak substitutions to plain lower-case characters.
 *
 * @param {string} str
 * @returns {string}
 */
function normalizeLeetspeak(str) {
  return str
    .toLowerCase()
    .replace(/@/g, 'a')
    .replace(/\$/g, 's')
    .replace(/0/g, 'o')
    .replace(/1/g, 'i')
    .replace(/3/g, 'e')
    .replace(/5/g, 's')
    .replace(/7/g, 't')
    .replace(/!/g, 'i');
}

/**
 * Checks whether a string matches or derives from known common passwords.
 *
 * @param {string} str
 * @returns {{ isExactCommon: boolean, isLeetCommon: boolean }}
 */
function checkCommonPatterns(str) {
  const lower = str.toLowerCase();
  if (COMMON_PASSWORDS.has(lower)) {
    return { isExactCommon: true, isLeetCommon: false };
  }

  const normalized = normalizeLeetspeak(str);
  const stripped = normalized.replace(/^[^a-z0-9]+|[^a-z0-9]+$/g, '');
  const alphaOnly = normalized.replace(/[^a-z]/g, '');

  if (
    COMMON_PASSWORDS.has(normalized) ||
    COMMON_PASSWORDS.has(stripped) ||
    COMMON_PASSWORDS.has(alphaOnly)
  ) {
    return { isExactCommon: false, isLeetCommon: true };
  }

  for (const common of COMMON_PASSWORDS) {
    if (
      common.length >= 5 &&
      (normalized.includes(common) || stripped.includes(common) || alphaOnly.includes(common))
    ) {
      return { isExactCommon: false, isLeetCommon: true };
    }
  }

  return { isExactCommon: false, isLeetCommon: false };
}

/**
 * Detects sequential patterns (e.g. '123', 'abc', 'cba', '321') of 3 or more characters.
 *
 * @param {string} str
 * @returns {number} count of sequential runs detected
 */
function detectSequentialRuns(str) {
  const lower = str.toLowerCase();
  let count = 0;

  // Keyboard sequences
  for (const seq of KEYBOARD_SEQUENCES) {
    if (lower.includes(seq)) {
      count++;
    }
  }

  // Alphabetical / numerical sequences
  for (let i = 0; i < str.length - 2; i++) {
    const code1 = lower.charCodeAt(i);
    const code2 = lower.charCodeAt(i + 1);
    const code3 = lower.charCodeAt(i + 2);

    // Forward sequence (e.g. abc, 123)
    if (code2 === code1 + 1 && code3 === code2 + 1) {
      count++;
    }
    // Reverse sequence (e.g. cba, 321)
    else if (code2 === code1 - 1 && code3 === code2 - 1) {
      count++;
    }
  }

  return count;
}

/**
 * Maps a numerical score (0 - 100) to a qualitative strength category.
 *
 * @param {number} score
 * @returns {string} 'very-weak' | 'weak' | 'moderate' | 'strong' | 'very-strong'
 */
function getStrengthCategory(score) {
  if (score < 20) return 'very-weak';
  if (score < 40) return 'weak';
  if (score < 60) return 'moderate';
  if (score < 80) return 'strong';
  return 'very-strong';
}

/**
 * Analyzes password strength, composition, patterns, and vulnerabilities.
 *
 * Security assumptions:
 * - Operates entirely in-memory without logging, caching, or network requests.
 * - Scores are heuristic estimates based on length, entropy, and structural patterns.
 * - Score does not guarantee absolute immunity against compromised systems or targeted dictionary attacks.
 *
 * @param {string} password - The password string to analyze
 * @returns {{
 *   score: number,
 *   strength: string,
 *   length: number,
 *   characterClasses: { lowercase: boolean, uppercase: boolean, numbers: boolean, symbols: boolean },
 *   feedback: string[],
 *   warnings: string[]
 * }}
 * @throws {TypeError} If password is not a string
 */
export function analyzePassword(password) {
  if (typeof password !== 'string') {
    throw new TypeError('Password must be a string');
  }

  const length = passwordLength(password);
  const lowercase = /[a-z]/.test(password);
  const uppercase = /[A-Z]/.test(password);
  const numbers = /[0-9]/.test(password);
  const symbols = /[^a-zA-Z0-9]/.test(password);

  const characterClasses = {
    lowercase,
    uppercase,
    numbers,
    symbols
  };

  // Handle empty password edge case
  if (length === 0) {
    return {
      score: 0,
      strength: 'very-weak',
      length: 0,
      characterClasses,
      feedback: [
        'Enter a password to analyze its strength.',
        'Use at least 12 to 16 code points for a strong password.'
      ],
      warnings: ['Password cannot be empty.'],
      scoreBreakdown: {
        lengthPoints: 0,
        characterClassPoints: 0,
        lengthBonusPoints: 0,
        penalties: [],
        subtotal: 0,
        cap: null,
        finalScore: 0
      }
    };
  }

  const warnings = [];
  const feedback = [];

  // 1. Check for known common passwords and normalized dictionary matches
  const { isExactCommon, isLeetCommon: isNormalizedCommon } = checkCommonPatterns(password);

  if (isExactCommon) {
    warnings.push('This is a commonly used password that is easily guessed by automated attacks.');
  } else if (isNormalizedCommon) {
    warnings.push('This password uses predictable leetspeak substitutions of a common password.');
  }

  // 2. Check for single character repetitions (e.g. 'aaaaaa', '11111')
  const isSingleCharRepeated = length > 1 && /^(.)\1+$/u.test(password);
  if (isSingleCharRepeated) {
    warnings.push('Repeating a single character provides virtually no security.');
  }

  // 3. Check for consecutive repeated character clusters (e.g. 'aaa', '111')
  const consecutiveRuns = password.match(/(.)\1{2,}/gu) || [];
  if (consecutiveRuns.length > 0 && !isSingleCharRepeated) {
    warnings.push('Contains consecutive repeated characters, which reduces effective entropy.');
  }

  // 4. Check for sequential alphabetical, numerical, or keyboard patterns
  const sequentialCount = detectSequentialRuns(password);
  if (sequentialCount > 0) {
    warnings.push('Contains predictable sequential or keyboard patterns (e.g., "123", "abc", or "qwe").');
  }

  // Additional structural checks complement the existing sequence detector.
  const advancedFindings = inspectPasswordPatterns(password).findings;
  for (const finding of advancedFindings) {
    if (finding.code !== "keyboard-run" && !warnings.includes(finding.message)) {
      warnings.push(finding.message);
    }
  }

  // 5. Check character diversity
  const classCount = [lowercase, uppercase, numbers, symbols].filter(Boolean).length;
  const isAllNumbers = numbers && !lowercase && !uppercase && !symbols;
  const isAllLetters = (lowercase || uppercase) && !numbers && !symbols;

  if (isAllNumbers) {
    warnings.push('Password contains only digits, making it vulnerable to rapid numeric searches.');
  } else if (isAllLetters && length < 16) {
    warnings.push('Password contains only letters without numbers or special symbols.');
  }

  if (length < 8) {
    warnings.push('Password is under 8 code points, which is vulnerable to brute-force attacks.');
  }

  // Keep the score explainable: report every heuristic contribution separately.
  let lengthPoints = 0;
  if (length < 6) {
    lengthPoints = 5;
  } else if (length < 8) {
    lengthPoints = 12;
  } else if (length < 12) {
    lengthPoints = 28;
  } else if (length < 16) {
    lengthPoints = 45;
  } else if (length < 20) {
    lengthPoints = 60;
  } else {
    lengthPoints = 72;
  }

  const characterClassPoints = [0, 5, 15, 25, 35][classCount];
  let lengthBonusPoints = 0;
  if (length >= 16) lengthBonusPoints += 5;
  if (length >= 20) lengthBonusPoints += 5;

  const penalties = [];
  if (consecutiveRuns.length > 0) {
    penalties.push({ reason: 'Repeated character clusters', points: Math.min(30, consecutiveRuns.length * 15) });
  }
  if (sequentialCount > 0) {
    penalties.push({ reason: 'Sequential or keyboard patterns', points: Math.min(25, sequentialCount * 10) });
  }
  if (isAllNumbers || (isAllLetters && length < 12)) {
    penalties.push({ reason: 'Only one basic character type', points: 15 });
  }
  if (/^[A-Z][a-z]+[0-9]+$/.test(password)) {
    penalties.push({ reason: 'Capitalized word followed by trailing digits', points: 10 });
    warnings.push('Follows a predictable pattern (capitalized word followed by trailing digits).');
  }

  const subtotal = lengthPoints + characterClassPoints + lengthBonusPoints
    - penalties.reduce((total, penalty) => total + penalty.points, 0);

  let cap = null;
  if (isExactCommon || isSingleCharRepeated) {
    cap = 5;
  } else if (isNormalizedCommon) {
    cap = 15;
  } else if (length < 8) {
    cap = 25;
  } else if (length < 12) {
    cap = 55;
  }

  score = Math.max(0, Math.min(100, Math.round(cap === null ? subtotal : Math.min(subtotal, cap))));
  const scoreBreakdown = {
    lengthPoints,
    characterClassPoints,
    lengthBonusPoints,
    penalties,
    subtotal,
    cap,
    finalScore: score
  };
  const strength = getStrengthCategory(score);

  // Construct actionable feedback
  if (length < 12) {
    feedback.push('Increase password length to at least 12 to 16 code points.');
  }
  if (!uppercase) {
    feedback.push('Add uppercase letters to increase the character pool.');
  }
  if (!lowercase) {
    feedback.push('Add lowercase letters.');
  }
  if (!numbers) {
    feedback.push('Include numbers to diversify character composition.');
  }
  if (!symbols) {
    feedback.push('Include special symbols (e.g. !@#$%^&*) to significantly expand entropy.');
  }
  if (sequentialCount > 0 || consecutiveRuns.length > 0) {
    feedback.push('Avoid sequential runs and repeated consecutive characters.');
  }
  if (score >= 80 && warnings.length === 0) {
    feedback.push('Strong password structure. Avoid reusing this password across different accounts.');
  }

  feedback.push('Consider using a multi-word passphrase for high entropy that remains easy to remember.');

  return {
    score,
    strength,
    length,
    characterClasses,
    feedback,
    warnings,
    scoreBreakdown
  };
}
