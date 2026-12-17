import {
  CheckCircle2,
  Clock,
  RotateCcw,
  Trophy,
  XCircle,
} from 'lucide-react';
import type { AppView, QuizSessionResult } from '../types/quiz';

interface QuizResultsViewProps {
  result: QuizSessionResult;
  onRetake: () => void;
  onNavigate: (view: AppView) => void;
}

const OPTION_LETTERS = ['A', 'B', 'C', 'D'] as const;

function formatDuration(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m}m ${String(s).padStart(2, '0')}s`;
}

export function QuizResultsView({
  result,
  onRetake,
  onNavigate,
}: QuizResultsViewProps) {
  const performanceTier =
    result.accuracy >= 85
      ? 'Distinction'
      : result.accuracy >= 60
        ? 'Proficient'
        : 'Needs Review';

  return (
    <main className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      {/* Score Summary Card */}
      <section className="bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 text-white rounded-2xl p-6 sm:p-10 border border-slate-800">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div>
            <p className="text-xs font-semibold text-indigo-300">
              {result.subjectName} · {result.difficulty} Assessment Complete
            </p>
            <h1 className="mt-2 text-3xl sm:text-4xl font-bold [text-wrap:balance]">
              Result: {performanceTier}
            </h1>
            <p className="mt-2 text-sm text-slate-300">
              Recorded automatically in your Quiz History and updated on the Leaderboard.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={onRetake}
              className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-slate-950 bg-emerald-400 hover:bg-emerald-300 rounded-xl transition-colors whitespace-nowrap"
            >
              <RotateCcw className="w-4 h-4" />
              Retake Quiz
            </button>
            <button
              type="button"
              onClick={() => onNavigate('leaderboard')}
              className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-white/10 hover:bg-white/20 border border-white/15 rounded-xl transition-colors whitespace-nowrap"
            >
              <Trophy className="w-4 h-4 text-amber-300" />
              Leaderboard
            </button>
          </div>
        </div>

        {/* 4 Metric Tiles */}
        <div className="mt-8 pt-6 border-t border-white/15 grid grid-cols-2 sm:grid-cols-4 gap-6">
          <div>
            <div className="text-xs text-slate-400">Points Earned</div>
            <div className="mt-1 text-2xl sm:text-3xl font-bold tabular-nums text-white">
              {result.score}
            </div>
          </div>
          <div>
            <div className="text-xs text-slate-400">Accuracy</div>
            <div className="mt-1 text-2xl sm:text-3xl font-bold tabular-nums text-emerald-400">
              {result.accuracy}%
            </div>
          </div>
          <div>
            <div className="text-xs text-slate-400">Correct / Incorrect</div>
            <div className="mt-1 text-2xl sm:text-3xl font-bold tabular-nums text-white">
              {result.correctAnswers} / {result.incorrectAnswers}
            </div>
          </div>
          <div>
            <div className="text-xs text-slate-400 flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5" /> Time Taken
            </div>
            <div className="mt-1 text-2xl sm:text-3xl font-bold tabular-nums text-white">
              {formatDuration(result.timeTakenSeconds)}
            </div>
          </div>
        </div>
      </section>

      {/* Detailed Answer Review */}
      <section className="mt-10">
        <div className="flex items-center justify-between mb-5">
          <h2 className="text-xl font-bold text-slate-900">Answer Breakdown</h2>
          <span className="text-xs text-slate-500 tabular-nums">
            {result.correctAnswers} correct of {result.totalQuestions} questions
          </span>
        </div>

        <div className="space-y-4">
          {result.answers.map((item, idx) => (
            <article
              key={item.questionId}
              className="bg-white border border-slate-200 rounded-2xl p-6"
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <span className="text-xs font-semibold text-slate-500 tabular-nums">
                  Question {idx + 1}
                </span>
                {item.isCorrect ? (
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700">
                    <CheckCircle2 className="w-4 h-4" />
                    Correct
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-rose-700">
                    <XCircle className="w-4 h-4" />
                    {item.selectedIndex === null ? 'Unanswered' : 'Incorrect'}
                  </span>
                )}
              </div>

              <h3 className="mt-2 text-base font-semibold text-slate-900">
                {item.questionText}
              </h3>

              <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {item.options.map((opt, optIdx) => {
                  const isCorrectOption = optIdx === item.correctIndex;
                  const isUserPick = optIdx === item.selectedIndex;

                  let style = 'border-slate-200 bg-slate-50 text-slate-700';
                  let suffix = '';

                  if (isCorrectOption) {
                    style = 'border-emerald-300 bg-emerald-50 text-emerald-900 font-medium';
                    suffix = ' · Correct Answer';
                  } else if (isUserPick && !isCorrectOption) {
                    style = 'border-rose-300 bg-rose-50 text-rose-900 font-medium';
                    suffix = ' · Your Choice';
                  }

                  return (
                    <div
                      key={`${item.questionId}-rev-${optIdx}`}
                      className={`px-3.5 py-2.5 rounded-xl border text-sm ${style}`}
                    >
                      <span className="font-semibold mr-2">{OPTION_LETTERS[optIdx]}.</span>
                      <span>{opt}</span>
                      {suffix && <span className="text-xs opacity-80">{suffix}</span>}
                    </div>
                  );
                })}
              </div>

              <p className="mt-4 pt-3 border-t border-slate-100 text-xs sm:text-sm text-slate-600 leading-relaxed">
                <span className="font-semibold text-slate-800">Explanation: </span>
                {item.explanation}
              </p>
            </article>
          ))}
        </div>
      </section>
    </main>
  );
}
