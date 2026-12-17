import { AlertTriangle, ArrowLeft, ArrowRight, CheckCircle2, Clock } from 'lucide-react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type {
  Difficulty,
  Question,
  QuizAttemptAnswer,
  QuizSessionResult,
  Subject,
} from '../types/quiz';

interface QuizArenaProps {
  subject: Subject;
  difficulty: Difficulty;
  questions: Question[];
  onCancel: () => void;
  onComplete: (result: QuizSessionResult) => void;
}

const OPTION_LETTERS = ['A', 'B', 'C', 'D'] as const;

const TIMER_SECONDS_BY_DIFFICULTY: Record<Difficulty, number> = {
  Easy: 180,
  Medium: 240,
  Hard: 300,
};

const POINTS_PER_QUESTION: Record<Difficulty, number> = {
  Easy: 10,
  Medium: 20,
  Hard: 30,
};

function formatClock(totalSeconds: number): string {
  const safe = Math.max(0, totalSeconds);
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function QuizArena({
  subject,
  difficulty,
  questions,
  onCancel,
  onComplete,
}: QuizArenaProps) {
  const quizQuestions = useMemo(() => {
    const exact = questions.filter(
      (q) => q.subjectId === subject.id && q.difficulty === difficulty,
    );
    if (exact.length > 0) return exact;
    return questions.filter((q) => q.subjectId === subject.id);
  }, [questions, subject.id, difficulty]);

  const initialDuration = TIMER_SECONDS_BY_DIFFICULTY[difficulty];
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState<Record<string, number>>({});
  const [secondsLeft, setSecondsLeft] = useState(initialDuration);
  const [submitted, setSubmitted] = useState(false);

  const selectedRef = useRef(selectedAnswers);
  selectedRef.current = selectedAnswers;

  const secondsLeftRef = useRef(secondsLeft);
  secondsLeftRef.current = secondsLeft;

  const finishQuiz = useCallback(() => {
    if (submitted) return;
    setSubmitted(true);

    const currentSelections = selectedRef.current;
    const answers: QuizAttemptAnswer[] = quizQuestions.map((q) => {
      const sel = currentSelections[q.id] ?? null;
      const isCorrect = sel !== null && sel === q.correctIndex;
      return {
        questionId: q.id,
        questionText: q.questionText,
        options: q.options,
        selectedIndex: sel,
        correctIndex: q.correctIndex,
        isCorrect,
        explanation: q.explanation,
      };
    });

    const correctCount = answers.filter((a) => a.isCorrect).length;
    const total = quizQuestions.length;
    const incorrectCount = total - correctCount;
    const accuracy = total > 0 ? Math.round((correctCount / total) * 1000) / 10 : 0;
    const pointsEach = POINTS_PER_QUESTION[difficulty];
    const timeTakenSeconds = Math.max(1, initialDuration - secondsLeftRef.current);
    const speedBonus = correctCount > 0 ? Math.min(15, Math.floor(secondsLeftRef.current / 20)) : 0;
    const score = correctCount * pointsEach + speedBonus;

    onComplete({
      subjectId: subject.id,
      subjectName: subject.name,
      difficulty,
      totalQuestions: total,
      correctAnswers: correctCount,
      incorrectAnswers: incorrectCount,
      score,
      accuracy,
      timeTakenSeconds,
      answers,
      createdAtIso: new Date().toISOString(),
      savedToCloud: false,
    });
  }, [difficulty, initialDuration, onComplete, quizQuestions, subject.id, subject.name, submitted]);

  useEffect(() => {
    if (submitted || quizQuestions.length === 0) return;

    const timer = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          window.clearInterval(timer);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => window.clearInterval(timer);
  }, [submitted, quizQuestions.length]);

  useEffect(() => {
    if (secondsLeft === 0 && !submitted && quizQuestions.length > 0) {
      finishQuiz();
    }
  }, [secondsLeft, submitted, quizQuestions.length, finishQuiz]);

  const activeQuestion = quizQuestions[currentIndex];
  const answeredCount = Object.keys(selectedAnswers).length;
  const isLowTime = secondsLeft <= 30;

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (!activeQuestion) return;
      if (e.key >= '1' && e.key <= '4') {
        const idx = Number(e.key) - 1;
        setSelectedAnswers((prev) => ({ ...prev, [activeQuestion.id]: idx }));
      } else if (e.key === 'ArrowRight' && currentIndex < quizQuestions.length - 1) {
        setCurrentIndex((i) => i + 1);
      } else if (e.key === 'ArrowLeft' && currentIndex > 0) {
        setCurrentIndex((i) => i - 1);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeQuestion, currentIndex, quizQuestions.length]);

  if (quizQuestions.length === 0) {
    return (
      <main className="max-w-3xl mx-auto px-4 py-16">
        <div className="bg-white border border-slate-200 rounded-2xl p-8 text-center">
          <h2 className="text-xl font-bold text-slate-900">No Questions Available</h2>
          <p className="mt-2 text-sm text-slate-600">
            This subject does not have questions yet. Return to the catalog or add questions in the
            Admin Panel.
          </p>
          <button
            type="button"
            onClick={onCancel}
            className="mt-6 px-5 py-2.5 text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg transition-colors"
          >
            Back to Subjects
          </button>
        </div>
      </main>
    );
  }

  return (
    <main className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
      {/* Top Assessment Bar */}
      <div className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-slate-500">
            {subject.name} · {difficulty} Difficulty
          </p>
          <h1 className="mt-1 text-xl sm:text-2xl font-bold text-slate-900 tabular-nums">
            Question {currentIndex + 1} of {quizQuestions.length}
          </h1>
        </div>

        <div className="flex items-center gap-4">
          <div
            className={`px-4 py-2.5 rounded-xl border flex items-center gap-2.5 tabular-nums ${
              isLowTime
                ? 'bg-amber-50 border-amber-300 text-amber-800'
                : 'bg-slate-900 border-slate-900 text-white'
            }`}
          >
            {isLowTime ? (
              <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
            ) : (
              <Clock className="w-4 h-4 text-emerald-400 shrink-0" />
            )}
            <span className="font-mono text-base font-semibold">{formatClock(secondsLeft)}</span>
            {isLowTime && <span className="text-xs font-semibold">LOW TIME</span>}
          </div>

          <button
            type="button"
            onClick={onCancel}
            className="px-3.5 py-2.5 text-xs font-semibold text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-colors whitespace-nowrap"
          >
            Exit Quiz
          </button>
        </div>
      </div>

      {/* Main Question Stage */}
      <div className="mt-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-8 bg-white border border-slate-200 rounded-2xl p-6 sm:p-8">
          <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden mb-6">
            <div
              className="h-full bg-indigo-600 transition-all duration-200"
              style={{ width: `${((currentIndex + 1) / quizQuestions.length) * 100}%` }}
            />
          </div>

          <h2 className="text-lg sm:text-xl font-semibold text-slate-900 leading-relaxed">
            {activeQuestion.questionText}
          </h2>

          <div className="mt-6 space-y-3">
            {activeQuestion.options.map((optionText, idx) => {
              const isSelected = selectedAnswers[activeQuestion.id] === idx;
              return (
                <button
                  key={`${activeQuestion.id}-opt-${idx}`}
                  type="button"
                  onClick={() =>
                    setSelectedAnswers((prev) => ({
                      ...prev,
                      [activeQuestion.id]: idx,
                    }))
                  }
                  className={`w-full text-left p-4 rounded-xl border transition-all flex items-start gap-3.5 min-h-[52px] ${
                    isSelected
                      ? 'border-indigo-600 bg-indigo-50/80 ring-1 ring-indigo-600'
                      : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50'
                  }`}
                >
                  <span
                    className={`w-7 h-7 rounded-lg text-xs font-bold flex items-center justify-center shrink-0 mt-0.5 ${
                      isSelected
                        ? 'bg-indigo-600 text-white'
                        : 'bg-slate-100 text-slate-700'
                    }`}
                  >
                    {OPTION_LETTERS[idx]}
                  </span>
                  <span className="text-sm sm:text-base text-slate-800 leading-snug">
                    {optionText}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="mt-8 pt-6 border-t border-slate-200 flex flex-wrap items-center justify-between gap-4">
            <button
              type="button"
              disabled={currentIndex === 0}
              onClick={() => setCurrentIndex((i) => Math.max(0, i - 1))}
              className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors disabled:opacity-40"
            >
              <ArrowLeft className="w-4 h-4" />
              Previous
            </button>

            <div className="flex items-center gap-3">
              {currentIndex < quizQuestions.length - 1 ? (
                <button
                  type="button"
                  onClick={() =>
                    setCurrentIndex((i) => Math.min(quizQuestions.length - 1, i + 1))
                  }
                  className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-lg transition-colors"
                >
                  Next Question
                  <ArrowRight className="w-4 h-4" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={finishQuiz}
                  className="inline-flex items-center gap-2 px-6 py-2.5 text-sm font-semibold text-white bg-emerald-600 hover:bg-emerald-700 rounded-lg transition-colors"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  Submit Quiz
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Question Map Side Deck */}
        <aside className="lg:col-span-4 bg-white border border-slate-200 rounded-2xl p-6">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-slate-900">Question Map</h3>
            <span className="text-xs text-slate-500 tabular-nums">
              {answeredCount} / {quizQuestions.length} Answered
            </span>
          </div>

          <div className="mt-4 grid grid-cols-5 gap-2">
            {quizQuestions.map((q, idx) => {
              const isCurrent = idx === currentIndex;
              const isAnswered = selectedAnswers[q.id] !== undefined;
              return (
                <button
                  key={q.id}
                  type="button"
                  onClick={() => setCurrentIndex(idx)}
                  className={`h-10 rounded-lg text-xs font-semibold tabular-nums transition-colors ${
                    isCurrent
                      ? 'bg-indigo-600 text-white ring-2 ring-indigo-200'
                      : isAnswered
                        ? 'bg-emerald-50 text-emerald-800 border border-emerald-200 hover:bg-emerald-100'
                        : 'bg-slate-50 text-slate-600 border border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  {idx + 1}
                </button>
              );
            })}
          </div>

          <div className="mt-6 pt-5 border-t border-slate-200 space-y-2 text-xs text-slate-600">
            <p>Shortcuts: Press keys 1–4 to pick an option, or arrow keys to move between questions.</p>
          </div>

          <button
            type="button"
            onClick={finishQuiz}
            className="mt-5 w-full py-2.5 px-4 text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg transition-colors"
          >
            Finish & Calculate Score
          </button>
        </aside>
      </div>
    </main>
  );
}
