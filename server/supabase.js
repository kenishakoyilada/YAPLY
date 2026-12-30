import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL || '';
const supabaseKey =
  process.env.SUPABASE_SERVICE_ROLE_KEY ||
  process.env.SUPABASE_SECRET_KEY ||
  '';

export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseKey);

export const supabase = isSupabaseConfigured
  ? createClient(supabaseUrl, supabaseKey, {
      auth: { persistSession: false, autoRefreshToken: false },
    })
  : null;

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
