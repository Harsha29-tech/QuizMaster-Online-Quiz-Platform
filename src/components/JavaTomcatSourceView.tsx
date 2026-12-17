import { Check, Copy, Database, FolderTree, Server } from 'lucide-react';
import { useState } from 'react';

const SQL_SNIPPET = `CREATE DATABASE IF NOT EXISTS quizmaster
  CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE quizmaster;

-- Tables included in /java-tomcat-quizmaster/sql/quizmaster.sql:
-- 1. users (id, full_name, email, password_hash, academic_track, total_score, quizzes_taken, average_accuracy)
-- 2. admins (id, username, email, password_hash)
-- 3. subjects (id, slug, name, category, description, accent_color, is_active)
-- 4. questions (id, subject_id, difficulty, question_text, option_a..d, correct_option, explanation)
-- 5. quiz_results (id, user_id, subject_id, difficulty, total_questions, correct_answers, incorrect_answers, score, accuracy, time_taken_seconds)
-- 6. quiz_history (id, user_id, result_id, subject_name, difficulty, score, accuracy, time_taken_seconds, attempted_at)`;

const FOLDER_TREE = `java-tomcat-quizmaster/
├── pom.xml                          (JDK 17 + Jakarta Servlet 6.0 + MySQL Connector/J)
├── README_NETBEANS_TOMCAT.md        (Step-by-step NetBeans + Tomcat 10.1 setup)
├── sql/
│   └── quizmaster.sql               (MySQL DDL + 8 subjects + sample questions)
└── src/main/
    ├── java/com/quizmaster/
    │   ├── util/
    │   │   ├── DBConnection.java    (JDBC MySQL connection helper)
    │   │   └── PasswordUtil.java    (PBKDF2WithHmacSHA256 hashing)
    │   ├── dao/
    │   │   └── QuizDAO.java         (PreparedStatement queries + transactions)
    │   └── servlet/
    │       ├── AuthServlet.java     (/api/auth/*)
    │       ├── QuizServlet.java     (/api/quiz/*)
    │       ├── LeaderboardServlet.java (/api/leaderboard)
    │       └── AdminServlet.java    (/api/admin/*)
    └── webapp/
        ├── WEB-INF/web.xml          (Jakarta EE 10 / Tomcat 10.1 descriptor)
        ├── index.html
        ├── css/styles.css
        └── js/app.js`;

const SETUP_STEPS = [
  {
    title: '01. Import the MySQL Schema',
    detail:
      'Open MySQL Workbench or terminal and execute java-tomcat-quizmaster/sql/quizmaster.sql to create the quizmaster database, all 6 tables, indexes, and sample questions.',
  },
  {
    title: '02. Add Apache Tomcat 10.1 in NetBeans',
    detail:
      'In NetBeans IDE, go to Tools → Servers → Add Server → Apache Tomcat or TomEE, select your Tomcat 10.1 installation directory, and configure JDK 17 or above.',
  },
  {
    title: '03. Set JDBC Environment Variables',
    detail:
      'Set QUIZMASTER_DB_URL, QUIZMASTER_DB_USER, and QUIZMASTER_DB_PASS in Tomcat setenv.sh/bat or NetBeans Project Properties → Run.',
  },
  {
    title: '04. Build & Deploy WAR',
    detail:
      'Open java-tomcat-quizmaster/ as a Maven Web Application in NetBeans and press F6 (Run Project) to deploy to Apache Tomcat 10.1.',
  },
];

export function JavaTomcatSourceView() {
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const handleCopy = (key: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedKey(key);
    window.setTimeout(() => setCopiedKey(null), 2000);
  };

  return (
    <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <section className="bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 text-white rounded-2xl p-6 sm:p-10 border border-slate-800">
        <p className="text-xs font-semibold text-emerald-300">
          Java 17 · Jakarta Servlets · JDBC · MySQL · Apache Tomcat 10.1
        </p>
        <h1 className="mt-2 text-3xl sm:text-4xl font-bold [text-wrap:balance]">
          NetBeans, Apache Tomcat 10.1 & MySQL Source Package
        </h1>
        <p className="mt-3 text-sm sm:text-base text-slate-300 max-w-3xl leading-relaxed">
          Alongside the live web platform running here, the complete Java Web Application project
          targeting JDK 17+, Jakarta EE 10 Servlets, JDBC, and the MySQL{' '}
          <code className="font-mono text-emerald-300">quizmaster</code> schema is included in the
          project directory <code className="font-mono text-indigo-200">/java-tomcat-quizmaster/</code>.
        </p>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <section className="lg:col-span-6 bg-white border border-slate-200 rounded-2xl overflow-hidden">
          <div className="p-5 border-b border-slate-200 flex items-center justify-between">
            <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <FolderTree className="w-4 h-4 text-indigo-600" />
              NetBeans Project Structure
            </h2>
            <button
              type="button"
              onClick={() => handleCopy('tree', FOLDER_TREE)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors"
            >
              {copiedKey === 'tree' ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-600" />
                  Copied
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" />
                  Copy
                </>
              )}
            </button>
          </div>
          <pre className="p-5 text-xs font-mono text-slate-800 bg-slate-50 overflow-x-auto leading-relaxed">
            {FOLDER_TREE}
          </pre>
        </section>

        <section className="lg:col-span-6 bg-white border border-slate-200 rounded-2xl overflow-hidden">
          <div className="p-5 border-b border-slate-200 flex items-center justify-between">
            <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <Database className="w-4 h-4 text-indigo-600" />
              MySQL Schema Overview (quizmaster)
            </h2>
            <button
              type="button"
              onClick={() => handleCopy('sql', SQL_SNIPPET)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors"
            >
              {copiedKey === 'sql' ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-600" />
                  Copied
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" />
                  Copy
                </>
              )}
            </button>
          </div>
          <pre className="p-5 text-xs font-mono text-slate-800 bg-slate-50 overflow-x-auto leading-relaxed">
            {SQL_SNIPPET}
          </pre>
        </section>
      </div>

      <section className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8">
        <div className="flex items-center gap-2.5 mb-6">
          <Server className="w-5 h-5 text-indigo-600" />
          <h2 className="text-xl font-bold text-slate-900">
            Local Setup Instructions (NetBeans + Apache Tomcat 10.1)
          </h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {SETUP_STEPS.map((step) => (
            <div key={step.title} className="p-5 rounded-xl border border-slate-200 bg-slate-50">
              <h3 className="text-sm font-bold text-slate-900">{step.title}</h3>
              <p className="mt-2 text-xs sm:text-sm text-slate-600 leading-relaxed">{step.detail}</p>
            </div>
          ))}
        </div>
      </section>
    </main>
  );
}
