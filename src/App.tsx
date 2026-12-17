import { useCallback, useEffect, useState } from 'react';
import { AdminPanel } from './components/AdminPanel';
import { ErrorBoundary } from './components/ErrorBoundary';
import { HomeView } from './components/HomeView';
import { JavaTomcatSourceView } from './components/JavaTomcatSourceView';
import { LeaderboardView } from './components/LeaderboardView';
import { Navbar } from './components/Navbar';
import { QuizArena } from './components/QuizArena';
import { QuizResultsView } from './components/QuizResultsView';
import { QuizSetupModal } from './components/QuizSetupModal';
import { UserDashboard } from './components/UserDashboard';
import { STARTER_QUESTIONS, STARTER_SUBJECTS } from './data/starterCatalog';
import {
  buildMergedLeaderboard,
  ensureLocalCatalog,
  getLocalHistory,
  getLocalProfile,
  getLocalResults,
  recordLocalQuizAttempt,
  saveLocalProfile,
  saveLocalQuestions,
  saveLocalSubjects,
} from './services/localStore';
import { fetchCatalog, fetchLeaderboard } from './services/quizStore';
import type {
  AppView,
  Difficulty,
  LeaderboardEntry,
  Question,
  QuizHistoryRecord,
  QuizResultRecord,
  QuizSessionResult,
  Subject,
  UserProfile,
} from './types/quiz';

function QuizMasterApp() {
  const [currentView, setCurrentView] = useState<AppView>('home');

  // Local participant profile & records (no sign-in required)
  const [userProfile, setUserProfile] = useState<UserProfile>(() => getLocalProfile());
  const [history, setHistory] = useState<QuizHistoryRecord[]>(() => getLocalHistory());
  const [results, setResults] = useState<QuizResultRecord[]>(() => getLocalResults());

  // Catalog state
  const [subjects, setSubjects] = useState<Subject[]>(STARTER_SUBJECTS);
  const [questions, setQuestions] = useState<Question[]>(STARTER_QUESTIONS);

  // Quiz session state
  const [setupSubject, setSetupSubject] = useState<Subject | null>(null);
  const [activeQuiz, setActiveQuiz] = useState<{
    subject: Subject;
    difficulty: Difficulty;
  } | null>(null);
  const [latestResult, setLatestResult] = useState<QuizSessionResult | null>(null);

  // Leaderboard state
  const [cloudLeaderboard, setCloudLeaderboard] = useState<LeaderboardEntry[]>([]);
  const [leaderboardLoading, setLeaderboardLoading] = useState(false);

  const loadCatalog = useCallback(async () => {
    try {
      const cloud = await fetchCatalog();
      const resolved = ensureLocalCatalog(cloud.subjects, cloud.questions);
      setSubjects(resolved.subjects);
      setQuestions(resolved.questions);
    } catch {
      const resolved = ensureLocalCatalog(STARTER_SUBJECTS, STARTER_QUESTIONS);
      setSubjects(resolved.subjects);
      setQuestions(resolved.questions);
    }
  }, []);

  const loadLeaderboardData = useCallback(async () => {
    setLeaderboardLoading(true);
    try {
      const rows = await fetchLeaderboard();
      setCloudLeaderboard(rows);
    } catch {
      // Keep existing leaderboard entries if offline
    } finally {
      setLeaderboardLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadCatalog();
    void loadLeaderboardData();
  }, [loadCatalog, loadLeaderboardData]);

  const mergedLeaderboard = buildMergedLeaderboard(cloudLeaderboard, userProfile, history);

  const handleStartQuiz = (subject: Subject, difficulty: Difficulty) => {
    setSetupSubject(null);
    setActiveQuiz({ subject, difficulty });
    setLatestResult(null);
    setCurrentView('quiz');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleQuizComplete = (session: QuizSessionResult) => {
    const saved = recordLocalQuizAttempt(session);
    setUserProfile(saved.profile);
    setHistory(saved.history);
    setResults(saved.results);
    setLatestResult({ ...session, id: saved.resultId, savedToCloud: true });
    setCurrentView('results');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleUpdateProfile = (displayName: string, track: string) => {
    const updated = saveLocalProfile(displayName, track);
    setUserProfile(updated);
  };

  const handleSaveSubjects = (nextSubjects: Subject[]) => {
    setSubjects(nextSubjects);
    saveLocalSubjects(nextSubjects);
  };

  const handleSaveQuestions = (nextQuestions: Question[]) => {
    setQuestions(nextQuestions);
    saveLocalQuestions(nextQuestions);
  };

  const handleNavigate = (view: AppView) => {
    setCurrentView(view);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleQuickStart = () => {
    const first = subjects.find((s) => s.isActive) ?? subjects[0];
    if (first) {
      setSetupSubject(first);
    } else {
      handleNavigate('home');
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      <Navbar
        currentView={currentView}
        onNavigate={handleNavigate}
        onQuickStart={handleQuickStart}
      />

      <div className="flex-1">
        {currentView === 'home' && (
          <HomeView
            subjects={subjects}
            questions={questions}
            onSelectSubject={(subj) => setSetupSubject(subj)}
            onNavigate={handleNavigate}
          />
        )}

        {currentView === 'quiz' && activeQuiz && (
          <QuizArena
            subject={activeQuiz.subject}
            difficulty={activeQuiz.difficulty}
            questions={questions}
            onCancel={() => handleNavigate('home')}
            onComplete={handleQuizComplete}
          />
        )}

        {currentView === 'results' && latestResult && (
          <QuizResultsView
            result={latestResult}
            onRetake={() => {
              if (activeQuiz) {
                handleStartQuiz(activeQuiz.subject, activeQuiz.difficulty);
              } else {
                handleNavigate('home');
              }
            }}
            onNavigate={handleNavigate}
          />
        )}

        {currentView === 'dashboard' && (
          <UserDashboard
            userProfile={userProfile}
            history={history}
            subjects={subjects}
            onUpdateProfile={handleUpdateProfile}
            onSelectSubject={(subj) => setSetupSubject(subj)}
          />
        )}

        {currentView === 'leaderboard' && (
          <LeaderboardView
            entries={mergedLeaderboard}
            loading={leaderboardLoading}
            currentUid={userProfile.uid}
            onRefresh={loadLeaderboardData}
            onStartQuizClick={() => handleNavigate('home')}
          />
        )}

        {currentView === 'admin' && (
          <AdminPanel
            subjects={subjects}
            questions={questions}
            participants={[userProfile]}
            results={results}
            onSaveSubjects={handleSaveSubjects}
            onSaveQuestions={handleSaveQuestions}
          />
        )}

        {currentView === 'java-source' && <JavaTomcatSourceView />}
      </div>

      {setupSubject && (
        <QuizSetupModal
          subject={setupSubject}
          questions={questions}
          onClose={() => setSetupSubject(null)}
          onStartQuiz={handleStartQuiz}
        />
      )}

      <footer className="border-t border-slate-200 bg-white mt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <p>Quiz Master · Online Multi-Subject Quiz Platform</p>
          <div className="flex items-center gap-6">
            <button
              type="button"
              onClick={() => handleNavigate('home')}
              className="hover:text-slate-900 transition-colors"
            >
              Subjects
            </button>
            <button
              type="button"
              onClick={() => handleNavigate('leaderboard')}
              className="hover:text-slate-900 transition-colors"
            >
              Leaderboard
            </button>
            <button
              type="button"
              onClick={() => handleNavigate('java-source')}
              className="hover:text-slate-900 transition-colors"
            >
              Tomcat & MySQL Source
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <QuizMasterApp />
    </ErrorBoundary>
  );
}
