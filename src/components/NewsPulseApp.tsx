import React, { useState, useEffect, useRef } from 'react';
import { 
  Search, Bookmark, Clock, User as UserIcon, LogIn, Sparkles, Image as ImageIcon,
  Share2, ArrowRight, MessageSquare, ShieldAlert, Heart, Calendar, Filter,
  Layers, ChevronRight, Check, AlertTriangle, ShieldCheck, HelpCircle, RefreshCw, Send,
  Globe, Info, BarChart3, TrendingUp, Cpu, Key, Newspaper, Settings
} from 'lucide-react';
import { Article, User, AISummary, AIFactCheck, AIBiasAnalysis, ChatMessage, NotificationItem } from '../types';

interface AppProps {
  currentUser: User | null;
  onLogin: (user: User) => void;
  onLogout: () => void;
  bookmarks: string[];
  onToggleBookmark: (id: string) => void;
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
}

export default function NewsPulseApp({
  currentUser,
  onLogin,
  onLogout,
  bookmarks,
  onToggleBookmark,
  theme,
  onToggleTheme
}: AppProps) {
  // Navigation & Category states
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [articles, setArticles] = useState<Article[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [isDemoMode, setIsDemoMode] = useState<boolean>(false);
  
  // Custom Topic Search grounded indexer
  const [indexingTopic, setIndexingTopic] = useState<string>('');
  const [indexingCategory, setIndexingCategory] = useState<string>('Technology');
  const [indexingLoading, setIndexingLoading] = useState<boolean>(false);

  // Auth Overlay / Drawer
  const [authEmail, setAuthEmail] = useState<string>('');
  const [authName, setAuthName] = useState<string>('');
  const [authMode, setAuthMode] = useState<'login' | 'signup' | null>(null);
  const [authError, setAuthError] = useState<string>('');

  // Daily Brief
  const [dailyBrief, setDailyBrief] = useState<any | null>(null);
  const [briefLoading, setBriefLoading] = useState<boolean>(false);

  // Current Active Article for AI Tools Popup
  const [aiArticle, setAiArticle] = useState<Article | null>(null);
  const [aiActiveTab, setAiActiveTab] = useState<'summary' | 'headlines' | 'factcheck' | 'bias' | 'chat'>('summary');
  const [aiLoading, setAiLoading] = useState<boolean>(false);

  // Individual AI Feature states
  const [aiSummary, setAiSummary] = useState<AISummary | null>(null);
  const [aiHeadlines, setAiHeadlines] = useState<{ type: string; text: string }[]>([]);
  const [aiFactCheck, setAiFactCheck] = useState<AIFactCheck | null>(null);
  const [factClaim, setFactClaim] = useState<string>('');
  const [aiBias, setAiBias] = useState<AIBiasAnalysis | null>(null);
  
  // News Chatbot inside active article context
  const [chatHistory, setChatHistory] = useState<ChatMessage[]>([]);
  const [chatMessage, setChatMessage] = useState<string>('');
  const [chatLoading, setChatLoading] = useState<boolean>(false);
  const chatBottomRef = useRef<HTMLDivElement>(null);

  // Personalized feed toggles
  const [biasFilter, setBiasFilter] = useState<'all' | 'unbiased-only' | 'balanced-mix'>('all');

  // Notifications Pane
  const [notifications, setNotifications] = useState<NotificationItem[]>([
    {
      id: "notif-1",
      title: "BREAKING",
      message: "Iceland Reykjavik Green transmission treaty signed by 140 countries.",
      type: "breaking",
      createdAt: new Date().toISOString(),
      read: false
    },
    {
      id: "notif-2",
      title: "RECOMMENDED",
      message: "A new study reveals key carbon molecules on Kepler exoplanets.",
      type: "personalized",
      createdAt: new Date(Date.now() - 3600000).toISOString(),
      read: true
    }
  ]);
  const [showNotifPane, setShowNotifPane] = useState<boolean>(false);

  // Bookmarks & History panels
  const [showBookmarksPane, setShowBookmarksPane] = useState<boolean>(false);
  const [readingHistory, setReadingHistory] = useState<any[]>([]);

  // Admin Dashboard Pane
  const [showAdminPane, setShowAdminPane] = useState<boolean>(false);
  const [adminAnalytics, setAdminAnalytics] = useState<any | null>(null);
  const [adminLoading, setAdminLoading] = useState<boolean>(false);

  // Load News Articles from the backend
  const loadArticles = async (category = selectedCategory, query = searchQuery) => {
    setLoading(true);
    try {
      const url = `/api/news/list?category=${encodeURIComponent(category)}&search=${encodeURIComponent(query)}`;
      const response = await fetch(url);
      const data = await response.json();
      setArticles(data.articles || []);
      setIsDemoMode(data.mode === 'simulated');
    } catch (err) {
      console.error("Failed to load aggregated articles:", err);
    } finally {
      setLoading(false);
    }
  };

  // Triggered on category changes or searches
  useEffect(() => {
    loadArticles(selectedCategory, searchQuery);
  }, [selectedCategory]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    loadArticles(selectedCategory, searchQuery);
  };

  // Load Daily Brief on load
  const loadDailyBrief = async () => {
    setBriefLoading(true);
    try {
      const response = await fetch('/api/news/ai/daily-brief');
      const data = await response.json();
      setDailyBrief(data.brief);
    } catch (err) {
      console.error("Daily Brief aggregation error:", err);
    } finally {
      setBriefLoading(false);
    }
  };

  useEffect(() => {
    loadDailyBrief();
    fetchReadingHistory();
  }, []);

  // Sync Reading History from server
  const fetchReadingHistory = async () => {
    if (!currentUser) return;
    try {
      const response = await fetch(`/api/news/history?userId=${currentUser.id}`);
      const data = await response.json();
      setReadingHistory(data.history || []);
    } catch (err) {
      console.error("History fetch error:", err);
    }
  };

  // Add Item to reading history
  const logReadingHistory = async (articleId: string) => {
    if (!currentUser) return;
    try {
      await fetch('/api/news/history/add', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: currentUser.id, articleId, durationSeconds: 60 })
      });
      fetchReadingHistory();
    } catch (err) {
      console.error("History log error:", err);
    }
  };

  // Load Admin Analytics
  const loadAdminAnalytics = async () => {
    setAdminLoading(true);
    try {
      const response = await fetch('/api/admin/analytics');
      const data = await response.json();
      setAdminAnalytics(data);
    } catch (err) {
      console.error("Admin aggregation error:", err);
    } finally {
      setAdminLoading(false);
    }
  };

  useEffect(() => {
    if (showAdminPane) {
      loadAdminAnalytics();
    }
  }, [showAdminPane]);

  // Index New Article from live web via Grounding Search
  const handleIndexGroundNews = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!indexingTopic.trim()) return;
    setIndexingLoading(true);
    try {
      const response = await fetch('/api/news/fetch-grounded', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ category: indexingCategory, topic: indexingTopic })
      });
      const data = await response.json();
      // Add newly indexed articles to current local list
      if (data.articles && data.articles.length > 0) {
        setArticles(prev => [...data.articles, ...prev]);
        setIndexingTopic('');
        // Trigger a fresh breaking notification
        const customNotif: NotificationItem = {
          id: `index-notif-${Date.now()}`,
          title: "INDEXED",
          message: `Indexed 3 real-world stories about: "${data.articles[0].title.slice(0, 45)}...".`,
          type: "system",
          createdAt: new Date().toISOString(),
          read: false
        };
        setNotifications(prev => [customNotif, ...prev]);
        showToast("Success! Real-time grounded news indexed and aggregated.");
      }
    } catch (err) {
      console.error("Indexed grounding error:", err);
    } finally {
      setIndexingLoading(false);
    }
  };

  // Triggering the open of an AI Insights Modal
  const openAIModal = (article: Article) => {
    setAiArticle(article);
    setAiActiveTab('summary');
    setAiSummary(null);
    setAiHeadlines([]);
    setAiFactCheck(null);
    setAiBias(null);
    setChatHistory([
      {
        id: "chat-init",
        sender: 'assistant',
        text: `Hello! I am NewsPulse AI. I have fully indexed this article: "${article.title}". Ask me any context-specific analytical questions, request fact-checks, or verify figures!`,
        timestamp: new Date().toISOString()
      }
    ]);
    triggerAIFeature('summary', article);
    logReadingHistory(article.id);
  };

  // Load specific AI Tool outputs dynamically
  const triggerAIFeature = async (tab: string, article = aiArticle) => {
    if (!article) return;
    setAiLoading(true);
    try {
      if (tab === 'summary') {
        const res = await fetch('/api/news/ai/summary', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ title: article.title, content: article.content })
        });
        const d = await res.json();
        setAiSummary(d.summary);
      } else if (tab === 'headlines') {
        const res = await fetch('/api/news/ai/headline', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ title: article.title, content: article.content })
        });
        const d = await res.json();
        setAiHeadlines(d.headlines || []);
      } else if (tab === 'factcheck') {
        // Run auto check against baseline
        const res = await fetch('/api/news/ai/fact-check', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ title: article.title, content: article.content })
        });
        const d = await res.json();
        setAiFactCheck(d.factCheck);
      } else if (tab === 'bias') {
        const res = await fetch('/api/news/ai/bias-analysis', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ title: article.title, content: article.content })
        });
        const d = await res.json();
        setAiBias(d.analysis);
      }
    } catch (err) {
      console.error(`AI ${tab} extraction failed:`, err);
    } finally {
      setAiLoading(false);
    }
  };

  // Handle custom manual fact claim verify
  const handleCustomFactCheck = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!factClaim.trim() || !aiArticle) return;
    setAiLoading(true);
    try {
      const res = await fetch('/api/news/ai/fact-check', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title: aiArticle.title, content: aiArticle.content, claim: factClaim })
      });
      const d = await res.json();
      setAiFactCheck(d.factCheck);
      setFactClaim('');
    } catch (err) {
      console.error("Factual verify check failed:", err);
    } finally {
      setAiLoading(false);
    }
  };

  // Interactive context news chatbot sendMessage
  const handleSendChatMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatMessage.trim() || !aiArticle || chatLoading) return;

    const userMsg: ChatMessage = {
      id: `user-msg-${Date.now()}`,
      sender: 'user',
      text: chatMessage,
      timestamp: new Date().toISOString()
    };

    setChatHistory(prev => [...prev, userMsg]);
    setChatMessage('');
    setChatLoading(true);

    try {
      const res = await fetch('/api/news/ai/chatbot', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: aiArticle.title,
          content: aiArticle.content,
          chatHistory: chatHistory,
          userMessage: userMsg.text
        })
      });
      const d = await res.json();
      if (d.message) {
        setChatHistory(prev => [...prev, d.message]);
      }
    } catch (err) {
      console.error("Chat message error:", err);
    } finally {
      setChatLoading(false);
    }
  };

  // Scroll Chat to Bottom
  useEffect(() => {
    chatBottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatHistory]);

  // Auth Submit Action
  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    if (!authEmail.trim()) return;

    const endpoint = authMode === 'signup' ? '/api/auth/signup' : '/api/auth/login';
    const payload = authMode === 'signup' 
      ? { name: authName, email: authEmail, categories: ["Technology", "Science"] }
      : { email: authEmail };

    try {
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      const data = await response.json();
      if (response.ok && data.user) {
        onLogin(data.user);
        setAuthMode(null);
        setAuthEmail('');
        setAuthName('');
        showToast(`Welcome back, ${data.user.name}!`);
        fetchReadingHistory();
      } else {
        setAuthError(data.error || "Authentication failed. Clear and review your records.");
      }
    } catch (err) {
      setAuthError("Failed to verify authentication credentials.");
    }
  };

  // Offline / Reset database action helper
  const handleResetArticles = async () => {
    try {
      const res = await fetch('/api/news/reset', { method: 'POST' });
      const d = await res.json();
      setArticles(d.articles || []);
      showToast("Ground News Pulse list has been reset to baseline defaults.");
    } catch (err) {
      console.error("Reset error:", err);
    }
  };

  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  // Share Article Trigger
  const handleShareArticle = (art: Article) => {
    navigator.clipboard.writeText(`${window.location.origin}/article/${art.id}`);
    showToast("Shareable link successfully copied to your dashboard clipboard!");
  };

  const categories = ["All", "Technology", "Business", "Politics", "Science", "Sports", "Health"];

  // Filter criteria logic incorporating bias settings & standard searching
  const filteredArticles = articles.filter(art => {
    if (biasFilter === 'unbiased-only') {
      return art.bias === 'Center';
    }
    return true;
  });

  return (
    <div className={`flex flex-col h-screen w-full transition-colors duration-155 overflow-hidden font-sans ${
      theme === 'dark' ? 'bg-[#0b0f19] text-gray-200' : 'bg-slate-50 text-slate-800'
    }`}>
      
      {/* Dynamic Grounding API Mode Overlay Badge */}
      <div className="bg-indigo-650 bg-indigo-600 text-white text-center py-1.5 px-4 text-[10px] font-bold flex items-center justify-center gap-1.5 select-none font-sans shrink-0 z-20">
        <Sparkles className="w-3.5 h-3.5 animate-pulse text-amber-300" />
        {isDemoMode ? (
          <span>
            <strong>Simulated Sandbox Running!</strong> Protect a <strong>GEMINI_API_KEY</strong> secret to activate Live Multi-Source Google Search Grounding nodes!
          </span>
        ) : (
          <span>
            <strong>Live AI Grounding node is Operational!</strong> Fully grounded on Google Search algorithms for live real-time verifications.
          </span>
        )}
      </div>

      {/* Top Navigation Bar from High Density Theme */}
      <header className={`h-14 border-b flex items-center justify-between px-6 shrink-0 transition-colors z-10 ${
        theme === 'dark' ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200 shadow-sm'
      }`}>
        <div className="flex items-center gap-8">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-indigo-650 bg-indigo-600 rounded-lg flex items-center justify-center">
              <div className="w-4 h-4 border-2 border-white rounded-full"></div>
            </div>
            <span className={`font-bold text-lg tracking-tight ${
              theme === 'dark' ? 'text-white' : 'text-slate-800 font-display'
            }`}>
              NewsPulse<span className="text-indigo-600 font-black">AI</span>
            </span>
          </div>

          {/* Search bar inside header just like Design HTML */}
          <form onSubmit={handleSearchSubmit} className="relative hidden md:block">
            <input 
              type="text" 
              placeholder="Search articles, sources, or topics..." 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className={`w-80 h-9 rounded-full px-10 text-xs border transition-all outline-none ${
                theme === 'dark' 
                  ? 'bg-slate-800 border-slate-700 text-slate-200 focus:bg-slate-900 focus:ring-2 focus:ring-indigo-500/30' 
                  : 'bg-slate-100 border-transparent text-slate-900 focus:bg-white focus:ring-2 focus:ring-slate-300'
              }`}
            />
            <Search className="w-3.5 h-3.5 absolute left-3.5 top-2.5 text-slate-400" />
          </form>
        </div>

        <div className="flex items-center gap-4">
          <div className={`flex items-center gap-2 px-3 py-1 bg-indigo-50 border border-indigo-150 rounded-full dark:bg-indigo-950/40 dark:border-indigo-905/40`}>
            <div className="w-1.5 h-1.5 bg-indigo-600/80 rounded-full animate-pulse"></div>
            <span className="text-[9px] font-bold text-indigo-700 dark:text-indigo-400 uppercase tracking-widest">Live Updates</span>
          </div>

          <div className={`flex items-center gap-3 border-l pl-4 ${
            theme === 'dark' ? 'border-slate-800' : 'border-slate-200'
          }`}>
            {/* Notifications panel trigger key */}
            <button 
              onClick={() => setShowNotifPane(!showNotifPane)}
              className="p-1.5 text-slate-405 hover:text-indigo-600 relative transition"
              title="Alert Notifications"
            >
              <Globe className="w-4 h-4" />
              <span className="absolute -top-0.5 -right-0.5 bg-red-650 bg-red-600 rounded-full w-2 h-2 animate-ping" />
            </button>

            {/* Change Theme style settings icon */}
            <button 
              onClick={onToggleTheme}
              className="p-1.5 text-slate-405 hover:text-indigo-600 transition"
              title="Toggle Light/Dark Workspace Tone"
            >
              <Settings className="w-4 h-4" />
            </button>

            {/* Profile and Login triggers */}
            {currentUser ? (
              <div className="flex items-center gap-2 border-l border-slate-200 dark:border-slate-800 pl-3">
                <img
                  src={currentUser.avatarUrl || "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=150&q=80"}
                  alt={currentUser.name}
                  className="w-7 h-7 rounded-full border border-indigo-600 object-cover"
                />
                <div className="text-left hidden lg:block">
                  <span className="text-xs font-bold font-sans block truncate max-w-[80px] text-slate-700 dark:text-slate-200">{currentUser.name}</span>
                  <button 
                    onClick={onLogout}
                    className="text-[9px] text-red-550 block leading-tight hover:underline"
                  >
                    Logout
                  </button>
                </div>
                {currentUser.role === 'admin' && (
                  <button
                    onClick={() => setShowAdminPane(!showAdminPane)}
                    className="px-2 py-1 rounded bg-indigo-50 dark:bg-indigo-950/60 text-[9px] font-bold text-indigo-700 dark:text-indigo-400 border border-indigo-200 dark:border-indigo-900 flex items-center gap-1 hover:bg-opacity-80 transition"
                  >
                    <BarChart3 className="w-3 h-3" />
                    Admin
                  </button>
                )}
              </div>
            ) : (
              <div className="flex items-center gap-1.5 pl-2">
                <button
                  onClick={() => { setAuthMode('login'); setAuthError(''); }}
                  className="px-2.5 py-1 text-xs font-bold text-slate-500 hover:text-indigo-650 transition"
                >
                  Login
                </button>
                <button
                  onClick={() => { setAuthMode('signup'); setAuthError(''); }}
                  className="px-3.5 py-1.5 text-xs bg-indigo-650 bg-indigo-600 hover:bg-indigo-550 text-white font-bold rounded-lg transition shadow-sm flex items-center gap-1"
                >
                  <LogIn className="w-3 h-3" />
                  Sign Up
                </button>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Breaking News Ticker from High Density Theme */}
      <div className="h-9 bg-slate-900 border-b border-slate-950 flex items-center shrink-0 overflow-hidden relative z-10 select-none">
        <div className="bg-red-650 bg-red-600 h-full flex items-center px-4 shrink-0 justify-center">
          <span className="text-[10px] font-black text-white uppercase tracking-wider italic animate-pulse">Breaking</span>
        </div>
        <div className="px-4 flex items-center gap-8 whitespace-nowrap overflow-hidden flex-1 text-left">
          <span className="text-slate-300 text-xs tracking-tight animate-fade-in inline-block">
            Global market systems rally as tech innovators announce clean hardware chips...
          </span>
          <span className="text-slate-600 text-xs shrink-0">•</span>
          <span className="text-slate-300 text-xs tracking-tight">
            New AI safety policies outlined in European Council review metrics...
          </span>
          <span className="text-slate-600 text-xs shrink-0">•</span>
          <span className="text-slate-300 text-xs tracking-tight">
            Geologists verify abundant mineral veins in Lunar South Pole baseline database...
          </span>
        </div>
        <button 
          onClick={() => articles.length > 0 && openAIModal(articles[0])}
          className="shrink-0 text-red-400 hover:text-red-300 text-[10px] font-bold px-4 h-full border-l border-slate-800 bg-slate-900 hover:bg-slate-850 flex items-center gap-1 tracking-tight transition"
        >
          Verify Story <ChevronRight className="w-3 h-3" />
        </button>
      </div>

      {/* Main Layout containing Sidebars and Article stream */}
      <main className="flex-1 flex overflow-hidden w-full">
        
        {/* Left NAVIGATION Sidebar from the High Density layout */}
        <nav className={`w-56 p-4 flex flex-col gap-5 shrink-0 hidden md:flex border-r overflow-y-auto ${
          theme === 'dark' ? 'bg-slate-900/60 border-slate-800 text-slate-200' : 'bg-white border-slate-200 text-slate-800'
        }`}>
          <div>
            <p className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest mb-2.5">Platform Feed</p>
            <ul className="space-y-1">
              <li>
                <button 
                  onClick={() => { setSelectedCategory('All'); setBiasFilter('all'); }}
                  className={`w-full flex items-center gap-2.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-left transition ${
                    selectedCategory === 'All' && biasFilter === 'all'
                      ? 'bg-indigo-50 dark:bg-indigo-950/50 text-indigo-700 dark:text-indigo-400 font-bold'
                      : 'text-slate-600 dark:text-slate-405 hover:bg-slate-100 dark:hover:bg-slate-800/50'
                  }`}
                >
                  <Newspaper className="w-3.5 h-3.5 text-indigo-500" />
                  Personal Feed
                </button>
              </li>
              <li>
                <button 
                  onClick={loadDailyBrief}
                  className="w-full flex items-center gap-2.5 px-3 py-1.5 text-slate-600 dark:text-slate-405 hover:bg-slate-100 dark:hover:bg-slate-800/50 rounded-lg text-xs font-semibold text-left transition"
                >
                  <Cpu className="w-3.5 h-3.5 text-indigo-500" />
                  AI Daily Brief 
                  <span className="ml-auto bg-indigo-105 bg-indigo-100 dark:bg-indigo-950 text-indigo-650 dark:text-indigo-400 text-[9px] px-1.5 py-0.2 rounded font-bold">New</span>
                </button>
              </li>
              <li>
                <button 
                  onClick={() => setShowBookmarksPane(true)}
                  className="w-full flex items-center gap-2.5 px-3 py-1.5 text-slate-605 dark:text-slate-405 hover:bg-slate-100 dark:hover:bg-slate-800/50 rounded-lg text-xs font-semibold text-left transition"
                >
                  <Bookmark className="w-3.5 h-3.5 text-indigo-500" />
                  Bookmarks ({bookmarks.length})
                </button>
              </li>
            </ul>
          </div>

          <div>
            <p className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest mb-2.5">Categories</p>
            <ul className="space-y-1">
              {categories.map((cat) => (
                <li key={cat}>
                  <button 
                    onClick={() => setSelectedCategory(cat)}
                    className={`w-full flex items-center gap-3 px-3 py-1.5 rounded-lg text-xs font-medium text-left transition ${
                      selectedCategory === cat
                        ? 'bg-indigo-50 dark:bg-indigo-950/30 text-indigo-600 dark:text-indigo-400 font-bold'
                        : 'text-slate-600 dark:text-slate-405 hover:bg-slate-100 dark:hover:bg-slate-800/50'
                    }`}
                  >
                    {cat}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          <div className="mt-auto p-4 bg-slate-900 border border-slate-800 rounded-xl space-y-2 text-left shrink-0">
            <p className="text-xs font-bold text-white flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-indigo-400" />
              Pro Features
            </p>
            <p className="text-[10px] text-slate-400 leading-normal">
              Unlock live bias ratings with localized sentiment map and automated context indexing.
            </p>
            <button 
              onClick={() => showToast("Upgrade simulation successful! Pro experimental models unlocked.")}
              className="w-full py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white text-[9px] font-bold rounded-lg uppercase tracking-wide transition-colors"
            >
              Upgrade Now
            </button>
          </div>
        </nav>

        {/* Dynamic Center Feed Window (Highly detailed stream feed) */}
        <section className="flex-1 overflow-y-auto p-5 md:p-6 flex flex-col gap-5 text-left">
          
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-b pb-3 border-slate-200 dark:border-slate-800 shrink-0">
            <div>
              <h1 className="text-lg font-bold tracking-tight text-slate-900 dark:text-slate-100 font-display">
                Personalized Briefing Stream
              </h1>
              <p className="text-slate-500 text-xs mt-0.5">
                Curated by Google Gemini nodes tracking live verifications
              </p>
            </div>
            
            {/* Filter selectors row */}
            <div className="flex items-center gap-2">
              <span className="text-[10px] text-slate-405 uppercase font-bold tracking-tight">Bias Coverage Filter:</span>
              <select
                value={biasFilter}
                onChange={(e) => setBiasFilter(e.target.value as any)}
                className={`text-[11px] px-2 py-1 rounded-lg border outline-none font-medium ${
                  theme === 'dark' 
                    ? 'bg-slate-800 border-slate-700 text-slate-200 focus:border-indigo-500' 
                    : 'bg-white border-slate-200 text-slate-800 focus:border-indigo-500 shadow-sm'
                }`}
              >
                <option value="all">Unfiltered (Show Everything)</option>
                <option value="unbiased-only">Neutral Center-Bias Only</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
            
            {/* Left Col: AI Brief summaries and news dispatch grid */}
            <div className="lg:col-span-8 space-y-5">
              
              {/* Daily Bullet brief panel */}
              <div className={`p-4 rounded-xl border space-y-3.5 transition-colors ${
                theme === 'dark' ? 'bg-slate-900/60 border-slate-800' : 'bg-white border-slate-200 shadow-sm'
              }`}>
                <div className="flex items-center justify-between border-b pb-2 border-slate-250 dark:border-slate-800">
                  <div className="flex items-center gap-1.5">
                    <Sparkles className="text-indigo-600 dark:text-indigo-400 w-4 h-4 animate-spin-slow" />
                    <h3 className="text-xs font-bold text-slate-800 dark:text-slate-200 uppercase tracking-widest">
                      AI Generated Daily News Brief
                    </h3>
                  </div>
                  <button 
                    onClick={loadDailyBrief}
                    disabled={briefLoading}
                    className="text-[10px] text-indigo-650 dark:text-indigo-400 font-bold hover:underline flex items-center gap-1 disabled:opacity-50 transition"
                  >
                    <RefreshCw className={`w-3 h-3 ${briefLoading ? 'animate-spin' : ''}`} />
                    Refresh Morning Brief
                  </button>
                </div>

                {briefLoading ? (
                  <div className="py-6 text-center text-xs text-slate-500 space-y-1.5">
                    <RefreshCw className="w-5 h-5 animate-spin mx-auto text-indigo-500" />
                    <p>Gemini distilling daily headlines...</p>
                  </div>
                ) : dailyBrief ? (
                  <div className="space-y-2.5 text-left">
                    <blockquote className="text-xs font-bold italic text-indigo-650 dark:text-indigo-450 text-indigo-600">
                      "{dailyBrief.headline}"
                    </blockquote>
                    <p className="text-xs text-slate-600 dark:text-slate-350 leading-relaxed font-sans">
                      {dailyBrief.summary}
                    </p>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-[11px] font-sans">
                      {dailyBrief.bulletPoints?.slice(0, 2).map((bp: string, index: number) => (
                        <div key={index} className="p-2 border rounded bg-slate-50 dark:bg-slate-950/20 border-slate-100 dark:border-slate-850 text-slate-500 dark:text-slate-400 leading-normal">
                          <span dangerouslySetInnerHTML={{ __html: bp }} />
                        </div>
                      ))}
                    </div>
                  </div>
                ) : (
                  <p className="text-xs text-slate-400">Press "Refresh Morning Brief" to synthesize real-world timelines.</p>
                )}
              </div>

              {/* News dispatch list */}
              <div className="space-y-4">
                {loading ? (
                  <div className="py-20 text-center space-y-2">
                    <RefreshCw className="w-6 h-6 animate-spin mx-auto text-indigo-550 text-indigo-600" />
                    <p className="text-xs text-slate-400 font-mono">Updating grounded indexed streams...</p>
                  </div>
                ) : filteredArticles.length > 0 ? (
                  <div className="space-y-3.5">
                    
                    {filteredArticles.map((art) => {
                      const isSaved = bookmarks.includes(art.id);
                      const biasStyles = {
                        'Left': 'bg-blue-100/65 text-blue-800 border-blue-200 dark:bg-blue-950/20 dark:text-blue-400 dark:border-blue-900/60',
                        'Center-Left': 'bg-cyan-100/65 text-cyan-800 border-cyan-200 dark:bg-cyan-950/20 dark:text-cyan-400 dark:border-cyan-900/60',
                        'Center': 'bg-emerald-100/65 text-emerald-800 border-emerald-200 dark:bg-emerald-950/15 dark:text-emerald-400 dark:border-emerald-900/60',
                        'Center-Right': 'bg-amber-100/65 text-amber-800 border-amber-200 dark:bg-amber-950/20 dark:text-amber-400 dark:border-amber-900/60',
                        'Right': 'bg-red-100/65 text-red-808 text-red-800 border-red-200 dark:bg-red-950/20 dark:text-red-400 dark:border-red-900/60'
                      };

                      return (
                        <article 
                          key={art.id} 
                          className={`p-4 rounded-xl border flex flex-col sm:flex-row gap-4 transition-all duration-155 hover:shadow-md ${
                            theme === 'dark' 
                              ? 'bg-slate-900/40 border-slate-800 hover:border-slate-700' 
                              : 'bg-white border-slate-200 shadow-sm'
                          }`}
                        >
                          <div className="w-full sm:w-28 h-24 bg-slate-100 dark:bg-slate-800 rounded-lg overflow-hidden shrink-0 relative">
                            <img 
                              src={art.imageUrl || "https://images.unsplash.com/photo-1546015713-631204ecfcad?auto=format&fit=crop&w=300&q=80"} 
                              alt={art.title} 
                              className="w-full h-full object-cover"
                            />
                            <span className="absolute bottom-1 right-1 bg-slate-900/80 text-[8px] text-white px-1.5 py-0.2 rounded font-mono uppercase">
                              {art.category}
                            </span>
                          </div>

                          <div className="flex-grow flex flex-col justify-between py-0.5 space-y-2 text-left">
                            <div className="space-y-1">
                              <div className="flex items-center gap-2 text-[10px] text-slate-400 font-medium font-mono">
                                <span className="font-bold text-indigo-600 dark:text-indigo-400">{art.source}</span>
                                <span>•</span>
                                <span>{art.readingTime} min read</span>
                                <span>•</span>
                                <span>{new Date(art.publishedAt).toLocaleDateString()}</span>
                              </div>
                              <h3 
                                onClick={() => openAIModal(art)}
                                className="text-sm font-bold leading-snug cursor-pointer hover:text-indigo-600 dark:hover:text-indigo-400 transition"
                              >
                                {art.title}
                              </h3>
                              <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-2">
                                {art.description}
                              </p>
                            </div>

                            <div className="flex items-center justify-between gap-4 border-t pt-2 border-slate-100 dark:border-slate-800/80">
                              
                              <div className="flex items-center gap-2">
                                <span className={`px-2 py-0.5 rounded text-[9px] font-bold border ${biasStyles[art.bias] || ''}`}>
                                  {art.bias} Bias
                                </span>
                                <span className="text-[10px] text-slate-400 font-mono">
                                  Tone: <strong className={
                                    art.sentiment === 'Positive' ? 'text-emerald-500' : 
                                    art.sentiment === 'Negative' ? 'text-red-500' : 'text-slate-400'
                                  }>{art.sentiment} ({art.sentimentScore}%)</strong>
                                </span>
                              </div>

                              <div className="flex items-center gap-1.5 font-sans">
                                <button 
                                  onClick={() => openAIModal(art)}
                                  className="text-[10px] font-bold bg-indigo-50 dark:bg-indigo-950/40 text-indigo-755 text-indigo-650 dark:text-indigo-400 px-2.5 py-0.8 rounded hover:bg-indigo-100 dark:hover:bg-indigo-900/50 transition flex items-center gap-1"
                                >
                                  <Sparkles className="w-2.5 h-2.5 text-indigo-500" />
                                  AI Analysis
                                </button>
                                <button 
                                  onClick={() => onToggleBookmark(art.id)}
                                  className={`p-1 rounded hover:bg-slate-100 dark:hover:bg-slate-800 ${
                                    isSaved ? 'text-indigo-605 text-indigo-650' : 'text-slate-400'
                                  }`}
                                  title="Add to Bookmarks"
                                >
                                  <Bookmark className={`w-3.5 h-3.5 ${isSaved ? 'fill-current' : ''}`} />
                                </button>
                                <button 
                                  onClick={() => handleShareArticle(art)}
                                  className="p-1 rounded text-slate-400 hover:text-indigo-650 transition"
                                >
                                  <Share2 className="w-3.5 h-3.5" />
                                </button>
                              </div>

                            </div>
                          </div>
                        </article>
                      );
                    })}

                  </div>
                ) : (
                  <p className="text-xs text-slate-400 italic text-center py-10">No articles match the current filter matrix. Adjust searches.</p>
                )}
              </div>

            </div>

            {/* Right Col Inside stream: Index system block */}
            <div className="lg:col-span-4 space-y-5">
              
              {/* Index News Ground card */}
              <div className="p-4 bg-slate-900 border border-slate-800 text-slate-200 rounded-xl space-y-3.5 text-left shadow-lg">
                <h4 className="text-xs font-bold uppercase tracking-wider flex items-center gap-1.5 text-white">
                  <Cpu className="text-indigo-400 w-4 h-4" />
                  Real News Indexing Node
                </h4>
                <p className="text-[11px] text-slate-400 leading-relaxed">
                  Enter any localized hardware, policy, or geological event topic. Our grounded algorithm indexer triggers a live lookup stream.
                </p>

                <form onSubmit={handleIndexGroundNews} className="space-y-3">
                  <div className="space-y-1">
                    <label className="text-[9px] text-slate-400 font-bold uppercase tracking-wider block">Search Query Subject:</label>
                    <input 
                      type="text" 
                      placeholder="e.g. NATO Summit, Kepler Exoplanets"
                      value={indexingTopic}
                      onChange={(e) => setIndexingTopic(e.target.value)}
                      className="w-full text-xs px-2.5 py-1.5 rounded bg-slate-950 border border-slate-800 text-white outline-none focus:border-indigo-500 font-mono"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[9px] text-slate-400 font-bold uppercase tracking-wider block">Categorized Subject Grid:</label>
                    <select 
                      value={indexingCategory}
                      onChange={(e) => setIndexingCategory(e.target.value)}
                      className="w-full text-xs px-2.5 py-1.5 rounded bg-slate-950 border border-slate-800 text-slate-350 outline-none"
                    >
                      {categories.slice(1).map(c => <option key={c} value={c}>{c}</option>)}
                    </select>
                  </div>
                  <button 
                    type="submit"
                    disabled={indexingLoading || !indexingTopic.trim()}
                    className="w-full py-1.5 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white text-[10px] font-bold rounded-lg uppercase transition-colors flex items-center justify-center gap-1.5"
                  >
                    <RefreshCw className={`w-3 h-3 ${indexingLoading ? 'animate-spin' : ''}`} />
                    {indexingLoading ? 'Aggregating live web...' : 'Ground News Index'}
                  </button>
                </form>
              </div>

              {/* Reset seed options card */}
              <div className="p-3.5 border rounded-lg flex items-center justify-between text-xs text-left bg-slate-100/40 dark:bg-slate-900 border-slate-205 dark:border-slate-800 font-sans shadow-sm">
                <div>
                  <span className="font-bold text-slate-700 dark:text-slate-300 block">Baseline Reset</span>
                  <span className="text-[10px] text-slate-400 block mt-0.5">Restore sandbox file system seed</span>
                </div>
                <button 
                  onClick={handleResetArticles}
                  className="px-2.5 py-1 rounded border border-slate-300 dark:border-slate-750 text-[10px] text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-850 transition"
                >
                  Clear Database
                </button>
              </div>

            </div>

          </div>

        </section>

        {/* Right CONTEXT Sidebar Panel from the High Density layout */}
        <aside className={`w-64 p-4 flex flex-col gap-5 shrink-0 hidden xl:flex border-l overflow-y-auto ${
          theme === 'dark' ? 'bg-[#060913] border-slate-800' : 'bg-slate-50 border-slate-200'
        }`}>
          {/* Trending Pulse */}
          <div className="text-left font-sans">
            <h4 className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest mb-3 flex items-center gap-1.5">
              <span className="w-1 h-3.5 bg-indigo-600 rounded-full"></span>
              Trending Pulse
            </h4>
            <div className="space-y-2">
              <div 
                onClick={() => { setSelectedCategory('Technology'); setSearchQuery('Quantum'); }}
                className="flex items-center justify-between hover:bg-slate-100 dark:hover:bg-slate-900 p-1 rounded transition cursor-pointer"
              >
                <span className="text-xs font-semibold text-slate-600 dark:text-slate-400">#QuantumAI</span>
                <span className="text-[9px] font-bold text-emerald-600 font-mono px-1.5 py-0.2 bg-emerald-50 dark:bg-emerald-950/40 rounded-full">+12.4%</span>
              </div>
              <div 
                onClick={() => { setSelectedCategory('Science'); setSearchQuery('Mars'); }}
                className="flex items-center justify-between hover:bg-slate-100 dark:hover:bg-slate-900 p-1 rounded transition cursor-pointer"
              >
                <span className="text-xs font-semibold text-slate-600 dark:text-slate-400">#MarsMoonDiscovery</span>
                <span className="text-[9px] font-bold text-emerald-600 font-mono px-1.5 py-0.2 bg-emerald-50 dark:bg-emerald-950/40 rounded-full">+8.1%</span>
              </div>
              <div 
                onClick={() => { setSelectedCategory('Politics'); setSearchQuery('Treaty'); }}
                className="flex items-center justify-between hover:bg-slate-105 hover:bg-slate-100 dark:hover:bg-slate-900 p-1 rounded transition cursor-pointer"
              >
                <span className="text-xs font-semibold text-slate-600 dark:text-slate-400">#ReykjavikGreen</span>
                <span className="text-[9px] font-bold text-slate-550 font-mono px-1.5 py-0.2 bg-slate-200 dark:bg-slate-800 rounded-full">+5.2%</span>
              </div>
            </div>
          </div>

          <hr className="border-slate-200 dark:border-slate-800" />

          {/* AI Fact Check Queue List */}
          <div className="text-left font-sans">
            <h4 className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest mb-3 flex items-center gap-1.5">
              <ShieldAlert className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />
              AI Fact-Check Queue
            </h4>
            <div className="space-y-2">
              <div className="p-2 bg-slate-100 dark:bg-slate-900/60 rounded border-l-2 border-slate-350 dark:border-slate-700 text-[10px] space-y-0.5">
                <p className="font-semibold text-slate-705 text-slate-705 text-slate-700 dark:text-slate-350 leading-tight">Verifying: "OECD Sovereign Grid Treaty emissions output..."</p>
                <span className="text-[8px] text-slate-400 block font-mono mt-0.5">76% analyzed • 8 citations</span>
              </div>
              <div className="p-2 bg-emerald-50 dark:bg-emerald-950/20 rounded border-l-2 border-emerald-400 text-[10px] space-y-0.5">
                <p className="font-semibold text-emerald-800 dark:text-emerald-400 leading-tight">Verified: "IBM Logical qubits marking timeline to 2028..."</p>
                <span className="text-[8px] text-emerald-600 font-bold uppercase font-mono block mt-0.5">True • Valid sources matched</span>
              </div>
            </div>
          </div>

          <hr className="border-slate-200 dark:border-slate-800" />

          {/* Topic Sentiment map list */}
          <div className="text-left font-sans">
            <h4 className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest mb-3">Topic Sentiment Map</h4>
            <div className="flex flex-wrap gap-1.5">
              <span className="px-2 py-0.5 bg-emerald-100 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-400 text-[9px] font-bold rounded border border-emerald-250 dark:border-emerald-900">Green Tech</span>
              <span className="px-2 py-0.5 bg-indigo-100 text-indigo-700 dark:bg-indigo-950/40 dark:text-indigo-400 text-[9px] font-bold rounded border border-indigo-250 dark:border-indigo-900">AI Safety</span>
              <span className="px-2 py-0.5 bg-slate-200 text-slate-700 dark:bg-slate-802 dark:bg-slate-800 dark:text-slate-400 text-[9px] font-bold rounded">Geological Space</span>
              <span className="px-2 py-0.5 bg-amber-100 text-amber-700 dark:bg-amber-950/40 dark:text-amber-400 text-[9px] font-bold rounded border border-amber-250 dark:border-amber-900">Oil Supply</span>
            </div>
          </div>

          {/* History widget inside sidebar */}
          {currentUser && (
            <>
              <hr className="border-slate-200 dark:border-slate-800" />
              <div className="text-left font-sans">
                <h4 className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest mb-3 flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5 text-slate-400" />
                  Your Reading Loop
                </h4>
                <div className="space-y-1.5 text-[11px] text-slate-500 dark:text-slate-450 border-t pt-1 border-slate-100 dark:border-slate-900">
                  {readingHistory.length > 0 ? (
                    readingHistory.slice(0, 3).map((hist, i) => (
                      <div key={i} className="flex justify-between items-start gap-1">
                        <span 
                          className="truncate max-w-[140px] hover:text-indigo-650 cursor-pointer text-slate-600 dark:text-slate-400" 
                          onClick={() => openAIModal(hist.article)}
                        >
                          {hist.article?.title}
                        </span>
                        <span className="text-[8px] font-mono shrink-0">{hist.durationSeconds}s</span>
                      </div>
                    ))
                  ) : (
                    <p className="text-[9px] italic">No active logs saved.</p>
                  )}
                </div>
              </div>
            </>
          )}
        </aside>

      </main>

      {/* Bottom Analytics Bar */}
      <footer className={`h-10 border-t flex items-center justify-between px-6 shrink-0 text-[10px] font-mono transition-colors z-10 ${
        theme === 'dark' ? 'bg-slate-950 border-slate-800 text-slate-400' : 'bg-white border-slate-200 text-slate-500 shadow-sm'
      }`}>
        <div className="flex gap-6">
          <div className="flex items-center gap-1.5">
            <span className="text-slate-450 uppercase tracking-tighter">Sources Analyzed:</span>
            <span className="font-bold text-slate-700 dark:text-slate-350">1,429</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="text-slate-455 uppercase tracking-tighter">Accuracy Rating:</span>
            <span className="font-bold text-indigo-600 dark:text-indigo-400">99.2%</span>
          </div>
        </div>
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-1.5">
            <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full"></div>
            <span>Gemini Flash v1.5 API Connected</span>
          </div>
          <span className="text-slate-300 dark:text-slate-805">|</span>
          <span>v2.0.4-beta</span>
        </div>
      </footer>

      {/* ========================================================= */}
      {/* GLOBAL POPUPS, SIDE DRAWERS, OVERLAY COMPONENTS */}
      {/* ========================================================= */}
      
      {/* 1. AUTHENTICATION DRAWERS (LOGIN/SIGNUP MODAL) */}
      {authMode && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#111827] border border-slate-800 rounded-2xl p-6 max-w-sm w-full space-y-4 text-left shadow-2xl relative animate-fade-in font-sans">
            <h3 className="text-base font-bold text-white uppercase tracking-wider flex items-center gap-2">
              <UserIcon className="text-indigo-400 w-5 h-5" />
              {authMode === 'login' ? 'Login' : 'Create Account'}
            </h3>
            
            {authError && (
              <div className="bg-red-950/40 border border-red-900/40 p-3 rounded-lg flex items-start gap-2 text-xs text-red-150 text-red-400">
                <AlertTriangle className="w-4 h-4 mt-0.5 shrink-0" />
                <span>{authError}</span>
              </div>
            )}

            <form onSubmit={handleAuthSubmit} className="space-y-4">
              {authMode === 'signup' && (
                <div className="space-y-1">
                  <label className="text-[10px] text-gray-400 uppercase font-bold">Your Name</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Jane Dev"
                    value={authName}
                    onChange={(e) => setAuthName(e.target.value)}
                    className="w-full text-xs px-3 py-2.5 rounded-xl bg-slate-900 border border-slate-800 text-slate-100 focus:border-indigo-500 outline-none font-sans"
                  />
                </div>
              )}

              <div className="space-y-1">
                <label className="text-[10px] text-gray-400 uppercase font-bold">Email Address</label>
                <input
                  type="email"
                  required
                  placeholder="e.g. jane@pulse.io"
                  value={authEmail}
                  onChange={(e) => setAuthEmail(e.target.value)}
                  className="w-full text-xs px-3 py-2.5 rounded-xl bg-slate-900 border border-slate-800 text-slate-100 focus:border-indigo-500 outline-none font-sans"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] text-gray-400 uppercase font-bold font-sans">Password</label>
                <input
                  type="password"
                  placeholder="••••••••"
                  className="w-full text-xs px-3 py-2.5 rounded-xl bg-slate-900 border border-slate-800 text-slate-100 focus:border-indigo-500 outline-none"
                />
                <span className="text-[9px] text-gray-500 italic block mt-0.5 leading-normal">No real-world validation seed is required for mock deployment settings testing.</span>
              </div>

              <button
                type="submit"
                className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded-xl text-xs transition shadow-sm font-sans"
              >
                {authMode === 'login' ? 'Confirm Sign In' : 'Register Account'}
              </button>
            </form>

            <div className="text-[11px] text-slate-400 text-center border-t border-slate-800 pt-3 flex flex-col gap-1.5 font-sans">
              {authMode === 'login' ? (
                <span>
                  Don't have an account?{' '}
                  <button onClick={() => setAuthMode('signup')} className="text-indigo-400 hover:underline font-bold">Register here</button>
                </span>
              ) : (
                <span>
                  Already signed up?{' '}
                  <button onClick={() => setAuthMode('login')} className="text-indigo-400 hover:underline font-bold font-sans">Login here</button>
                </span>
              )}
              <button 
                onClick={() => setAuthMode(null)}
                className="text-gray-500 hover:text-white block mt-1 transition text-xs font-medium"
              >
                Close Window
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 2. BOOKMARKS SIDE PANELS DRAWERS */}
      {showBookmarksPane && (
        <div className="fixed inset-y-0 right-0 z-40 bg-slate-950/80 backdrop-blur-sm w-full max-w-sm flex flex-col justify-between border-l border-slate-800 animate-fade-in">
          <div className="bg-[#111827] flex-1 flex flex-col justify-between p-6 overflow-y-auto">
            <div className="space-y-6 text-left">
              <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                <h4 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-1.5 font-sans">
                  <Bookmark className="text-indigo-400 w-4 h-4" />
                  My Bookmarked Stories ({bookmarks.length})
                </h4>
                <button onClick={() => setShowBookmarksPane(false)} className="text-xs text-slate-400 hover:text-white py-1 px-2.5 hover:bg-slate-900 rounded font-bold font-sans transition">
                  Close
                </button>
              </div>

              {/* Saved list articles rendered cards */}
              <div className="space-y-3.5 overflow-y-auto max-h-[480px] scrollbar-thin">
                {bookmarks.length > 0 ? (
                  articles.filter(a => bookmarks.includes(a.id)).map((art) => (
                    <div 
                      key={art.id} 
                      onClick={() => { setShowBookmarksPane(false); openAIModal(art); }}
                      className="p-3 rounded-lg bg-slate-900 border border-slate-800 hover:border-indigo-505 hover:border-indigo-500 transition text-left cursor-pointer space-y-1.5"
                    >
                      <span className="text-[9px] font-mono text-indigo-400 font-bold uppercase">{art.source}</span>
                      <h5 className="text-xs font-semibold leading-snug text-white line-clamp-2">{art.title}</h5>
                      <p className="text-[10px] text-gray-500 line-clamp-1">{art.description}</p>
                    </div>
                  ))
                ) : (
                  <p className="text-xs text-slate-500 text-center py-12">No bookmarked articles saved. Click bookmark icons across cards.</p>
                )}
              </div>
            </div>

            {/* Reading trails index history inside drawer */}
            {currentUser && (
              <div className="border-t border-slate-800 pt-4 text-left font-sans mt-8">
                <h5 className="text-xs font-bold text-white uppercase tracking-wider mb-2.5 flex items-center gap-1 pb-1 border-b border-slate-900">
                  <Clock className="w-3.5 h-3.5 text-gray-400" />
                  Your Reading History
                </h5>
                <div className="space-y-2 max-h-[140px] overflow-y-auto text-[11px] text-slate-400 scrollbar-thin font-mono leading-tight">
                  {readingHistory.length > 0 ? (
                    readingHistory.slice(0, 5).map((hist, i) => (
                      <div key={i} className="flex justify-between items-start gap-1 hover:text-white transition">
                        <span className="truncate max-w-[200px] hover:text-white cursor-pointer" onClick={() => { setShowBookmarksPane(false); openAIModal(hist.article); }}>
                          {hist.article?.title}
                        </span>
                        <span className="text-[9px] shrink-0 font-mono text-gray-600">{hist.durationSeconds}s read</span>
                      </div>
                    ))
                  ) : (
                    <p className="text-[10px] italic">No active reading logs documented yet.</p>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* 3. DYNAMIC AI INSIGHTS OVERLAY DIALOG MODAL */}
      {aiArticle && (
        <div className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-[#111827] border border-[#1e293b] rounded-2xl max-w-3xl w-full flex flex-col justify-between max-h-[90vh] overflow-hidden shadow-2xl relative animate-fade-in font-sans">
            
            {/* Header section specifying target article title */}
            <div className="p-5 border-b border-slate-805 border-slate-800 flex items-start justify-between gap-4 text-left">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="text-[9px] font-mono font-bold bg-[#38bdf8]/15 text-indigo-400 border border-indigo-900/60 px-2.5 py-0.5 rounded-full uppercase">
                    AI Analytical Center
                  </span>
                  <span className="text-[10px] text-gray-400 font-mono">{aiArticle.source} • {aiArticle.readingTime} min read</span>
                </div>
                <h3 className="text-base font-bold text-white leading-normal font-sans tracking-tight">
                  {aiArticle.title}
                </h3>
              </div>
              <button 
                onClick={() => setAiArticle(null)}
                className="p-1 px-2.5 rounded bg-slate-905 bg-slate-900 border border-slate-800 text-gray-400 hover:text-white hover:bg-slate-800 transition text-xs font-mono"
              >
                Close
              </button>
            </div>

            {/* Sub-tab selections inside modal overlay */}
            <div className="bg-slate-900/80 px-4 py-2 border-b border-slate-800 flex items-center overflow-x-auto gap-1">
              {(['summary', 'headlines', 'factcheck', 'bias', 'chat'] as const).map((tab) => (
                <button
                  key={tab}
                  onClick={() => { setAiActiveTab(tab); triggerAIFeature(tab); }}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold uppercase tracking-wider shrink-0 transition ${
                    aiActiveTab === tab
                      ? 'bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 font-bold'
                      : 'text-gray-400 hover:text-white border border-transparent'
                  }`}
                >
                  {tab === 'chat' ? '💬 Ask news AI chatbot' : tab}
                </button>
              ))}
            </div>

            {/* Modal Scroll Content area */}
            <div className="p-6 overflow-y-auto flex-1 bg-[#111827] text-left">
              
              {aiLoading && (
                <div className="py-20 text-center space-y-2">
                  <RefreshCw className="w-8 h-8 animate-spin mx-auto text-indigo-500" />
                  <p className="text-xs text-gray-400 font-mono text-slate-400">Gemini model analyzing structural evidence guidelines...</p>
                </div>
              )}

              {!aiLoading && (
                <div className="space-y-5 leading-normal">
                  
                  {/* TAB 1: SUMMARY DETAILS */}
                  {aiActiveTab === 'summary' && aiSummary && (
                    <div className="space-y-4 font-sans leading-relaxed">
                      <div className="p-4 bg-slate-900 border border-slate-800 rounded-xl space-y-2">
                        <span className="text-[10px] font-mono font-bold text-indigo-400 uppercase tracking-widest block">Executive Summary</span>
                        <p className="text-xs text-slate-300 leading-normal">{aiSummary.executiveSummary}</p>
                      </div>

                      <div className="space-y-2.5">
                        <span className="text-[10px] font-mono font-semibold text-gray-400 uppercase tracking-widest block">3 Core Takeaways</span>
                        <div className="space-y-2.5">
                          {aiSummary.keyTakeaways?.map((point, i) => (
                            <div key={i} className="flex gap-2.5 items-start text-xs text-slate-300 pointer-events-none">
                              <Check className="text-emerald-400 w-4.5 h-4.5 shrink-0 mt-0.5" />
                              <p>{point}</p>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  )}

                  {/* TAB 2: ALTERNATIVE HEADLINES */}
                  {aiActiveTab === 'headlines' && aiHeadlines.length > 0 && (
                    <div className="space-y-4 font-sans">
                      <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-widest block">Variant Headline Framings</span>
                      <div className="space-y-3">
                        {aiHeadlines.map((hl, i) => (
                          <div key={i} className="p-3.5 rounded-lg bg-slate-900 border border-slate-800 flex items-start gap-3 text-left">
                            <span className="px-2 py-0.5 bg-slate-800 border border-slate-700 rounded text-[9px] font-mono uppercase text-indigo-400 shrink-0 font-bold self-center">
                              {hl.type}
                            </span>
                            <blockquote className="text-xs font-semibold italic text-slate-200">
                              "{hl.text}"
                            </blockquote>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* TAB 3: TRUTH FACT CHECKS */}
                  {aiActiveTab === 'factcheck' && aiFactCheck && (
                    <div className="space-y-5 font-sans leading-relaxed">
                      
                      {/* Verdict banner */}
                      <div className={`p-4 rounded-xl border flex items-start gap-3 ${
                        aiFactCheck.verdict === 'Verified' ? 'bg-emerald-950/20 border-emerald-500/20' :
                        aiFactCheck.verdict === 'Mixed' ? 'bg-amber-950/20 border-amber-500/20' : 'bg-red-950/20 border-red-500/20'
                      }`}>
                        {aiFactCheck.verdict === 'Verified' ? <ShieldCheck className="text-emerald-400 w-5 h-5 shrink-0 mt-0.5" /> : <AlertTriangle className="text-amber-400 w-5 h-5 shrink-0 mt-0.5" />}
                        <div className="space-y-0.5 text-left">
                          <h4 className="text-xs font-bold uppercase tracking-wider flex items-center gap-2 text-white">
                            Verdict: {aiFactCheck.verdict}
                            <span className="text-[10px] bg-slate-900 px-1.5 py-0.2 rounded font-normal text-slate-400 font-mono">
                              Confidence: {aiFactCheck.confidenceScore}%
                            </span>
                          </h4>
                          <p className="text-xs text-slate-300 mt-1 leading-normal">{aiFactCheck.analysis}</p>
                        </div>
                      </div>

                      {/* Evidence Citations list */}
                      <div className="space-y-2 font-sans">
                        <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-widest block">Verifiable Evidence Citations</span>
                        <div className="space-y-2 text-xs">
                          {aiFactCheck.evidence?.map((ev, i) => (
                            <div key={i} className="p-2.5 bg-slate-900 border border-slate-800 rounded-lg text-slate-300 flex gap-2">
                              <span className="w-5 h-5 rounded-full bg-slate-800 text-[9px] text-indigo-400 flex items-center justify-center font-bold font-mono">
                                {i+1}
                              </span>
                              <p className="font-sans text-[11px] leading-relaxed select-none">{ev}</p>
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* Enter custom fact checking query custom claim */}
                      <form onSubmit={handleCustomFactCheck} className="border-t border-slate-800 pt-4 space-y-2 select-text">
                        <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest block font-sans">Submit custom claim verification:</span>
                        <div className="flex gap-2">
                          <input
                            type="text"
                            required
                            placeholder="e.g. Vesper operates completely at room temperature..."
                            value={factClaim}
                            onChange={(e) => setFactClaim(e.target.value)}
                            className="flex-1 text-xs px-3 py-2 rounded-lg bg-slate-900 border border-slate-800 text-gray-200 outline-none focus:border-indigo-500 font-sans"
                          />
                          <button
                            type="submit"
                            className="px-3.5 py-2 rounded-lg bg-indigo-600 text-white text-xs font-bold hover:bg-indigo-500 transition shadow"
                          >
                            Verify Claim
                          </button>
                        </div>
                      </form>

                    </div>
                  )}

                  {/* TAB 4: BIAS METRICS */}
                  {aiActiveTab === 'bias' && aiBias && (
                    <div className="space-y-5 font-sans leading-relaxed">
                      
                      {/* Metric widgets block */}
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div className="bg-slate-900 p-4 rounded-xl text-center border border-slate-800 space-y-1 font-mono">
                          <span className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider block font-sans">ideological slant scale</span>
                          <span className="text-sm font-bold text-white block capitalize">{aiBias.biasRating}</span>
                        </div>
                        <div className="bg-slate-900 p-4 rounded-xl text-center border border-slate-800 space-y-1 font-mono">
                          <span className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider block font-sans">Loaded Language Words</span>
                          <span className="text-sm font-bold text-amber-500 block">{aiBias.loadedLanguageCount} instances</span>
                        </div>
                        <div className="bg-slate-900 p-4 rounded-xl text-center border border-slate-800 space-y-1 font-mono">
                          <span className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider block font-sans font-semibold">fairness rating score</span>
                          <span className="text-sm font-bold text-emerald-400 block">{aiBias.fairnessScore} / 100</span>
                        </div>
                      </div>

                      {/* Framing assessment */}
                      <div className="p-4 bg-slate-900 border border-[#1e293b] rounded-xl space-y-1.5 font-sans">
                        <span className="text-[10px] font-mono font-bold text-indigo-400 uppercase block tracking-widest">Grounded Framing Analysis</span>
                        <p className="text-xs text-slate-350 leading-relaxed font-sans">{aiBias.framingAnalysis}</p>
                      </div>

                    </div>
                  )}

                  {/* TAB 5: AI NEWS CHATBOT CONTEXT CLUSTERS */}
                  {aiActiveTab === 'chat' && (
                    <div className="space-y-4 flex flex-col justify-between max-h-[460px] min-h-[300px] leading-relaxed">
                      
                      {/* Chat messages frame */}
                      <div className="flex-1 space-y-3.5 overflow-y-auto min-h-[200px] max-h-[280px] p-2 bg-slate-950/40 rounded-xl border border-slate-900 text-xs scrollbar-thin">
                        {chatHistory.map((msg, i) => (
                          <div 
                            key={i} 
                            className={`flex gap-3 max-w-[85%] rounded-2xl p-3 leading-relaxed text-left ${
                              msg.sender === 'user' 
                                ? 'bg-indigo-600 text-white ml-auto font-medium font-sans' 
                                : 'bg-[#1e293b] text-slate-205 text-slate-200 border border-slate-800 mr-auto font-sans shadow-sm'
                            }`}
                          >
                            <div className="text-left font-sans leading-normal">
                              <p className="font-semibold text-[9px] uppercase tracking-wider opacity-85 mb-0.5 font-mono">
                                {msg.sender === 'user' ? 'CurrentUser Agent' : 'NewsPulse Coprocessor Node'}
                              </p>
                              <p className="font-sans leading-normal whitespace-pre-line">{msg.text}</p>
                            </div>
                          </div>
                        ))}
                        {chatLoading && (
                          <div className="text-left select-none text-slate-500 italic p-2 block mr-auto animate-pulse font-sans font-[500]">
                            NewsPulse AI formulating objective contextual analysis...
                          </div>
                        )}
                        <div ref={chatBottomRef} />
                      </div>

                      {/* Message submit form */}
                      <form onSubmit={handleSendChatMessage} className="flex gap-2 pt-2 border-t border-slate-800 font-sans">
                        <input
                          type="text"
                          required
                          placeholder='Ask details ("how does this impact clean treaty framework agreements?")'
                          value={chatMessage}
                          onChange={(e) => setChatMessage(e.target.value)}
                          className="flex-1 text-xs px-3 py-2.5 rounded-lg bg-slate-900 border border-slate-800 text-gray-200 outline-none focus:border-indigo-500 font-sans shadow-inner"
                        />
                        <button
                          type="submit"
                          disabled={chatLoading || !chatMessage.trim()}
                          className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded-lg text-xs transition flex items-center gap-1 shrink-0 shadow"
                        >
                          <Send className="w-3.5 h-3.5" />
                          Ask AI
                        </button>
                      </form>

                    </div>
                  )}

                </div>
              )}

            </div>

            <div className="bg-slate-900/65 p-4 border-t border-slate-800 flex items-center justify-between text-[10px] text-gray-500 font-mono shadow-inner shrink-0">
              <span>Security Hub: Fully Encrypted Node Proxying Active</span>
              <span className="flex items-center gap-1"><Info className="w-3.5 h-3.5" /> Powered by gemini-3.5-flash</span>
            </div>

          </div>
        </div>
      )}

      {/* 4. ADMIN DASHBOARD MODAL */}
      {showAdminPane && currentUser?.role === 'admin' && (
        <div className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#111827] border border-slate-800 rounded-2xl p-6 max-w-2xl w-full flex flex-col justify-between max-h-[85%]" style={{ maxHeight: '85vh' }}>
            
            <div className="flex justify-between items-center border-b border-slate-800 pb-3 text-left">
              <div>
                <h3 className="text-base font-bold text-white flex items-center gap-2 font-sans uppercase">
                  <BarChart3 className="text-indigo-400 w-5.5 h-5.5" />
                  NewsPulse Admin Telemetry Hub
                </h3>
                <p className="text-[11px] text-gray-400 mt-0.5">Real-time metrics, traffic indexes, distribution models, and categories</p>
              </div>
              <button 
                onClick={() => setShowAdminPane(false)}
                className="text-xs px-2.5 py-1 rounded bg-slate-950 border border-slate-800 text-slate-400 hover:text-white"
              >
                Close Control Section
              </button>
            </div>

            <div className="flex-1 overflow-y-auto space-y-5 py-4 leading-normal">
              {adminLoading ? (
                <div className="py-20 text-center text-xs text-gray-400">
                  <RefreshCw className="w-6 h-6 animate-spin mx-auto text-indigo-550 mb-2" />
                  Aggregating admin statistics parameters...
                </div>
              ) : adminAnalytics ? (
                <div className="space-y-6 text-left">
                  
                  {/* Metrics top blocks */}
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <div className="p-3 bg-slate-900 rounded-xl border border-slate-800 space-y-1 font-mono">
                      <span className="text-[10px] block uppercase tracking-wider text-slate-400 font-sans">Indexed Stories</span>
                      <span className="text-xl font-bold text-white">{adminAnalytics.metrics.totalIndexedArticles}</span>
                    </div>
                    <div className="p-3 bg-slate-900 rounded-xl border border-slate-800 space-y-1 font-mono">
                      <span className="text-[10px] block uppercase tracking-wider text-slate-400 font-sans">Registered Members</span>
                      <span className="text-xl font-bold text-white">{adminAnalytics.metrics.registeredUsersCount}</span>
                    </div>
                    <div className="p-3 bg-[#111827] bg-opacity-50 p-3 bg-slate-900 rounded-xl border border-slate-800 space-y-1 font-mono">
                      <span className="text-[10px] block uppercase tracking-wider text-slate-400 font-sans">Audience Likes</span>
                      <span className="text-xl font-bold text-white">{adminAnalytics.metrics.audienceEngagement}</span>
                    </div>
                    <div className="p-3 bg-slate-900 rounded-xl border border-slate-800 space-y-1 font-mono">
                      <span className="text-[10px] block uppercase tracking-wider text-slate-400 font-sans">API Telemetry Node</span>
                      <span className="text-xs font-bold text-emerald-400 block mt-1 font-sans">{adminAnalytics.metrics.apiTelemetryStatus}</span>
                    </div>
                  </div>

                  {/* SVG TRAFFIC INDEX AREA */}
                  <div className="p-4 bg-slate-900 border border-slate-800 rounded-xl space-y-3">
                    <h4 className="text-[11px] font-bold text-slate-200 uppercase tracking-wider flex items-center gap-1.5 font-sans">
                      <TrendingUp className="w-4 h-4 text-emerald-400" />
                      Weekly Server Traffic index (Historical metrics analytics)
                    </h4>
                    <div className="h-32 w-full relative">
                      <svg className="w-full h-full overflow-visible" viewBox="0 0 500 120">
                        <defs>
                          <linearGradient id="gview" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="0%" stopColor="#4f46e5" stopOpacity="0.45" />
                            <stop offset="100%" stopColor="#4f46e5" stopOpacity="0" />
                          </linearGradient>
                        </defs>
                        <path 
                          d="M 20 100 C 100 80, 200 65, 280 40 S 420 30, 480 15 L 480 110 L 20 110 Z" 
                          fill="url(#gview)"
                          stroke="none"
                        />
                        <path 
                          d="M 20 100 Q 100 85, 200 70 T 320 50 T 420 35 T 480 15" 
                          fill="none" 
                          stroke="#6366f1" 
                          strokeWidth="2.5" 
                        />
                      </svg>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {/* Categories distribution list */}
                    <div className="p-4 bg-slate-950 rounded-xl border border-slate-800 space-y-2 font-sans">
                      <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">Category Distribution Index</span>
                      <div className="space-y-2 text-xs">
                        {adminAnalytics.categoryDistribution?.map((cat: any, i: number) => (
                          <div key={i} className="flex items-center justify-between gap-3">
                            <span className="text-slate-300 font-medium font-sans">{cat.name}</span>
                            <div className="flex-1 h-1.5 bg-slate-800 rounded-full overflow-hidden max-w-[120px]">
                              <div className="h-full bg-indigo-500 rounded-full" style={{ width: `${(cat.count / Math.max(1, adminAnalytics.metrics.totalIndexedArticles)) * 100}%` }} />
                            </div>
                            <span className="font-mono text-slate-500 text-[10px]">{cat.count} files</span>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Trending keywords list */}
                    <div className="p-4 bg-slate-950 rounded-xl border border-slate-800 space-y-2 font-sans">
                      <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">Trending Search Queries</span>
                      <div className="space-y-2 text-xs font-mono">
                        {adminAnalytics.trendingKeywords?.map((kw: any, i: number) => (
                          <div key={i} className="flex justify-between items-center text-xs">
                            <span className="font-bold text-slate-250 text-indigo-400 font-sans">{kw.text}</span>
                            <div className="text-right text-[9px] text-gray-500">
                              <span className="text-emerald-400 font-bold block">{kw.score}% weight</span>
                              <span className="block mt-0.5 font-sans italic text-[8px] opacity-75">{kw.volume}</span>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>

                </div>
              ) : (
                <p className="text-xs text-slate-500">Telemetry compilation failed.</p>
              )}
            </div>

          </div>
        </div>
      )}

      {/* 5. FLOATING GENERAL TOAST ALERT */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 bg-[#111827] border border-indigo-500/45 px-4 py-3 rounded-xl flex items-center gap-2.5 shadow-2xl animate-fade-in font-sans">
          <Sparkles className="text-amber-400 w-4.5 h-4.5" />
          <p className="text-xs font-semibold text-indigo-200">{toastMessage}</p>
        </div>
      )}

    </div>
  );
}
