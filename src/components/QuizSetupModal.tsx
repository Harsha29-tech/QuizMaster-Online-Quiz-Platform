import { ArrowRight, Clock, Layers, X } from 'lucide-react';
import { useState } from 'react';
import type { Difficulty, Question, Subject } from '../types/quiz';

interface QuizSetupModalProps {
  subject: Subject;
  questions: Question[];
  onClose: () => void;
  onStartQuiz: (subject: Subject, difficulty: Difficulty) => void;
}

const DIFFICULTIES: {
  level: Difficulty;
  durationLabel: string;
  pointsPerQ: number;
  summary: string;
}[] = [
  {
    level: 'Easy',
    durationLabel: '3 min timer',
    pointsPerQ: 10,
    summary: 'Core syntax, definitions, and foundational concepts.',
  },
  {
    level: 'Medium',
    durationLabel: '4 min timer',
    pointsPerQ: 20,
    summary: 'Applied reasoning, edge cases, and multi-step analysis.',
  },
  {
    level: 'Hard',
    durationLabel: '5 min timer',
    pointsPerQ: 30,
    summary: 'Advanced architecture, internals, and theorem-level rigor.',
  },
];

export function QuizSetupModal({
  subject,
  questions,
  onClose,
  onStartQuiz,
}: QuizSetupModalProps) {
  const [selectedDifficulty, setSelectedDifficulty] = useState<Difficulty>('Easy');

  const countForDifficulty = (diff: Difficulty) =>
    questions.filter((q) => q.subjectId === subject.id && q.difficulty === diff).length;

  const totalSubjectQuestions = questions.filter((q) => q.subjectId === subject.id).length;
  const activeCount = countForDifficulty(selectedDifficulty);

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="quiz-setup-title"
    >
      <div className="bg-white border border-slate-200 rounded-2xl max-w-xl w-full p-6 sm:p-8 shadow-xl">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-xs font-medium text-slate-500">
              {subject.category} · {totalSubjectQuestions} Total Questions
            </p>
            <h2 id="quiz-setup-title" className="mt-1 text-2xl font-bold text-slate-900">
              {subject.name}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close quiz setup"
            className="p-2 rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-900 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <p className="mt-3 text-sm text-slate-600 leading-relaxed">{subject.description}</p>

        <div className="mt-6">
          <div className="flex items-center justify-between mb-3">
            <span className="text-sm font-semibold text-slate-900 flex items-center gap-2">
              <Layers className="w-4 h-4 text-indigo-600" />
              Select Quiz Difficulty
            </span>
            <span className="text-xs text-slate-500 tabular-nums">
              {activeCount > 0 ? `${activeCount} questions ready` : 'Uses all available subject questions'}
            </span>
          </div>

          <div className="grid grid-cols-1 gap-3">
            {DIFFICULTIES.map((item) => {
              const isSelected = selectedDifficulty === item.level;
              const qCount = countForDifficulty(item.level);
              return (
                <button
                  key={item.level}
                  type="button"
                  onClick={() => setSelectedDifficulty(item.level)}
                  className={`w-full text-left p-4 rounded-xl border transition-all ${
                    isSelected
                      ? 'border-indigo-600 bg-indigo-50/70 ring-1 ring-indigo-600'
                      : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50'
                  }`}
                >
                  <div className="flex items-center justify-between gap-4">
                    <span className="font-semibold text-slate-900">{item.level}</span>
                    <span className="text-xs font-medium text-slate-600 tabular-nums">
                      {qCount} MCQs · {item.durationLabel} · +{item.pointsPerQ} pts/q
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-slate-600">{item.summary}</p>
                </button>
              );
            })}
          </div>
        </div>

        <div className="mt-6 pt-5 border-t border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-2 text-xs text-slate-600">
            <Clock className="w-4 h-4 text-slate-500" />
            <span>Auto-submits when countdown expires</span>
          </div>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-100 rounded-lg transition-colors whitespace-nowrap"
            >
              Cancel
            </button>
            <button
              type="button"
              disabled={totalSubjectQuestions === 0}
              onClick={() => onStartQuiz(subject, selectedDifficulty)}
              className="inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg transition-colors whitespace-nowrap disabled:opacity-50"
            >
              Start {selectedDifficulty} Quiz
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
