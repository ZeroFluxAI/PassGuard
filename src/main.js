import "./styles/main.css";
import "./theme.js";
import "./policy-presets.js";
import { generatePassword } from "./modules/password-generator.js";
import { generatePasswordBatch } from "./modules/password-batch-generator.js";
import { generatePassphrase } from "./modules/passphrase-generator.js";
import { generatePin } from "./modules/pin-generator.js";
import { analyzePassword } from "./modules/password-analyzer.js";
import { comparePasswordCandidates } from "./modules/password-candidate-comparison.js";
import { auditPasswordPolicy } from "./modules/policy-auditor.js";
import { buildPasswordSecurityAudit, serializePasswordSecurityAudit } from "./modules/password-security-audit.js";
import { simulatePasswordPolicy } from "./modules/policy-simulator.js";
import { checkPasswordExposure } from "./modules/breach-checker.js";
import { runSecurityDiagnostics } from "./modules/security-diagnostics.js";
import { inspectUrl } from "./modules/url-inspector.js";
import { estimateGuessingCost } from "./modules/guessing-cost-simulator.js";
import { gradeSecurityQuiz, SECURITY_QUIZ_QUESTIONS } from "./modules/security-learning.js";
import { decryptAesGcm, derivePbkdf2Key, encryptAesGcm, generateCryptoSalt, hashText } from "./modules/crypto-lab.js";

const passwordGeneratorForm = document.querySelector("#password-generator-form");
const passwordLengthInput = document.querySelector("#password-length");
const passwordGenerationResult = document.querySelector("#password-generation-result");
const passwordBatchForm = document.querySelector("#password-batch-form");
const passwordBatchCountInput = document.querySelector("#password-batch-count");
const passwordBatchResult = document.querySelector("#password-batch-result");
const passphraseGeneratorForm = document.querySelector("#passphrase-generator-form");
const passphraseWordCountInput = document.querySelector("#passphrase-word-count");
const passphraseSeparatorInput = document.querySelector("#passphrase-separator");
const passphraseGenerationResult = document.querySelector("#passphrase-generation-result");
const pinGeneratorForm = document.querySelector("#pin-generator-form");
const pinLengthInput = document.querySelector("#pin-length");
const pinGenerationResult = document.querySelector("#pin-generation-result");
const analysisForm = document.querySelector("#analysis-form");
const analysisPassword = document.querySelector("#analysis-password");
const analysisResult = document.querySelector("#analysis-result");
const comparisonForm = document.querySelector("#comparison-form");
const comparisonCandidates = document.querySelector("#comparison-candidates");
const comparisonResult = document.querySelector("#comparison-result");
const clearComparisonButton = document.querySelector("#clear-comparison");
const policyForm = document.querySelector("#policy-form");
const policyPassword = document.querySelector("#policy-password");
const policyResult = document.querySelector("#policy-result");
const securityAuditForm = document.querySelector("#security-audit-form");
const securityAuditPassword = document.querySelector("#security-audit-password");
const securityAuditResult = document.querySelector("#security-audit-result");
const exportSecurityAuditButton = document.querySelector("#export-security-audit");
const printSecurityAuditButton = document.querySelector("#print-security-audit");
let latestSecurityAudit = null;
const policySimulatorForm = document.querySelector("#policy-simulator-form");
const policySimulatorCandidates = document.querySelector("#policy-simulator-candidates");
const policySimulatorResult = document.querySelector("#policy-simulator-result");
const clearPolicySimulatorButton = document.querySelector("#clear-policy-simulator");
const breachCheckForm = document.querySelector("#breach-check-form");
const breachPasswordInput = document.querySelector("#breach-password");
const breachConsentInput = document.querySelector("#breach-consent");
const breachCheckResult = document.querySelector("#breach-check-result");
const breachCheckButton = breachCheckForm.querySelector("button[type=submit]");
const maxEnabled = document.querySelector("#max-enabled");
const maxLengthInput = document.querySelector("#max-length");
const diagnosticsButton = document.querySelector("#run-diagnostics");
const diagnosticsResult = document.querySelector("#diagnostics-result");
const urlInspectorForm = document.querySelector("#url-inspector-form");
const urlInspectorInput = document.querySelector("#url-inspector-input");
const urlInspectorResult = document.querySelector("#url-inspector-result");
const guessingLabForm = document.querySelector("#guessing-lab-form");
const guessingLabResult = document.querySelector("#guessing-lab-result");
const securityQuizForm = document.querySelector("#security-quiz-form");
const securityQuizQuestions = document.querySelector("#security-quiz-questions");
const securityQuizResult = document.querySelector("#security-quiz-result");

const CLASS_LABELS = [
  ["lowercase", "Lowercase letters"],
  ["uppercase", "Uppercase letters"],
  ["numbers", "Numbers"],
  ["symbols", "Symbols"]
];

function element(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

function resetResult(target, className = "result-panel") {
  target.replaceChildren();
  target.className = className;
}

function appendList(target, title, items, className = "result-list") {
  if (items.length === 0) return;
  target.append(element("h4", "result-subtitle", title));
  const list = element("ul", className);
  for (const item of items) list.append(element("li", "", item));
  target.append(list);
}

function renderAnalysis(result) {
  resetResult(analysisResult, `result-panel strength-${result.strength}`);
  const heading = element("h3", "result-heading", `${result.strength.replaceAll("-", " ")} strength`);
  analysisResult.append(heading);
  analysisResult.append(element("p", "score-line", `Heuristic score: ${result.score} out of 100`));
  analysisResult.append(element("p", "result-detail", `Password length: ${result.length} Unicode code points`));

  const breakdown = result.scoreBreakdown;
  const breakdownLines = [
    `Length contribution: +${breakdown.lengthPoints}`,
    `Character-class contribution: +${breakdown.characterClassPoints}`,
    `Length bonuses: +${breakdown.lengthBonusPoints}`,
    ...breakdown.penalties.map((penalty) => `${penalty.reason}: -${penalty.points}`),
    `Subtotal before caps: ${breakdown.subtotal}`,
    ...(breakdown.cap === null ? [] : [`Maximum score cap applied: ${breakdown.cap}`]),
    `Final heuristic score: ${breakdown.finalScore}`
  ];
  appendList(analysisResult, "Score breakdown (heuristic points)", breakdownLines);

  const classList = CLASS_LABELS.map(([key, label]) => `${label}: ${result.characterClasses[key] ? "found" : "not found"}`);
  appendList(analysisResult, "Character types", classList);
  appendList(analysisResult, "Warnings", result.warnings, "result-list warning-list");
  appendList(analysisResult, "Suggestions", result.feedback, "result-list");
  analysisResult.append(element("p", "result-caveat", "This score is a heuristic estimate, not an entropy measurement or a guarantee of account security."));
}

function showMessage(target, message, kind = "error") {
  resetResult(target, `result-panel result-${kind}`);
  target.append(element("p", "result-message", message));
}

function renderGeneratedValue(target, label, value) {
  resetResult(target, "result-panel generated-result");
  target.append(element("p", "generated-label", label));
  const output = element("output", "generated-value", value);
  output.setAttribute("aria-label", label);
  target.append(output);

  const actions = element("div", "generated-actions");
  const copyButton = element("button", "button button-secondary", "Copy");
  copyButton.type = "button";
  const copyStatus = element("p", "field-help", "Copying places this value on your system clipboard.");
  copyStatus.setAttribute("role", "status");
  copyButton.addEventListener("click", async () => {
    try {
      const clipboard = globalThis.navigator?.clipboard;
      if (!clipboard || typeof clipboard.writeText !== "function") {
        copyStatus.textContent = "Clipboard access is unavailable. Select the value and copy it manually.";
        return;
      }
      await clipboard.writeText(value);
      copyStatus.textContent = "Copied. Clear your system clipboard when you no longer need this value.";
    } catch {
      copyStatus.textContent = "Copy was blocked by the browser. Select the value and copy it manually.";
    }
  });
  actions.append(copyButton, copyStatus);
  target.append(actions);
  target.append(element("p", "result-caveat", "Generated values are not saved by this page. Copying transfers the value to your system clipboard."));
}

function showGenerationFailure(target, error, fallback) {
  const message = error instanceof TypeError ? error.message : fallback;
  showMessage(target, message);
}

passwordGeneratorForm.addEventListener("submit", (event) => {
  event.preventDefault();
  try {
    const generated = generatePassword({
      length: passwordLengthInput.valueAsNumber,
      uppercase: passwordGeneratorForm.elements.uppercase.checked,
      lowercase: passwordGeneratorForm.elements.lowercase.checked,
      numbers: passwordGeneratorForm.elements.numbers.checked,
      symbols: passwordGeneratorForm.elements.symbols.checked,
      excludeAmbiguous: passwordGeneratorForm.elements.excludeAmbiguous.checked,
      excludeCharacters: passwordGeneratorForm.elements.excludeCharacters.value
    });
    renderGeneratedValue(passwordGenerationResult, "Generated password", generated);
  } catch (error) {
    showGenerationFailure(passwordGenerationResult, error, "Secure randomness is unavailable or failed. No password was generated.");
  }
});

passwordBatchForm.addEventListener("submit", (event) => {
  event.preventDefault();
  try {
    const options = {
      length: passwordLengthInput.valueAsNumber,
      uppercase: passwordGeneratorForm.elements.uppercase.checked,
      lowercase: passwordGeneratorForm.elements.lowercase.checked,
      numbers: passwordGeneratorForm.elements.numbers.checked,
      symbols: passwordGeneratorForm.elements.symbols.checked,
      excludeAmbiguous: passwordGeneratorForm.elements.excludeAmbiguous.checked,
      excludeCharacters: passwordGeneratorForm.elements.excludeCharacters.value
    };
    const passwords = generatePasswordBatch(options, passwordBatchCountInput.valueAsNumber);
    resetResult(passwordBatchResult, "result-panel generated-result");
    passwordBatchResult.append(element("p", "generated-label", `Generated ${passwords.length} distinct passwords`));
    const list = element("ol", "result-list batch-password-list");
    passwords.forEach((password, index) => {
      const item = element("li", "batch-password-item");
      const output = element("output", "generated-value", password);
      output.setAttribute("aria-label", `Generated password ${index + 1}`);
      const copyButton = element("button", "button button-secondary", "Copy");
      copyButton.type = "button";
      const status = element("span", "field-help");
      copyButton.addEventListener("click", async () => {
        try {
          if (!globalThis.navigator?.clipboard?.writeText) throw new Error("unavailable");
          await navigator.clipboard.writeText(password);
          status.textContent = "Copied. Clear your clipboard when finished.";
        } catch {
          status.textContent = "Copy unavailable; select the value to copy manually.";
        }
      });
      item.append(output, copyButton, status);
      list.append(item);
    });
    passwordBatchResult.append(list);
    const copyAll = element("button", "button button-secondary", "Copy all");
    copyAll.type = "button";
    const copyAllStatus = element("p", "field-help");
    copyAllStatus.setAttribute("role", "status");
    copyAll.addEventListener("click", async () => {
      try {
        if (!globalThis.navigator?.clipboard?.writeText) throw new Error("unavailable");
        await navigator.clipboard.writeText(passwords.join("\n"));
        copyAllStatus.textContent = "All values copied. Clear your clipboard when finished.";
      } catch {
        copyAllStatus.textContent = "Copy unavailable; select the values to copy manually.";
      }
    });
    passwordBatchResult.append(copyAll, copyAllStatus);
    passwordBatchResult.append(element("p", "result-caveat", "The batch is held only in this page's memory. Copying transfers values to your system clipboard."));
  } catch (error) {
    showGenerationFailure(passwordBatchResult, error, "Secure randomness failed. No batch was generated.");
  }
});

passphraseGeneratorForm.addEventListener("submit", (event) => {
  event.preventDefault();
  try {
    const generated = generatePassphrase({
      wordCount: passphraseWordCountInput.valueAsNumber,
      separator: passphraseSeparatorInput.value,
      capitalize: passphraseGeneratorForm.elements.capitalize.checked,
      includeNumber: passphraseGeneratorForm.elements.includeNumber.checked
    });
    renderGeneratedValue(passphraseGenerationResult, "Generated passphrase", generated);
  } catch (error) {
    showGenerationFailure(passphraseGenerationResult, error, "Secure randomness is unavailable or failed. No passphrase was generated.");
  }
});

pinGeneratorForm.addEventListener("submit", (event) => {
  event.preventDefault();
  try {
    const generated = generatePin({ length: pinLengthInput.valueAsNumber });
    renderGeneratedValue(pinGenerationResult, "Generated PIN", generated);
  } catch (error) {
    showGenerationFailure(pinGenerationResult, error, "Secure randomness is unavailable or failed. No PIN was generated.");
  }
});

analysisForm.addEventListener("submit", (event) => {
  event.preventDefault();
  try {
    renderAnalysis(analyzePassword(analysisPassword.value));
  } catch {
    showMessage(analysisResult, "Analysis could not be completed. Check the input and try again.");
  }
});


clearComparisonButton.addEventListener("click", () => {
  comparisonCandidates.value = "";
  resetResult(comparisonResult);
  comparisonResult.append(element("p", "result-placeholder", "Comparison summaries will appear here."));
  comparisonCandidates.focus();
});

comparisonForm.addEventListener("submit", (event) => {
  event.preventDefault();
  try {
    const candidates = comparisonCandidates.value.split(/\r?\n/);
    const results = comparePasswordCandidates(candidates);
    resetResult(comparisonResult, "result-panel comparison-results");
    const list = element("ol", "result-list comparison-list");
    for (const result of results) {
      const item = element("li", "comparison-item");
      item.append(element("h3", "result-heading", `Rank ${result.rank}: Candidate ${result.candidate}`));
      item.append(element("p", "score-line", `Heuristic score: ${result.score} out of 100 (${result.strength.replaceAll("-", " ")})`));
      item.append(element("p", "result-detail", `Length: ${result.length} Unicode code points`));
      appendList(item, "Warnings", result.warnings, "result-list warning-list");
      appendList(item, "Suggestions", result.feedback);
      list.append(item);
    }
    comparisonResult.append(list);
  } catch (error) {
    showMessage(comparisonResult, error instanceof TypeError ? error.message : "Comparison could not be completed.");
  }
});

maxEnabled.addEventListener("change", () => {
  maxLengthInput.disabled = !maxEnabled.checked;
});

function readPolicy() {
  const minLength = document.querySelector("#min-length").valueAsNumber;
  const maxLength = maxLengthInput.valueAsNumber;
  if (!Number.isInteger(minLength) || minLength < 0) {
    throw new TypeError("Minimum length must be a non-negative whole number.");
  }
  if (maxEnabled.checked && (!Number.isInteger(maxLength) || maxLength < minLength)) {
    throw new TypeError("Maximum length must be a whole number at least as large as the minimum.");
  }
  return {
    minLength,
    requireUppercase: policyForm.elements.requireUppercase.checked,
    requireLowercase: policyForm.elements.requireLowercase.checked,
    requireNumber: policyForm.elements.requireNumber.checked,
    requireSymbol: policyForm.elements.requireSymbol.checked,
    ...(maxEnabled.checked ? { maxLength } : {}),
    disallowWhitespace: policyForm.elements.disallowWhitespace.checked
  };
}

function renderPolicyAudit(result) {
  resetResult(policyResult, `result-panel ${result.passed ? "result-success" : "result-attention"}`);
  policyResult.append(element("h3", "result-heading", result.passed ? "Policy requirements met" : "Policy requirements not met"));
  const list = element("ul", "result-list policy-checks");
  for (const check of result.checks) {
    const item = element("li", check.passed ? "check-pass" : "check-fail");
    item.append(element("span", "check-marker", check.passed ? "Pass" : "Review"));
    item.append(element("span", "", check.message));
    list.append(item);
  }
  policyResult.append(list);
  policyResult.append(element("p", "result-caveat", "Policy compliance is separate from overall password strength."));
}

policyForm.addEventListener("submit", (event) => {
  event.preventDefault();
  let policy;
  try {
    policy = readPolicy();
  } catch (error) {
    showMessage(policyResult, error.message);
    return;
  }
  try {
    renderPolicyAudit(auditPasswordPolicy(policyPassword.value, policy));
  } catch {
    showMessage(policyResult, "The policy audit could not be completed. Review the policy values and try again.");
  }
});


printSecurityAuditButton.addEventListener("click", () => {
  if (latestSecurityAudit) window.print();
});

exportSecurityAuditButton.addEventListener("click", () => {
  if (!latestSecurityAudit) return;
  try {
    const blob = new Blob([serializePasswordSecurityAudit(latestSecurityAudit)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = element("a");
    link.href = url;
    link.download = "passguard-security-audit.json";
    document.body.append(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  } catch {
    showMessage(securityAuditResult, "The audit report could not be exported.");
  }
});

securityAuditForm.addEventListener("submit", (event) => {
  latestSecurityAudit = null;
  exportSecurityAuditButton.hidden = true;
  printSecurityAuditButton.hidden = true;
  event.preventDefault();
  try {
    const result = buildPasswordSecurityAudit(securityAuditPassword.value, readPolicy());
    latestSecurityAudit = result;
    securityAuditPassword.value = "";
    exportSecurityAuditButton.hidden = false;
    printSecurityAuditButton.hidden = false;
    resetResult(securityAuditResult, `result-panel audit-report ${result.assessment === "needs-attention" ? "result-attention" : result.assessment === "review" ? "" : "result-success"}`);
    const assessmentLabels = {
      "needs-attention": "Needs attention",
      review: "Review recommended",
      "no-local-issues-found": "No local issues found"
    };
    securityAuditResult.append(element("h3", "result-heading", assessmentLabels[result.assessment]));
    securityAuditResult.append(element("p", "score-line", `Heuristic strength: ${result.strength.score}/100 (${result.strength.category.replaceAll("-", " ")})`));
    securityAuditResult.append(element("p", "result-detail", `Length: ${result.strength.length} Unicode code points · Policy: ${result.policy.passedChecks}/${result.policy.totalChecks} checks passed · Breach status: ${result.breach.status.replaceAll("-", " ")}`));
    appendList(securityAuditResult, "Findings", result.findings.map((finding) => `${finding.category}: ${finding.message}`));
    appendList(securityAuditResult, "Recommended next steps", result.recommendations);
    securityAuditResult.append(element("p", "result-caveat", "This report combines local heuristic and policy checks. Breach status is not checked here. It is not an entropy measurement, account-security assessment, or guarantee."));
  } catch (error) {
    latestSecurityAudit = null;
    exportSecurityAuditButton.hidden = true;
    printSecurityAuditButton.hidden = true;
    securityAuditPassword.value = "";
    showMessage(securityAuditResult, error instanceof TypeError ? error.message : "The security audit could not be completed. Review the policy settings and try again.");
  }
});

clearPolicySimulatorButton.addEventListener("click", () => {
  policySimulatorCandidates.value = "";
  resetResult(policySimulatorResult);
  policySimulatorResult.append(element("p", "result-placeholder", "Simulation summaries will appear here."));
  policySimulatorCandidates.focus();
});

policySimulatorForm.addEventListener("submit", (event) => {
  event.preventDefault();
  try {
    const candidates = policySimulatorCandidates.value.split(/\r?\n/).filter((candidate) => candidate.length > 0);
    const result = simulatePasswordPolicy(candidates, readPolicy());
    resetResult(policySimulatorResult, `result-panel ${result.nonCompliantCount === 0 ? "result-success" : "result-attention"}`);
    policySimulatorResult.append(element("h3", "result-heading", `${result.compliantCount} of ${result.candidateCount} candidates meet this policy`));
    const candidateList = element("ul", "result-list policy-checks");
    for (const candidate of result.candidates) {
      const item = element("li", candidate.passed ? "check-pass" : "check-fail");
      const label = candidate.duplicateOf === null
        ? `Candidate ${candidate.candidateNumber}`
        : `Candidate ${candidate.candidateNumber} (duplicate of candidate ${candidate.duplicateOf})`;
      const detail = candidate.failures.length ? ` — ${candidate.failures.join("; ")}` : "";
      item.append(element("span", "check-marker", candidate.passed ? "Pass" : "Review"));
      item.append(element("span", "", `${label}: ${candidate.passedChecks}/${candidate.totalChecks} rules passed${detail}`));
      candidateList.append(item);
    }
    policySimulatorResult.append(candidateList);
    const ruleList = element("ul", "result-list");
    for (const rule of result.ruleStats) {
      ruleList.append(element("li", "", `${rule.rule}: ${rule.passedCount} passed, ${rule.failedCount} failed`));
    }
    policySimulatorResult.append(element("h4", "result-subtitle", "Policy rule coverage"), ruleList);
    policySimulatorResult.append(element("p", "result-caveat", "Only summary results are displayed; candidate values are not included. Compliance is not a strength or breach assessment."));
  } catch (error) {
    showMessage(policySimulatorResult, error instanceof TypeError ? error.message : "The policy simulation could not be completed.");
  }
});

breachCheckForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  if (!breachConsentInput.checked) return;
  breachCheckButton.disabled = true;
  resetResult(breachCheckResult);
  breachCheckResult.append(element("p", "result-message", "Hashing locally and checking the public breach corpus…"));
  try {
    const result = await checkPasswordExposure(breachPasswordInput.value);
    resetResult(breachCheckResult, `result-panel ${result.found ? "result-attention" : "result-success"}`);
    breachCheckResult.append(element("h3", "result-heading", result.found ? "Password found in known breach data" : "No match found in the checked corpus"));
    breachCheckResult.append(element("p", "result-detail", result.found ? `This password hash appeared ${result.occurrences.toLocaleString()} times in the Pwned Passwords corpus.` : "The complete hash suffix was not present in the returned range."));
    breachCheckResult.append(element("p", "result-caveat", "A match is a strong reason not to use the password. No match does not prove the password is secret, unique, or safe."));
  } catch (error) {
    showMessage(breachCheckResult, error.message);
  } finally {
    breachPasswordInput.value = "";
    breachConsentInput.checked = false;
    breachCheckButton.disabled = false;
  }
});


const hashForm = document.querySelector("#crypto-hash-form");
const hashTextInput = document.querySelector("#crypto-hash-text");
const hashAlgorithmInput = document.querySelector("#crypto-hash-algorithm");
const hashResult = document.querySelector("#crypto-hash-result");
const pbkdf2Form = document.querySelector("#pbkdf2-form");
const pbkdf2PasswordInput = document.querySelector("#pbkdf2-password");
const pbkdf2SaltInput = document.querySelector("#pbkdf2-salt");
const pbkdf2IterationsInput = document.querySelector("#pbkdf2-iterations");
const pbkdf2Result = document.querySelector("#pbkdf2-result");
const aesEncryptForm = document.querySelector("#aes-encrypt-form");
const aesPlaintextInput = document.querySelector("#aes-plaintext");
const aesEncryptResult = document.querySelector("#aes-encrypt-result");
const aesDecryptForm = document.querySelector("#aes-decrypt-form");
const aesCiphertextInput = document.querySelector("#aes-ciphertext");
const aesIvInput = document.querySelector("#aes-iv");
const aesKeyInput = document.querySelector("#aes-key");
const aesDecryptResult = document.querySelector("#aes-decrypt-result");

function renderCryptoValue(target, label, value) {
  resetResult(target, "result-panel generated-result");
  target.append(element("p", "generated-label", label));
  const output = element("output", "generated-value", value);
  output.setAttribute("aria-label", label);
  target.append(output);
}

hashForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  try {
    const digest = await hashText(hashTextInput.value, { algorithm: hashAlgorithmInput.value });
    renderCryptoValue(hashResult, `${hashAlgorithmInput.value} digest (hexadecimal)`, digest);
  } catch (error) {
    showMessage(hashResult, error.message);
  }
});

document.querySelector("#generate-pbkdf2-salt").addEventListener("click", () => {
  try {
    pbkdf2SaltInput.value = generateCryptoSalt();
  } catch (error) {
    showMessage(pbkdf2Result, error.message);
  }
});

pbkdf2Form.addEventListener("submit", async (event) => {
  event.preventDefault();
  try {
    const derived = await derivePbkdf2Key(pbkdf2PasswordInput.value, {
      saltHex: pbkdf2SaltInput.value,
      iterations: pbkdf2IterationsInput.valueAsNumber
    });
    pbkdf2PasswordInput.value = "";
    renderCryptoValue(pbkdf2Result, "PBKDF2 derived 256-bit key (hexadecimal)", derived);
    pbkdf2Result.append(element("p", "result-caveat", "The password input was cleared. Keep the salt and parameters with any derived-key verification record; this demonstration does not store them."));
  } catch (error) {
    showMessage(pbkdf2Result, error.message);
  }
});

aesEncryptForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  try {
    const encrypted = await encryptAesGcm(aesPlaintextInput.value);
    aesCiphertextInput.value = encrypted.ciphertextHex;
    aesIvInput.value = encrypted.ivHex;
    aesKeyInput.value = encrypted.keyHex;
    aesPlaintextInput.value = "";
    renderCryptoValue(aesEncryptResult, "AES-GCM ciphertext (hexadecimal)", encrypted.ciphertextHex);
    aesEncryptResult.append(element("p", "result-detail", `IV: ${encrypted.ivHex}`));
    aesEncryptResult.append(element("p", "result-detail", `AES-256 key: ${encrypted.keyHex}`));
    aesEncryptResult.append(element("p", "result-caveat", "The plaintext input was cleared. The demo key is displayed so you can decrypt the sample; anyone who obtains both key and ciphertext can read the message. Do not use this demo to protect real secrets."));
  } catch (error) {
    showMessage(aesEncryptResult, error.message);
  }
});

aesDecryptForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  try {
    const plaintext = await decryptAesGcm(aesCiphertextInput.value.trim(), {
      ivHex: aesIvInput.value.trim(),
      keyHex: aesKeyInput.value.trim()
    });
    renderCryptoValue(aesDecryptResult, "Decrypted plaintext", plaintext);
  } catch (error) {
    showMessage(aesDecryptResult, error.message);
  }
});

guessingLabForm.addEventListener("submit", (event) => {
  event.preventDefault();
  try {
    const result = estimateGuessingCost({
      length: Number(document.querySelector("#guessing-lab-length").value),
      characterPoolSize: Number(document.querySelector("#guessing-lab-pool").value),
      guessesPerSecond: Number(document.querySelector("#guessing-lab-rate").value)
    });
    resetResult(guessingLabResult, "result-panel guessing-lab-result");
    guessingLabResult.append(element("h3", "result-heading", "Theoretical exhaustive-search estimate"));
    const details = [
      `Possible combinations: ${BigInt(result.combinations).toLocaleString()}`,
      `Search-space size: ${result.bits} bits (mathematical model)`,
      `Average guesses in a uniformly ordered search: ${BigInt(result.averageGuesses.split(".")[0]).toLocaleString()}${result.averageGuesses.endsWith(".5") ? ".5" : ""}`,
      `Assumed rate: ${result.guessesPerSecond.toLocaleString()} guesses per second`,
      `Estimated average time: ${result.estimatedTime}`
    ];
    const list = element("ul", "result-list");
    for (const detail of details) list.append(element("li", "", detail));
    guessingLabResult.append(list);
    guessingLabResult.append(element("p", "result-caveat", "This is a simplified theoretical estimate, not a real-world cracking benchmark or a guarantee about any particular password."));
  } catch (error) {
    showMessage(guessingLabResult, error.message);
  }
});

urlInspectorForm.addEventListener("submit", (event) => {
  event.preventDefault();
  try {
    const result = inspectUrl(urlInspectorInput.value);
    const riskLabels = {
      high: "Multiple or high-priority warning signs",
      caution: "Review these warning signs",
      "no-obvious-indicators": "No obvious indicators found"
    };
    resetResult(urlInspectorResult, `result-panel url-inspection-result ${result.risk === "high" ? "result-attention" : result.risk === "no-obvious-indicators" ? "result-success" : ""}`);
    urlInspectorResult.append(element("h3", "result-heading", riskLabels[result.risk]));
    urlInspectorResult.append(element("p", "result-detail", `Parsed destination: ${result.hostname} · Protocol: ${result.protocol.toUpperCase()}${result.port ? ` · Port: ${result.port}` : ""}`));
    if (result.indicators.length) {
      const list = element("ul", "result-list");
      for (const indicator of result.indicators) {
        const item = element("li", `url-indicator url-indicator-${indicator.severity}`);
        item.append(element("strong", "", indicator.title));
        item.append(element("p", "result-detail", indicator.detail));
        list.append(item);
      }
      urlInspectorResult.append(list);
    } else {
      urlInspectorResult.append(element("p", "result-detail", "No indicators in this limited local checklist were detected."));
    }
  } catch (error) {
    showMessage(urlInspectorResult, error.message);
  } finally {
    urlInspectorInput.value = "";
  }
});

function renderSecurityQuiz() {
  securityQuizQuestions.replaceChildren();
  SECURITY_QUIZ_QUESTIONS.forEach((question, questionIndex) => {
    const fieldset = element("fieldset", "policy-fields quiz-question");
    const legend = element("legend", "", `Question ${questionIndex + 1}: ${question.question}`);
    fieldset.append(legend);
    question.options.forEach((option, optionIndex) => {
      const label = element("label", "quiz-option");
      const input = element("input");
      input.type = "radio";
      input.name = `question-${questionIndex}`;
      input.value = String(optionIndex);
      input.required = true;
      label.append(input, document.createTextNode(option));
      fieldset.append(label);
    });
    securityQuizQuestions.append(fieldset);
  });
}

renderSecurityQuiz();

securityQuizForm.addEventListener("submit", (event) => {
  event.preventDefault();
  try {
    const answers = SECURITY_QUIZ_QUESTIONS.map((question, index) => {
      const selected = securityQuizForm.querySelector(`input[name="question-${index}"]:checked`);
      return selected ? Number(selected.value) : null;
    });
    const result = gradeSecurityQuiz(answers);
    resetResult(securityQuizResult, `result-panel ${result.percentage >= 80 ? "result-success" : "result-attention"}`);
    securityQuizResult.append(element("h3", "result-heading", `Your score: ${result.score}/${result.total} (${result.percentage}%)`));
    const list = element("ul", "result-list");
    for (const item of result.results) {
      const row = element("li", item.correct ? "check-pass" : "check-fail");
      row.append(element("strong", "", `Question ${item.questionNumber}: ${item.correct ? "Correct" : "Review"}`));
      row.append(element("p", "result-detail", item.explanation));
      list.append(row);
    }
    securityQuizResult.append(list);
  } catch (error) {
    showMessage(securityQuizResult, error.message);
  }
});

securityQuizForm.addEventListener("reset", () => {
  resetResult(securityQuizResult);
  securityQuizResult.append(element("p", "result-placeholder", "Answer all questions to see your score and explanations."));
});

const STATUS_LABELS = {
  pass: "Available",
  warning: "Needs attention",
  unsupported: "Not verified"
};

function renderDiagnostics(checks) {
  resetResult(diagnosticsResult, "result-panel diagnostics-results");
  const list = element("ul", "diagnostic-list");
  for (const check of checks) {
    const row = element("li", "diagnostic-row");
    const heading = element("div", "diagnostic-heading");
    heading.append(element("h3", "diagnostic-title", check.title));
    const status = STATUS_LABELS[check.status] ?? "Not verified";
    heading.append(element("span", `status-badge status-${check.status}`, status));
    row.append(heading);
    row.append(element("p", "diagnostic-details", check.details));
    list.append(row);
  }
  diagnosticsResult.append(list);
  diagnosticsResult.append(element("p", "result-caveat", "These checks report selected capabilities. They do not prove that all application data flows are private or that a device has no vulnerabilities."));
}

diagnosticsButton.addEventListener("click", () => {
  try {
    renderDiagnostics(runSecurityDiagnostics().checks);
  } catch {
    showMessage(diagnosticsResult, "Diagnostics could not be completed in this browser.");
  }
});
