import type { User } from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import { STARTER_QUESTIONS, STARTER_SUBJECTS, SUBJECT_IMAGE_MAP } from '../data/starterCatalog';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import type {
  Difficulty,
  LeaderboardEntry,
  Question,
  QuizHistoryRecord,
  QuizResultRecord,
  QuizSessionResult,
  Subject,
  UserProfile,
} from '../types/quiz';

function sanitizeId(raw: string): string {
  const cleaned = raw
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9_-]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return (cleaned || `item-${Date.now()}`).slice(0, 64);
}

export async function fetchCatalog(): Promise<{
  subjects: Subject[];
  questions: Question[];
  isSeededInCloud: boolean;
}> {
  let cloudSubjects: Subject[] = [];
  let cloudQuestions: Question[] = [];

  try {
    const subjSnap = await getDocs(query(collection(db, 'subjects'), limit(50)));
    cloudSubjects = subjSnap.docs.map((d) => {
      const data = d.data();
      return {
        id: String(data.id ?? d.id),
        name: String(data.name ?? ''),
        category: String(data.category ?? 'General'),
        description: String(data.description ?? ''),
        accentColor: String(data.accentColor ?? '#2563EB'),
        isActive: Boolean(data.isActive ?? true),
        imageUrl: SUBJECT_IMAGE_MAP[d.id] ?? '/src/assets/images/subject_cs_gk_1797508072079.jpg',
        createdAt: data.createdAt,
        updatedAt: data.updatedAt,
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'subjects');
  }

  try {
    const qSnap = await getDocs(query(collection(db, 'questions'), limit(300)));
    cloudQuestions = qSnap.docs.map((d) => {
      const data = d.data();
      const opts = Array.isArray(data.options) ? data.options.slice(0, 4).map(String) : ['', '', '', ''];
      while (opts.length < 4) opts.push('');
      return {
        id: d.id,
        subjectId: String(data.subjectId ?? ''),
        subjectName: String(data.subjectName ?? ''),
        difficulty: (data.difficulty as Difficulty) ?? 'Easy',
        questionText: String(data.questionText ?? ''),
        options: [opts[0], opts[1], opts[2], opts[3]],
        correctIndex: Number(data.correctIndex ?? 0),
        explanation: String(data.explanation ?? ''),
        createdAt: data.createdAt,
        updatedAt: data.updatedAt,
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'questions');
  }

  if (cloudSubjects.length > 0) {
    return {
      subjects: cloudSubjects,
      questions: cloudQuestions.length > 0 ? cloudQuestions : STARTER_QUESTIONS,
      isSeededInCloud: true,
    };
  }

  return {
    subjects: STARTER_SUBJECTS,
    questions: STARTER_QUESTIONS,
    isSeededInCloud: false,
  };
}

export async function seedCatalogToFirestore(): Promise<void> {
  // Batch 1: Seed all 8 subjects
  try {
    const subjectBatch = writeBatch(db);
    for (const subject of STARTER_SUBJECTS) {
      const ref = doc(db, 'subjects', subject.id);
      subjectBatch.set(ref, {
        id: subject.id,
        name: subject.name,
        category: subject.category,
        description: subject.description,
        accentColor: subject.accentColor,
        isActive: subject.isActive,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
    await subjectBatch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'subjects');
  }

  // Batch 2+: Seed questions in chunks of 40
  const chunkSize = 40;
  for (let i = 0; i < STARTER_QUESTIONS.length; i += chunkSize) {
    const chunk = STARTER_QUESTIONS.slice(i, i + chunkSize);
    try {
      const qBatch = writeBatch(db);
      for (const q of chunk) {
        const ref = doc(db, 'questions', q.id);
        qBatch.set(ref, {
          subjectId: q.subjectId,
          subjectName: q.subjectName,
          difficulty: q.difficulty,
          questionText: q.questionText,
          options: q.options,
          correctIndex: Math.round(q.correctIndex),
          explanation: q.explanation,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
      await qBatch.commit();
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, 'questions');
    }
  }
}

export async function getOrCreateUserProfile(
  user: User,
  overrides?: { displayName?: string; track?: string },
): Promise<UserProfile> {
  const userRef = doc(db, 'users', user.uid);
  let snap;
  try {
    snap = await getDoc(userRef);
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, `users/${user.uid}`);
  }

  if (snap.exists()) {
    const data = snap.data();
    const profile: UserProfile = {
      uid: String(data.uid ?? user.uid),
      displayName: String(data.displayName ?? user.displayName ?? 'Student'),
      email: String(data.email ?? user.email ?? ''),
      track: String(data.track ?? 'Computer Science'),
      totalScore: Number(data.totalScore ?? 0),
      quizzesTaken: Number(data.quizzesTaken ?? 0),
      averageAccuracy: Number(data.averageAccuracy ?? 0),
      createdAt: data.createdAt,
      updatedAt: data.updatedAt,
    };

    if (overrides && (overrides.displayName || overrides.track)) {
      const nextName = (overrides.displayName ?? profile.displayName).trim().slice(0, 80);
      const nextTrack = (overrides.track ?? profile.track).trim().slice(0, 80);
      try {
        const batch = writeBatch(db);
        batch.update(userRef, {
          displayName: nextName,
          track: nextTrack,
          updatedAt: serverTimestamp(),
        });
        const lbRef = doc(db, 'leaderboard', user.uid);
        const lbSnap = await getDoc(lbRef);
        if (lbSnap.exists()) {
          batch.update(lbRef, {
            displayName: nextName,
            track: nextTrack,
            updatedAt: serverTimestamp(),
          });
        } else {
          batch.set(lbRef, {
            uid: user.uid,
            displayName: nextName,
            track: nextTrack,
            totalScore: profile.totalScore,
            quizzesTaken: profile.quizzesTaken,
            averageAccuracy: profile.averageAccuracy,
            bestSubject: 'General',
            updatedAt: serverTimestamp(),
          });
        }
        await batch.commit();
        return { ...profile, displayName: nextName, track: nextTrack };
      } catch (error) {
        handleFirestoreError(error, OperationType.UPDATE, `users/${user.uid}`);
      }
    }

    return profile;
  }

  const displayName = (overrides?.displayName ?? user.displayName ?? user.email?.split('@')[0] ?? 'Quiz Scholar')
    .trim()
    .slice(0, 80);
  const safeDisplayName = displayName.length >= 2 ? displayName : 'Quiz Scholar';
  const track = (overrides?.track ?? 'Computer Science').trim().slice(0, 80);
  const email = (user.email ?? 'member@quizmaster.app').slice(0, 160);

  const newProfile: UserProfile = {
    uid: user.uid,
    displayName: safeDisplayName,
    email,
    track,
    totalScore: 0,
    quizzesTaken: 0,
    averageAccuracy: 0,
  };

  try {
    const batch = writeBatch(db);
    batch.set(userRef, {
      uid: newProfile.uid,
      displayName: newProfile.displayName,
      email: newProfile.email,
      track: newProfile.track,
      totalScore: 0,
      quizzesTaken: 0,
      averageAccuracy: 0,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    batch.set(doc(db, 'leaderboard', user.uid), {
      uid: newProfile.uid,
      displayName: newProfile.displayName,
      track: newProfile.track,
      totalScore: 0,
      quizzesTaken: 0,
      averageAccuracy: 0,
      bestSubject: 'Pending',
      updatedAt: serverTimestamp(),
    });
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `users/${user.uid}`);
  }

  return newProfile;
}

export async function saveQuizAttempt(
  user: User,
  profile: UserProfile,
  session: QuizSessionResult,
): Promise<{ resultId: string; updatedProfile: UserProfile }> {
  const resultId = `res_${user.uid.slice(0, 10)}_${Date.now()}`;
  const historyId = `hist_${user.uid.slice(0, 10)}_${Date.now()}`;

  const nextQuizzesTaken = profile.quizzesTaken + 1;
  const nextTotalScore = profile.totalScore + Math.round(session.score);
  const nextAvgAccuracy = Math.round(
    ((profile.averageAccuracy * profile.quizzesTaken + session.accuracy) / nextQuizzesTaken) * 10,
  ) / 10;

  const userRef = doc(db, 'users', user.uid);
  const lbRef = doc(db, 'leaderboard', user.uid);
  const resultRef = doc(db, 'quiz_results', resultId);
  const historyRef = doc(db, 'quiz_history', historyId);

  let lbExists = false;
  try {
    const lbSnap = await getDoc(lbRef);
    lbExists = lbSnap.exists();
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, `leaderboard/${user.uid}`);
  }

  try {
    const batch = writeBatch(db);

    batch.set(resultRef, {
      userId: user.uid,
      userName: profile.displayName,
      subjectId: session.subjectId,
      subjectName: session.subjectName,
      difficulty: session.difficulty,
      totalQuestions: Math.round(session.totalQuestions),
      correctAnswers: Math.round(session.correctAnswers),
      incorrectAnswers: Math.round(session.incorrectAnswers),
      score: Math.round(session.score),
      accuracy: Math.round(session.accuracy * 10) / 10,
      timeTakenSeconds: Math.round(session.timeTakenSeconds),
      createdAt: serverTimestamp(),
    });

    batch.set(historyRef, {
      userId: user.uid,
      resultId,
      subjectId: session.subjectId,
      subjectName: session.subjectName,
      difficulty: session.difficulty,
      score: Math.round(session.score),
      totalQuestions: Math.round(session.totalQuestions),
      accuracy: Math.round(session.accuracy * 10) / 10,
      timeTakenSeconds: Math.round(session.timeTakenSeconds),
      attemptedAt: serverTimestamp(),
    });

    batch.update(userRef, {
      totalScore: nextTotalScore,
      quizzesTaken: nextQuizzesTaken,
      averageAccuracy: nextAvgAccuracy,
      updatedAt: serverTimestamp(),
    });

    if (lbExists) {
      batch.update(lbRef, {
        displayName: profile.displayName,
        track: profile.track,
        totalScore: nextTotalScore,
        quizzesTaken: nextQuizzesTaken,
        averageAccuracy: nextAvgAccuracy,
        bestSubject: session.subjectName,
        updatedAt: serverTimestamp(),
      });
    } else {
      batch.set(lbRef, {
        uid: user.uid,
        displayName: profile.displayName,
        track: profile.track,
        totalScore: nextTotalScore,
        quizzesTaken: nextQuizzesTaken,
        averageAccuracy: nextAvgAccuracy,
        bestSubject: session.subjectName,
        updatedAt: serverTimestamp(),
      });
    }

    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `quiz_results/${resultId}`);
  }

  return {
    resultId,
    updatedProfile: {
      ...profile,
      totalScore: nextTotalScore,
      quizzesTaken: nextQuizzesTaken,
      averageAccuracy: nextAvgAccuracy,
    },
  };
}

export async function fetchUserQuizHistory(uid: string): Promise<QuizHistoryRecord[]> {
  try {
    const q = query(
      collection(db, 'quiz_history'),
      where('userId', '==', uid),
      orderBy('attemptedAt', 'desc'),
      limit(50),
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        userId: String(data.userId ?? uid),
        resultId: String(data.resultId ?? ''),
        subjectId: String(data.subjectId ?? ''),
        subjectName: String(data.subjectName ?? ''),
        difficulty: (data.difficulty as Difficulty) ?? 'Easy',
        score: Number(data.score ?? 0),
        totalQuestions: Number(data.totalQuestions ?? 0),
        accuracy: Number(data.accuracy ?? 0),
        timeTakenSeconds: Number(data.timeTakenSeconds ?? 0),
        attemptedAt: data.attemptedAt,
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'quiz_history');
  }
}

export async function fetchLeaderboard(): Promise<LeaderboardEntry[]> {
  try {
    const q = query(collection(db, 'leaderboard'), orderBy('totalScore', 'desc'), limit(50));
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        uid: String(data.uid ?? d.id),
        displayName: String(data.displayName ?? 'Participant'),
        track: String(data.track ?? 'General'),
        totalScore: Number(data.totalScore ?? 0),
        quizzesTaken: Number(data.quizzesTaken ?? 0),
        averageAccuracy: Number(data.averageAccuracy ?? 0),
        bestSubject: String(data.bestSubject ?? 'General'),
        updatedAt: data.updatedAt,
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'leaderboard');
  }
}

// ==================== ADMIN OPERATIONS ====================

export async function checkIsAdmin(uid: string, email: string | null): Promise<boolean> {
  if (email === 'rmamatha635@gmail.com') return true;
  try {
    const snap = await getDoc(doc(db, 'admins', uid));
    return snap.exists();
  } catch {
    return false;
  }
}

export async function adminCreateSubject(payload: {
  name: string;
  category: string;
  description: string;
  accentColor: string;
}): Promise<Subject> {
  const id = sanitizeId(payload.name);
  const ref = doc(db, 'subjects', id);
  try {
    await setDoc(ref, {
      id,
      name: payload.name.trim().slice(0, 80),
      category: payload.category.trim().slice(0, 60),
      description: payload.description.trim().slice(0, 300),
      accentColor: payload.accentColor.trim().slice(0, 30),
      isActive: true,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `subjects/${id}`);
  }
  return {
    id,
    name: payload.name.trim(),
    category: payload.category.trim(),
    description: payload.description.trim(),
    accentColor: payload.accentColor.trim(),
    isActive: true,
    imageUrl: SUBJECT_IMAGE_MAP[id] ?? '/src/assets/images/subject_cs_gk_1797508072079.jpg',
  };
}

export async function adminUpdateSubject(
  subjectId: string,
  payload: {
    name: string;
    category: string;
    description: string;
    accentColor: string;
    isActive: boolean;
  },
): Promise<void> {
  const ref = doc(db, 'subjects', subjectId);
  try {
    await updateDoc(ref, {
      name: payload.name.trim().slice(0, 80),
      category: payload.category.trim().slice(0, 60),
      description: payload.description.trim().slice(0, 300),
      accentColor: payload.accentColor.trim().slice(0, 30),
      isActive: Boolean(payload.isActive),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `subjects/${subjectId}`);
  }
}

export async function adminDeleteSubject(subjectId: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'subjects', subjectId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `subjects/${subjectId}`);
  }
}

export async function adminCreateQuestion(payload: {
  subjectId: string;
  subjectName: string;
  difficulty: Difficulty;
  questionText: string;
  options: [string, string, string, string];
  correctIndex: number;
  explanation: string;
}): Promise<Question> {
  const id = `q_${sanitizeId(payload.subjectId)}_${Date.now()}`;
  const ref = doc(db, 'questions', id);
  const cleanOpts: [string, string, string, string] = [
    payload.options[0].trim().slice(0, 240),
    payload.options[1].trim().slice(0, 240),
    payload.options[2].trim().slice(0, 240),
    payload.options[3].trim().slice(0, 240),
  ];
  try {
    await setDoc(ref, {
      subjectId: payload.subjectId,
      subjectName: payload.subjectName.trim().slice(0, 80),
      difficulty: payload.difficulty,
      questionText: payload.questionText.trim().slice(0, 600),
      options: cleanOpts,
      correctIndex: Math.round(payload.correctIndex),
      explanation: payload.explanation.trim().slice(0, 500),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `questions/${id}`);
  }
  return {
    id,
    subjectId: payload.subjectId,
    subjectName: payload.subjectName.trim(),
    difficulty: payload.difficulty,
    questionText: payload.questionText.trim(),
    options: cleanOpts,
    correctIndex: Math.round(payload.correctIndex),
    explanation: payload.explanation.trim(),
  };
}

export async function adminUpdateQuestion(
  questionId: string,
  payload: {
    subjectId: string;
    subjectName: string;
    difficulty: Difficulty;
    questionText: string;
    options: [string, string, string, string];
    correctIndex: number;
    explanation: string;
  },
): Promise<void> {
  const ref = doc(db, 'questions', questionId);
  const cleanOpts: [string, string, string, string] = [
    payload.options[0].trim().slice(0, 240),
    payload.options[1].trim().slice(0, 240),
    payload.options[2].trim().slice(0, 240),
    payload.options[3].trim().slice(0, 240),
  ];
  try {
    await updateDoc(ref, {
      subjectId: payload.subjectId,
      subjectName: payload.subjectName.trim().slice(0, 80),
      difficulty: payload.difficulty,
      questionText: payload.questionText.trim().slice(0, 600),
      options: cleanOpts,
      correctIndex: Math.round(payload.correctIndex),
      explanation: payload.explanation.trim().slice(0, 500),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `questions/${questionId}`);
  }
}

export async function adminDeleteQuestion(questionId: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'questions', questionId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `questions/${questionId}`);
  }
}

export async function adminFetchAllUsers(): Promise<UserProfile[]> {
  try {
    const snap = await getDocs(query(collection(db, 'users'), limit(100)));
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        uid: String(data.uid ?? d.id),
        displayName: String(data.displayName ?? ''),
        email: String(data.email ?? ''),
        track: String(data.track ?? ''),
        totalScore: Number(data.totalScore ?? 0),
        quizzesTaken: Number(data.quizzesTaken ?? 0),
        averageAccuracy: Number(data.averageAccuracy ?? 0),
        createdAt: data.createdAt,
        updatedAt: data.updatedAt,
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'users');
  }
}

export async function adminFetchAllResults(): Promise<QuizResultRecord[]> {
  try {
    const q = query(collection(db, 'quiz_results'), orderBy('createdAt', 'desc'), limit(100));
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        userId: String(data.userId ?? ''),
        userName: String(data.userName ?? 'User'),
        subjectId: String(data.subjectId ?? ''),
        subjectName: String(data.subjectName ?? ''),
        difficulty: (data.difficulty as Difficulty) ?? 'Easy',
        totalQuestions: Number(data.totalQuestions ?? 0),
        correctAnswers: Number(data.correctAnswers ?? 0),
        incorrectAnswers: Number(data.incorrectAnswers ?? 0),
        score: Number(data.score ?? 0),
        accuracy: Number(data.accuracy ?? 0),
        timeTakenSeconds: Number(data.timeTakenSeconds ?? 0),
        createdAt: data.createdAt,
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'quiz_results');
  }
}
