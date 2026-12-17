import { Award, RefreshCw, Search, Trophy } from 'lucide-react';
import { useMemo, useState } from 'react';
import type { LeaderboardEntry } from '../types/quiz';

interface LeaderboardViewProps {
  entries: LeaderboardEntry[];
  loading: boolean;
  currentUid: string | null;
  onRefresh: () => void;
  onStartQuizClick: () => void;
}

export function LeaderboardView({
  entries,
  loading,
  currentUid,
  onRefresh,
  onStartQuizClick,
}: LeaderboardViewProps) {
  const [search, setSearch] = useState('');
  const [trophyFailed, setTrophyFailed] = useState(false);

  const ranked = useMemo(() => {
    const q = search.trim().toLowerCase();
    return entries
      .map((entry, idx) => ({ ...entry, rank: idx + 1 }))
      .filter(
        (e) =>
          !q ||
          e.displayName.toLowerCase().includes(q) ||
          e.track.toLowerCase().includes(q) ||
          e.bestSubject.toLowerCase().includes(q),
      );
  }, [entries, search]);

  const topThree = entries.slice(0, 3);

  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      {/* Header Banner */}
      <section className="bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 text-white rounded-2xl p-6 sm:p-10 border border-slate-800 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        <div className="lg:col-span-8">
          <p className="text-xs font-semibold text-amber-300">Global Standings</p>
          <h1 className="mt-2 text-3xl sm:text-4xl font-bold [text-wrap:balance]">
            Quiz Master Leaderboard
          </h1>
          <p className="mt-3 text-sm sm:text-base text-slate-300 max-w-2xl">
            Rankings update automatically after every timed quiz submission based on cumulative
            points earned and average accuracy.
          </p>
          <div className="mt-6 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={onStartQuizClick}
              className="px-5 py-2.5 text-sm font-semibold text-slate-950 bg-emerald-400 hover:bg-emerald-300 rounded-xl transition-colors whitespace-nowrap"
            >
              Attempt a Quiz
            </button>
            <button
              type="button"
              onClick={onRefresh}
              disabled={loading}
              className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-white/10 hover:bg-white/20 border border-white/15 rounded-xl transition-colors whitespace-nowrap disabled:opacity-50"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
              Refresh Rankings
            </button>
          </div>
        </div>

        <div className="lg:col-span-4 flex justify-center lg:justify-end">
          <div className="w-48 h-48 rounded-2xl overflow-hidden border border-white/15 bg-slate-900 shrink-0">
            {!trophyFailed ? (
              <img
                src="/src/assets/images/trophy_leaderboard_1797508073297.jpg"
                alt="Quiz Master academic excellence crest"
                referrerPolicy="no-referrer"
                onError={() => setTrophyFailed(true)}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center bg-indigo-950">
                <Trophy className="w-12 h-12 text-amber-400" />
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Top 3 Podium Cards */}
      {topThree.length > 0 && (
        <section className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-6">
          {topThree.map((leader, idx) => (
            <article
              key={leader.uid}
              className={`bg-white border rounded-2xl p-6 ${
                idx === 0 ? 'border-amber-300 ring-1 ring-amber-200' : 'border-slate-200'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-500 tabular-nums">
                  Rank #{idx + 1} · {leader.track}
                </span>
                <Award
                  className={`w-5 h-5 ${
                    idx === 0
                      ? 'text-amber-500'
                      : idx === 1
                        ? 'text-slate-400'
                        : 'text-amber-700'
                  }`}
                />
              </div>
              <h2 className="mt-3 text-xl font-bold text-slate-900 truncate">
                {leader.displayName}
              </h2>
              <p className="mt-1 text-xs text-slate-500">Top Subject: {leader.bestSubject}</p>

              <div className="mt-5 pt-4 border-t border-slate-100 flex items-baseline justify-between">
                <div>
                  <span className="text-2xl font-bold text-indigo-600 tabular-nums">
                    {leader.totalScore}
                  </span>
                  <span className="ml-1 text-xs text-slate-500">pts</span>
                </div>
                <span className="text-xs font-medium text-slate-600 tabular-nums">
                  {leader.averageAccuracy}% acc · {leader.quizzesTaken} quizzes
                </span>
              </div>
            </article>
          ))}
        </section>
      )}

      {/* Full Rankings Table */}
      <section className="mt-8 bg-white border border-slate-200 rounded-2xl overflow-hidden">
        <div className="p-5 sm:p-6 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-lg font-bold text-slate-900">All Ranked Participants</h2>
            <p className="text-xs text-slate-500 tabular-nums">
              Showing {ranked.length} participants
            </p>
          </div>

          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Filter by name or subject..."
              aria-label="Filter leaderboard"
              className="w-full sm:w-64 pl-9 pr-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-600"
            />
          </div>
        </div>

        {loading && entries.length === 0 ? (
          <div className="p-10 space-y-3">
            {[1, 2, 3, 4].map((row) => (
              <div key={row} className="h-10 bg-slate-100 rounded-lg animate-pulse" />
            ))}
          </div>
        ) : ranked.length === 0 ? (
          <div className="p-12 text-center">
            <Trophy className="w-10 h-10 text-slate-300 mx-auto" />
            <h3 className="mt-3 text-base font-semibold text-slate-900">No Leaderboard Entries Yet</h3>
            <p className="mt-1 text-sm text-slate-600 max-w-md mx-auto">
              Complete your first timed quiz to claim the #1 rank on Quiz Master.
            </p>
            <button
              type="button"
              onClick={onStartQuizClick}
              className="mt-5 px-5 py-2.5 text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg transition-colors"
            >
              Take Your First Quiz
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600">
                  <th className="py-3.5 px-5">Rank</th>
                  <th className="py-3.5 px-5">Participant</th>
                  <th className="py-3.5 px-5">Track</th>
                  <th className="py-3.5 px-5">Top Subject</th>
                  <th className="py-3.5 px-5 text-right">Quizzes</th>
                  <th className="py-3.5 px-5 text-right">Accuracy</th>
                  <th className="py-3.5 px-5 text-right">Total Score</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {ranked.map((entry) => {
                  const isSelf = currentUid === entry.uid;
                  return (
                    <tr
                      key={entry.uid}
                      className={`hover:bg-slate-50 transition-colors ${
                        isSelf ? 'bg-indigo-50/50' : ''
                      }`}
                    >
                      <td className="py-3.5 px-5 font-mono font-semibold text-slate-900 tabular-nums">
                        #{entry.rank}
                      </td>
                      <td className="py-3.5 px-5 font-semibold text-slate-900">
                        {entry.displayName}
                        {isSelf && (
                          <span className="ml-2 text-xs font-medium text-indigo-600">(You)</span>
                        )}
                      </td>
                      <td className="py-3.5 px-5 text-slate-600">{entry.track}</td>
                      <td className="py-3.5 px-5 text-slate-600">{entry.bestSubject}</td>
                      <td className="py-3.5 px-5 text-right tabular-nums text-slate-700">
                        {entry.quizzesTaken}
                      </td>
                      <td className="py-3.5 px-5 text-right tabular-nums text-slate-700">
                        {entry.averageAccuracy}%
                      </td>
                      <td className="py-3.5 px-5 text-right font-bold tabular-nums text-indigo-600">
                        {entry.totalScore}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </main>
  );
}
