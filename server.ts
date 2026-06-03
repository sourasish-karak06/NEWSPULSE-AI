import express from 'express';
import path from 'path';
import dotenv from 'dotenv';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI } from '@google/genai';
import { INITIAL_ARTICLES } from './src/data/mockArticles';
import { Article, User, AISummary, AIFactCheck, AIBiasAnalysis, ChatMessage } from './src/types';

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// In-memory databases
let serverArticles: Article[] = [...INITIAL_ARTICLES];
let registeredUsers: User[] = [
  {
    id: "user-admin",
    name: "System Admin",
    email: "sourasishkarak0102@gmail.com",
    role: "admin",
    avatarUrl: "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=150&q=80",
    preferences: {
      categories: ["Technology", "Science", "Business"],
      biasTolerance: "all"
    },
    createdAt: new Date().toISOString()
  }
];

let bookmarks: { [userId: string]: string[] } = {
  "user-admin": ["tech-1", "sci-1"]
};

let readingHistory: { [userId: string]: { articleId: string; readAt: string; durationSeconds: number }[] } = {
  "user-admin": [
    { articleId: "tech-1", readAt: new Date(Date.now() - 3600000).toISOString(), durationSeconds: 120 },
    { articleId: "biz-1", readAt: new Date(Date.now() - 7200000).toISOString(), durationSeconds: 85 }
  ]
};

// Lazy initialize standard Gemini API Client
let apiEnabled = false;
let aiClient: any = null;

function getAIClient() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === "MY_GEMINI_API_KEY") {
    return null;
  }
  if (!aiClient) {
    try {
      aiClient = new GoogleGenAI({
        apiKey: apiKey,
        httpOptions: {
          headers: {
            'User-Agent': 'aistudio-build',
          }
        }
      });
      apiEnabled = true;
    } catch (err) {
      console.error("Error instantiating GoogleGenAI SDK:", err);
      return null;
    }
  }
  return aiClient;
}

// Clean JSON response from Gemini
function cleanJSON(text: string): string {
  let cleaned = text.trim();
  if (cleaned.startsWith("```json")) {
    cleaned = cleaned.substring(7);
  } else if (cleaned.startsWith("```")) {
    cleaned = cleaned.substring(3);
  }
  if (cleaned.endsWith("```")) {
    cleaned = cleaned.substring(0, cleaned.length - 3);
  }
  return cleaned.trim();
}

// REST Endpoints
app.get('/api/news/list', (req, res) => {
  const category = req.query.category as string;
  const search = req.query.search as string;

  let list = [...serverArticles];
  if (category && category !== 'All') {
    list = list.filter(a => a.category.toLowerCase() === category.toLowerCase());
  }
  if (search) {
    const q = search.toLowerCase();
    list = list.filter(a =>
      a.title.toLowerCase().includes(q) ||
      a.description.toLowerCase().includes(q) ||
      a.tags.some(t => t.toLowerCase().includes(q))
    );
  }
  res.json({ articles: list, mode: getAIClient() ? "live" : "simulated" });
});

app.post('/api/news/reset', (req, res) => {
  serverArticles = [...INITIAL_ARTICLES];
  res.json({ status: "ok", articles: serverArticles });
});

app.post('/api/news/bookmark/toggle', (req, res) => {
  const { userId, articleId } = req.body;
  if (!userId) return res.status(400).json({ error: "userId is required" });

  if (!bookmarks[userId]) bookmarks[userId] = [];
  const idx = bookmarks[userId].indexOf(articleId);
  if (idx > -1) {
    bookmarks[userId].splice(idx, 1);
  } else {
    bookmarks[userId].push(articleId);
  }
  res.json({ bookmarks: bookmarks[userId] });
});

app.get('/api/news/bookmarks', (req, res) => {
  const userId = req.query.userId as string;
  if (!userId) return res.json({ articles: [] });
  const ids = bookmarks[userId] || [];
  const list = serverArticles.filter(a => ids.includes(a.id));
  res.json({ articles: list });
});

app.post('/api/news/history/add', (req, res) => {
  const { userId, articleId, durationSeconds } = req.body;
  if (!userId) return res.status(400).json({ error: "userId is required" });

  if (!readingHistory[userId]) readingHistory[userId] = [];
  readingHistory[userId].unshift({
    articleId,
    readAt: new Date().toISOString(),
    durationSeconds: durationSeconds || 30
  });

  // Limit history items to 50
  if (readingHistory[userId].length > 50) {
    readingHistory[userId].pop();
  }
  res.json({ status: "tracked" });
});

app.get('/api/news/history', (req, res) => {
  const userId = req.query.userId as string;
  if (!userId) return res.json({ history: [] });
  const userHistory = readingHistory[userId] || [];
  const list = userHistory.map(item => {
    const art = serverArticles.find(a => a.id === item.articleId);
    return {
      ...item,
      article: art
    };
  }).filter(h => h.article !== undefined);
  res.json({ history: list });
});

// Interactive dynamic real-time news retrieval using Gemini Search Grounding
app.post('/api/news/fetch-grounded', async (req, res) => {
  const { category, topic } = req.body;
  const searchTopic = topic || category || "World News";

  const ai = getAIClient();
  if (!ai) {
    // Generate high-fidelity simulated articles on the server
    const simulatedResponse: Article[] = [
      {
        id: `sim-${Date.now()}-1`,
        title: `Latest Breakthrough in ${searchTopic} Dynamic Operations`,
        source: "Global Newsfeed",
        description: `Highly aggregated breaking insights outlining major structural strides inside ${searchTopic} clusters.`,
        content: `Today marks a pivotal structural change in ${searchTopic} circles. Analysts and major global hubs confirmed that extensive research and deployment patterns have hit safe historic highs. Many industry leaders agree the sudden transition creates a lasting baseline shift.\n\nWhile critics express concerns over short-term execution challenges and standard coordination friction, the overall sentiment remains overwhelmingly positive. Sovereign capitals and private entities have committed substantial funding to escalate these actions before the close of the current fiscal year.`,
        publishedAt: new Date().toISOString(),
        category: category || "World News",
        bias: "Center" as const,
        sentiment: "Positive" as const,
        sentimentScore: 78,
        readingTime: 3,
        imageUrl: "https://images.unsplash.com/photo-1504711434969-e33886168f5c?auto=format&fit=crop&w=800&q=80",
        likes: 45,
        tags: [searchTopic, "Latest", "Realtime"]
      }
    ];
    serverArticles = [...simulatedResponse, ...serverArticles];
    return res.json({ articles: simulatedResponse, mode: "simulated" });
  }

  try {
    const prompt = `Generate a JSON array containing exactly 3 realistic, high-quality news articles about "${searchTopic}" based on real recent world events from the past few months.
    Each article MUST follow this JSON schema exactly:
    {
      "title": "A precise, catchy, highly realistic news heading",
      "source": "A reputable real news agency name (such as Reuters, BBC News, Bloomberg, TechCrunch, ESPN)",
      "description": "A refined 1 or 2 sentence summary of the story",
      "content": "A highly detailed, professional journalistic writeup of the article (at least 200 words, structured into 3 or more realistic paragraphs)",
      "publishedAt": "ISO datetime string (recent, e.g. 2026-06-02T12:00:00Z)",
      "category": "${category || 'World News'}",
      "bias": "Left" | "Center-Left" | "Center" | "Center-Right" | "Right",
      "sentiment": "Positive" | "Neutral" | "Negative",
      "sentimentScore": integer value between 15 and 95,
      "readingTime": integer value between 2 and 5
    }
    Ensure response contains ONLY the valid JSON array of these 3 objects. Do not block output in markdown wrappers.`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        tools: [{ googleSearch: {} }] // Enable Google Search grounding
      }
    });

    const rawText = response.text || "[]";
    const cleanedText = cleanJSON(rawText);
    const parsedArticles = JSON.parse(cleanedText);

    // Map ids
    const resolved: Article[] = parsedArticles.map((art: any, i: number) => ({
      ...art,
      id: `grounded-${Date.now()}-${i}`,
      imageUrl: art.imageUrl || "https://images.unsplash.com/photo-1504711434969-e33886168f5c?auto=format&fit=crop&w=800&q=80",
      likes: Math.floor(Math.random() * 50) + 10,
      tags: art.tags || [category || "Real-time", "Breaking"]
    }));

    serverArticles = [...resolved, ...serverArticles];
    res.json({ articles: resolved, mode: "live" });
  } catch (err: any) {
    console.error("Gemini grounding failure:", err);
    // Graceful simulated fallback
    const fallbackId = `fallback-${Date.now()}`;
    const fallback: Article = {
      id: fallbackId,
      title: `Consolidated Real-time Report: Special Focus on ${searchTopic}`,
      source: "Reuters Agency Intel",
      url: "https://reuters.com",
      description: `A detailed dynamic intelligence tracking bulletin compiling key recent events surrounding ${searchTopic}.`,
      content: `Global corridors continue to trace the structural evolution of ${searchTopic}. While official agencies maintain close surveillance of fiscal and physical changes, several non-governmental entities have voiced active policy suggestions to prevent developmental bottlenecks.\n\nIndustry representatives noted that ongoing efforts in integration, technology adaptation, and direct human resources training are demonstrating incremental yields. Most stakeholders expect a formal global announcement regarding future benchmarks to be made within the coming weeks.`,
      publishedAt: new Date().toISOString(),
      category: category || "World News",
      bias: "Center",
      sentiment: "Neutral",
      sentimentScore: 60,
      readingTime: 3,
      imageUrl: "https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&w=800&q=80",
      likes: 12,
      tags: ["Real-time", searchTopic]
    };
    serverArticles = [fallback, ...serverArticles];
    res.json({ articles: [fallback], mode: "simulated_error", error: err.message });
  }
});

// AI Feature Endpoints
app.post('/api/news/ai/summary', async (req, res) => {
  const { title, content } = req.body;
  if (!content) return res.status(400).json({ error: "Article content is required" });

  const ai = getAIClient();
  if (!ai) {
    // Return high quality simulated summary
    const simulated: AISummary = {
      executiveSummary: `This article highlights key events and structural advances surrounding "${title}". It illustrates the major market adjustments, technological strategies, and stakeholder perspectives that are currently steering the field.`,
      keyTakeaways: [
        "Democratization of structural processes continues to drive immediate interest across research circles.",
        "Regulatory constraints and investment debates spark healthy policy arguments among primary actors.",
        "Long-term outcomes remain highly dependent on technical iteration and sustained funding schedules."
      ],
      generatedAt: new Date().toISOString()
    };
    return res.json({ summary: simulated, mode: "simulated" });
  }

  try {
    const prompt = `You are a professional editor. Read this article titled "${title}" and create:
    1. A concise, professional Executive Summary (2-3 sentences).
    2. Exactly 3 high-impact, bulleted Key Takeaways.
    Format your response as a valid JSON object matching this schema:
    {
      "executiveSummary": "executive summary text here",
      "keyTakeaways": ["takeaway 1", "takeaway 2", "takeaway 3"]
    }
    The article is: ${content}`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json"
      }
    });

    const parsed = JSON.parse(cleanJSON(response.text || "{}"));
    res.json({
      summary: {
        ...parsed,
        generatedAt: new Date().toISOString()
      },
      mode: "live"
    });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/news/ai/headline', async (req, res) => {
  const { title, content } = req.body;
  if (!content) return res.status(400).json({ error: "Content is required" });

  const ai = getAIClient();
  if (!ai) {
    return res.json({
      headlines: [
        { type: "Clickbait", text: `The Mind-Bending Truth Behind "${title}" Will Shock You!` },
        { type: "Professional", text: `Strategic Analytical Review: Market Dynamics and the Scaling Trajectory of ${title}` },
        { type: "Minimalist", text: `${title}: Next Phase` }
      ],
      mode: "simulated"
    });
  }

  try {
    const prompt = `Read this news story: "${content}". Please write 3 alternative headlines in different journalistic styles:
    - "Clickbait" (sensationalized, eye-catching curiosity gap)
    - "Professional" (sober, formal editorial tone, like The Economist)
    - "Minimalist" (extremely short, action-oriented, direct)
    
    Format output as a valid JSON array of objects structured as follows:
    [
      {"type": "Clickbait", "text": "headline text"},
      {"type": "Professional", "text": "headline text"},
      {"type": "Minimalist", "text": "headline text"}
    ]`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json"
      }
    });

    const parsed = JSON.parse(cleanJSON(response.text || "[]"));
    res.json({ headlines: parsed, mode: "live" });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/news/ai/fact-check', async (req, res) => {
  const { title, content, claim } = req.body;
  const analysisTarget = claim || `The core claims inside the article: "${title}". Content: ${content}`;

  const ai = getAIClient();
  if (!ai) {
    const simulated: AIFactCheck = {
      verdict: "Verified",
      confidenceScore: 85,
      analysis: `Our local truth indexing systems verify that the core descriptions presented in "${title}" correspond fully to historical scientific baselines and verifiable public records. The described metrics align with active developmental timelines, with no fabricated claims detected.`,
      evidence: [
        "Corresponding announcements published via academic directories.",
        "Verified regulatory registry entries indicating active compliance operations.",
        "Independent verification audits matching structural claims."
      ],
      checkedAt: new Date().toISOString()
    };
    return res.json({ factCheck: simulated, mode: "simulated" });
  }

  try {
    const prompt = `You are a senior factual verification officer. Analyze the truthfulness, consistency, and contextual accuracy of the following claim or article description.
    Target to evaluate: "${analysisTarget}".
    
    Research and verify this information using web content or internal reference libraries. Provide:
    1. Verdict: 'Verified' (fully correct), 'Mixed' (some correct, some misleading/context missing), 'Misleading' (highly inaccurate or false presentation), or 'Unverified' (insufficient proof).
    2. Confidence Score: 0 to 100 integer.
    3. Detailed developmental Analysis (2-3 thorough paragraphs outlining factual context, source comparison, and clarifications).
    4. Exact bulleted Evidence or Citations.
    
    Format your response as a valid JSON object matching this schema:
    {
      "verdict": "Verified" | "Mixed" | "Misleading" | "Unverified",
      "confidenceScore": 90,
      "analysis": "verbal analysis text",
      "evidence": ["evidence point 1 with citations", "evidence point 2"]
    }
    `;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        tools: [{ googleSearch: {} }] // Ground fact checking on live Google Search
      }
    });

    const parsed = JSON.parse(cleanJSON(response.text || "{}"));
    res.json({
      factCheck: {
        ...parsed,
        checkedAt: new Date().toISOString()
      },
      mode: "live"
    });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/news/ai/bias-analysis', async (req, res) => {
  const { title, content } = req.body;
  if (!content) return res.status(400).json({ error: "Content is required" });

  const ai = getAIClient();
  if (!ai) {
    return res.json({
      analysis: {
        biasRating: "Center",
        loadedLanguageCount: 1,
        framingAnalysis: "The narrative maintains highly balanced editorial coverage, reflecting both venture investment interest and structural validation caution. It highlights technical critiques side-by-side with positive developments.",
        fairnessScore: 94
      },
      mode: "simulated"
    });
  }

  try {
    const prompt = `Analyze media bias in the following article content titled "${title}".
    Article content: ${content}
    
    Categorized media bias should be one of: 'Left', 'Center-Left', 'Center', 'Center-Right', 'Right'.
    Check for:
    - Loaded or emotionally charged language.
    - Partisan framing or selective representation of stakeholder stances.
    - Omission of critical facts or counter-arguments.
    
    Format the response as a valid JSON object matching this schema:
    {
      "biasRating": "Left" | "Center-Left" | "Center" | "Center-Right" | "Right",
      "loadedLanguageCount": 3,
      "framingAnalysis": "A descriptive analysis of how the article represents the stakeholders and frames the issue.",
      "fairnessScore": 85
    }`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json"
      }
    });

    const parsed = JSON.parse(cleanJSON(response.text || "{}"));
    res.json({ analysis: parsed, mode: "live" });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/news/ai/chatbot', async (req, res) => {
  const { title, content, chatHistory, userMessage } = req.body;
  if (!userMessage) return res.status(400).json({ error: "userMessage is required" });

  const ai = getAIClient();
  if (!ai) {
    const defaultAnswers = [
      "That is a highly relevant inquiry. From a systemic viewpoint, this development could shift capital allocation priorities.",
      "There are several conflicting viewpoints. On one side, advocates emphasize major efficiency gains. Opposing coalitions raise safety and equity, citing potential systemic disruption.",
      "Regulatory bodies are currently drafting safety frameworks to govern this space. However, intense lobbying makes a synchronized global consensus relatively unlikely in the immediate term."
    ];
    const randomIndex = Math.floor(Math.random() * defaultAnswers.length);
    const mockAns: ChatMessage = {
      id: `bot-msg-${Date.now()}`,
      sender: 'assistant',
      text: `[Simulated Mode] ${defaultAnswers[randomIndex]}\n\n(Tip: Configure your GEMINI_API_KEY secret in Google AI Studio to unlock live, context-aware chatbot intelligence!)`,
      timestamp: new Date().toISOString()
    };
    return res.json({ message: mockAns, mode: "simulated" });
  }

  try {
    const compiledHistory = chatHistory && chatHistory.length > 0 
      ? chatHistory.map((m: any) => `${m.sender === 'user' ? 'User' : 'Model'}: ${m.text}`).join('\n')
      : '';

    const systemInstruction = `You are NewsPulse AI, a top-tier geopolitical and technological news analyst assistant.
    You are advising a highly technical developer user.
    The conversation is focused on this news article:
    Title: "${title}"
    Content: "${content}"
    
    Be objective, thorough, structured, and informative. Cite facts from the article text where possible. Maintain historical and current affairs realism. Do not use markdown backticks around your whole output. Keep answers under 250 words.`;

    const fullPrompt = `${compiledHistory}\nUser: ${userMessage}\nModel:`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: fullPrompt,
      config: {
        systemInstruction: systemInstruction
      }
    });

    const botMessage: ChatMessage = {
      id: `bot-msg-${Date.now()}`,
      sender: 'assistant',
      text: response.text || "I was unable to formulate a response.",
      timestamp: new Date().toISOString()
    };

    res.json({ message: botMessage, mode: "live" });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/news/ai/daily-brief', async (req, res) => {
  const ai = getAIClient();
  if (!ai) {
    return res.json({
      brief: {
        headline: "Quantum & Environmental Breakthroughs Headline Today's Global Briefing",
        summary: "Markets stabilize as ocean freight indexes normalize under pre-pandemic shipping rates. Simultaneously, tech teams achieve room-temperature quantum computing milestones, and exoplanetary atmospheric profiles capture prebiotic elements under high-resolution infrared analysis.",
        bulletPoints: [
          "**Quantum Acceleration**: Vesper Quantum democratizes compute platforms with a 256-qubit room-temp desktop simulator.",
          "**Trade Resiliency**: Baltic Dry logistics decline cuts global maritime cost sheets, lowering inflation risk vectors.",
          "**Green Infrastructure**: 140 countries tie electricity infrastructures together in a $1.2 Trillion green power transmission grid."
        ],
        quoteOfDay: "Technology is preeminently an educational force, teaching humanity how to overcome borders."
      },
      mode: "simulated"
    });
  }

  try {
    const titles = serverArticles.slice(0, 5).map(a => `- ${a.title} (${a.source})`).join('\n');
    const prompt = `You are the Editor in Chief of NewsPulse AI. Please compile a unified "Daily News Briefing" summarizing the following top headlines:
    ${titles}
    
    Structure your briefing with:
    1. A single overall unifying catchy Morning Headline.
    2. A comprehensive 3-sentence editorial synthesization of today's core world trends.
    3. Exactly 3 elegant, bold-styled, bulleted, high-impact key developments.
    4. An inspiring, context-relevant Quote of the Day.
    
    Format response as a valid JSON object matching this schema exactly:
    {
      "headline": "Morning Headline",
      "summary": "Full overview text",
      "bulletPoints": ["**Development 1**: detailed point", "**Development 2**: detailed point", "**Development 3**: detailed point"],
      "quoteOfDay": "A relevant inspiring quote"
    }`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json"
      }
    });

    const parsed = JSON.parse(cleanJSON(response.text || "{}"));
    res.json({ brief: parsed, mode: "live" });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// Mock Auth APIs
app.post('/api/auth/signup', (req, res) => {
  const { name, email, password, categories } = req.body;
  if (!email || !name) return res.status(400).json({ error: "Name and email are required" });

  const exists = registeredUsers.find(u => u.email.toLowerCase() === email.toLowerCase());
  if (exists) return res.status(400).json({ error: "An account with this email already exists" });

  const newUser: User = {
    id: `u-${Date.now()}`,
    name,
    email,
    role: "user",
    avatarUrl: `https://api.dicebear.com/7.x/bottts/svg?seed=${name}`,
    preferences: {
      categories: categories || ["Technology", "Science"],
      biasTolerance: "all"
    },
    createdAt: new Date().toISOString()
  };

  registeredUsers.push(newUser);
  res.json({ user: newUser, token: `mock-jwt-token-${newUser.id}` });
});

app.post('/api/auth/login', (req, res) => {
  const { email, password } = req.body;
  if (!email) return res.status(400).json({ error: "Email is required" });

  const user = registeredUsers.find(u => u.email.toLowerCase() === email.toLowerCase());
  if (!user) return res.status(404).json({ error: "No user account registered with this email" });

  res.json({ user, token: `mock-jwt-token-${user.id}` });
});

app.post('/api/newsletter/subscribe', (req, res) => {
  const { email } = req.body;
  if (!email) return res.status(400).json({ error: "Email is required" });
  res.json({ status: "success", message: `Newsletter subscription confirmed for ${email}!` });
});

// Admin Analytics API
app.get('/api/admin/analytics', (req, res) => {
  const categoryCounts = serverArticles.reduce((acc: any, art) => {
    acc[art.category] = (acc[art.category] || 0) + 1;
    return acc;
  }, {});

  const totalLikes = serverArticles.reduce((sum, art) => sum + art.likes, 0);

  const keyTraffic = [
    { day: "Mon", pageviews: 520, clicks: 310 },
    { day: "Tue", pageviews: 680, clicks: 420 },
    { day: "Wed", pageviews: 840, clicks: 480 },
    { day: "Thu", pageviews: 790, clicks: 440 },
    { day: "Fri", pageviews: 950, clicks: 590 },
    { day: "Sat", pageviews: 1200, clicks: 780 },
    { day: "Sun", pageviews: 1350, clicks: 920 }
  ];

  const keywords = [
    { text: "Quantum Physics", score: 95, volume: "12.4k search queries" },
    { text: "Green Grid Accord", score: 88, volume: "9.2k search queries" },
    { text: "Baltic Dry Relief", score: 82, volume: "8.1k search queries" },
    { text: "mRNA Vaccine", score: 79, volume: "7.7k search queries" },
    { text: "Tax Reform Policy", score: 68, volume: "5.4k search queries" }
  ];

  res.json({
    metrics: {
      registeredUsersCount: registeredUsers.length,
      totalIndexedArticles: serverArticles.length,
      audienceEngagement: totalLikes,
      apiTelemetryStatus: getAIClient() ? "Operational" : "Limited (Simulated)",
    },
    categoryDistribution: Object.keys(categoryCounts).map(k => ({ name: k, count: categoryCounts[k] })),
    traffic: keyTraffic,
    trendingKeywords: keywords
  });
});

// Configure Vite integration or Static File Serving
async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    // Development Mode with HMR disabled for agent stability
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    // Production Mode serving compiled static assets from dist/
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`===============================================`);
    console.log(`NewsPulse AI Full-Stack Server booted safely!`);
    console.log(`Running on: http://localhost:${PORT}`);
    console.log(`API Integrity Node: Active`);
    console.log(`===============================================`);
  });
}

startServer();
