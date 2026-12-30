import { createClient } from '@supabase/supabase-js';

const rawUrl = (process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL || '').trim().replace(/^["']|["']$/g, '');
const rawKey = (
  process.env.SUPABASE_SERVICE_ROLE_KEY ||
  process.env.SUPABASE_SECRET_KEY ||
  ''
).trim().replace(/^["']|["']$/g, '');

const isValidHttpUrl = /^https?:\/\/.+/i.test(rawUrl);

export const isSupabaseConfigured = Boolean(isValidHttpUrl && rawKey);

let client = null;
if (isSupabaseConfigured) {
  try {
    client = createClient(rawUrl, rawKey, {
      auth: { persistSession: false, autoRefreshToken: false },
    });
  } catch (err) {
    console.error('[YAPLY Supabase] Invalid client configuration:', err?.message || err);
  }
}

export const supabase = client;

export function rowToConversation(row) {
  if (!row) return null;
  return {
    id: row.id,
    userId: row.user_id || null,
    title: row.title,
    mode: row.mode,
    language: row.language,
    detectedLanguage: row.detected_language,
    summary: row.summary,
    intent: row.intent,
    topic: row.topic,
    status: row.status,
    isDemo: Boolean(row.is_demo),
    feedback: row.feedback ?? null,
    responseTimeMs: row.response_time_ms ?? 0,
    contextState: row.context_state || {},
    messages: Array.isArray(row.messages) ? row.messages : [],
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export function conversationToRow(convo) {
  return {
    id: convo.id,
    user_id: convo.userId || null,
    title: convo.title,
    mode: convo.mode,
    language: convo.language,
    detected_language: convo.detectedLanguage || convo.language,
    summary: convo.summary || '',
    intent: convo.intent || 'general',
    topic: convo.topic || 'General Conversation',
    status: convo.status || 'resolved',
    is_demo: Boolean(convo.isDemo),
    feedback: convo.feedback ?? null,
    response_time_ms: convo.responseTimeMs ?? 0,
    context_state: convo.contextState || {},
    messages: Array.isArray(convo.messages) ? convo.messages : [],
    created_at: convo.createdAt,
    updated_at: convo.updatedAt,
  };
}
