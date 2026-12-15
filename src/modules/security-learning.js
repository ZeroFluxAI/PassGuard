/**
 * Small, offline cybersecurity learning quiz.
 * Questions are educational content bundled with the application.
 *
 * @module security-learning
 */

export const SECURITY_QUIZ_QUESTIONS = [
  {
    question: "A login page shows HTTPS and a padlock. What does that establish?",
    options: [
      "The website is definitely legitimate.",
      "The connection is encrypted, but the site's identity and intent still need checking.",
      "The website cannot be phishing."
    ],
    correctIndex: 1,
    explanation: "HTTPS protects data in transit to the named host. It does not prove that the host is trustworthy."
  },
  {
    question: "What is the safest general approach to passwords across different accounts?",
    options: [
      "Reuse one strong password everywhere.",
      "Make small variations of one memorable password.",
      "Use a unique, randomly generated password for each account."
    ],
    correctIndex: 2,
    explanation: "Unique passwords limit the damage if one service is breached. A password manager can help create and maintain them."
  },
  {
    question: "Which option is generally more resistant to credential phishing when supported by a service?",
    options: [
      "A passkey or hardware security key using origin-bound authentication.",
      "A password sent in an email.",
      "The same one-time code entered on any page that requests it."
    ],
    correctIndex: 0,
    explanation: "Passkeys and security keys bind authentication to the legitimate site origin, helping resist look-alike login pages."
  },
  {
    question: "A breach checker reports no match for a password. What should you conclude?",
    options: [
      "The password has never been exposed and is safe forever.",
      "The password is guaranteed to be unique.",
      "No match was found in the checked corpus; this does not prove the password is safe or secret."
    ],
    correctIndex: 2,
    explanation: "A corpus lookup has coverage and timing limits. A no-match result is not a security guarantee."
  },
  {
    question: "A message asks you to sign in urgently using an unfamiliar link. What is the safer response?",
    options: [
      "Open the link because the message uses the company's logo.",
      "Navigate to the service using a known bookmark or manually entered address.",
      "Reply with your username to verify the sender."
    ],
    correctIndex: 1,
    explanation: "Use a trusted route to reach the service. Do not rely on logos, display names, or urgency to authenticate a message."
  },
  {
    question: "What is the main purpose of multi-factor authentication?",
    options: [
      "To add another independent proof of identity beyond the password.",
      "To make a reused password safe.",
      "To guarantee that an account can never be compromised."
    ],
    correctIndex: 0,
    explanation: "MFA can reduce the impact of a stolen password, but it does not eliminate every account-takeover risk."
  }
];

/** Grade one selected option index per question without storing answers. */
export function gradeSecurityQuiz(answers) {
  if (!Array.isArray(answers) || answers.length !== SECURITY_QUIZ_QUESTIONS.length) {
    throw new TypeError(`Answer all ${SECURITY_QUIZ_QUESTIONS.length} questions before grading.`);
  }
  const results = answers.map((selectedIndex, index) => {
    const question = SECURITY_QUIZ_QUESTIONS[index];
    if (!Number.isInteger(selectedIndex) || selectedIndex < 0 || selectedIndex >= question.options.length) {
      throw new TypeError(`Select a valid option for question ${index + 1}.`);
    }
    return {
      questionNumber: index + 1,
      correct: selectedIndex === question.correctIndex,
      explanation: question.explanation
    };
  });
  const score = results.filter((result) => result.correct).length;
  return {
    score,
    total: SECURITY_QUIZ_QUESTIONS.length,
    percentage: Math.round((score / SECURITY_QUIZ_QUESTIONS.length) * 100),
    results
  };
}
