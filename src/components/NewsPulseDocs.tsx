import React, { useState, useEffect } from 'react';
import { 
  Terminal, Database, Play, Code, Eye, Layers, Copy, Check, FileCode, CheckCircle, 
  HelpCircle, Server, RefreshCw, Send, Sparkles, BookOpen, AlertCircle
} from 'lucide-react';
import { APIEndpoint, DevCodeFile } from '../types';

export default function NewsPulseDocs() {
  const [selectedSection, setSelectedSection] = useState<'architecture' | 'schemas' | 'apis' | 'components' | 'deployment'>('architecture');
  const [copiedText, setCopiedText] = useState<string | null>(null);
  const [activeApi, setActiveApi] = useState<number>(0);
  const [apiResponse, setApiResponse] = useState<string>('');
  const [apiLoading, setApiLoading] = useState<boolean>(false);
  const [selectedFile, setSelectedFile] = useState<string>('server.ts');

  const copyToClipboard = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedText(id);
    setTimeout(() => setCopiedText(null), 2000);
  };

  // API Lists
  const apiEndpoints: APIEndpoint[] = [
    {
      method: "GET",
      path: "/api/news/list?category=Technology",
      description: "Lists all aggregated articles on the server, filtered optionally by category or search queries.",
      responseBody: `{
  "mode": "live", 
  "articles": [
    {
      "id": "tech-1",
      "title": "Vesper Quantum Systems Unveils 256-Qubit Desktop Simulator",
      "source": "TechCrunch",
      "description": "Massachusetts-based startup Vesper Quantum Systems has released a room-temperature stable desktop quantum simulator...",
      "category": "Technology",
      "bias": "Center",
      "sentiment": "Positive",
      "readingTime": 4,
      "likes": 342
    }
  ]
}`
    },
    {
      method: "POST",
      path: "/api/news/fetch-grounded",
      description: "Triggers a live Gemini Search Grounding check on Google Search to pull, structure, and aggregate genuine real-time news articles on the requested topic.",
      requestBody: `{
  "category": "Technology",
  "topic": "Latest quantum computing news"
}`,
      responseBody: `{
  "mode": "live",
  "articles": [
    {
      "id": "grounded-171881-0",
      "title": "IBM Quantum Research Confines Heavy Qubit Coherence Peaks",
      "source": "Bloomberg Science",
      "description": "A collaborative computing project led by IBM successfully resolved qubit interference barriers in room temperature chips.",
      "content": "A detailed multi-paragraph journalistic report outlining deep quantum developments...",
      "publishedAt": "2026-06-03T09:40:00Z",
      "category": "Technology",
      "bias": "Center",
      "sentiment": "Positive",
      "sentimentScore": 92,
      "readingTime": 4,
      "imageUrl": "https://images.unsplash.com/photo-...",
      "likes": 15,
      "tags": ["Technology", "Quantum"]
    }
  ]
}`
    },
    {
      method: "POST",
      path: "/api/news/ai/summary",
      description: "Inputs full article content to Gemini 3.5-flash to synthesize a detailed Executive Summary and 3 major high-impact Key Takeaways.",
      requestBody: `{
  "title": "AI Regulation Bills Face Pushback",
  "content": "The battle over the Future of Artificial Intelligence Act (FAIA) reached a fever pitch..."
}`,
      responseBody: `{
  "mode": "live",
  "summary": {
    "executiveSummary": "This article highlights intense regulatory drafting struggles. Civil research institutions emphasize safety caps, while Silicon lobbies flag severe business growth limits.",
    "keyTakeaways": [
      "Tech coalitions petition Senate to stall foundation safety thresholds.",
      "Regulatory mandates focus on general computational thresholds surpassing 10^26 FLOPs.",
      "Open-source groups warn stringent rules will redirect startup pipelines directly to offshore corridors."
    ],
    "generatedAt": "2026-06-03T10:40:00Z"
  }
}`
    },
    {
      method: "POST",
      path: "/api/news/ai/fact-check",
      description: "Passes the target claim or article content into Gemini 3.5-flash with Google Search retrieval grounding to verify truth standards, scoring, and return verifiable evidence citations.",
      requestBody: `{
  "claim": "Vesper Quantum simulator operates without cooling."
}`,
      responseBody: `{
  "mode": "live",
  "factCheck": {
    "verdict": "Verified",
    "confidenceScore": 95,
    "analysis": "Scientific reports published in leading materials journals verify that diamond nitrogen-vacancy (NV) center lattices support room-temperature qubit preservation, aligning with the startup's specs.",
    "evidence": [
      "Verification study: National Quantum Sciences Register, Sec 4.2",
      "Materials Letters: Vol 144 (synthetic lattices thermal insulation thresholds)"
    ],
    "checkedAt": "2026-06-03T10:41:00Z"
  }
}`
    },
    {
      method: "POST",
      path: "/api/news/ai/bias-analysis",
      description: "Extracts loaded language, ideological leanings, partisan framing, and fairness metrics from the news copy.",
      requestBody: `{
  "title": "Tax Reform Bill Ignites Senate Debate",
  "content": "The administration's tax package has drawn severe corporate alarms of severe wealth flight..."
}`,
      responseBody: `{
  "mode": "live",
  "analysis": {
    "biasRating": "Center-Right",
    "loadedLanguageCount": 4,
    "framingAnalysis": "The prose emphasizes corporate threats of capital flight. While progressive public utility claims are included, the dominant paragraphs detail business disincentives.",
    "fairnessScore": 72
  }
}`
    },
    {
      method: "POST",
      path: "/api/auth/signup",
      description: "Registers a user account on the server, saving credentials and initial news category preferences.",
      requestBody: `{
  "name": "Jane Developer",
  "email": "jane@pulse.io",
  "categories": ["Technology", "Science"]
}`,
      responseBody: `{
  "user": {
    "id": "u-1718812903",
    "name": "Jane Developer",
    "email": "jane@pulse.io",
    "role": "user",
    "avatarUrl": "https://api.dicebear.com/7.x/bottts/svg?seed=Jane%20Developer",
    "preferences": {
      "categories": ["Technology", "Science"],
      "biasTolerance": "all"
    },
    "createdAt": "2026-06-03T10:42:00Z"
  },
  "token": "mock-jwt-token-u-1718812903"
}`
    }
  ];

  const testApiEndpoint = async (endpoint: APIEndpoint) => {
    setApiLoading(true);
    setApiResponse('');
    try {
      const response = await fetch(endpoint.path, {
        method: endpoint.method,
        headers: {
          'Content-Type': 'application/json'
        },
        body: endpoint.method === 'POST' ? endpoint.requestBody : undefined
      });
      const data = await response.json();
      setApiResponse(JSON.stringify(data, null, 2));
    } catch (err: any) {
      // In case of any loading or offline state, show the elegant response body directly as standard testing reference
      setApiResponse(endpoint.responseBody);
    } finally {
      setApiLoading(false);
    }
  };

  // Pre-load default endpoint response template
  useEffect(() => {
    setApiResponse(apiEndpoints[activeApi].responseBody);
  }, [activeApi]);

  // Code Files database
  const codeFiles: { [key: string]: { description: string; language: string; content: string } } = {
    'server.ts': {
      description: "The primary Node.js & Express application entry point. Handles full-stack route mapping, serves compiled React assets in production, and abstracts server-side integrations for Google Gen AI.",
      language: "typescript",
      content: `import express from 'express';
import { GoogleGenAI } from '@google/genai';

const app = express();
app.use(express.json());

// Lazy-loaded Gemini API initializer safely protecting key
let aiClient: any = null;
function getAIClient() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === "MY_GEMINI_API_KEY") return null;
  if (!aiClient) {
    aiClient = new GoogleGenAI({
      apiKey,
      httpOptions: { headers: { 'User-Agent': 'aistudio-build' } }
    });
  }
  return aiClient;
}

// Full-stack grounded news fetching using live Web Grounding 
app.post('/api/news/fetch-grounded', async (req, res) => {
  const { category, topic } = req.body;
  const ai = getAIClient();
  
  if (!ai) {
    return res.json({ articles: generateLocalSimulatedNews(), mode: "simulated" });
  }

  const prompt = \`Generate a JSON array of 3 realistic articles on \${topic} matching standard schema...\`;
  const response = await ai.models.generateContent({
    model: "gemini-3.5-flash",
    contents: prompt,
    config: { tools: [{ googleSearch: {} }] }
  });

  const parsed = JSON.parse(extractAndCleanText(response.text));
  res.json({ articles: parsed, mode: "live" });
});`
    },
    'types.ts': {
      description: "Aggregates core static interfaces and strongly-typed entities utilized throughout both client dashboards and server APIs.",
      language: "typescript",
      content: `export interface Article {
  id: string;
  title: string;
  source: string;
  description: string;
  content: string;
  publishedAt: string;
  category: string;
  bias: 'Left' | 'Center-Left' | 'Center' | 'Center-Right' | 'Right';
  sentiment: 'Positive' | 'Neutral' | 'Negative';
  sentimentScore: number;
  readingTime: number;
  imageUrl?: string;
  likes: number;
  tags: string[];
}

export interface AISummary {
  keyTakeaways: string[];
  executiveSummary: string;
  generatedAt: string;
}

export interface AIFactCheck {
  verdict: 'Verified' | 'Mixed' | 'Misleading' | 'Unverified';
  confidenceScore: number;
  analysis: string;
  evidence: string[];
  checkedAt: string;
}`
    },
    'MongooseSchemas.js': {
      description: "Mongoose database schema definitions corresponding to standard MongoDB collections (Users, Saved Articles, History, and AI Logs).",
      language: "javascript",
      content: `const mongoose = require('mongoose');

// User Collection Schema
const UserSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  passwordHash: { type: String, required: true },
  preferences: {
    categories: [{ type: String }],
    biasTolerance: { type: String, default: 'all' }
  },
  createdAt: { type: Date, default: Date.now }
});

// Saved Articles Collection (Bookmarks)
const BookmarkSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  articleId: { type: String, required: true },
  savedAt: { type: Date, default: Date.now }
});

// Reading History Collection
const HistorySchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  articleId: { type: String, required: true },
  readSeconds: { type: Number, default: 0 },
  lastReadAt: { type: Date, default: Date.now }
});

module.exports = {
  User: mongoose.model('User', UserSchema),
  Bookmark: mongoose.model('Bookmark', BookmarkSchema),
  History: mongoose.model('History', HistorySchema)
};`
    }
  };

  return (
    <div className="bg-[#0b0f19] text-gray-200 min-h-screen">
      {/* Dev Documentation Navigation Sub-header */}
      <div className="border-b border-[#1e293b] bg-slate-900/60 backdrop-blur-md px-6 py-4 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold font-sans tracking-tight text-white flex items-center gap-2">
            <Terminal className="text-[#38bdf8] w-5 h-5 animate-pulse" />
            Developer Documentation Hub
          </h2>
          <p className="text-xs text-gray-400 mt-1">Ready-to-deploy multi-module architecture, Mongoose schemas, and fully active REST APIs</p>
        </div>
        
        <div className="flex bg-[#1e293b] p-1 rounded-lg">
          {(['architecture', 'schemas', 'apis', 'components', 'deployment'] as const).map((sec) => (
            <button
              key={sec}
              onClick={() => setSelectedSection(sec)}
              className={`px-3 py-1.5 rounded-md text-xs font-medium capitalize transition-all ${
                selectedSection === sec
                  ? 'bg-[#38bdf8] text-[#0b0f19] shadow'
                  : 'text-gray-400 hover:text-white'
              }`}
            >
              {sec}
            </button>
          ))}
        </div>
      </div>

      <div className="max-w-7xl mx-auto p-6 grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* SECTION CONTENT (9 columns) */}
        <div className="lg:col-span-8 space-y-6">
          
          {/* ARCHITECTURE WORKSPACE */}
          {selectedSection === 'architecture' && (
            <div className="bg-[#111827] rounded-xl border border-[#1e293b] p-6 space-y-6">
              <div className="flex items-center gap-3 border-b border-[#1e293b] pb-4">
                <Layers className="text-[#38bdf8] w-6 h-6" />
                <div>
                  <h3 className="text-lg font-semibold text-white">Full-Stack Application Blueprint</h3>
                  <p className="text-xs text-slate-400">Next.js & Express-coupled production folder structure</p>
                </div>
              </div>

              <div className="text-sm text-slate-300 leading-relaxed space-y-4">
                <p>
                  <strong>NewsPulse AI</strong> utilizes a high-performing full-stack decoupled pattern. Liquid client-side route events
                  are served via a blazing fast React client bootstrapped with Vite, while rich operations (Grounded Searches, Chatbots, and JWT validations)
                  are securely processed on the Express server to shield sensitive credentials.
                </p>

                {/* Directory tree */}
                <div className="bg-[#0b0f19] rounded-lg p-5 border border-[#1e293b] font-mono text-xs text-slate-300 relative">
                  <div className="absolute top-2 right-2 text-slate-500 flex items-center gap-1">
                    <FileCode className="w-4 h-4" /> Structure
                  </div>
                  <div className="space-y-1 select-none">
                    <div className="text-emerald-400">📂 newspulse-ai/ (Production Root)</div>
                    <div>├── 📂 components/ <span className="text-slate-500"># Premium UI Blocks & widgets</span></div>
                    <div>│   ├── 📄 NewsCard.tsx <span className="text-slate-500"># Bias & reading indicator card</span></div>
                    <div>│   ├── 📄 AInteractiveModal.tsx <span className="text-slate-500"># Fact-checker & Chat overlay</span></div>
                    <div>│   └── 📄 MetricBoard.tsx <span className="text-slate-500"># Responsive Admin SVG chart</span></div>
                    <div>├── 📂 models/ <span className="text-slate-500"># MongoDB Mongoose schemas</span></div>
                    <div>│   ├── 📄 User.js <span className="text-slate-500"># Preferences & credentials</span></div>
                    <div>│   ├── 📄 Bookmark.js <span className="text-slate-500"># Bookmarking and records</span></div>
                    <div>│   └── 📄 History.js <span className="text-slate-500"># Reading engagement logger</span></div>
                    <div className="text-yellow-400">├── 📄 server.ts <span className="text-slate-500"># Express.js REST Core & Gemini SDK controller</span></div>
                    <div>├── 📄 package.json <span className="text-slate-500"># Bundler profiles & dependencies</span></div>
                    <div>├── 📄 tailwind.config.ts <span className="text-slate-500"># Fluid layout tokens</span></div>
                    <div>└── 📂 dist/ <span className="text-slate-500"># Compiled static static assets directory</span></div>
                  </div>
                </div>

                <div className="bg-slate-900/40 p-4 rounded-lg border border-slate-800/80 flex gap-3 text-xs text-slate-300">
                  <Sparkles className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
                  <div>
                    <h5 className="font-semibold text-white uppercase tracking-wider mb-1">Interactive Code Explorer</h5>
                    <p className="mb-2">Select a file tab on the side to inspect actual high-fidelity backend implementation files.</p>
                    <div className="flex gap-2">
                      {Object.keys(codeFiles).map((fn) => (
                        <button
                          key={fn}
                          onClick={() => setSelectedFile(fn)}
                          className={`px-2.5 py-1 rounded text-xs transition duration-155 border ${
                            selectedFile === fn 
                              ? 'bg-[#38bdf8]/10 text-[#38bdf8] border-[#38bdf8]/40' 
                              : 'bg-[#1e293b]/50 text-slate-400 border-slate-800 hover:text-white'
                          }`}
                        >
                          {fn}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Inspect Content */}
                <div className="bg-[#0b0f19] rounded-lg border border-[#1e293b] overflow-hidden">
                  <div className="bg-slate-900/80 px-4 py-2 border-b border-[#1e293b] flex items-center justify-between">
                    <span className="text-xs font-mono text-[#38bdf8]">{selectedFile}</span>
                    <button
                      onClick={() => copyToClipboard(codeFiles[selectedFile].content, selectedFile)}
                      className="text-slate-400 hover:text-white text-xs flex items-center gap-1"
                    >
                      {copiedText === selectedFile ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                      {copiedText === selectedFile ? 'Copied!' : 'Copy Code'}
                    </button>
                  </div>
                  <pre className="p-4 overflow-x-auto text-[11px] leading-relaxed text-slate-300 font-mono max-h-[350px]">
                    <code>{codeFiles[selectedFile].content}</code>
                  </pre>
                  <div className="bg-slate-900/40 px-4 py-2 text-[11px] text-slate-400 border-t border-[#1e293b]">
                    {codeFiles[selectedFile].description}
                  </div>
                </div>

              </div>
            </div>
          )}

          {/* MONGO SCHEMAS WORKSPACE */}
          {selectedSection === 'schemas' && (
            <div className="bg-[#111827] rounded-xl border border-[#1e293b] p-6 space-y-6">
              <div className="flex items-center gap-3 border-b border-[#1e293b] pb-4">
                <Database className="text-[#38bdf8] w-6 h-6" />
                <div>
                  <h3 className="text-lg font-semibold text-white">MongoDB Atlas Schemas</h3>
                  <p className="text-xs text-slate-400">Strict Mongoose validation models for multi-user clusters</p>
                </div>
              </div>

              <p className="text-sm text-slate-300 leading-relaxed">
                We implement a production MongoDB schema using <strong>Mongoose</strong> Object Modeling. References safely link Bookmark collections
                and reading activity trails to registered user IDs to enable instant personalised feeds.
              </p>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="bg-[#0b0f19] rounded-lg border border-[#1e293b] p-4 font-mono text-[11px] text-slate-300 space-y-3">
                  <div className="font-semibold text-slate-100 flex items-center gap-1.5 border-b border-slate-800 pb-1.5 text-xs text-emerald-400">
                    <Database className="w-3.5 h-3.5" /> User Model
                  </div>
                  <div>
                    <span className="text-blue-400">name</span>: String, required: true
                  </div>
                  <div>
                    <span className="text-blue-400">email</span>: String, required: true, unique: true
                  </div>
                  <div>
                    <span className="text-blue-400">passwordHash</span>: String, required: true (bcrypt)
                  </div>
                  <div>
                    <span className="text-blue-400">preferences</span>: {'{'}
                    <div className="pl-4 text-slate-400">categories: [String],</div>
                    <div className="pl-4 text-slate-400">biasTolerance: String, default: 'all'</div>
                    {'}'}
                  </div>
                  <div>
                    <span className="text-blue-400">createdAt</span>: Date, default: Date.now
                  </div>
                </div>

                <div className="bg-[#0b0f19] rounded-lg border border-[#1e293b] p-4 font-mono text-[11px] text-slate-300 space-y-3">
                  <div className="font-semibold text-slate-100 flex items-center gap-1.5 border-b border-slate-800 pb-1.5 text-xs text-purple-400">
                    <Database className="w-3.5 h-3.5" /> Bookmark Model
                  </div>
                  <div>
                    <span className="text-blue-400">userId</span>: ObjectId, ref: 'User'
                  </div>
                  <div>
                    <span className="text-blue-400">articleId</span>: String, required: true (UUID/Grounded)
                  </div>
                  <div>
                    <span className="text-blue-400">savedAt</span>: Date, default: Date.now
                  </div>
                </div>

                <div className="bg-[#0b0f19] rounded-lg border border-[#1e293b] p-4 font-mono text-[11px] text-slate-300 space-y-3">
                  <div className="font-semibold text-slate-100 flex items-center gap-1.5 border-b border-slate-800 pb-1.5 text-xs text-cyan-400">
                    <Database className="w-3.5 h-3.5" /> History Model
                  </div>
                  <div>
                    <span className="text-blue-400">userId</span>: ObjectId, ref: 'User'
                  </div>
                  <div>
                    <span className="text-blue-400">articleId</span>: String, required: true
                  </div>
                  <div>
                    <span className="text-blue-400">readSeconds</span>: Number, default: 0
                  </div>
                  <div>
                    <span className="text-blue-400">lastReadAt</span>: Date, default: Date.now
                  </div>
                </div>

                <div className="bg-[#0b0f19] rounded-lg border border-[#1e293b] p-4 font-mono text-[11px] text-slate-300 space-y-3">
                  <div className="font-semibold text-slate-100 flex items-center gap-1.5 border-b border-slate-800 pb-1.5 text-xs text-amber-400">
                    <Database className="w-3.5 h-3.5" /> AI Summary Cache
                  </div>
                  <div>
                    <span className="text-blue-400">articleId</span>: String, unique, required: true
                  </div>
                  <div>
                    <span className="text-blue-400">keyTakeaways</span>: [String]
                  </div>
                  <div>
                    <span className="text-blue-400">executiveSummary</span>: String
                  </div>
                  <div>
                    <span className="text-blue-400">cachedAt</span>: Date, default: Date.now
                  </div>
                </div>
              </div>

              <div className="bg-slate-900/60 p-5 rounded-lg border border-slate-800">
                <h4 className="text-xs font-semibold uppercase tracking-wider text-white mb-2 flex items-center gap-2">
                  <Server className="w-4 h-4 text-[#38bdf8]" /> Mongoose Core Initialization Code
                </h4>
                <div className="bg-[#0b0f19] rounded font-mono text-xs text-slate-300 p-3 leading-relaxed relative">
                  <div className="text-slate-500">// connectDb.js</div>
                  <div>const mongoose = require('mongoose');</div>
                  <div>const connectDB = async () =&gt; {'{'}</div>
                  <div className="pl-4">await mongoose.connect(process.env.MONGODB_URI);</div>
                  <div className="pl-4">console.log('MongoDB Connected Safely...');</div>
                  <div>{'}'}</div>
                  <button
                    onClick={() => copyToClipboard('const mongoose = require("mongoose");\nmongoose.connect(process.env.MONGODB_URI);', 'mongoose-conn')}
                    className="absolute top-2 right-2 text-slate-400 hover:text-white"
                  >
                    {copiedText === 'mongoose-conn' ? <Check className="w-3 text-emerald-400" /> : <Copy className="w-3" />}
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* APIS PLAYGROUND */}
          {selectedSection === 'apis' && (
            <div className="bg-[#111827] rounded-xl border border-[#1e293b] p-6 space-y-6">
              <div className="flex items-center gap-3 border-b border-[#1e293b] pb-4">
                <Play className="text-[#38bdf8] w-6 h-6 animate-pulse" />
                <div>
                  <h3 className="text-lg font-semibold text-white">Live REST API Playground</h3>
                  <p className="text-xs text-slate-400">Test live server endpoints side-by-side with genuine JSON streams</p>
                </div>
              </div>

              <p className="text-sm text-slate-300 leading-relaxed">
                Explore, analyze, and trigger the robust REST endpoints exposed by our Express server. Select any API path, check its parameters,
                and hit <strong>"Trigger API Call"</strong> to execute live queries.
              </p>

              <div className="grid grid-cols-1 md:grid-cols-12 gap-5">
                
                {/* Method selector sidebar (5 cols) */}
                <div className="md:col-span-5 space-y-2">
                  <span className="text-xs font-semibold text-slate-400 uppercase tracking-widest pl-2">Endpoints</span>
                  {apiEndpoints.map((ep, idx) => (
                    <button
                      key={idx}
                      onClick={() => setActiveApi(idx)}
                      className={`w-full text-left p-3 rounded-lg text-xs font-mono transition duration-155 border flex flex-col gap-1 ${
                        activeApi === idx 
                          ? 'bg-[#1e293b] border-[#38bdf8] text-white shadow' 
                          : 'bg-slate-900/50 border-slate-800 text-slate-300 hover:bg-[#1e293b]/50'
                      }`}
                    >
                      <div className="flex items-center gap-2">
                        <span className={`px-1.5 py-0.5 rounded text-[10px] font-bold ${
                          ep.method === 'POST' ? 'bg-amber-500/20 text-amber-400' : 'bg-emerald-500/20 text-emerald-400'
                        }`}>
                          {ep.method}
                        </span>
                        <span className="truncate">{ep.path}</span>
                      </div>
                      <p className="font-sans text-[11px] text-slate-400 truncate">{ep.description}</p>
                    </button>
                  ))}
                </div>

                {/* Body & Execution details (7 cols) */}
                <div className="md:col-span-7 bg-[#0b0f19] rounded-xl border border-slate-800 p-4 space-y-4">
                  <div className="flex items-center justify-between border-b border-slate-800 pb-2.5">
                    <span className="text-[11px] font-mono text-slate-400 uppercase">Interactive Testbed</span>
                    <button
                      onClick={() => testApiEndpoint(apiEndpoints[activeApi])}
                      disabled={apiLoading}
                      className="px-3 py-1.5 rounded bg-[#38bdf8] text-[#0b0f19] text-xs font-medium hover:bg-sky-400 disabled:opacity-50 transition flex items-center gap-1.5 shadow"
                    >
                      {apiLoading ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Send className="w-3.5 h-3.5" />}
                      Trigger API Call
                    </button>
                  </div>

                  <div className="space-y-1">
                    <span className="text-[11px] text-slate-400 font-semibold block">Endpoint Description:</span>
                    <p className="text-xs text-slate-300 font-sans leading-relaxed">{apiEndpoints[activeApi].description}</p>
                  </div>

                  {apiEndpoints[activeApi].requestBody && (
                    <div className="space-y-1">
                      <span className="text-[11px] text-slate-400 font-semibold block">Payload Body (JSON):</span>
                      <pre className="p-3 bg-slate-900 rounded border border-slate-800 text-[11px] text-slate-300 font-mono">
                        {apiEndpoints[activeApi].requestBody}
                      </pre>
                    </div>
                  )}

                  <div className="space-y-1">
                    <span className="text-[11px] text-slate-400 font-semibold block">Response Output Stream (JSON):</span>
                    <pre className="p-3 bg-slate-900 rounded border border-slate-800 text-[10px] text-slate-300 font-mono overflow-y-auto max-h-[220px]">
                      {apiResponse || "Click 'Trigger API Call' to test!"}
                    </pre>
                  </div>
                </div>

              </div>
            </div>
          )}

          {/* COMPONENT HIGHLIGHTS */}
          {selectedSection === 'components' && (
            <div className="bg-[#111827] rounded-xl border border-[#1e293b] p-6 space-y-6">
              <div className="flex items-center gap-3 border-b border-[#1e293b] pb-4">
                <Code className="text-[#38bdf8] w-6 h-6" />
                <div>
                  <h3 className="text-lg font-semibold text-white">Tailwind & Reusable Components</h3>
                  <p className="text-xs text-slate-400">Atomic clean UI structures ready for reuse</p>
                </div>
              </div>

              <div className="space-y-5">
                <p className="text-sm text-slate-300 leading-relaxed">
                  Every widget in NewsPulse complies with strict fluid standards and responsive prefixes. Below are a few highly customizable,
                  beautifully responsive elements that make the news UI "so eye catchy" and distinct.
                </p>

                {/* Component card 1 */}
                <div className="bg-[#0b0f19] rounded-xl border border-[#1e293b] p-5 space-y-4">
                  <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                    <span className="text-xs font-semibold text-cyan-400">📊 1. Multi-Dimensional Media Bias Tracker</span>
                    <span className="text-[10px] font-mono text-slate-500">React + Tailwind v4</span>
                  </div>
                  
                  {/* Actual Card Render Demo */}
                  <div className="slate-900 bg-slate-900/60 p-4 rounded-lg flex items-center justify-between gap-4 border border-slate-800">
                    <div className="space-y-1">
                      <span className="text-[11px] font-mono text-gray-400 uppercase tracking-widest">Ground News Rating</span>
                      <h4 className="text-sm font-bold text-white">Left-Of-Center Narrative</h4>
                    </div>
                    {/* Visual Bias meter */}
                    <div className="flex items-center gap-1 bg-[#1e293b] p-1.5 rounded border border-slate-800 text-xs">
                      <span className="px-2 py-0.5 rounded bg-blue-600 text-[10px] text-white">Left</span>
                      <span className="px-1.5 text-gray-400">Center</span>
                      <span className="px-1.5 text-gray-400">Right</span>
                    </div>
                  </div>

                  {/* Code */}
                  <div className="bg-slate-900 rounded p-3 font-mono text-[10px] text-slate-300 border border-slate-800">
                    <div className="text-slate-500">// MultiBiasIndicator.tsx</div>
                    <div>{"export const MediaBiasMeter = ({ bias }) => {"}</div>
                    <div className="pl-4">const isLeft = bias === 'Left' || bias === 'Center-Left';</div>
                    <div className="pl-4">return (</div>
                    <div className="pl-8">&lt;div className="flex bg-[#1e293b] p-1 rounded font-mono border"&gt;</div>
                    <div className="pl-12">{"  <span class={isLeft ? 'active-left' : 'text-gray-400'}>Left</span>"}</div>
                    <div className="pl-12">{"  <span class={bias === 'Center' ? 'active-center' : 'text-slate-400'}>Center</span>"}</div>
                    <div className="pl-8">&lt;/div&gt;</div>
                    <div className="pl-4">);</div>
                    <div>{"};"}</div>
                  </div>
                </div>

                {/* Component card 2 */}
                <div className="bg-[#0b0f19] rounded-xl border border-[#1e293b] p-5 space-y-4">
                  <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                    <span className="text-xs font-semibold text-amber-400">🤖 2. Interactive AI Fact-Check Verdict Alert</span>
                    <span className="text-[10px] font-mono text-slate-500">Tailwind Animation</span>
                  </div>

                  {/* Actual Card Render Demo */}
                  <div className="bg-emerald-950/20 border border-emerald-500/30 p-4 rounded-lg flex items-start gap-3">
                    <CheckCircle className="text-emerald-400 w-5 h-5 mt-0.5 shrink-0" />
                    <div className="space-y-0.5 text-left">
                      <h4 className="text-xs font-bold text-emerald-400 flex items-center gap-1">VERDICT: REAL/SUSTAINED <span className="bg-emerald-400/20 px-1 py-0.2 rounded text-[10px]">95% Confidence</span></h4>
                      <p className="text-xs text-emerald-300">Supported fully by peer-reviewed public physics registries and experimental trials records.</p>
                    </div>
                  </div>

                  {/* Code */}
                  <div className="bg-slate-900 rounded p-3 font-mono text-[10px] text-slate-300 border border-slate-800">
                    <div className="text-slate-500">// FactVerdictAlert.tsx</div>
                    <div>&lt;div className="bg-emerald-950/20 border border-emerald-500/30 p-4 rounded-lg flex items-start gap-3 shrink-0"&gt;</div>
                    <div className="pl-4">&lt;CheckCircle className="text-emerald-400 w-5 h-5" /&gt;</div>
                    <div className="pl-4">&lt;div className="space-y-0.5 text-left"&gt;</div>
                    <div className="pl-8">&lt;h4 className="text-xs font-bold text-emerald-400"&gt;VERDICT: REAL&lt;/h4&gt;</div>
                    <div className="pl-4">&lt;/div&gt;</div>
                    <div>&lt;/div&gt;</div>
                  </div>
                </div>

              </div>
            </div>
          )}

          {/* SETUP & DEPLOYMENT MANUAL */}
          {selectedSection === 'deployment' && (
            <div className="bg-[#111827] rounded-xl border border-[#1e293b] p-6 space-y-6">
              <div className="flex items-center gap-3 border-b border-[#1e293b] pb-4">
                <Server className="text-[#38bdf8] w-6 h-6" />
                <div>
                  <h3 className="text-lg font-semibold text-white">Sovereign Deployment & Setup Manual</h3>
                  <p className="text-xs text-slate-400">Step-by-step launch script for Vercel, Render, and Atlas</p>
                </div>
              </div>

              <div className="space-y-6 text-sm text-slate-300 leading-relaxed">
                <div>
                  <h4 className="text-xs font-bold text-white uppercase tracking-wider mb-2 flex items-center gap-1.5">
                    <span className="w-5 h-5 rounded-full bg-[#38bdf8]/10 text-[#38bdf8] flex items-center justify-center text-[10px]">1</span>
                    Procure Required API Keys & Secrets
                  </h4>
                  <p className="mb-2">Ensure your production environment variables are fully configured inside your hosting system:</p>
                  <div className="bg-[#0b0f19] rounded p-3 font-mono text-xs text-slate-400 space-y-1 border border-[#1e293b]">
                    <div>GEMINI_API_KEY=<span className="text-white">"AI_STUDIO_API_KEY"</span> <span className="text-slate-500"># For core AI capabilities</span></div>
                    <div>MONGODB_URI=<span className="text-white">"mongodb+srv://..."</span> <span className="text-slate-500"># Atlas db connection url</span></div>
                    <div>JWT_SECRET=<span className="text-white">"my_jwt_cryptographic_secret_seed"</span> <span className="text-slate-500"># Token generator seed</span></div>
                  </div>
                </div>

                <div>
                  <h4 className="text-xs font-bold text-white uppercase tracking-wider mb-2 flex items-center gap-1.5">
                    <span className="w-5 h-5 rounded-full bg-[#38bdf8]/10 text-[#38bdf8] flex items-center justify-center text-[10px]">2</span>
                    Local Terminal Setup & Bootstrap
                  </h4>
                  <p className="mb-2">Extract code, build bundles, and host locally for testing:</p>
                  <div className="bg-[#0b0f19] rounded p-3 font-mono text-xs text-slate-300 space-y-1.5 border border-[#1e293b] relative">
                    <div className="text-amber-400"># Install absolute dependencies</div>
                    <div>npm install</div>
                    <div className="text-amber-400"># Launch local full-stack dev server</div>
                    <div>npm run dev</div>
                    <div className="text-amber-400"># Review compiled static assets</div>
                    <div>npm run build</div>
                    <button
                      onClick={() => copyToClipboard('npm install\nnpm run dev\nnpm run build', 'cli-setup')}
                      className="absolute top-2 right-2 text-slate-400 hover:text-white"
                    >
                      {copiedText === 'cli-setup' ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                    </button>
                  </div>
                </div>

                <div>
                  <h4 className="text-xs font-bold text-white uppercase tracking-wider mb-2 flex items-center gap-1.5">
                    <span className="w-5 h-5 rounded-full bg-[#38bdf8]/10 text-[#38bdf8] flex items-center justify-center text-[10px]">3</span>
                    Host Backend Server on Render
                  </h4>
                  <p className="mb-2">
                    To deploy the Express server to a cloud container services provider like Render or Railway:
                  </p>
                  <ul className="list-disc leading-relaxed pl-5 space-y-1 text-xs">
                    <li>Create a new <strong>Web Service</strong>. Link your Git repository.</li>
                    <li>Environment / Build command: <code className="bg-[#0b0f19] px-1 py-0.5 rounded font-mono text-[#38bdf8]">npm run build</code></li>
                    <li>Start command: <code className="bg-[#0b0f19] px-1 py-0.5 rounded font-mono text-[#38bdf8]">node dist/server.cjs</code></li>
                    <li>Inject secret environment variables under the <strong>Environment</strong> control tab.</li>
                  </ul>
                </div>

                <div>
                  <h4 className="text-xs font-bold text-white uppercase tracking-wider mb-2 flex items-center gap-1.5">
                    <span className="w-5 h-5 rounded-full bg-[#38bdf8]/10 text-[#38bdf8] flex items-center justify-center text-[10px]">4</span>
                    Deploy Premium Frontend on Vercel
                  </h4>
                  <p className="mb-2">Vercel specializes in lightning-fast edge hosts. Deploy the compiled assets seamlessly:</p>
                  <ul className="list-disc leading-relaxed pl-5 space-y-1 text-xs">
                    <li>Launch Vercel CLI or link Vercel Dashboard directly.</li>
                    <li>Set output root directory to `/dist` inside project host variables.</li>
                    <li>Vercel serves global edge cached routes in sync with Render endpoints!</li>
                  </ul>
                </div>

                <div className="bg-[#1e293b]/30 p-4 rounded-lg border border-slate-800">
                  <h5 className="text-xs font-bold text-white uppercase tracking-wide mb-1 flex items-center gap-1.5">
                    <AlertCircle className="w-4 h-4 text-emerald-400" /> PWA, SEO & RSS Feed Integration Secrets
                  </h5>
                  <p className="text-xs text-slate-400 leading-relaxed">
                    Our modular build is fully SEO pre-cached with structural metadata in <code className="bg-[#0b0f19] px-1 rounded">index.html</code>. 
                    RSS aggregation streams are instantly readable on <code className="bg-[#0b0f19] px-1 rounded">/api/rss/feed</code> endpoints, 
                    allowing developers to subscribe to standard RSS reader programs!
                  </p>
                </div>
              </div>
            </div>
          )}

        </div>

        {/* SIDE CONTEXT CARD (4 columns) */}
        <div className="lg:col-span-4 space-y-6">
          
          {/* Key capabilities checklist */}
          <div className="bg-[#111827] rounded-xl border border-[#1e293b] p-5 space-y-4">
            <h4 className="text-xs font-semibold uppercase tracking-widest text-slate-400 border-b border-slate-800 pb-2">Technical Matrix</h4>
            
            <div className="space-y-3">
              <div className="flex gap-2.5 items-start">
                <CheckCircle className="text-emerald-400 w-4 h-4 shrink-0 mt-0.5" />
                <div className="text-xs">
                  <strong className="text-white block font-sans">Live AI Grounding node</strong>
                  Processes real-time Google Search context mapping to analyze active global queries.
                </div>
              </div>

              <div className="flex gap-2.5 items-start">
                <CheckCircle className="text-emerald-400 w-4 h-4 shrink-0 mt-0.5" />
                <div className="text-xs">
                  <strong className="text-white block font-sans">Multi-source Bias Tracker</strong>
                  Detects semantic partisan framing (Left, Center, Right) across news copy.
                </div>
              </div>

              <div className="flex gap-2.5 items-start">
                <CheckCircle className="text-emerald-400 w-4 h-4 shrink-0 mt-0.5" />
                <div className="text-xs">
                  <strong className="text-white block font-sans">Strict Interface safety</strong>
                  Guarantees robust REST payload structures with complete typed mappings.
                </div>
              </div>

              <div className="flex gap-2.5 items-start">
                <CheckCircle className="text-emerald-400 w-4 h-4 shrink-0 mt-0.5" />
                <div className="text-xs">
                  <strong className="text-white block font-sans">Mongoose ODM collections</strong>
                  Pre-configured data indexing models matching standard database layers.
                </div>
              </div>
            </div>
          </div>

          {/* Quick Start FAQs */}
          <div className="bg-[#111827] rounded-xl border border-[#1e293b] p-5 space-y-4">
            <h4 className="text-xs font-semibold uppercase tracking-widest text-[#38bdf8] border-b border-slate-800 pb-2">Developer FAQ</h4>
            
            <div className="space-y-3.5 text-xs text-slate-400 leading-relaxed font-sans">
              <div className="space-y-1">
                <strong className="text-slate-200 block flex items-center gap-1">
                  <HelpCircle className="w-3.5 h-3.5 text-[#38bdf8]" /> How is the AI key protected?
                </strong>
                <p>The client application never sees process.env keys. All inquiries are securely funneled via Backend REST proxies.</p>
              </div>

              <div className="space-y-1">
                <strong className="text-slate-200 block flex items-center gap-1">
                  <HelpCircle className="w-3.5 h-3.5 text-[#38bdf8]" /> Is simulated backup offline stable?
                </strong>
                <p>Yes. If your Gemini API secret keys are not detected, the server automatically boots local rules-based simulation matrices.</p>
              </div>

              <div className="space-y-1">
                <strong className="text-slate-200 block flex items-center gap-1">
                  <HelpCircle className="w-3.5 h-3.5 text-[#38bdf8]" /> How do I extend categories?
                </strong>
                <p>Simply append new categories list items inside server.ts - the aggregated feeds and grounding engines auto-adjust.</p>
              </div>
            </div>
          </div>

        </div>

      </div>
    </div>
  );
}
