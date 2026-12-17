import {
  BarChart3,
  BookOpen,
  Edit3,
  Plus,
  Trash2,
  Users,
} from 'lucide-react';
import { useState } from 'react';
import { SUBJECT_IMAGE_MAP } from '../data/starterCatalog';
import type {
  Difficulty,
  Question,
  QuizResultRecord,
  Subject,
  UserProfile,
} from '../types/quiz';

interface AdminPanelProps {
  subjects: Subject[];
  questions: Question[];
  participants: UserProfile[];
  results: QuizResultRecord[];
  onSaveSubjects: (nextSubjects: Subject[]) => void;
  onSaveQuestions: (nextQuestions: Question[]) => void;
}

type AdminTab = 'questions' | 'subjects' | 'users' | 'results';

export function AdminPanel({
  subjects,
  questions,
  participants,
  results,
  onSaveSubjects,
  onSaveQuestions,
}: AdminPanelProps) {
  const [activeTab, setActiveTab] = useState<AdminTab>('questions');
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  // Question form state
  const [editingQuestionId, setEditingQuestionId] = useState<string | null>(null);
  const [qSubjectId, setQSubjectId] = useState(subjects[0]?.id ?? 'java-programming');
  const [qDifficulty, setQDifficulty] = useState<Difficulty>('Easy');
  const [qText, setQText] = useState('');
  const [qOpt0, setQOpt0] = useState('');
  const [qOpt1, setQOpt1] = useState('');
  const [qOpt2, setQOpt2] = useState('');
  const [qOpt3, setQOpt3] = useState('');
  const [qCorrectIndex, setQCorrectIndex] = useState(0);
  const [qExplanation, setQExplanation] = useState('');
  const [qFilterSubject, setQFilterSubject] = useState('all');

  // Subject form state
  const [editingSubjectId, setEditingSubjectId] = useState<string | null>(null);
  const [sName, setSName] = useState('');
  const [sCategory, setSCategory] = useState('Programming');
  const [sDescription, setSDescription] = useState('');
  const [sAccentColor, setSAccentColor] = useState('#2563EB');
  const [sIsActive, setSIsActive] = useState(true);

  const showNotice = (msg: string) => {
    setStatusMessage(msg);
    window.setTimeout(() => setStatusMessage(null), 3500);
  };

  const resetQuestionForm = () => {
    setEditingQuestionId(null);
    setQSubjectId(subjects[0]?.id ?? 'java-programming');
    setQDifficulty('Easy');
    setQText('');
    setQOpt0('');
    setQOpt1('');
    setQOpt2('');
    setQOpt3('');
    setQCorrectIndex(0);
    setQExplanation('');
  };

  const handleSaveQuestion = (e: React.FormEvent) => {
    e.preventDefault();
    const subj = subjects.find((s) => s.id === qSubjectId);
    if (!subj) return;

    const cleanOptions: [string, string, string, string] = [
      qOpt0.trim(),
      qOpt1.trim(),
      qOpt2.trim(),
      qOpt3.trim(),
    ];

    if (editingQuestionId) {
      const next = questions.map((q) =>
        q.id === editingQuestionId
          ? {
              ...q,
              subjectId: subj.id,
              subjectName: subj.name,
              difficulty: qDifficulty,
              questionText: qText.trim(),
              options: cleanOptions,
              correctIndex: qCorrectIndex,
              explanation: qExplanation.trim(),
            }
          : q,
      );
      onSaveQuestions(next);
      showNotice('Question updated.');
    } else {
      const newQ: Question = {
        id: `q_${subj.id}_${Date.now()}`,
        subjectId: subj.id,
        subjectName: subj.name,
        difficulty: qDifficulty,
        questionText: qText.trim(),
        options: cleanOptions,
        correctIndex: qCorrectIndex,
        explanation: qExplanation.trim(),
      };
      onSaveQuestions([newQ, ...questions]);
      showNotice('New question added.');
    }
    resetQuestionForm();
  };

  const handleEditQuestion = (q: Question) => {
    setEditingQuestionId(q.id);
    setQSubjectId(q.subjectId);
    setQDifficulty(q.difficulty);
    setQText(q.questionText);
    setQOpt0(q.options[0]);
    setQOpt1(q.options[1]);
    setQOpt2(q.options[2]);
    setQOpt3(q.options[3]);
    setQCorrectIndex(q.correctIndex);
    setQExplanation(q.explanation);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDeleteQuestion = (questionId: string) => {
    onSaveQuestions(questions.filter((q) => q.id !== questionId));
    showNotice('Question deleted.');
  };

  const resetSubjectForm = () => {
    setEditingSubjectId(null);
    setSName('');
    setSCategory('Programming');
    setSDescription('');
    setSAccentColor('#2563EB');
    setSIsActive(true);
  };

  const handleSaveSubject = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingSubjectId) {
      const next = subjects.map((s) =>
        s.id === editingSubjectId
          ? {
              ...s,
              name: sName.trim(),
              category: sCategory,
              description: sDescription.trim(),
              accentColor: sAccentColor,
              isActive: sIsActive,
            }
          : s,
      );
      onSaveSubjects(next);
      showNotice('Subject updated.');
    } else {
      const slug =
        sName
          .toLowerCase()
          .trim()
          .replace(/[^a-z0-9]+/g, '-')
          .replace(/^-+|-+$/g, '') || `subj-${Date.now()}`;
      const newSubj: Subject = {
        id: slug,
        name: sName.trim(),
        category: sCategory,
        description: sDescription.trim(),
        accentColor: sAccentColor,
        isActive: sIsActive,
        imageUrl: SUBJECT_IMAGE_MAP[slug] ?? '/src/assets/images/subject_cs_gk_1797508072079.jpg',
      };
      onSaveSubjects([...subjects, newSubj]);
      showNotice('Subject added.');
    }
    resetSubjectForm();
  };

  const handleDeleteSubject = (subjectId: string) => {
    onSaveSubjects(subjects.filter((s) => s.id !== subjectId));
    showNotice('Subject removed.');
  };

  const visibleQuestions =
    qFilterSubject === 'all'
      ? questions
      : questions.filter((q) => q.subjectId === qFilterSubject);

  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-6">
      {/* Top Admin Header */}
      <section className="bg-white border border-slate-200 rounded-2xl p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-slate-500">Admin Console</p>
          <h1 className="mt-1 text-2xl font-bold text-slate-900">
            Platform Management Dashboard
          </h1>
        </div>

        <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg border border-slate-200 self-start lg:self-auto">
          {(
            [
              { id: 'questions', label: 'Questions', icon: BookOpen },
              { id: 'subjects', label: 'Subjects', icon: Plus },
              { id: 'users', label: 'Participants', icon: Users },
              { id: 'results', label: 'Results', icon: BarChart3 },
            ] as const
          ).map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
                  activeTab === tab.id
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                {tab.label}
              </button>
            );
          })}
        </div>
      </section>

      {statusMessage && (
        <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-sm font-medium text-emerald-900">
          {statusMessage}
        </div>
      )}

      {/* TAB 1: QUESTIONS CRUD */}
      {activeTab === 'questions' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <section className="lg:col-span-5 bg-white border border-slate-200 rounded-2xl p-6">
            <h2 className="text-lg font-bold text-slate-900">
              {editingQuestionId ? 'Edit Question' : 'Add New Question'}
            </h2>
            <form onSubmit={handleSaveQuestion} className="mt-4 space-y-3.5">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700">Subject</label>
                  <select
                    value={qSubjectId}
                    onChange={(e) => setQSubjectId(e.target.value)}
                    className="mt-1 w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg"
                  >
                    {subjects.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700">Difficulty</label>
                  <select
                    value={qDifficulty}
                    onChange={(e) => setQDifficulty(e.target.value as Difficulty)}
                    className="mt-1 w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg"
                  >
                    <option value="Easy">Easy</option>
                    <option value="Medium">Medium</option>
                    <option value="Hard">Hard</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700">Question Text</label>
                <textarea
                  required
                  minLength={5}
                  maxLength={600}
                  rows={3}
                  value={qText}
                  onChange={(e) => setQText(e.target.value)}
                  className="mt-1 w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg"
                  placeholder="Enter multiple-choice question..."
                />
              </div>

              <div className="grid grid-cols-1 gap-2">
                {[
                  { label: 'Option A', val: qOpt0, set: setQOpt0 },
                  { label: 'Option B', val: qOpt1, set: setQOpt1 },
                  { label: 'Option C', val: qOpt2, set: setQOpt2 },
                  { label: 'Option D', val: qOpt3, set: setQOpt3 },
                ].map((opt, idx) => (
                  <div key={opt.label} className="flex items-center gap-2">
                    <input
                      type="radio"
                      name="correctIndex"
                      checked={qCorrectIndex === idx}
                      onChange={() => setQCorrectIndex(idx)}
                      aria-label={`Mark ${opt.label} as correct`}
                      className="accent-indigo-600"
                    />
                    <input
                      type="text"
                      required
                      maxLength={240}
                      value={opt.val}
                      onChange={(e) => opt.set(e.target.value)}
                      placeholder={opt.label}
                      className="flex-1 px-3 py-1.5 text-sm bg-slate-50 border border-slate-200 rounded-lg"
                    />
                  </div>
                ))}
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700">Explanation</label>
                <textarea
                  required
                  minLength={3}
                  maxLength={500}
                  rows={2}
                  value={qExplanation}
                  onChange={(e) => setQExplanation(e.target.value)}
                  className="mt-1 w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg"
                  placeholder="Explain why the selected option is correct..."
                />
              </div>

              <div className="flex items-center gap-2 pt-2">
                <button
                  type="submit"
                  className="flex-1 py-2.5 px-4 text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg transition-colors"
                >
                  {editingQuestionId ? 'Update Question' : 'Add Question'}
                </button>
                {editingQuestionId && (
                  <button
                    type="button"
                    onClick={resetQuestionForm}
                    className="py-2.5 px-4 text-sm font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg"
                  >
                    Cancel
                  </button>
                )}
              </div>
            </form>
          </section>

          <section className="lg:col-span-7 bg-white border border-slate-200 rounded-2xl overflow-hidden">
            <div className="p-5 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-lg font-bold text-slate-900">Question Bank</h2>
                <p className="text-xs text-slate-500 tabular-nums">
                  {visibleQuestions.length} questions
                </p>
              </div>
              <select
                value={qFilterSubject}
                onChange={(e) => setQFilterSubject(e.target.value)}
                aria-label="Filter questions by subject"
                className="px-3 py-1.5 text-sm bg-slate-50 border border-slate-200 rounded-lg"
              >
                <option value="all">All Subjects</option>
                {subjects.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="divide-y divide-slate-100 max-h-[680px] overflow-y-auto">
              {visibleQuestions.map((q) => (
                <div key={q.id} className="p-5 hover:bg-slate-50 transition-colors">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <p className="text-xs text-slate-500">
                        {q.subjectName} · {q.difficulty}
                      </p>
                      <h3 className="mt-1 text-sm font-semibold text-slate-900">
                        {q.questionText}
                      </h3>
                      <p className="mt-1.5 text-xs text-emerald-700">
                        Answer: {q.options[q.correctIndex]}
                      </p>
                    </div>
                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => handleEditQuestion(q)}
                        aria-label="Edit question"
                        className="p-2 text-slate-600 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors"
                      >
                        <Edit3 className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteQuestion(q.id)}
                        aria-label="Delete question"
                        className="p-2 text-slate-600 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>
      )}

      {/* TAB 2: SUBJECTS MANAGEMENT */}
      {activeTab === 'subjects' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <section className="lg:col-span-4 bg-white border border-slate-200 rounded-2xl p-6">
            <h2 className="text-lg font-bold text-slate-900">
              {editingSubjectId ? 'Edit Subject' : 'Add Subject'}
            </h2>
            <form onSubmit={handleSaveSubject} className="mt-4 space-y-3.5">
              <div>
                <label className="block text-xs font-semibold text-slate-700">Subject Name</label>
                <input
                  type="text"
                  required
                  minLength={2}
                  maxLength={80}
                  value={sName}
                  onChange={(e) => setSName(e.target.value)}
                  className="mt-1 w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700">Category</label>
                <select
                  value={sCategory}
                  onChange={(e) => setSCategory(e.target.value)}
                  className="mt-1 w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg"
                >
                  <option value="Programming">Programming</option>
                  <option value="STEM">STEM</option>
                  <option value="General">General</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700">Description</label>
                <textarea
                  required
                  minLength={5}
                  maxLength={300}
                  rows={3}
                  value={sDescription}
                  onChange={(e) => setSDescription(e.target.value)}
                  className="mt-1 w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg"
                />
              </div>
              <div className="flex items-center justify-between gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700">Accent Color</label>
                  <input
                    type="color"
                    value={sAccentColor}
                    onChange={(e) => setSAccentColor(e.target.value)}
                    className="mt-1 h-9 w-16 rounded border border-slate-200"
                  />
                </div>
                {editingSubjectId && (
                  <label className="flex items-center gap-2 text-xs font-semibold text-slate-700">
                    <input
                      type="checkbox"
                      checked={sIsActive}
                      onChange={(e) => setSIsActive(e.target.checked)}
                    />
                    Active on Homepage
                  </label>
                )}
              </div>
              <div className="flex items-center gap-2 pt-2">
                <button
                  type="submit"
                  className="flex-1 py-2.5 px-4 text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg"
                >
                  {editingSubjectId ? 'Save Changes' : 'Create Subject'}
                </button>
                {editingSubjectId && (
                  <button
                    type="button"
                    onClick={resetSubjectForm}
                    className="py-2.5 px-4 text-sm font-medium text-slate-700 bg-slate-100 rounded-lg"
                  >
                    Cancel
                  </button>
                )}
              </div>
            </form>
          </section>

          <section className="lg:col-span-8 bg-white border border-slate-200 rounded-2xl overflow-hidden">
            <div className="p-5 border-b border-slate-200">
              <h2 className="text-lg font-bold text-slate-900">Manage Subjects</h2>
            </div>
            <div className="divide-y divide-slate-100">
              {subjects.map((subj) => (
                <div key={subj.id} className="p-5 flex items-center justify-between gap-4">
                  <div>
                    <p className="text-xs text-slate-500">
                      {subj.category} · {subj.isActive ? 'Active' : 'Hidden'}
                    </p>
                    <h3 className="font-semibold text-slate-900">{subj.name}</h3>
                    <p className="text-xs text-slate-600 mt-1">{subj.description}</p>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => {
                        setEditingSubjectId(subj.id);
                        setSName(subj.name);
                        setSCategory(subj.category);
                        setSDescription(subj.description);
                        setSAccentColor(subj.accentColor);
                        setSIsActive(subj.isActive);
                      }}
                      className="p-2 text-slate-600 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg"
                    >
                      <Edit3 className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteSubject(subj.id)}
                      className="p-2 text-slate-600 hover:text-rose-600 hover:bg-rose-50 rounded-lg"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>
      )}

      {/* TAB 3: PARTICIPANTS */}
      {activeTab === 'users' && (
        <section className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
          <div className="p-6 border-b border-slate-200">
            <h2 className="text-lg font-bold text-slate-900">Participants</h2>
            <p className="text-xs text-slate-500 tabular-nums">
              {participants.length} active profiles
            </p>
          </div>
          {participants.length === 0 ? (
            <div className="p-10 text-center text-sm text-slate-600">
              No participants recorded yet.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600">
                    <th className="py-3 px-5">Name</th>
                    <th className="py-3 px-5">Track</th>
                    <th className="py-3 px-5 text-right">Quizzes</th>
                    <th className="py-3 px-5 text-right">Avg Accuracy</th>
                    <th className="py-3 px-5 text-right">Total Score</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-sm">
                  {participants.map((u) => (
                    <tr key={u.uid} className="hover:bg-slate-50">
                      <td className="py-3.5 px-5 font-semibold text-slate-900">{u.displayName}</td>
                      <td className="py-3.5 px-5 text-slate-600">{u.track}</td>
                      <td className="py-3.5 px-5 text-right tabular-nums">{u.quizzesTaken}</td>
                      <td className="py-3.5 px-5 text-right tabular-nums">{u.averageAccuracy}%</td>
                      <td className="py-3.5 px-5 text-right font-bold tabular-nums text-indigo-600">
                        {u.totalScore}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      )}

      {/* TAB 4: QUIZ RESULTS */}
      {activeTab === 'results' && (
        <section className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
          <div className="p-6 border-b border-slate-200">
            <h2 className="text-lg font-bold text-slate-900">Quiz Results & Performance</h2>
            <p className="text-xs text-slate-500 tabular-nums">
              {results.length} recorded quiz submissions
            </p>
          </div>
          {results.length === 0 ? (
            <div className="p-10 text-center text-sm text-slate-600">
              No quiz submissions recorded yet.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600">
                    <th className="py-3 px-5">Participant</th>
                    <th className="py-3 px-5">Subject</th>
                    <th className="py-3 px-5">Difficulty</th>
                    <th className="py-3 px-5 text-right">Correct</th>
                    <th className="py-3 px-5 text-right">Accuracy</th>
                    <th className="py-3 px-5 text-right">Score</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-sm">
                  {results.map((r) => (
                    <tr key={r.id} className="hover:bg-slate-50">
                      <td className="py-3.5 px-5 font-semibold text-slate-900">{r.userName}</td>
                      <td className="py-3.5 px-5 text-slate-600">{r.subjectName}</td>
                      <td className="py-3.5 px-5 text-slate-600">{r.difficulty}</td>
                      <td className="py-3.5 px-5 text-right tabular-nums">
                        {r.correctAnswers} / {r.totalQuestions}
                      </td>
                      <td className="py-3.5 px-5 text-right tabular-nums">{r.accuracy}%</td>
                      <td className="py-3.5 px-5 text-right font-bold tabular-nums text-indigo-600">
                        {r.score}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      )}
    </main>
  );
}
