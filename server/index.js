import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { z } from 'zod';
import { readDb, writeDb, newId } from './db.js';
import {
  SUPPORTED_LANGUAGES,
  analyzeWithContextSense,
  detectLanguage,
  demoTranslate,
} from './contextSense.js';
import { getAiStatus, generateAiReply, translateText } from './aiProvider.js';
import { isSupabaseConfigured } from './supabase.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = Number(process.env.PORT || 3001);
const JWT_SECRET = process.env.JWT_SECRET || 'yaply-dev-secret-change-in-production';

app.use(
  cors({
    origin: process.env.CLIENT_ORIGIN ? process.env.CLIENT_ORIGIN.split(',') : true,
    credentials: true,
  })
);
app.use(express.json({ limit: '1mb' }));

function readAuthUser(req) {
  const auth = req.headers.authorization || '';
  if (!auth.startsWith('Bearer ')) return null;
  try {
    const token = auth.slice(7);
    const payload = jwt.verify(token, JWT_SECRET);
    return payload && payload.userId ? payload : null;
  } catch {
    return null;
  }
}

function requireAuth(req, res, next) {
  const user = readAuthUser(req);
  if (!user) return res.status(401).json({ error: 'Authentication required.' });
  req.user = user;
  next();
}

// Health & capabilities
app.get('/api/health', (_req, res) => {
  const ai = getAiStatus();
  res.json({
    ok: true,
    service: 'YAPLY API',
    database: isSupabaseConfigured ? 'supabase' : 'local-json',
    aiMode: ai.mode,
    aiProvider: ai.provider,
    aiModel: ai.model,
    languages: SUPPORTED_LANGUAGES,
    timestamp: new Date().toISOString(),
  });
});

// Auth endpoints
const registerSchema = z.object({
  name: z.string().trim().min(2).max(80),
  email: z.string().trim().email(),
  password: z.string().min(6).max(120),
});

const loginSchema = z.object({
  email: z.string().trim().email(),
  password: z.string().min(1),
});

app.post('/api/auth/register', async (req, res) => {
  const parsed = registerSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid registration data.' });
  }
  const { name, email, password } = parsed.data;
  const normalizedEmail = email.toLowerCase();
  const db = readDb();

  if (db.users.some((u) => u.email === normalizedEmail)) {
    return res.status(409).json({ error: 'An account with this email already exists.' });
  }

  const passwordHash = await bcrypt.hash(password, 10);
  const user = {
    id: newId('usr'),
    name,
    email: normalizedEmail,
    passwordHash,
    createdAt: new Date().toISOString(),
  };
  db.users.push(user);
  writeDb(db);

  const token = jwt.sign({ userId: user.id, email: user.email, name: user.name }, JWT_SECRET, { expiresIn: '7d' });
  res.status(201).json({ token, user: { id: user.id, name: user.name, email: user.email } });
});

app.post('/api/auth/login', async (req, res) => {
  const parsed = loginSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: 'Please enter a valid email and password.' });
  }
  const { email, password } = parsed.data;
  const db = readDb();
  const user = db.users.find((u) => u.email === email.toLowerCase());
  if (!user) return res.status(401).json({ error: 'Invalid email or password.' });

  const match = await bcrypt.compare(password, user.passwordHash);
  if (!match) return res.status(401).json({ error: 'Invalid email or password.' });

  const token = jwt.sign({ userId: user.id, email: user.email, name: user.name }, JWT_SECRET, { expiresIn: '7d' });
  res.json({ token, user: { id: user.id, name: user.name, email: user.email } });
});

app.get('/api/auth/me', requireAuth, (req, res) => {
  res.json({ user: { id: req.user.userId, name: req.user.name, email: req.user.email } });
});

// Chat / Voice Intelligence endpoint
const chatSchema = z.object({
  conversationId: z.string().optional().nullable(),
  message: z.string().trim().min(1).max(2000),
  language: z.string().min(2).max(8).optional(),
  mode: z.enum(['voice', 'text']).optional(),
  simpleMode: z.boolean().optional(),
  autoDetect: z.boolean().optional(),
  history: z
    .array(z.object({ role: z.enum(['user', 'assistant']), text: z.string() }))
    .optional(),
  contextState: z.any().optional(),
});

app.post('/api/chat', async (req, res) => {
  const parsed = chatSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.issues[0]?.message || 'Message is required.' });
  }

  const startedAt = Date.now();
  const {
    conversationId,
    message,
    language = 'en',
    mode = 'text',
    simpleMode = false,
    autoDetect = true,
    history: clientHistory,
    contextState: clientContext,
  } = parsed.data;

  const authUser = readAuthUser(req);
  const db = readDb();

  let convo = conversationId ? db.conversations.find((c) => c.id === conversationId) : null;
  const prevContext = convo?.contextState || clientContext || null;
  const prevHistory = convo?.messages || clientHistory || [];

  const analysis = analyzeWithContextSense({
    message,
    prevContext,
    preferredLanguage: autoDetect ? language : language,
  });

  if (!autoDetect && !analysis.switchedLanguage) {
    analysis.effectiveLanguage = language;
  }

  const aiResult = await generateAiReply({
    message,
    history: prevHistory,
    analysis,
    simpleMode,
  });

  const userTranslation =
    analysis.detectedLanguage !== 'en' ? demoTranslate(message, 'en').translatedText : '';
  const responseTimeMs = Math.max(120, Date.now() - startedAt);
  const nowIso = new Date().toISOString();

  const userMsg = {
    id: newId('msg'),
    role: 'user',
    text: message,
    translation: userTranslation,
    language: analysis.detectedLanguage,
    mode,
    timestamp: nowIso,
  };

  const assistantMsg = {
    id: newId('msg'),
    role: 'assistant',
    text: aiResult.text,
    translation: aiResult.translation || '',
    language: analysis.effectiveLanguage,
    mode,
    source: aiResult.mode,
    timestamp: new Date(Date.now() + 20).toISOString(),
  };

  const nextContext = {
    intent: analysis.intent,
    topic: analysis.topic,
    confidence: analysis.confidence,
    entities: analysis.entities,
    unresolved: analysis.unresolved,
    languageHistory: analysis.languageHistory,
  };

  if (!convo) {
    const titleSnippet = message.length > 42 ? `${message.slice(0, 42)}…` : message;
    convo = {
      id: newId('conv'),
      userId: authUser?.userId || null,
      title: titleSnippet,
      mode,
      language: analysis.effectiveLanguage,
      detectedLanguage: analysis.detectedLanguage,
      summary: `${analysis.topic} (${analysis.intent.replace('_', ' ')}) in ${analysis.effectiveLanguage.toUpperCase()}.`,
      intent: analysis.intent,
      topic: analysis.topic,
      status: analysis.unresolved.length > 0 ? 'unresolved' : 'resolved',
      isDemo: aiResult.mode === 'demo',
      feedback: null,
      responseTimeMs,
      createdAt: nowIso,
      updatedAt: nowIso,
      contextState: nextContext,
      messages: [userMsg, assistantMsg],
    };
    db.conversations.unshift(convo);
  } else {
    convo.mode = mode;
    convo.language = analysis.effectiveLanguage;
    convo.detectedLanguage = analysis.detectedLanguage;
    convo.intent = analysis.intent;
    convo.topic = analysis.topic;
    convo.status = analysis.unresolved.length > 0 ? 'unresolved' : 'resolved';
    convo.summary = `${analysis.topic} — ${Object.keys(analysis.entities).length} detail(s) tracked.`;
    convo.responseTimeMs = responseTimeMs;
    convo.updatedAt = nowIso;
    convo.contextState = nextContext;
    convo.messages.push(userMsg, assistantMsg);
  }

  writeDb(db);

  res.json({
    conversationId: convo.id,
    conversation: convo,
    userMessage: userMsg,
    assistantMessage: assistantMsg,
    contextSense: analysis,
    aiMode: aiResult.mode,
    aiProvider: aiResult.provider,
    warning: aiResult.warning || null,
    responseTimeMs,
  });
});

// Translation & language detection endpoint
const translateSchema = z.object({
  text: z.string().trim().min(1).max(2000),
  targetLanguage: z.string().min(2).max(8),
});

app.post('/api/translate', async (req, res) => {
  const parsed = translateSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: 'Text and targetLanguage are required.' });
  }
  const sourceLanguage = detectLanguage(parsed.data.text);
  const result = await translateText(parsed.data);
  res.json({ sourceLanguage, ...result });
});

// Conversation history endpoints
app.get('/api/conversations', (req, res) => {
  const db = readDb();
  const { q = '', language = 'all', mode = 'all' } = req.query;
  const query = String(q).toLowerCase().trim();

  let list = [...db.conversations].sort(
    (a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
  );

  if (language !== 'all') {
    list = list.filter((c) => c.language === language || c.detectedLanguage === language);
  }
  if (mode !== 'all') {
    list = list.filter((c) => c.mode === mode);
  }
  if (query) {
    list = list.filter(
      (c) =>
        c.title.toLowerCase().includes(query) ||
        c.summary.toLowerCase().includes(query) ||
        c.topic.toLowerCase().includes(query) ||
        c.messages.some((m) => m.text.toLowerCase().includes(query))
    );
  }

  res.json({ conversations: list });
});

app.get('/api/conversations/:id', (req, res) => {
  const db = readDb();
  const convo = db.conversations.find((c) => c.id === req.params.id);
  if (!convo) return res.status(404).json({ error: 'Conversation not found.' });
  res.json({ conversation: convo });
});

app.post('/api/conversations/:id/feedback', (req, res) => {
  const schema = z.object({ rating: z.number().int().min(1).max(5) });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: 'Rating must be between 1 and 5.' });

  const db = readDb();
  const convo = db.conversations.find((c) => c.id === req.params.id);
  if (!convo) return res.status(404).json({ error: 'Conversation not found.' });

  convo.feedback = parsed.data.rating;
  convo.updatedAt = new Date().toISOString();
  writeDb(db);
  res.json({ ok: true, feedback: convo.feedback });
});

app.delete('/api/conversations/:id', (req, res) => {
  const db = readDb();
  const before = db.conversations.length;
  db.conversations = db.conversations.filter((c) => c.id !== req.params.id);
  if (db.conversations.length === before) {
    return res.status(404).json({ error: 'Conversation not found.' });
  }
  writeDb(db);
  res.json({ ok: true });
});

app.delete('/api/conversations', (_req, res) => {
  const db = readDb();
  db.conversations = [];
  writeDb(db);
  res.json({ ok: true });
});

// Insights dashboard aggregation
app.get('/api/insights', (req, res) => {
  const db = readDb();
  const { days = 'all', language = 'all' } = req.query;
  let list = [...db.conversations];

  if (days !== 'all') {
    const numDays = Number(days);
    if (!Number.isNaN(numDays) && numDays > 0) {
      const cutoff = Date.now() - numDays * 24 * 3600 * 1000;
      list = list.filter((c) => new Date(c.updatedAt).getTime() >= cutoff);
    }
  }
  if (language !== 'all') {
    list = list.filter((c) => c.language === language || c.detectedLanguage === language);
  }

  const totalConversations = list.length;
  const voiceInteractions = list.filter((c) => c.mode === 'voice').length;
  const textInteractions = list.filter((c) => c.mode === 'text').length;
  const unresolvedCount = list.filter((c) => c.status === 'unresolved').length;
  const demoCount = list.filter((c) => c.isDemo).length;
  const avgResponseTimeMs =
    totalConversations > 0
      ? Math.round(list.reduce((sum, c) => sum + (c.responseTimeMs || 380), 0) / totalConversations)
      : 0;
  const rated = list.filter((c) => typeof c.feedback === 'number');
  const avgFeedback =
    rated.length > 0
      ? Number((rated.reduce((sum, c) => sum + c.feedback, 0) / rated.length).toFixed(1))
      : 0;

  const langCounts = {};
  const intentCounts = {};
  for (const c of list) {
    langCounts[c.language] = (langCounts[c.language] || 0) + 1;
    intentCounts[c.intent] = (intentCounts[c.intent] || 0) + 1;
  }

  const languageDistribution = Object.entries(langCounts).map(([code, count]) => ({
    code,
    name: SUPPORTED_LANGUAGES.find((l) => l.code === code)?.name || code.toUpperCase(),
    count,
  }));

  const intentDistribution = Object.entries(intentCounts).map(([intent, count]) => ({
    intent: intent.replace('_', ' '),
    count,
  }));

  const recentActivity = list
    .sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime())
    .slice(0, 6)
    .map((c) => ({
      id: c.id,
      title: c.title,
      mode: c.mode,
      language: c.language,
      intent: c.intent,
      status: c.status,
      isDemo: c.isDemo,
      updatedAt: c.updatedAt,
    }));

  res.json({
    totals: {
      totalConversations,
      voiceInteractions,
      textInteractions,
      unresolvedCount,
      avgResponseTimeMs,
      avgFeedback,
      ratedCount: rated.length,
      demoCount,
    },
    languageDistribution,
    intentDistribution,
    recentActivity,
    hasDemoData: demoCount > 0,
  });
});

// Serve built frontend in production (local standalone server only)
const isServerless = Boolean(process.env.VERCEL || process.env.AWS_LAMBDA_FUNCTION_NAME);
const distDir = path.join(__dirname, '..', 'dist');
if (!isServerless && fs.existsSync(distDir)) {
  app.use(express.static(distDir));
  app.get('*', (_req, res) => {
    res.sendFile(path.join(distDir, 'index.html'));
  });
}

if (!isServerless) {
  app.listen(PORT, () => {
    const ai = getAiStatus();
    console.log(`YAPLY API running on http://localhost:${PORT} (AI mode: ${ai.mode} / ${ai.provider})`);
  });
}

export default app;
