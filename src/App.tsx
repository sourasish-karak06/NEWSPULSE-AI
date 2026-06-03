import React, { useState, useEffect } from 'react';
import { Newspaper, Terminal, Sun, Moon, Sparkles, Key, AlertCircle, HelpCircle } from 'lucide-react';
import { User } from './types';
import NewsPulseApp from './components/NewsPulseApp';
import NewsPulseDocs from './components/NewsPulseDocs';

export default function App() {
  // Global View State: 'app' (Interactive News App) vs 'docs' (Professional Technical Docs)
  const [activeWorkspace, setActiveWorkspace] = useState<'app' | 'docs'>('app');
  
  // Theme state: default to 'dark' for premium, low-light developer contrast
  const [theme, setTheme] = useState<'light' | 'dark'>('dark');
  
  // Authentication states
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  
  // Bookmark article IDs list
  const [bookmarks, setBookmarks] = useState<string[]>([]);

  // Initialize cached states from localStorage
  useEffect(() => {
    const cachedTheme = localStorage.getItem('newspulse-theme');
    if (cachedTheme === 'light' || cachedTheme === 'dark') {
      setTheme(cachedTheme);
    }

    const cachedUser = localStorage.getItem('newspulse-user');
    if (cachedUser) {
      try {
        setCurrentUser(JSON.parse(cachedUser));
      } catch (err) {
        console.error("Failed to parse cached user:", err);
      }
    }

    const cachedBookmarks = localStorage.getItem('newspulse-bookmarks');
    if (cachedBookmarks) {
      try {
        setBookmarks(JSON.parse(cachedBookmarks));
      } catch (err) {
        console.error("Failed to parse cached bookmarks:", err);
      }
    }
  }, []);

  // Update theme helper
  const handleToggleTheme = () => {
    const nextTheme = theme === 'dark' ? 'light' : 'dark';
    setTheme(nextTheme);
    localStorage.setItem('newspulse-theme', nextTheme);
  };

  // Login handler
  const handleLogin = (user: User) => {
    setCurrentUser(user);
    localStorage.setItem('newspulse-user', JSON.stringify(user));
  };

  // Logout handler
  const handleLogout = () => {
    setCurrentUser(null);
    localStorage.removeItem('newspulse-user');
    localStorage.removeItem('newspulse-bookmarks');
    setBookmarks([]);
  };

  // Bookmark Toggle
  const handleToggleBookmark = async (articleId: string) => {
    let updatedBookmarks = [...bookmarks];
    const idx = updatedBookmarks.indexOf(articleId);
    if (idx > -1) {
      updatedBookmarks.splice(idx, 1);
    } else {
      updatedBookmarks.push(articleId);
    }
    setBookmarks(updatedBookmarks);
    localStorage.setItem('newspulse-bookmarks', JSON.stringify(updatedBookmarks));

    // Try to sync with server in background if a user is logged in
    if (currentUser) {
      try {
        await fetch('/api/news/bookmark/toggle', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ userId: currentUser.id, articleId })
        });
      } catch (err) {
        console.log("Background bookmark sync deferred.");
      }
    }
  };

  return (
    <div className={`min-h-screen transition-all duration-200 ${
      theme === 'dark' ? 'bg-[#060913] text-gray-200' : 'bg-slate-50 text-slate-800'
    }`} id="main-application-frame">
      
      {/* Dynamic Master Workspace Workspace Selector Header */}
      <div className={`border-b border-[#1e293b] py-3.5 px-6 ${
        theme === 'dark' ? 'bg-slate-950 text-white' : 'bg-white text-slate-900 shadow-sm'
      }`} id="master-view-navigator">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-indigo-500 to-sky-500 flex items-center justify-center font-bold text-sm text-white shadow">
              NP
            </div>
            <div>
              <h2 className="text-sm font-bold tracking-tight text-slate-100 flex items-center gap-1.5 font-sans">
                NewsPulse AI Workspace Console
              </h2>
              <p className="text-[10px] text-gray-400 font-mono">Select workspace to review active software modules or live developer specs</p>
            </div>
          </div>

          {/* Toggle buttons */}
          <div className="flex items-center gap-4">
            
            <div className="bg-slate-900 border border-slate-805 p-1 rounded-xl flex items-center gap-1 shadow-inner">
              <button
                id="workspace-toggle-app"
                onClick={() => setActiveWorkspace('app')}
                className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-bold transition duration-155 select-none ${
                  activeWorkspace === 'app'
                    ? 'bg-gradient-to-r from-sky-500 to-indigo-600 text-white shadow'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <Newspaper className="w-3.5 h-3.5" />
                Live News aggregations
              </button>
              
              <button
                id="workspace-toggle-docs"
                onClick={() => setActiveWorkspace('docs')}
                className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-bold transition duration-155 select-none ${
                  activeWorkspace === 'docs'
                    ? 'bg-gradient-to-r from-violet-500 to-indigo-600 text-white shadow'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <Terminal className="w-3.5 h-3.5" />
                Developer Docs hub
              </button>
            </div>

            {/* Micro theme toggle */}
            <button
              onClick={handleToggleTheme}
              className="p-1 px-2.5 rounded-lg border border-slate-800 bg-slate-900 text-slate-400 hover:text-white transition"
              title="Change Workspace Tone"
            >
              {theme === 'dark' ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-sky-400" />}
            </button>

          </div>
        </div>
      </div>

      {/* RENDER ACTIVE WORKSPACE TAB SCREEN WITH SLIDING MICRO TRANSITION */}
      <main className="animate-fade-in" id="active-workspace-viewer">
        {activeWorkspace === 'app' ? (
          <NewsPulseApp
            currentUser={currentUser}
            onLogin={handleLogin}
            onLogout={handleLogout}
            bookmarks={bookmarks}
            onToggleBookmark={handleToggleBookmark}
            theme={theme}
            onToggleTheme={handleToggleTheme}
          />
        ) : (
          <NewsPulseDocs />
        )}
      </main>

    </div>
  );
}
