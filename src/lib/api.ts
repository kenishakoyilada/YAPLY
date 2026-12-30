import type {
  AuthUser,
  ChatMessage,
  ContextSenseState,
  Conversation,
  HealthInfo,
  InsightsData,
} from '../types';

const TOKEN_KEY = 'yaply_auth_token';

export function getStoredToken(): string | null {
  try {
    return localStorage.getItem(TOKEN_KEY);
  } catch {
    return null;
  }
}

export function setStoredToken(token: string | null) {
  try {
    if (token) localStorage.setItem(TOKEN_KEY, token);
    else localStorage.removeItem(TOKEN_KEY);
  } catch {
    // Ignore storage issues
  }
}

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = getStoredToken();
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...((options.headers as Record<string, string>) || {}),
  };
  if (token) headers.Authorization = `Bearer ${token}`;

  const res = await fetch(path, { ...options, headers });
  let data: unknown = null;
  try {
    data = await res.json();
  } catch {
    data = null;
  }

  if (!res.ok) {
    const errMsg =
      data && typeof data === 'object' && 'error' in data
        ? String((data as { error: string }).error)
        : `Request failed (HTTP ${res.status})`;
    throw new Error(errMsg);
  }
  return data as T;
}

export const api = {
  health: () => request<HealthInfo>('/api/health'),

  register: (payload: { name: string; email: string; password: string }) =>
    request<{ token: string; user: AuthUser }>('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  login: (payload: { email: string; password: string }) =>
    request<{ token: string; user: AuthUser }>('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  me: () => request<{ user: AuthUser }>('/api/auth/me'),

  chat: (payload: {
    conversationId?: string | null;
    message: string;
    language: string;
    mode: 'voice' | 'text';
    simpleMode?: boolean;
    autoDetect?: boolean;
    history?: Array<{ role: 'user' | 'assistant'; text: string }>;
    contextState?: ContextSenseState | null;
  }) =>
    request<{
      conversationId: string;
      conversation: Conversation;
      userMessage: ChatMessage;
      assistantMessage: ChatMessage;
      contextSense: ContextSenseState;
      aiMode: 'live' | 'demo';
      aiProvider: string;
      warning?: string | null;
      responseTimeMs: number;
    }>('/api/chat', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  translate: (payload: { text: string; targetLanguage: string }) =>
    request<{
      sourceLanguage: string;
      targetLanguage: string;
      translatedText: string;
      note?: string;
      mode: 'live' | 'demo';
      provider?: string;
    }>('/api/translate', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  conversations: (params?: { q?: string; language?: string; mode?: string }) => {
    const qs = new URLSearchParams();
    if (params?.q) qs.set('q', params.q);
    if (params?.language && params.language !== 'all') qs.set('language', params.language);
    if (params?.mode && params.mode !== 'all') qs.set('mode', params.mode);
    const suffix = qs.toString() ? `?${qs.toString()}` : '';
    return request<{ conversations: Conversation[] }>(`/api/conversations${suffix}`);
  },

  conversation: (id: string) =>
    request<{ conversation: Conversation }>(`/api/conversations/${encodeURIComponent(id)}`),

  deleteConversation: (id: string) =>
    request<{ ok: boolean }>(`/api/conversations/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    }),

  clearConversations: () =>
    request<{ ok: boolean }>('/api/conversations', { method: 'DELETE' }),

  feedback: (id: string, rating: number) =>
    request<{ ok: boolean; feedback: number }>(
      `/api/conversations/${encodeURIComponent(id)}/feedback`,
      {
        method: 'POST',
        body: JSON.stringify({ rating }),
      }
    ),

  insights: (params?: { days?: string; language?: string }) => {
    const qs = new URLSearchParams();
    if (params?.days && params.days !== 'all') qs.set('days', params.days);
    if (params?.language && params.language !== 'all') qs.set('language', params.language);
    const suffix = qs.toString() ? `?${qs.toString()}` : '';
    return request<InsightsData>(`/api/insights${suffix}`);
  },
};
