# 🚀 AI-Powered Resume Analysis + Job Recommendation

A full-stack web application that analyzes resumes using AI, scrapes job listings, and provides personalized job recommendations with match scoring. Features an AI chatbot, PDF report exports, resume history tracking, and a premium glassmorphism UI.

## ✨ Key Features

| Feature | Description |
|---------|-------------|
| 🔍 **AI Resume Analysis** | Upload PDF resumes and get AI-powered scoring, strengths, weaknesses, and suggestions |
| 💼 **Smart Job Matching** | Scrape job listings and get skill-based match scores with gap analysis |
| 📥 **PDF Report Export** | Download beautifully formatted PDF reports of your resume analysis |
| 📜 **Resume History** | Track all uploaded resumes with timeline view, scores, and re-analyze capability |
| 🤖 **AI Career Chatbot** | Floating AI assistant for resume tips, interview prep, and career advice |
| 🔐 **Auth & Password Reset** | JWT auth with show/hide password toggle and forgot/reset password flow |
| 🏠 **Premium Landing Page** | Animated hero section, feature cards, how-it-works steps, and CTA |
| 📱 **Responsive Design** | Mobile hamburger menu, adaptive layouts, glassmorphism UI |
| 🔔 **Toast Notifications** | Slide-in success/error/info notifications across the app |

## 🏗️ Tech Stack

| Layer | Technology |
|-------|-----------|
| **Frontend** | React 19 (Vite), JSX, Plain CSS |
| **Backend** | Node.js, Express.js |
| **Database** | MongoDB (Mongoose) |
| **Auth** | JWT, bcrypt, crypto (password reset tokens) |
| **AI** | OpenAI GPT API (with demo fallback) |
| **Scraping** | Puppeteer |
| **PDF Parsing** | pdf-parse |
| **PDF Export** | jsPDF |

## 📁 Project Structure

```
├── backend/
│   ├── config/         # Database configuration
│   ├── controllers/
│   │   ├── authController.js       # Register, Login, Forgot/Reset Password
│   │   ├── uploadController.js     # Resume upload + PDF parsing
│   │   ├── analysisController.js   # AI-powered resume analysis
│   │   ├── jobsController.js       # Job scraping
│   │   ├── chatbotController.js    # AI chatbot with demo fallback
│   │   └── recommendationsController.js
│   ├── middleware/     # Auth, validation, error handling
│   ├── models/         # Mongoose schemas (User, Resume, Job, Recommendation)
│   ├── routes/         # Express router definitions
│   ├── services/       # Business logic (analysis, scraping, matching)
│   ├── utils/          # Logger utility
│   ├── tests/          # Jest + Supertest tests
│   └── server.js       # Entry point
├── frontend/
│   └── src/
│       ├── components/
│       │   ├── Navbar.jsx        # Navigation with mobile hamburger menu
│       │   ├── Footer.jsx        # Site footer with links + social icons
│       │   ├── ChatBot.jsx       # Floating AI chatbot widget
│       │   ├── Toast.jsx         # Toast notification system
│       │   └── ProtectedRoute.jsx
│       ├── context/    # AuthContext (JWT management)
│       ├── pages/
│       │   ├── Landing.jsx       # Hero + features + CTA
│       │   ├── Login.jsx         # With password toggle + forgot link
│       │   ├── Register.jsx      # With password toggles
│       │   ├── ForgotPassword.jsx
│       │   ├── ResetPassword.jsx
│       │   ├── Upload.jsx        # Drag & drop + PDF download
│       │   └── Dashboard.jsx     # Tabs: overview, analysis, jobs, skills, history
│       └── services/
│           ├── api.js            # Axios API client
│           └── pdfExport.js      # PDF report generator
├── .env.example        # Environment variables template
└── README.md
```

## 🔌 API Endpoints

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| POST | `/api/auth/register` | Register new user | No |
| POST | `/api/auth/login` | Login & get JWT | No |
| GET | `/api/auth/me` | Get current user | Yes |
| POST | `/api/auth/forgot-password` | Request password reset token | No |
| POST | `/api/auth/reset-password` | Reset password with token | No |
| POST | `/api/upload` | Upload resume (PDF) | Yes |
| GET | `/api/upload` | List user's resumes | Yes |
| GET | `/api/upload/:id` | Get specific resume | Yes |
| DELETE | `/api/upload/:id` | Delete resume | Yes |
| POST | `/api/analysis/:resumeId` | Trigger AI analysis | Yes |
| GET | `/api/analysis/:resumeId` | Get analysis results | Yes |
| POST | `/api/jobs/scrape` | Scrape job listings | Yes |
| GET | `/api/jobs` | List scraped jobs | Yes |
| GET | `/api/recommendations/:resumeId` | Get job matches | Yes |
| POST | `/api/chatbot` | Send message to AI chatbot | Yes |
| GET | `/api/health` | Health check | No |

## 🚀 Quick Start

### Prerequisites
- Node.js 18+
- MongoDB (local or Atlas)
- OpenAI API key (optional — app works with demo analysis without it)

### 1. Clone & Configure

```bash
cp .env.example .env
# Edit .env with your values:
#   MONGODB_URI=mongodb://localhost:27017/resume-analyzer
#   JWT_SECRET=your_secret_key
#   OPENAI_API_KEY=sk-...  (optional)
```

### 2. Install Dependencies

```bash
# Backend
cd backend && npm install

# Frontend
cd ../frontend && npm install
```

### 3. Run Development Servers

```bash
# Terminal 1 - Backend (port 5000)
cd backend && npm run dev

# Terminal 2 - Frontend (port 5173)
cd frontend && npm run dev
```

### 4. Open the App

Visit `http://localhost:5173` in your browser.

## 🧪 Running Tests

```bash
cd backend && npm test
```

Tests cover:
- Health check endpoint
- Auth validation (register/login)
- Protected endpoint authorization
- Matching service unit tests
- Analysis service fallback behavior

## 📋 Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `PORT` | Backend server port | `5000` |
| `MONGODB_URI` | MongoDB connection string | `mongodb://localhost:27017/resume-analyzer` |
| `JWT_SECRET` | JWT signing secret | — (required) |
| `OPENAI_API_KEY` | OpenAI API key | — (optional, demo mode if missing) |
| `NODE_ENV` | Environment | `development` |
| `FRONTEND_URL` | CORS origin | `http://localhost:5173` |

## 📦 Week-wise Modules

1. **Week 1-2**: Project setup, authentication (JWT + bcrypt)
2. **Week 3-4**: Resume upload, PDF parsing, skill extraction
3. **Week 5-6**: OpenAI LLM resume analysis
4. **Week 7-8**: Job scraping with Puppeteer
5. **Week 9-10**: Job–resume matching & scoring algorithm
6. **Week 11-12**: Dashboard UI, testing, deployment
7. **Week 13-14**: AI chatbot, PDF exports, password reset, premium UI polish

## 📄 License

MIT
