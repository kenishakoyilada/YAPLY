export type LanguageCode = 'en' | 'te' | 'hi' | 'ta' | 'kn' | 'ml' | 'bn';

export interface LanguageOption {
  code: LanguageCode;
  name: string;
  nativeName: string;
  bcp47: string;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  translation?: string;
  language: string;
  mode: 'voice' | 'text';
  source?: 'live' | 'demo';
  timestamp: string;
}

export interface ContextSenseState {
  intent: string;
  topic: string;
  confidence?: number;
  entities: Record<string, string>;
  unresolved: string[];
  languageHistory: string[];
  detectedLanguage?: string;
  effectiveLanguage?: string;
  switchedLanguage?: boolean;
  needsClarification?: boolean;
}

export interface Conversation {
  id: string;
  userId?: string | null;
  title: string;
  mode: 'voice' | 'text';
  language: string;
  detectedLanguage: string;
  summary: string;
  intent: string;
  topic: string;
  status: 'resolved' | 'unresolved';
  isDemo: boolean;
  feedback: number | null;
  responseTimeMs: number;
  createdAt: string;
  updatedAt: string;
  contextState: ContextSenseState;
  messages: ChatMessage[];
}

export interface AuthUser {
  id: string;
  name: string;
  email: string;
}

export interface HealthInfo {
  ok: boolean;
  aiMode: 'live' | 'demo';
  aiProvider: string;
  aiModel: string;
  languages: LanguageOption[];
}

export interface InsightsData {
  totals: {
    totalConversations: number;
    voiceInteractions: number;
    textInteractions: number;
    unresolvedCount: number;
    avgResponseTimeMs: number;
    avgFeedback: number;
    ratedCount: number;
    demoCount: number;
  };
  languageDistribution: Array<{ code: string; name: string; count: number }>;
  intentDistribution: Array<{ intent: string; count: number }>;
  recentActivity: Array<{
    id: string;
    title: string;
    mode: 'voice' | 'text';
    language: string;
    intent: string;
    status: 'resolved' | 'unresolved';
    isDemo: boolean;
    updatedAt: string;
  }>;
  hasDemoData: boolean;
}

export type TextScale = 'sm' | 'md' | 'lg' | 'xl';

export interface AccessibilitySettings {
  textScale: TextScale;
  highContrast: boolean;
  captionsEnabled: boolean;
  simpleLanguage: boolean;
  autoDetectLanguage: boolean;
  autoSpeakReplies: boolean;
  preferredLanguage: LanguageCode;
  storeRecordingsConsent: boolean;
}
