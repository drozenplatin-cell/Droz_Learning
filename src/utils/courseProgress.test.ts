import test from 'node:test';
import assert from 'node:assert/strict';
import { calculateCourseProgress, evaluateQuizSubmission } from './courseProgress.ts';
import type { QuizQuestion } from './courseProgress.ts';

test('calculateCourseProgress computes percentage accurately and clamps correctly', () => {
  assert.deepEqual(calculateCourseProgress(['l1', 'l2'], 4), {
    completedCount: 2,
    totalCount: 4,
    percentage: 50
  });

  assert.deepEqual(calculateCourseProgress(['l1', 'l2', 'l3'], 8), {
    completedCount: 3,
    totalCount: 8,
    percentage: 38
  });

  // Duplicate IDs should be counted once
  assert.deepEqual(calculateCourseProgress(['l1', 'l1', 'l2'], 4), {
    completedCount: 2,
    totalCount: 4,
    percentage: 50
  });

  // Zero total lessons
  assert.deepEqual(calculateCourseProgress([], 0), {
    completedCount: 0,
    totalCount: 0,
    percentage: 0
  });
});

test('evaluateQuizSubmission checks answers and computes pass/fail correctly', () => {
  const questions: QuizQuestion[] = [
    {
      id: 'q1',
      question: 'What is the main circuit board called?',
      options: ['RAM', 'Motherboard', 'Hard Drive', 'Power Supply'],
      correctOptionIndex: 1,
      explanation: 'The motherboard connects all critical components.'
    },
    {
      id: 'q2',
      question: 'Which shortcut saves a document in Word?',
      options: ['Ctrl + C', 'Ctrl + V', 'Ctrl + S', 'Ctrl + Z'],
      correctOptionIndex: 2,
      explanation: 'Ctrl + S triggers save command.'
    }
  ];

  // Both correct -> 100% -> pass
  const passResult = evaluateQuizSubmission({ q1: 1, q2: 2 }, questions, 70);
  assert.equal(passResult.score, 2);
  assert.equal(passResult.percentage, 100);
  assert.equal(passResult.passed, true);

  // 1 correct -> 50% -> fail with 70% threshold
  const failResult = evaluateQuizSubmission({ q1: 1, q2: 0 }, questions, 70);
  assert.equal(failResult.score, 1);
  assert.equal(failResult.percentage, 50);
  assert.equal(failResult.passed, false);
});
