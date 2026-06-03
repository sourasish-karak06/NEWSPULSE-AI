export interface Article {
  id: string;
  title: string;
  source: string;
  url?: string;
  description: string;
  content: string;
  publishedAt: string;
  category: string;
  bias: 'Left' | 'Center-Left' | 'Center' | 'Center-Right' | 'Right';
  sentiment: 'Positive' | 'Neutral' | 'Negative';
  sentimentScore: number; // e.g., 0 to 100
  readingTime: number; // in minutes
  imageUrl?: string;
  likes: number;
  tags: string[];
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: 'user' | 'admin';
  avatarUrl?: string;
  preferences: {
    categories: string[];
    biasTolerance: 'all' | 'unbiased-only' | 'balanced-mix';
  };
  createdAt: string;
}

export interface Bookmark {
  id: string;
  articleId: string;
  savedAt: string;
}

export interface ReadingHistoryItem {
  id: string;
  articleId: string;
  readAt: string;
  durationSeconds: number;
}

export interface AISummary {
  keyTakeaways: string[];
  executiveSummary: string;
  generatedAt: string;
}

export interface AIFactCheck {
  verdict: 'Verified' | 'Mixed' | 'Misleading' | 'Unverified';
  confidenceScore: number; // 0 to 100
  analysis: string;
  evidence: string[];
  checkedAt: string;
}

export interface AIBiasAnalysis {
  biasRating: 'Left' | 'Center-Left' | 'Center' | 'Center-Right' | 'Right';
  loadedLanguageCount: number;
  framingAnalysis: string;
  fairnessScore: number; // 0 - 100
}

export interface ChatMessage {
  id: string;
  sender: 'user' | 'assistant';
  text: string;
  timestamp: string;
}

export interface NotificationItem {
  id: string;
  title: string;
  message: string;
  type: 'breaking' | 'personalized' | 'system';
  createdAt: string;
  read: boolean;
}

// Structs for documentation page details
export interface DevCodeFile {
  name: string;
  path: string;
  type: 'file' | 'folder';
  children?: DevCodeFile[];
  content?: string;
  language?: string;
}

export interface APIEndpoint {
  method: 'GET' | 'POST' | 'PUT' | 'DELETE';
  path: string;
  description: string;
  requestBody?: string;
  responseBody: string;
}
