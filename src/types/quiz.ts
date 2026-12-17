export type Difficulty = 'Easy' | 'Medium' | 'Hard';

export type AppView =
  | 'home'
  | 'quiz'
  | 'results'
  | 'dashboard'
  | 'leaderboard'
  | 'admin'
  | 'java-source';

export interface Subject {
  id: string;
  name: string;
  category: string;
  description: string;
  accentColor: string;
  isActive: boolean;
  imageUrl?: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface Question {
  id: string;
  subjectId: string;
  subjectName: string;
  difficulty: Difficulty;
  questionText: string;
  options: [string, string, string, string];
  correctIndex: number;
  explanation: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface QuizAttemptAnswer {
  questionId: string;
  questionText: string;
  options: [string, string, string, string];
  selectedIndex: number | null;
  correctIndex: number;
  isCorrect: boolean;
  explanation: string;
}

export interface QuizSessionResult {
  id?: string;
  subjectId: string;
  subjectName: string;
  difficulty: Difficulty;
  totalQuestions: number;
  correctAnswers: number;
  incorrectAnswers: number;
  score: number;
  accuracy: number;
  timeTakenSeconds: number;
  answers: QuizAttemptAnswer[];
  createdAtIso: string;
  savedToCloud: boolean;
}

export interface QuizResultRecord {
  id: string;
  userId: string;
  userName: string;
  subjectId: string;
  subjectName: string;
  difficulty: Difficulty;
  totalQuestions: number;
  correctAnswers: number;
  incorrectAnswers: number;
  score: number;
  accuracy: number;
  timeTakenSeconds: number;
  createdAt: unknown;
}

export interface QuizHistoryRecord {
  id: string;
  userId: string;
  resultId: string;
  subjectId: string;
  subjectName: string;
  difficulty: Difficulty;
  score: number;
  totalQuestions: number;
  accuracy: number;
  timeTakenSeconds: number;
  attemptedAt: unknown;
}

export interface LeaderboardEntry {
  uid: string;
  displayName: string;
  track: string;
  totalScore: number;
  quizzesTaken: number;
  averageAccuracy: number;
  bestSubject: string;
  updatedAt?: unknown;
}

export interface UserProfile {
  uid: string;
  displayName: string;
  email: string;
  track: string;
  totalScore: number;
  quizzesTaken: number;
  averageAccuracy: number;
  createdAt?: unknown;
  updatedAt?: unknown;
}
