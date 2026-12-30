import type { LanguageOption, LanguageCode } from '../types';

export const LANGUAGES: LanguageOption[] = [
  { code: 'en', name: 'English', nativeName: 'English', bcp47: 'en-US' },
  { code: 'te', name: 'Telugu', nativeName: 'తెలుగు', bcp47: 'te-IN' },
  { code: 'hi', name: 'Hindi', nativeName: 'हिन्दी', bcp47: 'hi-IN' },
  { code: 'ta', name: 'Tamil', nativeName: 'தமிழ்', bcp47: 'ta-IN' },
  { code: 'kn', name: 'Kannada', nativeName: 'ಕನ್ನಡ', bcp47: 'kn-IN' },
  { code: 'ml', name: 'Malayalam', nativeName: 'മലയാളം', bcp47: 'ml-IN' },
  { code: 'bn', name: 'Bengali', nativeName: 'বাংলা', bcp47: 'bn-IN' },
];

export function getLanguage(code: string): LanguageOption {
  return LANGUAGES.find((l) => l.code === code) || LANGUAGES[0];
}

export interface DemoScenario {
  id: string;
  title: string;
  badge: string;
  description: string;
  language: LanguageCode;
  turns: string[];
}

export const DEMO_SCENARIOS: DemoScenario[] = [
  {
    id: 'telugu-voice',
    title: 'Telugu Voice Interaction',
    badge: 'Scenario 1 • TE',
    description: 'User speaks Telugu to book a medical appointment. YAPLY detects Telugu, translates meaning, and responds in Telugu.',
    language: 'te',
    turns: ['నాకు ఒక అపాయింట్మెంట్ బుక్ చేయాలి.', 'డెంటల్ డిపార్ట్‌మెంట్, రేపు ఉదయం 10:30కి.'],
  },
  {
    id: 'lang-switch',
    title: 'Mid-Conversation Language Switch',
    badge: 'Scenario 2 • TE → EN',
    description: 'Begins in Telugu about a delayed order, then switches to English while preserving the order ID context.',
    language: 'te',
    turns: ['నా ఆర్డర్ YP-4092 ఇంకా రాలేదు.', 'Actually let us continue in English. Can you expedite it instead?'],
  },
  {
    id: 'customer-support',
    title: 'Customer Support Complaint',
    badge: 'Scenario 3 • Support',
    description: 'Submits a complaint without a reference ID. ContextSense asks a targeted clarification question instead of guessing.',
    language: 'en',
    turns: ['My delivery is delayed and I need help right away.', 'My order ID is YP-7821 and I want a priority redelivery.'],
  },
  {
    id: 'context-memory',
    title: 'Multi-Turn Context Awareness',
    badge: 'Scenario 4 • Memory',
    description: 'Provides appointment details step by step across messages without repeating earlier information.',
    language: 'en',
    turns: ['I need help booking an appointment.', 'Dental.', 'Tomorrow.', '10:30 AM.'],
  },
];

export const SUGGESTED_PROMPTS = [
  'I need help booking an appointment.',
  'నాకు ఒక అపాయింట్మెంట్ బుక్ చేయాలి.',
  'मुझे अपने खाते का पासवर्ड रीसेट करने में मदद चाहिए।',
  'My order YP-4092 is delayed.',
  'What is photosynthesis? Explain simply.',
];
