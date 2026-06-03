# 📰 NewsPulse AI

An AI-powered Real-Time News Aggregation Platform that delivers personalized, unbiased, and summarized news from multiple trusted sources. NewsPulse AI combines modern web technologies with Generative AI to help users stay informed efficiently.

![NewsPulse AI Banner](./public/banner.png)

## 🚀 Live Demo

Frontend: https://newspulse-ai.vercel.app

Backend API: https://newspulse-api.onrender.com

---

## 🌟 Overview

NewsPulse AI gathers news from various global sources, analyzes articles using AI, generates concise summaries, detects sentiment and bias, and provides a personalized reading experience.

Whether you're interested in Technology, Business, Sports, Politics, or World Affairs, NewsPulse AI delivers relevant updates in real time.

---

## ✨ Features

### 👤 User Features

- User Authentication
- Google OAuth Login
- Personalized News Feed
- Search News Articles
- Category-Based Browsing
- Save Articles
- Reading History
- Share Articles
- Dark / Light Theme
- Responsive Design

### 📰 News Features

- Real-Time News Fetching
- Trending Topics Detection
- Breaking News Banner
- Infinite Scrolling
- Multi-Source Aggregation
- Related News Recommendations
- RSS Feed Support

### 🤖 AI Features

- AI Article Summarization
- AI Headline Generator
- AI Fact Checker
- AI Sentiment Analysis
- AI Bias Detection
- AI Daily News Brief
- AI Topic Insights
- AI News Chatbot

### 📱 Progressive Web App

- Installable PWA
- Offline Reading
- Push Notifications
- Fast Loading Experience

---

## 🏗️ Tech Stack

### Frontend

- Next.js 15
- React 19
- TypeScript
- Tailwind CSS
- ShadCN UI
- Framer Motion
- React Query
- Zustand

### Backend

- Node.js
- Express.js
- MongoDB Atlas
- JWT Authentication
- NewsAPI
- Gemini AI
- Redis Caching

### Deployment

- Vercel (Frontend)
- Render (Backend)
- MongoDB Atlas (Database)

---

## 📂 Project Structure

```bash
newspulse-ai/
│
├── client/
│   ├── app/
│   ├── components/
│   ├── hooks/
│   ├── lib/
│   ├── services/
│   ├── store/
│   └── types/
│
├── server/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── services/
│   └── utils/
│
├── public/
├── screenshots/
└── README.md
```

---

## 📰 News Categories

- Technology
- Business
- Politics
- Sports
- Entertainment
- Science
- Health
- World News

---

## 🤖 AI Modules

### AI Summarizer

Generates concise article summaries using Gemini AI.

### AI Fact Checker

Analyzes article claims and highlights potentially misleading information.

### AI Bias Detector

Evaluates political and editorial bias across multiple news sources.

### AI Sentiment Analysis

Classifies news sentiment as:

- Positive
- Neutral
- Negative

### AI Daily Brief

Creates a personalized daily news digest based on user interests.

### AI News Assistant

Interactive chatbot for:

- News explanations
- Topic research
- Article discussions
- Current affairs questions

---

## 🔐 Authentication

### Features

- User Registration
- Login
- Google OAuth
- JWT Authentication
- Forgot Password
- Profile Management

### Roles

```text
User
Admin
```

---

## 🗄️ Database Schema

### User

```javascript
{
  name,
  email,
  password,
  avatar,
  preferences,
  bookmarks,
  readingHistory,
  role
}
```

### Article

```javascript
{
  title,
  source,
  author,
  content,
  category,
  image,
  publishedAt
}
```

### Bookmark

```javascript
{
  user,
  articleId,
  savedAt
}
```

### AI Summary

```javascript
{
  articleId,
  summary,
  sentiment,
  biasScore
}
```

### Notification

```javascript
{
  user,
  title,
  message,
  isRead
}
```

---

## 📊 Admin Dashboard

### Analytics

- Total Users
- Daily Active Users
- Trending Topics
- Article Engagement
- Category Performance

### Management

- User Management
- Content Analytics
- News Sources
- AI Reports
- Notification Center

---

## 📡 API Endpoints

### Authentication

```http
POST /api/auth/register
POST /api/auth/login
POST /api/auth/google
POST /api/auth/forgot-password
```

### News

```http
GET /api/news
GET /api/news/:id
GET /api/news/category/:category
GET /api/news/search
```

### AI Services

```http
POST /api/ai/summarize
POST /api/ai/fact-check
POST /api/ai/sentiment
POST /api/ai/bias-analysis
```

### User

```http
GET /api/user/profile
PUT /api/user/profile
POST /api/user/bookmark
GET /api/user/history
```

### Admin

```http
GET /api/admin/analytics
GET /api/admin/users
GET /api/admin/reports
```

---

## ⚙️ Environment Variables

### Frontend

```env
NEXT_PUBLIC_API_URL=
NEXT_PUBLIC_GEMINI_API_KEY=
```

### Backend

```env
PORT=
MONGODB_URI=

JWT_SECRET=
JWT_EXPIRE=

GOOGLE_CLIENT_ID=
GOOGLE_CLIENT_SECRET=

NEWS_API_KEY=
GEMINI_API_KEY=

REDIS_URL=
```

---

## 🧑‍💻 Installation

### Clone Repository

```bash
git clone https://github.com/yourusername/newspulse-ai.git

cd newspulse-ai
```

### Install Dependencies

```bash
# frontend
cd client
npm install

# backend
cd ../server
npm install
```

### Start Development Server

```bash
# frontend
npm run dev

# backend
npm run dev
```

---

## 📱 PWA Features

### Supported Features

- Install on Mobile/Desktop
- Offline Reading
- Push Notifications
- Background Sync
- Fast Caching

---

## 📈 Performance Optimizations

- Server-Side Rendering (SSR)
- Static Site Generation (SSG)
- Redis Caching
- Lazy Loading
- Infinite Scrolling
- Image Optimization

---

## 🎯 Future Enhancements

- Live TV News Integration
- Podcast News Summaries
- Regional Language News
- AI Voice Assistant
- Video News Summaries
- Stock Market Insights
- Election Tracking Dashboard
- Personalized Newsletters

---

## 📸 Screenshots

### Home Feed

<img src="./screenshots/home.png" width="100%" />

### Article Page

<img src="./screenshots/article.png" width="100%" />

### AI Summary

<img src="./screenshots/summary.png" width="100%" />

### Admin Dashboard

<img src="./screenshots/admin.png" width="100%" />

---

## 🔒 Security Features

- JWT Authentication
- Protected Routes
- Rate Limiting
- Input Validation
- Secure API Access
- Helmet Security Middleware
- XSS Protection

---

## 🤝 Contributing

Contributions are welcome.

1. Fork Repository
2. Create Feature Branch
3. Commit Changes
4. Push Changes
5. Create Pull Request

---

## 🏆 Project Highlights

✅ Full Stack Application

✅ AI-Powered Features

✅ Real-Time News Aggregation

✅ Modern UI/UX

✅ PWA Enabled

✅ Production Ready

✅ Admin Dashboard

✅ Responsive Design

---

## 📄 License

Licensed under the MIT License.

---

## 👨‍💻 Author

**Your Name**

Full Stack Developer | AI Enthusiast

GitHub: https://github.com/yourusername

LinkedIn: https://linkedin.com/in/yourprofile

Portfolio: https://yourportfolio.com

---

⭐ If you like this project, consider giving it a star on GitHub.

Made with ❤️ using Next.js, MongoDB, Gemini AI, and NewsAPI.
