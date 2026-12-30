import { readDb, writeDb } from './db.js';
import {
  supabase,
  isSupabaseConfigured,
  rowToConversation,
  conversationToRow,
} from './supabase.js';

export function getDatabaseKind() {
  return isSupabaseConfigured ? 'supabase' : 'local-json';
}

export async function findUserByEmail(email) {
  const normalized = String(email).toLowerCase();
  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase
      .from('yaply_users')
      .select('id, name, email, password_hash, created_at')
      .eq('email', normalized)
      .maybeSingle();
    if (!error) {
      if (!data) return null;
      return {
        id: data.id,
        name: data.name,
        email: data.email,
        passwordHash: data.password_hash,
        createdAt: data.created_at,
      };
    }
    console.error('[YAPLY Supabase] findUserByEmail error:', error.message);
  }
  const db = readDb();
  return db.users.find((u) => u.email === normalized) || null;
}

export async function createUser(user) {
  if (isSupabaseConfigured && supabase) {
    const { error } = await supabase.from('yaply_users').insert({
      id: user.id,
      name: user.name,
      email: user.email,
      password_hash: user.passwordHash,
      created_at: user.createdAt,
    });
    if (!error) return user;
    console.error('[YAPLY Supabase] createUser error:', error.message);
  }
  const db = readDb();
  db.users.push(user);
  writeDb(db);
  return user;
}

export async function listConversations() {
  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase
      .from('yaply_conversations')
      .select('*')
      .order('updated_at', { ascending: false });
    if (!error && Array.isArray(data)) {
      return data.map(rowToConversation);
    }
    if (error) console.error('[YAPLY Supabase] listConversations error:', error.message);
  }
  const db = readDb();
  return [...db.conversations].sort(
    (a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
  );
}

export async function getConversationById(id) {
  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase
      .from('yaply_conversations')
      .select('*')
      .eq('id', id)
      .maybeSingle();
    if (!error) return rowToConversation(data);
    console.error('[YAPLY Supabase] getConversationById error:', error.message);
  }
  const db = readDb();
  return db.conversations.find((c) => c.id === id) || null;
}

export async function saveConversation(convo) {
  if (isSupabaseConfigured && supabase) {
    const { error } = await supabase
      .from('yaply_conversations')
      .upsert(conversationToRow(convo), { onConflict: 'id' });
    if (!error) return convo;
    console.error('[YAPLY Supabase] saveConversation error:', error.message);
  }
  const db = readDb();
  const idx = db.conversations.findIndex((c) => c.id === convo.id);
  if (idx >= 0) db.conversations[idx] = convo;
  else db.conversations.unshift(convo);
  writeDb(db);
  return convo;
}

export async function deleteConversationById(id) {
  if (isSupabaseConfigured && supabase) {
    const { error, count } = await supabase
      .from('yaply_conversations')
      .delete({ count: 'exact' })
      .eq('id', id);
    if (!error) return (count ?? 0) > 0;
    console.error('[YAPLY Supabase] deleteConversationById error:', error.message);
  }
  const db = readDb();
  const before = db.conversations.length;
  db.conversations = db.conversations.filter((c) => c.id !== id);
  if (db.conversations.length === before) return false;
  writeDb(db);
  return true;
}

export async function clearAllConversations() {
  if (isSupabaseConfigured && supabase) {
    const { error } = await supabase
      .from('yaply_conversations')
      .delete()
      .neq('id', '');
    if (!error) return true;
    console.error('[YAPLY Supabase] clearAllConversations error:', error.message);
  }
  const db = readDb();
  db.conversations = [];
  writeDb(db);
  return true;
}
