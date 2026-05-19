# Resume Analyzer — AI Interview Preparation Platform

A full-stack web application that helps job seekers prepare for interviews. Upload your resume (or describe your profile), paste a target job description, and the app uses **Google Gemini AI** to generate a personalized interview strategy: match score, technical & behavioral questions with model answers, skill-gap analysis, a multi-day preparation roadmap, and a downloadable **ATS-optimized resume PDF** tailored to the role.

---

## Table of Contents

- [Features](#features)
- [Tech Stack](#tech-stack)
- [Architecture](#architecture)
- [Project Structure](#project-structure)
- [Prerequisites](#prerequisites)
- [Environment Variables](#environment-variables)
- [Installation & Setup](#installation--setup)
- [Running the Application](#running-the-application)
- [User Flow](#user-flow)
- [Frontend Guide](#frontend-guide)
- [Backend Guide](#backend-guide)
- [API Reference](#api-reference)
- [Database Schemas](#database-schemas)
- [AI & PDF Pipeline](#ai--pdf-pipeline)
- [Authentication & Security](#authentication--security)
- [File Upload Rules](#file-upload-rules)
- [Troubleshooting](#troubleshooting)
- [Known Limitations](#known-limitations)
- [Future Improvements](#future-improvements)

---

## Features

| Feature | Description |
|--------|-------------|
| **User authentication** | Register, login, logout with JWT stored in HTTP-only cookies |
| **Resume upload** | Upload PDF resumes (up to 5 MB); text is extracted server-side |
| **Self-description fallback** | Provide a text profile if you do not have a resume file |
| **Job description analysis** | Paste up to 5,000 characters of the target job posting |
| **AI interview report** | Match score (0–100%), technical Q&A, behavioral Q&A, skill gaps, preparation plan |
| **Report history** | All reports saved per user in MongoDB with timestamps |
| **ATS resume PDF** | One-click download of a job-tailored, 1–2 page PDF resume |
| **Protected routes** | Interview features require authentication |

---

## Tech Stack

### Frontend (`/frontend`)

| Technology | Version | Purpose |
|------------|---------|---------|
| React | 19.x | UI library |
| Vite | 8.x | Dev server & build tool |
| React Router | 7.x | Client-side routing |
| Axios | 1.x | HTTP client (with credentials) |
| Sass | 1.x | Component styling |

### Backend (`/backend`)

| Technology | Version | Purpose |
|------------|---------|---------|
| Node.js | 18+ recommended | Runtime |
| Express | 5.x | REST API framework |
| MongoDB + Mongoose | 9.x | Database & ODM |
| JSON Web Token (JWT) | 9.x | Session tokens |
| bcryptjs | 3.x | Password hashing (10 salt rounds) |
| Multer | 2.x | Multipart file uploads (in-memory) |
| pdf-parse | 2.x | Extract text from uploaded PDFs |
| @google/genai | 2.x | Google Gemini AI integration |
| Puppeteer | 25.x | HTML → PDF conversion |
| Zod + zod-to-json-schema | 4.x / 3.x | Schema tooling (available; AI uses native Gemini schema) |
| cookie-parser | 1.x | Parse JWT cookies |
| cors | 2.x | Cross-origin requests with credentials |
| dotenv | 17.x | Environment configuration |
| nodemon | 3.x | Dev auto-reload |

---

## Architecture

```mermaid
flowchart TB
    subgraph Client["React Frontend (Vite :5173)"]
        UI[Pages: Login, Register, Home, Interview]
        CTX[AuthContext + InterviewContext]
        API_CLIENT[Axios withCredentials]
    end

    subgraph Server["Express Backend (:3000)"]
        AUTH_R["/api/auth"]
        INT_R["/api/interview"]
        MW_AUTH[JWT Auth Middleware]
        MW_UPLOAD[Multer Upload]
        CTRL[Controllers]
        AI[AI Service - Gemini]
        PDF[Puppeteer PDF Generator]
    end

    subgraph External["External Services"]
        GEMINI[Google Gemini API]
        MONGO[(MongoDB)]
    end

    UI --> CTX --> API_CLIENT
    API_CLIENT -->|HTTP + Cookies| AUTH_R
    API_CLIENT -->|HTTP + Cookies| INT_R
    INT_R --> MW_AUTH --> MW_UPLOAD --> CTRL
    CTRL --> AI --> GEMINI
    CTRL --> PDF
    CTRL --> MONGO
    AUTH_R --> MONGO
```

### Request flow (generate interview report)

1. User fills job description, optional self-description, and uploads a PDF on **Home**.
2. Frontend sends `multipart/form-data` to `POST /api/interview/`.
3. Backend verifies JWT cookie → parses PDF with **pdf-parse** → sends resume text + descriptions to **Gemini**.
4. Gemini returns structured JSON (match score, questions, skill gaps, plan).
5. Report is saved in MongoDB and returned to the client.
6. User navigates to **Interview** page to explore sections and download a tailored resume PDF.

---

## Project Structure

```
resumeanalyzer/
├── README.md
├── frontend/
│   ├── index.html
│   ├── package.json
│   ├── vite.config.js
│   ├── .env                          # VITE_API_URL
│   └── src/
│       ├── main.jsx                  # App entry point
│       ├── App.jsx                   # Providers wrapper
│       ├── apps.routes.jsx           # Route definitions
│       ├── style.scss                # Global styles
│       ├── style/
│       │   └── btn.scss
│       └── features/
│           ├── auth/
│           │   ├── auth.contex.jsx   # Auth state provider
│           │   ├── auth.form.scss
│           │   ├── components/
│           │   │   └── Protected.jsx # Route guard
│           │   ├── hooks/
│           │   │   └── useAuth.js
│           │   ├── pages/
│           │   │   ├── Login.jsx
│           │   │   └── Register.jsx
│           │   └── services/
│           │       └── auth.api.js
│           └── interview/
│               ├── interview.context.jsx
│               ├── hooks/
│               │   └── useInterview.js
│               ├── pages/
│               │   ├── Home.jsx      # Create report
│               │   └── Interview.jsx # View report
│               ├── services/
│               │   └── interview.api.js
│               └── style/
│                   ├── home.scss
│                   └── interview.scss
│
└── backend/
    ├── server.js                     # Entry: DB connect + listen
    ├── package.json
    ├── .env                          # Secrets (do not commit)
    └── src/
        ├── app.js                    # Express app & middleware
        ├── config/
        │   └── db.js                 # MongoDB connection
        ├── controllers/
        │   ├── auth.controller.js
        │   └── interview.controller.js
        ├── middleware/
        │   ├── auth.middleware.js
        │   └── file.middleware.js
        ├── models/
        │   ├── user.model.js
        │   ├── blacklist.model.js
        │   └── interviewReport.model.js
        ├── routes/
        │   ├── auth.route.js
        │   └── interview.route.js
        └── services/
            └── ai.service.js         # Gemini + Puppeteer
```

---

## Prerequisites

Before running the project, ensure you have:

- **Node.js** 18 or higher ([nodejs.org](https://nodejs.org))
- **npm** (comes with Node.js)
- **MongoDB** — local instance or [MongoDB Atlas](https://www.mongodb.com/cloud/atlas) cluster
- **Google Gemini API key** — from [Google AI Studio](https://aistudio.google.com/apikey)
- **Chromium** — installed automatically with Puppeteer on first PDF generation

---

## Environment Variables

### Backend (`backend/.env`)

Create `backend/.env` with the following variables:

```env
# MongoDB connection string
MONGO_URI=mongodb://localhost:27017/resume-analyzer
# Or MongoDB Atlas:
# MONGO_URI=mongodb+srv://<user>:<password>@<cluster>.mongodb.net/<dbname>

# Secret for signing JWT tokens (use a long random string in production)
JWT_SECRET=your_super_secret_jwt_key_here

# Frontend URL for CORS (must match where React runs)
CLIENT_URL=http://localhost:5173

# Google Gemini API key
GOOGLE_GENAI_API_KEY=your_google_genai_api_key_here

# Optional: server port (defaults to 3000)
PORT=3000
```

### Frontend (`frontend/.env`)

Create `frontend/.env`:

```env
# Backend base URL (no trailing slash)
VITE_API_URL=http://localhost:3000
```

> **Security:** Never commit `.env` files to version control. Add them to `.gitignore` if not already ignored. Rotate any keys that were accidentally exposed.

---

## Installation & Setup

### 1. Clone the repository

```bash
git clone <your-repo-url>
cd resumeanalyzer
```

### 2. Install backend dependencies

```bash
cd backend
npm install
```

### 3. Install frontend dependencies

```bash
cd ../frontend
npm install
```

### 4. Configure environment files

- Copy the [Environment Variables](#environment-variables) examples into `backend/.env` and `frontend/.env`.
- Replace placeholder values with your real MongoDB URI, JWT secret, and Gemini API key.

### 5. Start MongoDB

- **Local:** run `mongod` or start MongoDB as a service.
- **Atlas:** whitelist your IP and use the connection string in `MONGO_URI`.

---

## Running the Application

You need **two terminals** — one for the backend, one for the frontend.

### Terminal 1 — Backend

```bash
cd backend
npm run dev
```

Expected output:

```
MongoDB Connected...
Server is running on port 3000
```

### Terminal 2 — Frontend

```bash
cd frontend
npm run dev
```

Open the URL shown by Vite (typically **http://localhost:5173**).

### Production build (frontend only)

```bash
cd frontend
npm run build
npm run preview
```

> The backend is started with `node server.js` in production (no separate build step). Use a process manager like PM2 for deployment.

---

## User Flow

```mermaid
sequenceDiagram
    participant U as User
    participant F as Frontend
    participant B as Backend
    participant G as Gemini
    participant D as MongoDB

    U->>F: Register / Login
    F->>B: POST /api/auth/register or /login
    B->>D: Create / verify user
    B-->>F: Set JWT cookie

    U->>F: Upload resume + job description
    F->>B: POST /api/interview/ (multipart)
    B->>B: Parse PDF text
    B->>G: Generate structured report
    G-->>B: JSON report
    B->>D: Save interview report
    B-->>F: Report data
    F-->>U: Redirect to /interview/:id

    U->>F: Click "Download Resume"
    F->>B: POST /api/interview/resume/pdf/:id
    B->>G: Generate HTML resume
    B->>B: Puppeteer → PDF
    B-->>F: PDF blob
    F-->>U: File download
```

1. **Register** at `/register` or **login** at `/login`.
2. On **Home** (`/`), paste the job description and upload a resume (or add a self-description).
3. Click **Generate My Interview Strategy** (~30 seconds processing).
4. View the report at `/interview/:interviewId`.
5. Explore **Technical Questions**, **Behavioral Questions**, and **Road Map** tabs.
6. Check **Match Score** and **Skill Gaps** in the sidebar.
7. Click **Download Resume** for an ATS-friendly PDF.

---

## Frontend Guide

### Routing (`src/apps.routes.jsx`)

| Path | Component | Access |
|------|-----------|--------|
| `/login` | `Login` | Public |
| `/register` | `Register` | Public |
| `/` | `Home` | Protected |
| `/interview/:interviewId` | `Interview` | Protected |

### State management

- **AuthContext** — holds `user`, `loading`; used by `useAuth` hook.
- **InterviewContext** — holds `report`, `reports`, `loading`; used by `useInterview` hook.

### Key components

#### `Home.jsx`

- **Left panel:** Job description textarea (max 5,000 characters).
- **Right panel:** Resume file upload (PDF/DOCX accepted in UI; backend currently processes PDF via `pdf-parse`) or self-description textarea.
- **Footer:** Triggers `generateReport()` and navigates to the new report.
- **Recent reports:** Lists saved plans with job title, date, and match score.

#### `Interview.jsx`

- **Left nav:** Switch between Technical, Behavioral, and Road Map sections.
- **Center:** Question cards (expandable) or day-by-day preparation tasks.
- **Right sidebar:** Match score ring + skill gap tags (color-coded by severity).
- **Download Resume:** Calls PDF endpoint and triggers browser download.

#### `Protected.jsx`

- Shows loading state while checking auth.
- Redirects unauthenticated users to `/login`.

### API client configuration

Both `auth.api.js` and `interview.api.js` use Axios with:

```javascript
axios.create({
  baseURL: import.meta.env.VITE_API_URL,
  withCredentials: true,  // Sends JWT cookie on every request
});
```

### Styling

- Global: `src/style.scss`, `src/style/btn.scss`
- Auth forms: `src/features/auth/auth.form.scss`
- Interview UI: `src/features/interview/style/home.scss`, `interview.scss`

---

## Backend Guide

### Entry point (`server.js`)

1. Loads environment variables via `dotenv`.
2. Connects to MongoDB (`src/config/db.js`).
3. Starts Express on `process.env.PORT` or **3000**.

### Express app (`src/app.js`)

| Middleware | Purpose |
|------------|---------|
| `express.json()` | Parse JSON bodies |
| `cookie-parser` | Read `token` cookie |
| `cors` | Allow `CLIENT_URL` with `credentials: true` |

**Mounted routes:**

- `/api/auth` → `auth.route.js`
- `/api/interview` → `interview.route.js`

---

## API Reference

Base URL: `http://localhost:3000` (or your deployed backend URL).

All interview endpoints require a valid `token` cookie (set on login/register).

---

### Authentication — `/api/auth`

#### `POST /api/auth/register`

Create a new user account and sign in.

**Request body (JSON):**

```json
{
  "userName": "johndoe",
  "email": "john@example.com",
  "password": "securePassword123"
}
```

**Success `200`:**

```json
{
  "message": "User registered successfully",
  "user": {
    "id": "...",
    "userName": "johndoe",
    "email": "john@example.com"
  }
}
```

Sets `token` HTTP-only cookie (JWT, expires in **1 day**).

**Errors:**

| Status | Message |
|--------|---------|
| 400 | Missing fields / account already exists |
| 500 | Server error |

---

#### `POST /api/auth/login`

**Request body (JSON):**

```json
{
  "email": "john@example.com",
  "password": "securePassword123"
}
```

**Success `200`:** Same shape as register (sets cookie).

**Errors:**

| Status | Message |
|--------|---------|
| 400 | Invalid email or password |
| 500 | Server error |

---

#### `GET /api/auth/logout`

Requires `token` cookie.

**Success `200`:**

```json
{
  "message": "User logged out successfully!"
}
```

- Adds token to **blacklist** collection.
- Clears `token` cookie.

---

#### `GET /api/auth/me`

Requires valid, non-blacklisted `token` cookie.

**Success `200`:**

```json
{
  "message": "User fetched successfully",
  "user": {
    "id": "...",
    "userName": "johndoe",
    "email": "john@example.com"
  }
}
```

---

### Interview — `/api/interview`

#### `POST /api/interview/`

Generate a new AI interview report.

**Auth:** Required  
**Content-Type:** `multipart/form-data`

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `resume` | File | Recommended | PDF file (max 5 MB) |
| `jobDescription` | string | Yes | Target job posting text |
| `selfDescription` | string | Optional | Profile summary if no resume |

**Success `200`:**

```json
{
  "message": "Interview report generated successfully",
  "interviewReport": {
    "_id": "...",
    "user": "...",
    "jobTitle": "Senior Frontend Engineer",
    "jobDescription": "...",
    "resume": "extracted plain text...",
    "selfDescription": "...",
    "matchScore": 78,
    "technicalQuestions": [
      {
        "question": "...",
        "intention": "...",
        "answer": "..."
      }
    ],
    "behavioralQuestions": [ "..." ],
    "skillGaps": [
      { "skill": "System Design", "severity": "high" }
    ],
    "preparationPlan": [
      {
        "day": 1,
        "focus": "React fundamentals",
        "tasks": ["Review hooks", "Practice coding"]
      }
    ],
    "createdAt": "...",
    "updatedAt": "..."
  }
}
```

**Errors:**

| Status | Message |
|--------|---------|
| 401 | Unauthorized |
| 500 | Failed to generate interview report |

---

#### `GET /api/interview/`

List all interview reports for the logged-in user (summary fields only).

**Success `200`:**

```json
{
  "interviewReports": [
    {
      "_id": "...",
      "user": "...",
      "jobTitle": "...",
      "matchScore": 78,
      "createdAt": "...",
      "updatedAt": "..."
    }
  ]
}
```

Heavy fields (`resume`, `technicalQuestions`, etc.) are excluded via `.select()`.

---

#### `GET /api/interview/report/:id`

Fetch a single full report by ID (must belong to the current user).

**Success `200`:**

```json
{
  "interviewReport": { /* full document */ }
}
```

**Errors:**

| Status | Message |
|--------|---------|
| 404 | Report not found |
| 500 | Server error |

---

#### `POST /api/interview/resume/pdf/:interviewReportId`

Generate and download a tailored ATS resume PDF.

**Auth:** Required  
**Success `200`:** Raw PDF binary (`Content-Type: application/pdf`)

**Headers:**

```
Content-Disposition: attachment; filename=resume_<reportId>.pdf
```

**Errors:**

| Status | Message |
|--------|---------|
| 404 | Report not found |
| 500 | Failed to generate resume pdf |

---

## Database Schemas

### `users` collection

| Field | Type | Notes |
|-------|------|-------|
| `userName` | String | Unique, required |
| `email` | String | Unique, required |
| `password` | String | bcrypt hash, required |
| `createdAt` / `updatedAt` | Date | Auto timestamps |

### `blacklist` collection

| Field | Type | Notes |
|-------|------|-------|
| `token` | String | JWT string invalidated on logout |

### `interviewReport` collection

| Field | Type | Notes |
|-------|------|-------|
| `user` | ObjectId | Ref → `users` |
| `jobTitle` | String | AI-extracted role title |
| `jobDescription` | String | User-provided JD |
| `resume` | String | Extracted PDF plain text |
| `selfDescription` | String | Optional profile text |
| `matchScore` | Number | 0–100 |
| `technicalQuestions` | Array | `{ question, intention, answer }` |
| `behavioralQuestions` | Array | `{ question, intention, answer }` |
| `skillGaps` | Array | `{ skill, severity }` — severity: `low` \| `medium` \| `high` |
| `preparationPlan` | Array | `{ day, focus, tasks[] }` |
| `createdAt` / `updatedAt` | Date | Auto timestamps |

---

## AI & PDF Pipeline

### Model

- **Provider:** Google Generative AI (`@google/genai`)
- **Model ID:** `gemini-3-flash-preview`
- **Output format:** Structured JSON via `responseMimeType: "application/json"` and `responseSchema`

### Interview report generation

**Input:** Resume text + self description + job description  

**Output schema (enforced by Gemini):**

| Field | Type |
|-------|------|
| `matchScore` | number |
| `jobTitle` | string |
| `technicalQuestions` | array of Q&A + intention |
| `behavioralQuestions` | array of Q&A + intention |
| `skillGaps` | array of `{ skill, severity }` |
| `preparationPlan` | array of `{ day, focus, tasks }` |

### Resume PDF generation

1. Gemini generates `{ html: "<full resume HTML>" }` tailored to the job.
2. **Puppeteer** loads HTML in headless Chromium.
3. PDF exported as **A4** with margins: top/bottom 20mm, left/right 15mm.
4. Buffer streamed to client as file download.

**Design goals (prompted in AI):**

- Human-like, professional tone
- ATS-friendly structure
- 1–2 pages when printed
- Simple styling (colors/fonts allowed)

---

## Authentication & Security

| Mechanism | Implementation |
|-----------|----------------|
| Password storage | bcrypt hash, 10 salt rounds |
| Sessions | JWT in HTTP-only cookie, 1-day expiry |
| Logout | Token added to MongoDB blacklist; cookie cleared |
| Protected routes | `authMiddleware` verifies JWT + blacklist |
| CORS | Restricted to `CLIENT_URL`, credentials enabled |
| File uploads | 5 MB limit, in-memory storage (Multer) |

### JWT payload

```json
{
  "id": "<user MongoDB _id>",
  "userName": "<username>"
}
```

---

## File Upload Rules

| Rule | Value |
|------|-------|
| Max file size | **5 MB** |
| Storage | In-memory (`multer.memoryStorage()`) |
| Field name | `resume` |
| Parsing | `pdf-parse` extracts text from PDF buffer |
| UI accept attribute | `.pdf,.docx` |

> **Note:** DOCX upload is accepted in the UI label but the backend currently uses `pdf-parse`, which only processes PDF content. For reliable results, upload **PDF** files.

---

## Troubleshooting

### `MongoDB Connected...` never appears

- Check `MONGO_URI` in `backend/.env`.
- Ensure MongoDB is running or Atlas IP whitelist includes your machine.

### CORS errors in browser

- Verify `CLIENT_URL` in backend `.env` exactly matches the frontend origin (e.g. `http://localhost:5173`).
- Confirm `VITE_API_URL` points to the backend (e.g. `http://localhost:3000`).

### `401 Unauthorized` on interview routes

- Log in again to refresh the cookie.
- Ensure Axios `withCredentials: true` is set (already configured).
- Check that the token was not blacklisted after logout.

### AI generation fails (`500`)

- Validate `GOOGLE_GENAI_API_KEY` is set and active.
- Check API quota/billing in Google AI Studio.
- Review backend console logs for Gemini errors.

### PDF download fails

- First run may download Chromium via Puppeteer (requires disk space & network).
- On Linux servers, install required Chromium dependencies.

### Register sends `username` but API expects `userName`

The register API expects `userName`. Ensure the frontend passes `userName` in the request body (field name must match the backend).

---

## Known Limitations

- No email verification or password reset flow.
- No rate limiting on AI endpoints (cost exposure in production).
- Reports are tied to users but there is no admin dashboard.
- DOCX resume parsing is not implemented server-side.
- JWT is stored in cookies without explicit `httpOnly` / `secure` / `sameSite` flags in controller code (consider hardening for production).
- No automated tests (`npm test` exits with placeholder).

---

## Future Improvements

- [ ] Add `.env.example` files and root `.gitignore` for secrets
- [ ] DOCX parsing support (e.g. `mammoth` library)
- [ ] Rate limiting & request validation (Zod on API inputs)
- [ ] Explicit cookie security flags for production
- [ ] Docker Compose for one-command local setup
- [ ] Unit/integration tests for auth and interview flows
- [ ] Deploy frontend (Vercel/Netlify) + backend (Railway/Render)

---

## Scripts Reference

### Backend

| Command | Description |
|---------|-------------|
| `npm run dev` | Start server with nodemon (hot reload) |

### Frontend

| Command | Description |
|---------|-------------|
| `npm run dev` | Start Vite dev server |
| `npm run build` | Production build to `dist/` |
| `npm run preview` | Preview production build |
| `npm run lint` | Run ESLint |

---

## License

ISC (as specified in `backend/package.json`). Update this section if you change the license.

---

## Author

Built as a full-stack portfolio project demonstrating React, Node.js, MongoDB, and generative AI integration for career/interview preparation.
