# VolunAI — Full Stack App

AI-powered volunteer matching platform built with React + Node.js + Claude API.

## Quick Start

### 1. Backend
```bash
cd backend
npm install
npm start
# Runs on http://localhost:3001
```

### 2. Frontend (new terminal)
```bash
cd frontend
npm install
npm run dev
# Runs on http://localhost:5173
```

Open http://localhost:5173 in your browser.

## Features
- Sign up / Login (JWT auth)
- Browse & search 8 real opportunities
- Apply & withdraw applications
- AI Match — Claude ranks all opps by your profile fit
- AI Chatbot — ask anything about volunteering
- Profile editor with skills & interests

## AI Features
The AI Match and Chatbot use the Claude API.
Add your key to backend/.env:
```
ANTHROPIC_API_KEY=your_key_here
```
Get a key at: https://console.anthropic.com

## Tech Stack
- Frontend: React + Vite + React Router
- Backend: Node.js + Express + LowDB (JSON file DB)
- Auth: JWT + bcrypt
- AI: Claude claude-sonnet-4-20250514
