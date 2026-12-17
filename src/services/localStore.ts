import { STARTER_QUESTIONS, STARTER_SUBJECTS } from '../data/starterCatalog';
import type {
  LeaderboardEntry,
  Question,
  QuizHistoryRecord,
  QuizResultRecord,
  QuizSessionResult,
  Subject,
  UserProfile,
} from '../types/quiz';

const KEYS = {
  PROFILE: 'quizmaster_profile_v1',
  HISTORY: 'quizmaster_history_v1',
  RESULTS: 'quizmaster_results_v1',
  SUBJECTS: 'quizmaster_subjects_v1',
  QUESTIONS: 'quizmaster_questions_v1',
};

const DEFAULT_PROFILE: UserProfile = {
  uid: 'local-participant',
  displayName: 'Alex Morgan',
  email: 'alex.morgan@quizmaster.local',
  track: 'Computer Science',
  totalScore: 0,
  quizzesTaken: 0,
  averageAccuracy: 0,
};

function readJson<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeJson<T>(key: string, value: T): void {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota errors
  }
}

export function getLocalProfile(): UserProfile {
  return readJson<UserProfile>(KEYS.PROFILE, DEFAULT_PROFILE);
}

export function saveLocalProfile(displayName: string, track: string): UserProfile {
  const current = getLocalProfile();
  const next: UserProfile = {
    ...current,
    displayName: displayName.trim().slice(0, 80) || current.displayName,
    track: track.trim().slice(0, 80) || current.track,
    updatedAt: new Date().toISOString(),
  };
  writeJson(KEYS.PROFILE, next);
  return next;
}

export function getLocalHistory(): QuizHistoryRecord[] {
  return readJson<QuizHistoryRecord[]>(KEYS.HISTORY, []);
}

export function getLocalResults(): QuizResultRecord[] {
  return readJson<QuizResultRecord[]>(KEYS.RESULTS, []);
}

export function recordLocalQuizAttempt(session: QuizSessionResult): {
  profile: UserProfile;
  history: QuizHistoryRecord[];
  results: QuizResultRecord[];
  resultId: string;
} {
  const current = getLocalProfile();
  const nextTaken = current.quizzesTaken + 1;
  const nextTotal = current.totalScore + Math.round(session.score);
  const nextAvg =
    Math.round(((current.averageAccuracy * current.quizzesTaken + session.accuracy) / nextTaken) * 10) / 10;

  const updatedProfile: UserProfile = {
    ...current,
    totalScore: nextTotal,
    quizzesTaken: nextTaken,
    averageAccuracy: nextAvg,
    updatedAt: new Date().toISOString(),
  };
  writeJson(KEYS.PROFILE, updatedProfile);

  const resultId = `res_${Date.now()}`;
  const nowIso = new Date().toISOString();

  const newResult: QuizResultRecord = {
    id: resultId,
    userId: updatedProfile.uid,
    userName: updatedProfile.displayName,
    subjectId: session.subjectId,
    subjectName: session.subjectName,
    difficulty: session.difficulty,
    totalQuestions: session.totalQuestions,
    correctAnswers: session.correctAnswers,
    incorrectAnswers: session.incorrectAnswers,
    score: Math.round(session.score),
    accuracy: session.accuracy,
    timeTakenSeconds: session.timeTakenSeconds,
    createdAt: nowIso,
  };

  const newHistory: QuizHistoryRecord = {
    id: `hist_${Date.now()}`,
    userId: updatedProfile.uid,
    resultId,
    subjectId: session.subjectId,
    subjectName: session.subjectName,
    difficulty: session.difficulty,
    score: Math.round(session.score),
    totalQuestions: session.totalQuestions,
    accuracy: session.accuracy,
    timeTakenSeconds: session.timeTakenSeconds,
    attemptedAt: nowIso,
  };

  const nextResults = [newResult, ...getLocalResults()].slice(0, 100);
  const nextHistory = [newHistory, ...getLocalHistory()].slice(0, 100);

  writeJson(KEYS.RESULTS, nextResults);
  writeJson(KEYS.HISTORY, nextHistory);

  return {
    profile: updatedProfile,
    history: nextHistory,
    results: nextResults,
    resultId,
  };
}

export function getLocalSubjects(): Subject[] | null {
  return readJson<Subject[] | null>(KEYS.SUBJECTS, null);
}

export function saveLocalSubjects(subjects: Subject[]): void {
  writeJson(KEYS.SUBJECTS, subjects);
}

export function getLocalQuestions(): Question[] | null {
  return readJson<Question[] | null>(KEYS.QUESTIONS, null);
}

export function saveLocalQuestions(questions: Question[]): void {
  writeJson(KEYS.QUESTIONS, questions);
}

export function ensureLocalCatalog(
  cloudSubjects: Subject[],
  cloudQuestions: Question[],
): { subjects: Subject[]; questions: Question[] } {
  const localSubj = getLocalSubjects();
  const localQues = getLocalQuestions();
  return {
    subjects: localSubj && localSubj.length > 0 ? localSubj : cloudSubjects.length > 0 ? cloudSubjects : STARTER_SUBJECTS,
    questions: localQues && localQues.length > 0 ? localQues : cloudQuestions.length > 0 ? cloudQuestions : STARTER_QUESTIONS,
  };
}

export function buildMergedLeaderboard(
  cloudEntries: LeaderboardEntry[],
  profile: UserProfile,
  history: QuizHistoryRecord[],
): LeaderboardEntry[] {
  const byId = new Map<string, LeaderboardEntry>();
  for (const item of cloudEntries) {
    byId.set(item.uid, item);
  }

  if (profile.quizzesTaken > 0) {
    const bestSubj = history[0]?.subjectName ?? 'General';
    byId.set(profile.uid, {
      uid: profile.uid,
      displayName: profile.displayName,
      track: profile.track,
      totalScore: profile.totalScore,
      quizzesTaken: profile.quizzesTaken,
      averageAccuracy: profile.averageAccuracy,
      bestSubject: bestSubj,
    });
  }

  return Array.from(byId.values()).sort((a, b) => b.totalScore - a.totalScore);
}
