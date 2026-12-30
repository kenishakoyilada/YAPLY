# YAPLY – Say It. YAPLY Gets It.

**Live Deployment:** https://yaply-peach.vercel.app

YAPLY is a next-generation multilingual AI voice and conversational intelligence platform that combines browser-native speech recognition, natural language understanding (**ContextSense**), multilingual communication, and text-to-speech playback in a single futuristic SaaS interface.

## Problem Statement

Modern digital communication frequently breaks down because of:
- **Language barriers** for regional-language speakers.
- **Repetitive conversations** where users must restate dates, departments, or order IDs.
- **Slow support** caused by rigid forms and keyword-only chatbots.
- **Misunderstood requests** lacking intent and context tracking.
- **Accessibility limitations** in audio-only or text-only tools.

## Solution Description

YAPLY solves these challenges with:
- **AI Voice Studio**: Interactive animated microphone button, waveform visualization, live transcription, browser Web Speech recognition, natural `speechSynthesis` playback with interrupt/mute/replay controls, and text fallback.
- **ContextSense Intelligence Engine**: Structured server-side state tracking intent, topic, extracted entities (department, date, time, reference ID), language history, and unresolved questions across multi-turn conversations.
- **Multilingual Language Studio**: Priority support for **English, Telugu, Hindi, Tamil, Kannada, Malayalam, and Bengali**, with automatic language detection, meaning-preserving translation, and mid-conversation language switching.
- **Smart AI Text Chat**: Multi-turn messaging with suggested prompts, timestamps, copy/voice playback, ratings, and ContextSense inspection.
- **Conversation History & Insights Dashboard**: Searchable/filterable persistent history plus interactive Recharts analytics for total conversations, voice vs. text split, language distribution, intents, response time, unresolved topics, and feedback.
- **Built-In Accessibility & Privacy**: Adjustable text size, high contrast, live captions, simple-language mode, JWT authentication with bcrypt, Zod input validation, and no raw audio storage.
- **Clearly Labeled Demo Mode**: Works out of the box even without external AI credentials, including 4 guided multi-turn demo scenarios.

## Tech Stack

- **Frontend**: React 18, TypeScript, Vite, React Router, Tailwind CSS, Framer Motion, Recharts, Lucide Icons
- **Backend**: Node.js, Express.js, JWT (`jsonwebtoken`), `bcryptjs`, `zod`
- **Database**: Supabase PostgreSQL (`supabase/schema.sql`, auto-enabled when `SUPABASE_URL` + `SUPABASE_SERVICE_ROLE_KEY` are set) with automatic local JSON fallback (`server/data/db.json`)
- **AI Providers (Server-Side Only)**: Google Gemini API, OpenAI API, or Anthropic Claude API — plus local ContextSense Demo Mode fallback

## Quick Start

1. **Install dependencies**
   ```bash
   npm install
   ```

2. **Configure environment (optional for live AI)**
   Copy `.env.example` to `.env` and add your server-side API key (`GEMINI_API_KEY`, `OPENAI_API_KEY`, or `ANTHROPIC_API_KEY`). If left blank, YAPLY runs transparently in **Demo Mode**.

3. **Run development servers (Frontend + Backend)**
   ```bash
   npm run dev
   ```
   - Frontend: `http://localhost:5173`
   - Backend API: `http://localhost:3001`

4. **Production build & start**
   ```bash
   npm run build
   npm start
   ```

## Security Notes

- Keep all AI API keys strictly inside backend environment variables (`.env`).
- Never commit `.env` or `server/data/db.json` to version control.
- Voice audio is processed in the browser and never recorded or persisted on the server.
