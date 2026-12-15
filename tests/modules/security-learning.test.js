import { describe, expect, it } from "vitest";
import { gradeSecurityQuiz, SECURITY_QUIZ_QUESTIONS } from "../../src/modules/security-learning.js";

describe("gradeSecurityQuiz", () => {
  it("grades a fully correct attempt and returns explanations without answer text", () => {
    const answers = SECURITY_QUIZ_QUESTIONS.map((question) => question.correctIndex);
    const result = gradeSecurityQuiz(answers);
    expect(result.score).toBe(6);
    expect(result.total).toBe(6);
    expect(result.percentage).toBe(100);
    expect(result.results.every((item) => item.correct)).toBe(true);
    expect(JSON.stringify(result)).not.toContain("correctIndex");
  });

  it("reports incorrect answers with learning explanations", () => {
    const result = gradeSecurityQuiz(SECURITY_QUIZ_QUESTIONS.map(() => 0));
    expect(result.score).toBeLessThan(result.total);
    expect(result.results.some((item) => !item.correct)).toBe(true);
    expect(result.results.every((item) => item.explanation.length > 0)).toBe(true);
  });

  it("rejects missing answers and invalid option indexes", () => {
    expect(() => gradeSecurityQuiz([])).toThrow(TypeError);
    expect(() => gradeSecurityQuiz([0, 0, 0, 0, 0, 99])).toThrow(TypeError);
    expect(() => gradeSecurityQuiz([0, 0, 0, 0, 0, 1.5])).toThrow(TypeError);
  });
});
