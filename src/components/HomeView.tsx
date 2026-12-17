import {
  ArrowRight,
  Atom,
  BookOpen,
  Code2,
  Cpu,
  Globe2,
  Search,
  Sigma,
  Terminal,
  Trophy,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import type { AppView, Question, Subject } from '../types/quiz';

interface HomeViewProps {
  subjects: Subject[];
  questions: Question[];
  onSelectSubject: (subject: Subject) => void;
  onNavigate: (view: AppView) => void;
}

const SUBJECT_ICONS: Record<string, typeof Code2> = {
  'java-programming': Code2,
  'python-programming': Terminal,
  'c-programming': Cpu,
  mathematics: Sigma,
  'computer-science': Cpu,
  'general-knowledge': Globe2,
  science: Atom,
  english: BookOpen,
};

const CATEGORIES = ['All', 'Programming', 'STEM', 'General'] as const;

export function HomeView({
  subjects,
  questions,
  onSelectSubject,
  onNavigate,
}: HomeViewProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState<(typeof CATEGORIES)[number]>('All');
  const [heroImgFailed, setHeroImgFailed] = useState(false);

  const activeSubjects = useMemo(
    () => subjects.filter((s) => s.isActive),
    [subjects],
  );

  const filteredSubjects = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return activeSubjects.filter((subj) => {
      const matchesCat = activeCategory === 'All' || subj.category === activeCategory;
      const matchesSearch =
        !q ||
        subj.name.toLowerCase().includes(q) ||
        subj.description.toLowerCase().includes(q) ||
        subj.category.toLowerCase().includes(q);
      return matchesCat && matchesSearch;
    });
  }, [activeSubjects, activeCategory, searchQuery]);

  const countBySubject = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const q of questions) {
      counts[q.subjectId] = (counts[q.subjectId] ?? 0) + 1;
    }
    return counts;
  }, [questions]);

  const handleQuickLaunch = () => {
    const first = activeSubjects[0];
    if (first) {
      onSelectSubject(first);
    }
  };

  return (
    <main className="min-h-screen">
      {/* Hero Section with Gradient Backdrop */}
      <section className="relative overflow-hidden bg-gradient-to-br from-slate-950 via-indigo-950 to-slate-900 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
            <div className="lg:col-span-6 flex flex-col justify-center">
              <p className="text-xs font-semibold tracking-wide text-indigo-300">
                Multi-Subject Academic Assessment Platform
              </p>
              <h1 className="mt-3 text-4xl sm:text-5xl font-bold tracking-tight leading-[1.1] [text-wrap:balance]">
                Master Technical & Core Subjects Under Real Time
              </h1>
              <p className="mt-5 text-base sm:text-lg text-slate-300 leading-relaxed max-w-xl">
                Challenge yourself across eight disciplines from Java and Python to Mathematics and
                Science. Pick your difficulty, beat the countdown clock, review detailed answer
                explanations, and climb the global leaderboard.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-4">
                <button
                  type="button"
                  onClick={handleQuickLaunch}
                  className="inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold text-slate-950 bg-emerald-400 hover:bg-emerald-300 rounded-xl transition-colors whitespace-nowrap"
                >
                  Start Timed Quiz
                  <ArrowRight className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('leaderboard')}
                  className="inline-flex items-center gap-2 px-5 py-3 text-sm font-semibold text-white bg-white/10 hover:bg-white/20 border border-white/15 rounded-xl transition-colors whitespace-nowrap"
                >
                  <Trophy className="w-4 h-4 text-amber-300" />
                  View Leaderboard
                </button>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="relative h-72 sm:h-96 lg:h-full min-h-[320px] rounded-2xl overflow-hidden border border-white/10 bg-slate-900">
                {!heroImgFailed ? (
                  <img
                    src="/src/assets/images/hero_quiz_studio_1797508072270.jpg"
                    alt="Quiz Master digital assessment studio workspace"
                    referrerPolicy="no-referrer"
                    onError={() => setHeroImgFailed(true)}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full bg-gradient-to-br from-indigo-900 to-slate-900 flex items-center justify-center p-8">
                    <div className="text-center">
                      <Code2 className="w-12 h-12 text-indigo-300 mx-auto" />
                      <p className="mt-3 text-sm font-medium text-indigo-100">
                        Quiz Master Assessment Arena
                      </p>
                    </div>
                  </div>
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-950/20 to-transparent flex items-end p-6">
                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-200 tabular-nums">
                    <span className="font-semibold text-white">Live Assessment Engine</span>
                    <span aria-hidden="true">·</span>
                    <span>{activeSubjects.length} Curated Subjects</span>
                    <span aria-hidden="true">·</span>
                    <span>{questions.length} Verified MCQs</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* 4-column full-width KPI strip below hero split */}
          <div className="mt-12 pt-8 border-t border-white/15 grid grid-cols-2 lg:grid-cols-4 gap-6">
            <div>
              <div className="text-2xl sm:text-3xl font-bold text-white tabular-nums">
                {activeSubjects.length}
              </div>
              <div className="mt-1 text-xs text-slate-300">Academic & Coding Subjects</div>
            </div>
            <div>
              <div className="text-2xl sm:text-3xl font-bold text-white tabular-nums">
                3 Tiers
              </div>
              <div className="mt-1 text-xs text-slate-300">Easy, Medium & Hard Modes</div>
            </div>
            <div>
              <div className="text-2xl sm:text-3xl font-bold text-white tabular-nums">
                {questions.length}
              </div>
              <div className="mt-1 text-xs text-slate-300">Multiple-Choice Questions</div>
            </div>
            <div>
              <div className="text-2xl sm:text-3xl font-bold text-white tabular-nums">
                Auto-Graded
              </div>
              <div className="mt-1 text-xs text-slate-300">Countdown Timer & Answer Key</div>
            </div>
          </div>
        </div>
      </section>

      {/* Subject Selection Section */}
      <section id="subjects-catalog" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div>
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-900">
              Choose Your Subject
            </h2>
            <p className="mt-2 text-sm sm:text-base text-slate-600 max-w-2xl">
              Select any discipline below to pick your difficulty level and start a timed
              multiple-choice assessment.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search subjects..."
                aria-label="Search subjects"
                className="w-full sm:w-56 pl-9 pr-3 py-2 text-sm bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-600"
              />
            </div>

            <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg border border-slate-200">
              {CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setActiveCategory(cat)}
                  className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 ${
                    activeCategory === cat
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>
        </div>

        {filteredSubjects.length === 0 ? (
          <div className="mt-10 bg-white border border-slate-200 rounded-2xl p-10 text-center">
            <p className="text-base font-semibold text-slate-900">No subjects match your filter</p>
            <p className="mt-1 text-sm text-slate-600">
              Clear your search text or switch back to All categories.
            </p>
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setActiveCategory('All');
              }}
              className="mt-4 px-4 py-2 text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg transition-colors"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {filteredSubjects.map((subject) => {
              const Icon = SUBJECT_ICONS[subject.id] ?? BookOpen;
              const qCount = countBySubject[subject.id] ?? 0;

              return (
                <article
                  key={subject.id}
                  className="group bg-white border border-slate-200 rounded-2xl overflow-hidden flex flex-col transition-all duration-200 hover:-translate-y-0.5 hover:border-slate-300"
                >
                  <div
                    className="h-1.5 w-full"
                    style={{ backgroundColor: subject.accentColor }}
                  />
                  <div className="p-6 flex-1 flex flex-col">
                    <div className="flex items-center justify-between gap-3">
                      <div
                        className="w-10 h-10 rounded-xl flex items-center justify-center text-white shrink-0"
                        style={{ backgroundColor: subject.accentColor }}
                      >
                        <Icon className="w-5 h-5" />
                      </div>
                      <span className="text-xs font-medium text-slate-500 tabular-nums">
                        {subject.category} · {qCount} MCQs
                      </span>
                    </div>

                    <h3 className="mt-4 text-lg font-bold text-slate-900">
                      {subject.name}
                    </h3>
                    <p className="mt-2 text-sm text-slate-600 leading-relaxed flex-1">
                      {subject.description}
                    </p>

                    <div className="mt-5 pt-4 border-t border-slate-100 flex items-center justify-between gap-2">
                      <span className="text-xs text-slate-500">Easy · Medium · Hard</span>
                      <button
                        type="button"
                        onClick={() => onSelectSubject(subject)}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-slate-900 hover:bg-indigo-600 rounded-lg transition-colors whitespace-nowrap shrink-0"
                      >
                        Take Quiz
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      {/* Secondary Callout Strip */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-16">
        <div className="bg-gradient-to-r from-indigo-600 to-blue-700 rounded-2xl p-8 sm:p-10 text-white grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-8">
            <h2 className="text-2xl sm:text-3xl font-bold [text-wrap:balance]">
              Track Your Progress & Compete on the Global Leaderboard
            </h2>
            <p className="mt-2 text-sm sm:text-base text-indigo-100 max-w-2xl">
              Every completed quiz updates your personal history log, accuracy trend, and public
              ranking automatically.
            </p>
          </div>
          <div className="lg:col-span-4 flex flex-wrap lg:justify-end gap-3">
            <button
              type="button"
              onClick={() => onNavigate('dashboard')}
              className="px-5 py-2.5 text-sm font-semibold text-indigo-950 bg-white hover:bg-indigo-50 rounded-xl transition-colors whitespace-nowrap"
            >
              Open Dashboard
            </button>
            <button
              type="button"
              onClick={() => onNavigate('java-source')}
              className="px-5 py-2.5 text-sm font-semibold text-white border border-white/30 hover:bg-white/10 rounded-xl transition-colors whitespace-nowrap"
            >
              Java & MySQL Source
            </button>
          </div>
        </div>
      </section>
    </main>
  );
}
