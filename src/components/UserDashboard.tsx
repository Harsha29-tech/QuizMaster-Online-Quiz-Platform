import { ArrowRight, Check, History, Save } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import type { QuizHistoryRecord, Subject, UserProfile } from '../types/quiz';

interface UserDashboardProps {
  userProfile: UserProfile;
  history: QuizHistoryRecord[];
  subjects: Subject[];
  onUpdateProfile: (displayName: string, track: string) => void;
  onSelectSubject: (subject: Subject) => void;
}

const TRACK_OPTIONS = [
  'Computer Science',
  'Software Engineering',
  'Data Science & AI',
  'Mathematics & Physics',
  'General Studies',
];

function formatDate(raw: unknown): string {
  if (!raw) return 'Just now';
  if (typeof raw === 'string') {
    const parsed = new Date(raw);
    if (!Number.isNaN(parsed.getTime())) {
      return parsed.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      });
    }
  }
  if (typeof raw === 'object' && raw !== null && 'toDate' in raw) {
    const d = (raw as { toDate: () => Date }).toDate();
    return d.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  }
  return 'Recent';
}

function formatDuration(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${m}m ${String(s).padStart(2, '0')}s`;
}

export function UserDashboard({
  userProfile,
  history,
  subjects,
  onUpdateProfile,
  onSelectSubject,
}: UserDashboardProps) {
  const [displayName, setDisplayName] = useState(userProfile.displayName);
  const [track, setTrack] = useState(userProfile.track);
  const [profileSaved, setProfileSaved] = useState(false);
  const [subjectFilter, setSubjectFilter] = useState('all');

  useEffect(() => {
    setDisplayName(userProfile.displayName);
    setTrack(userProfile.track);
  }, [userProfile]);

  const filteredHistory = useMemo(() => {
    if (subjectFilter === 'all') return history;
    return history.filter((h) => h.subjectId === subjectFilter);
  }, [history, subjectFilter]);

  const handleProfileSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (displayName.trim().length < 2) return;
    onUpdateProfile(displayName.trim(), track);
    setProfileSaved(true);
    window.setTimeout(() => setProfileSaved(false), 2500);
  };

  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Header & KPI Strip */}
      <section className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <p className="text-xs font-medium text-slate-500">
              Student Dashboard · {userProfile.track}
            </p>
            <h1 className="mt-1 text-2xl sm:text-3xl font-bold text-slate-900">
              Welcome, {userProfile.displayName}
            </h1>
          </div>
          <button
            type="button"
            onClick={() => subjects[0] && onSelectSubject(subjects[0])}
            className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-xl transition-colors whitespace-nowrap self-start"
          >
            Start New Quiz
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        <div className="mt-6 pt-6 border-t border-slate-200 grid grid-cols-1 sm:grid-cols-3 gap-6">
          <div>
            <div className="text-xs text-slate-500">Cumulative Points</div>
            <div className="mt-1 text-3xl font-bold text-indigo-600 tabular-nums">
              {userProfile.totalScore}
            </div>
          </div>
          <div>
            <div className="text-xs text-slate-500">Quizzes Completed</div>
            <div className="mt-1 text-3xl font-bold text-slate-900 tabular-nums">
              {userProfile.quizzesTaken}
            </div>
          </div>
          <div>
            <div className="text-xs text-slate-500">Average Accuracy</div>
            <div className="mt-1 text-3xl font-bold text-emerald-600 tabular-nums">
              {userProfile.averageAccuracy}%
            </div>
          </div>
        </div>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Profile Details */}
        <section className="lg:col-span-4 bg-white border border-slate-200 rounded-2xl p-6">
          <h2 className="text-lg font-bold text-slate-900">Participant Profile</h2>
          <p className="mt-1 text-xs text-slate-500">
            Customize the name and academic track displayed on your quiz results and leaderboard.
          </p>

          <form onSubmit={handleProfileSave} className="mt-5 space-y-4">
            <div>
              <label htmlFor="profile-name" className="block text-xs font-semibold text-slate-700">
                Display Name
              </label>
              <input
                id="profile-name"
                type="text"
                required
                minLength={2}
                maxLength={80}
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                className="mt-1.5 w-full px-3.5 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-600"
              />
            </div>

            <div>
              <label htmlFor="profile-track" className="block text-xs font-semibold text-slate-700">
                Academic Track
              </label>
              <select
                id="profile-track"
                value={track}
                onChange={(e) => setTrack(e.target.value)}
                className="mt-1.5 w-full px-3.5 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-600"
              >
                {TRACK_OPTIONS.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>

            <button
              type="submit"
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-lg transition-colors"
            >
              {profileSaved ? (
                <>
                  <Check className="w-4 h-4 text-emerald-400" />
                  Profile Saved
                </>
              ) : (
                <>
                  <Save className="w-4 h-4" />
                  Save Profile
                </>
              )}
            </button>
          </form>

          <div className="mt-6 pt-5 border-t border-slate-200">
            <h3 className="text-xs font-semibold text-slate-700 mb-3">Quick Launch Subject</h3>
            <div className="grid grid-cols-1 gap-2">
              {subjects.slice(0, 4).map((subj) => (
                <button
                  key={subj.id}
                  type="button"
                  onClick={() => onSelectSubject(subj)}
                  className="w-full text-left px-3 py-2 text-xs font-medium text-slate-700 bg-slate-50 hover:bg-indigo-50 hover:text-indigo-700 rounded-lg border border-slate-200 transition-colors flex items-center justify-between"
                >
                  <span>{subj.name}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* Previous Quiz History */}
        <section className="lg:col-span-8 bg-white border border-slate-200 rounded-2xl overflow-hidden">
          <div className="p-6 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-2.5">
              <History className="w-5 h-5 text-indigo-600" />
              <div>
                <h2 className="text-lg font-bold text-slate-900">Previous Quiz History</h2>
                <p className="text-xs text-slate-500 tabular-nums">
                  {filteredHistory.length} recorded attempts
                </p>
              </div>
            </div>

            <select
              value={subjectFilter}
              onChange={(e) => setSubjectFilter(e.target.value)}
              aria-label="Filter history by subject"
              className="px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-600"
            >
              <option value="all">All Subjects</option>
              {subjects.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </select>
          </div>

          {filteredHistory.length === 0 ? (
            <div className="p-12 text-center">
              <p className="text-base font-semibold text-slate-900">No Quiz History Yet</p>
              <p className="mt-1 text-sm text-slate-600">
                Complete any timed subject quiz to record your scores and review progress here.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600">
                    <th className="py-3 px-5">Subject</th>
                    <th className="py-3 px-5">Difficulty</th>
                    <th className="py-3 px-5 text-right">Score</th>
                    <th className="py-3 px-5 text-right">Accuracy</th>
                    <th className="py-3 px-5 text-right">Time</th>
                    <th className="py-3 px-5 text-right">Date</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-sm">
                  {filteredHistory.map((item) => (
                    <tr key={item.id} className="hover:bg-slate-50 transition-colors">
                      <td className="py-3.5 px-5 font-semibold text-slate-900">
                        {item.subjectName}
                      </td>
                      <td className="py-3.5 px-5 text-slate-600">{item.difficulty}</td>
                      <td className="py-3.5 px-5 text-right font-bold tabular-nums text-indigo-600">
                        {item.score}
                      </td>
                      <td className="py-3.5 px-5 text-right tabular-nums text-slate-700">
                        {item.accuracy}%
                      </td>
                      <td className="py-3.5 px-5 text-right font-mono text-xs tabular-nums text-slate-600">
                        {formatDuration(item.timeTakenSeconds)}
                      </td>
                      <td className="py-3.5 px-5 text-right text-xs text-slate-500">
                        {formatDate(item.attemptedAt)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
