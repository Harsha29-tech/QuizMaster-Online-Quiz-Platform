import {
  ArrowRight,
  BookOpen,
  Code2,
  LayoutDashboard,
  Menu,
  ShieldCheck,
  Trophy,
  X,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import type { AppView } from '../types/quiz';

interface NavbarProps {
  currentView: AppView;
  onNavigate: (view: AppView) => void;
  onQuickStart: () => void;
}

const NAV_ITEMS: { id: AppView; label: string; icon: typeof BookOpen }[] = [
  { id: 'home', label: 'Subjects', icon: BookOpen },
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'leaderboard', label: 'Leaderboard', icon: Trophy },
  { id: 'admin', label: 'Admin', icon: ShieldCheck },
  { id: 'java-source', label: 'Java Source', icon: Code2 },
];

export function Navbar({
  currentView,
  onNavigate,
  onQuickStart,
}: NavbarProps) {
  const [menuOpen, setMenuOpen] = useState(false);

  const handleSelect = (view: AppView) => {
    onNavigate(view);
    setMenuOpen(false);
  };

  useEffect(() => {
    if (!menuOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMenuOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [menuOpen]);

  return (
    <>
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-sm border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-6">
          {/* Left: Menu trigger + Brand wordmark */}
          <div className="flex items-center gap-4 shrink-0">
            <button
              type="button"
              onClick={() => setMenuOpen(true)}
              aria-label="Open navigation menu"
              aria-expanded={menuOpen}
              className="inline-flex items-center gap-2 px-3.5 py-2 text-sm font-semibold text-slate-900 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
            >
              <Menu className="w-4 h-4" />
              <span>Menu</span>
            </button>

            <button
              type="button"
              onClick={() => handleSelect('home')}
              className="font-display text-xl font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0 hover:text-indigo-600 transition-colors focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-indigo-600"
            >
              Quiz Master
            </button>
          </div>

          {/* Right: Single primary action */}
          <button
            type="button"
            onClick={onQuickStart}
            className="px-4 py-2 text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg transition-colors whitespace-nowrap shrink-0"
          >
            Start Quiz
          </button>
        </div>
      </header>

      {/* Left-Side Slide-Over Menu Drawer */}
      {menuOpen && (
        <div
          className="fixed inset-0 z-50 flex justify-start"
          role="dialog"
          aria-modal="true"
          aria-label="Navigation menu"
        >
          <div
            className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs transition-opacity"
            onClick={() => setMenuOpen(false)}
          />

          <aside className="relative z-10 w-80 max-w-[85vw] h-full bg-white border-r border-slate-200 shadow-2xl flex flex-col">
            <div className="h-16 px-6 border-b border-slate-200 flex items-center justify-between">
              <span className="font-display text-lg font-bold text-slate-900">Menu</span>
              <button
                type="button"
                onClick={() => setMenuOpen(false)}
                aria-label="Close navigation menu"
                className="p-2 rounded-lg text-slate-600 hover:bg-slate-100 hover:text-slate-900 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <nav className="flex-1 px-4 py-5 space-y-1.5 overflow-y-auto" aria-label="Menu navigation">
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const active =
                  currentView === item.id ||
                  (item.id === 'home' && (currentView === 'quiz' || currentView === 'results'));
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleSelect(item.id)}
                    className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold transition-colors ${
                      active
                        ? 'bg-indigo-600 text-white'
                        : 'text-slate-700 hover:bg-slate-100 hover:text-slate-900'
                    }`}
                  >
                    <Icon className="w-4 h-4 shrink-0" />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </nav>

            <div className="p-5 border-t border-slate-200">
              <button
                type="button"
                onClick={() => {
                  setMenuOpen(false);
                  onQuickStart();
                }}
                className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-xl transition-colors"
              >
                Start Timed Quiz
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </aside>
        </div>
      )}
    </>
  );
}
