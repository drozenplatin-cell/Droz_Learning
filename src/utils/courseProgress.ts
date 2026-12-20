export interface Lesson {
  id: string;
  moduleId: string;
  title: string;
  durationMinutes: number;
  order: number;
  isCompleted?: boolean;
  videoUrl?: string;
  notesDoc?: {
    title: string;
    size: string;
    format: string;
    downloadUrl: string;
    content: string;
  };
  objectives: string[];
  instructorNotes: string;
}

export interface QuizQuestion {
  id: string;
  question: string;
  options: string[];
  correctOptionIndex: number;
  explanation: string;
}

export interface Flashcard {
  id: string;
  term: string;
  definition: string;
  mastered?: boolean;
}

export function calculateCourseProgress(
  completedLessonIds: string[],
  totalLessons: number
): { completedCount: number; totalCount: number; percentage: number } {
  if (totalLessons <= 0) {
    return { completedCount: 0, totalCount: 0, percentage: 0 };
  }

  // De-duplicate completed lesson ids
  const uniqueCompleted = new Set(completedLessonIds).size;
  const clampedCompleted = Math.min(uniqueCompleted, totalLessons);
  const percentage = Math.round((clampedCompleted / totalLessons) * 100);

  return {
    completedCount: clampedCompleted,
    totalCount: totalLessons,
    percentage
  };
}

export function evaluateQuizSubmission(
  answers: Record<string, number>,
  questions: QuizQuestion[],
  passingPercentage: number = 70
): {
  score: number;
  total: number;
  percentage: number;
  passed: boolean;
  breakdown: Array<{
    questionId: string;
    selected: number;
    correct: number;
    isCorrect: boolean;
    explanation: string;
  }>;
} {
  if (questions.length === 0) {
    return { score: 0, total: 0, percentage: 0, passed: true, breakdown: [] };
  }

  let correctCount = 0;
  const breakdown = questions.map(q => {
    const selected = answers[q.id];
    const isCorrect = selected === q.correctOptionIndex;
    if (isCorrect) correctCount++;
    return {
      questionId: q.id,
      selected,
      correct: q.correctOptionIndex,
      isCorrect,
      explanation: q.explanation
    };
  });

  const percentage = Math.round((correctCount / questions.length) * 100);
  const passed = percentage >= passingPercentage;

  return {
    score: correctCount,
    total: questions.length,
    percentage,
    passed,
    breakdown
  };
}
