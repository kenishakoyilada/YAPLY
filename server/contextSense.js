export const SUPPORTED_LANGUAGES = [
  { code: 'en', name: 'English', nativeName: 'English', bcp47: 'en-US' },
  { code: 'te', name: 'Telugu', nativeName: 'తెలుగు', bcp47: 'te-IN' },
  { code: 'hi', name: 'Hindi', nativeName: 'हिन्दी', bcp47: 'hi-IN' },
  { code: 'ta', name: 'Tamil', nativeName: 'தமிழ்', bcp47: 'ta-IN' },
  { code: 'kn', name: 'Kannada', nativeName: 'ಕನ್ನಡ', bcp47: 'kn-IN' },
  { code: 'ml', name: 'Malayalam', nativeName: 'മലയാളം', bcp47: 'ml-IN' },
  { code: 'bn', name: 'Bengali', nativeName: 'বাংলা', bcp47: 'bn-IN' },
];

export const LANG_MAP = Object.fromEntries(SUPPORTED_LANGUAGES.map((l) => [l.code, l]));

/**
 * Detect language using Unicode script ranges and common phrase cues.
 */
export function detectLanguage(text = '') {
  const sample = String(text);
  const checks = [
    { code: 'te', regex: /[\u0C00-\u0C7F]/g },
    { code: 'hi', regex: /[\u0900-\u097F]/g },
    { code: 'ta', regex: /[\u0B80-\u0BFF]/g },
    { code: 'kn', regex: /[\u0C80-\u0CFF]/g },
    { code: 'ml', regex: /[\u0D00-\u0D7F]/g },
    { code: 'bn', regex: /[\u0980-\u09FF]/g },
  ];

  let best = { code: 'en', count: 0 };
  for (const check of checks) {
    const matches = sample.match(check.regex);
    if (matches && matches.length > best.count) {
      best = { code: check.code, count: matches.length };
    }
  }
  if (best.count > 0) return best.code;

  const lower = sample.toLowerCase();
  if (/\b(naaku|cheyali|repu|dhanyavadalu|eppudu|kavali)\b/.test(lower)) return 'te';
  if (/\b(mujhe|kaise|madad|dhanyawad|kripya|nahi)\b/.test(lower)) return 'hi';
  if (/\b(enakku|nandri|eppadi|sollunga|venum)\b/.test(lower)) return 'ta';
  if (/\b(nanage|dhanyavada|hege|beku)\b/.test(lower)) return 'kn';
  if (/\b(enikku|nanni|engane|venam)\b/.test(lower)) return 'ml';
  if (/\b(amar|dhonnobad|kivabe|lagbe)\b/.test(lower)) return 'bn';

  return 'en';
}

/**
 * Detect if the user explicitly asks to switch language mid-conversation.
 */
export function detectLanguageSwitchRequest(text = '') {
  const lower = String(text).toLowerCase();
  const patterns = [
    { code: 'en', re: /\b(in english|to english|switch to english|continue in english|speak english)\b/ },
    { code: 'te', re: /\b(in telugu|to telugu|switch to telugu|continue in telugu)\b|తెలుగులో/ },
    { code: 'hi', re: /\b(in hindi|to hindi|switch to hindi|continue in hindi)\b|हिंदी में|हिन्दी में/ },
    { code: 'ta', re: /\b(in tamil|to tamil|switch to tamil|continue in tamil)\b|தமிழில்/ },
    { code: 'kn', re: /\b(in kannada|to kannada|switch to kannada|continue in kannada)\b|ಕನ್ನಡದಲ್ಲಿ/ },
    { code: 'ml', re: /\b(in malayalam|to malayalam|switch to malayalam|continue in malayalam)\b|മലയാളത്തിൽ/ },
    { code: 'bn', re: /\b(in bengali|to bengali|switch to bengali|continue in bengali)\b|বাংলায়/ },
  ];
  for (const p of patterns) {
    if (p.re.test(lower) || p.re.test(text)) return p.code;
  }
  return null;
}

const INTENT_RULES = [
  {
    intent: 'booking',
    topic: 'Appointment & Scheduling',
    patterns: [
      /\b(book|appointment|schedule|reserve|slot|reschedule|dental|doctor|clinic|meeting|visit)\b/i,
      /అపాయింట్మెంట్|బుక్|డెంటల్|డాక్టర్/,
      /अपॉइंटमेंट|बुक|डॉक्टर|समय/,
      /முன்பதிவு|நேரம்|மருத்துவர்/,
      /ಅಪಾಯಿಂಟ್‌ಮೆಂಟ್|ಬುಕ್|ಡಾಕ್ಟರ್/,
      /അപ്പോയിന്റ്മെന്റ്|ബുക്ക്|ഡോക്ടർ/,
      /অ্যাপয়েন্টমেন্ট|বুক|ডাক্তার/,
    ],
  },
  {
    intent: 'complaint',
    topic: 'Support & Resolution',
    patterns: [
      /\b(complaint|issue|problem|delayed|delay|late|broken|refund|charged twice|duplicate|not arrived|angry|wrong|missing|cancel)\b/i,
      /రాలేదు|ఆలస్యం|ఫిర్యాదు|సమస్య|డబ్బు/,
      /शिकायत|देरी|समस्या|रिफंड|नहीं मिला/,
      /புகார்|தாமதம்|பிரச்சனை|பணம்/,
      /ದೂರು|ತಡ|ಸಮಸ್ಯೆ/,
      /പരാതി|വൈകി|പ്രശ്നം/,
      /অভিযোগ|দেরি|দুবার|টাকা|সমস্যা/,
    ],
  },
  {
    intent: 'technical_assistance',
    topic: 'Technical Support',
    patterns: [
      /\b(password|login|reset|error|bug|crash|cannot open|not working|api|wifi|network|sync|microphone|mic|audio)\b/i,
      /పాస్‌వర్డ్|లాగిన్|పని చేయడం లేదు|మైక్రోఫోన్/,
      /पासवर्ड|लॉगिन|रीसेट|काम नहीं कर रहा/,
      /கடவுச்சொல்|உள்நுழை/,
      /ಪಾಸ್‌ವರ್ಡ್|ಲಾಗಿನ್/,
      /പാസ്‌വേഡ്|ലോഗിൻ/,
      /পাসওয়ার্ড|লগইন/,
    ],
  },
  {
    intent: 'feedback',
    topic: 'Product Experience',
    patterns: [
      /\b(feedback|great|awesome|love|good job|clear|easy to use|suggestion|improve|review|thank you|thanks)\b/i,
      /ధన్యవాదాలు|బాగుంది|అభిప్రాయం/,
      /धन्यवाद|बढ़िया|सुझाव|अच्छा/,
      /நன்றி|நல்ல|அருமை/,
      /ಧನ್ಯವಾದ|ಚೆನ್ನಾಗಿದೆ/,
      /നന്ദി|വ്യക്ത|ഇഷ്ടമായി/,
      /ধন্যবাদ|ভালো|মতামত/,
    ],
  },
  {
    intent: 'education',
    topic: 'Learning & Explanation',
    patterns: [
      /\b(explain|what is|how does|photosynthesis|math|science|study|homework|teach|learn|definition|difference between|history)\b/i,
      /వివరించండి|ఏమిటి|చదువు/,
      /समझाएं|क्या है|पढ़ाई/,
      /ஒளிச்சேர்க்கை|என்றால் என்ன|சொல்லுங்கள்/,
      /ವಿವರಿಸಿ|ಎಂದರೇನು/,
      /വിശദീകരിക്കൂ|എന്താണ്/,
      /ব্যাখ্যা|কী|পড়াশোনা/,
    ],
  },
  {
    intent: 'information',
    topic: 'General Information',
    patterns: [
      /\b(hours|timing|timings|open|close|location|address|price|cost|where|when|contact|policy|status)\b/i,
      /సమయం|ఎక్కడ|ధర|చిరునామా/,
      /समय|कहाँ|पता|कीमत/,
      /நேரம்|எங்கே|விலை/,
      /ಸಮಯ|ಎಲ್ಲಿ|ಬೆಲೆ/,
      /സമയം|എവിടെ/,
      /সময়|কোথায়|দাম/,
    ],
  },
];

export function extractEntities(text = '', prevEntities = {}) {
  const entities = { ...prevEntities };
  const lower = text.toLowerCase();

  // Department detection
  const depts = [
    { name: 'Dental', re: /\bdental\b|\bdentist\b|\btooth\b|\bteeth\b|డెంటల్|दंत|பல்/i },
    { name: 'General Medicine', re: /\bgeneral\b|\bphysician\b|\bfever\b|జనరల్|सामान्य/i },
    { name: 'Pediatrics', re: /\bpediatric\b|\bchild\b|\bkids\b|పిల్లల/i },
    { name: 'Cardiology', re: /\bcardio\b|\bheart\b|గుండె/i },
    { name: 'Orthopedics', re: /\bortho\b|\bbone\b|\bknee\b/i },
    { name: 'Dermatology', re: /\bderma\b|\bskin\b/i },
    { name: 'Eye Care', re: /\beye\b|\bvision\b|\bophthalmology\b/i },
  ];
  for (const d of depts) {
    if (d.re.test(text)) {
      entities.department = d.name;
      break;
    }
  }

  // Date detection
  if (/\btomorrow\b|రేపు|कल|நாளை|ನಾಳೆ|നാളെ|আগামীকাল/i.test(text)) {
    entities.date = 'tomorrow';
  } else if (/\btoday\b|ఈరోజు|आज|இன்று|ಇಂದು|ഇന്ന്|আজ/i.test(text)) {
    entities.date = 'today';
  } else if (/\bnext (monday|tuesday|wednesday|thursday|friday|saturday|sunday|week)\b/i.test(lower)) {
    const match = lower.match(/\bnext (monday|tuesday|wednesday|thursday|friday|saturday|sunday|week)\b/i);
    if (match) entities.date = match[0];
  } else {
    const dateMatch = text.match(/\b(\d{1,2}[/-]\d{1,2}(?:[/-]\d{2,4})?|(?:jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\s+\d{1,2})\b/i);
    if (dateMatch) entities.date = dateMatch[1];
  }

  // Time detection
  const timeMatch = text.match(/\b(\d{1,2}(?::\d{2})?\s?(?:am|pm|a\.m\.|p\.m\.))\b/i)
    || text.match(/\b(\d{1,2}:\d{2})\b/);
  if (timeMatch) {
    entities.time = timeMatch[1].toUpperCase();
  } else if (/\bmorning\b|ఉదయం|सुबह|காலை/i.test(text)) {
    entities.time = 'morning';
  } else if (/\bafternoon\b|మధ్యాహ్నం|दोपहर/i.test(text)) {
    entities.time = 'afternoon';
  } else if (/\bevening\b|సాయంత్రం|शाम|மாலை/i.test(text)) {
    entities.time = 'evening';
  }

  // Order / Invoice / Ticket ID
  const idMatch = text.match(/\b([A-Z]{2,4}-\d{3,8}|#?\d{5,10})\b/);
  if (idMatch) entities.referenceId = idMatch[1];

  // Issue type
  if (/\bdelay|delayed|late|not arrived\b|ఆలస్యం|రాలేదు|देरी/i.test(text)) {
    entities.issueType = 'Delivery delay';
  } else if (/\bduplicate|twice|double charge\b|দুবার/i.test(text)) {
    entities.issueType = 'Duplicate charge';
  } else if (/\bpassword|login|reset\b|పాస్‌వర్డ్|पासवर्ड/i.test(text)) {
    entities.issueType = 'Password reset';
  } else if (/\brefund\b|రీఫండ్|रिफंड/i.test(text)) {
    entities.issueType = 'Refund request';
  } else if (/\bexpedite|priority\b/i.test(text)) {
    entities.resolution = 'Priority redelivery';
  }

  // Educational subject
  if (/photosynthesis|ஒளிச்சேர்க்கை/i.test(text)) {
    entities.subject = 'Photosynthesis';
  }

  return entities;
}

/**
 * Main ContextSense analyzer: updates structured conversation state across turns.
 */
export function analyzeWithContextSense({ message, prevContext = null, preferredLanguage = 'en' }) {
  const detectedLanguage = detectLanguage(message);
  const explicitSwitch = detectLanguageSwitchRequest(message);
  const effectiveLanguage = explicitSwitch || (detectedLanguage !== 'en' ? detectedLanguage : preferredLanguage || 'en');

  // Classify each new message independently first. Reusing the previous intent
  // unconditionally caused unrelated questions to remain stuck in the booking flow.
  let intent = 'general';
  let topic = 'General Conversation';
  let confidence = 0.58;
  const matchedRule = INTENT_RULES.find((rule) => rule.patterns.some((re) => re.test(message)));

  if (matchedRule) {
    intent = matchedRule.intent;
    topic = matchedRule.topic;
    confidence = 0.91;
  } else {
    // Keep a pending workflow only when this turn plausibly supplies a missing
    // detail or confirms the immediately preceding request.
    const previousIntent = prevContext?.intent;
    const isShortConfirmation = /^(yes|yeah|yep|ok|okay|sure|please|അതെ|అవును|हाँ|ஆம்|ಹೌದು|അതെ)$/i.test(message.trim());
    const suppliesBookingDetail =
      /\b(dental|dentist|general medicine|pediatrics|cardiology|orthopedics|dermatology|eye care|today|tomorrow|morning|afternoon|evening|next week|next monday|next tuesday|next wednesday|next thursday|next friday|next saturday|next sunday)\b/i.test(message) ||
      /\b\d{1,2}(?::\d{2})?\s?(?:am|pm)\b/i.test(message) ||
      /\b\d{1,2}[/-]\d{1,2}(?:[/-]\d{2,4})?\b/.test(message) ||
      /ఉదయం|మధ్యాహ్నం|సాయంత్రం|రేపు|ఈరోజు|అవును|हाँ|कल|आज|ஆம்|நாளை|ಇಂದು|ನಾಳೆ|ഇന്ന്|നാളെ/.test(message);
    const suppliesComplaintDetail =
      /\b[A-Z]{2,4}-\d{3,8}\b|\b#?\d{5,10}\b/.test(message) ||
      /\b(refund|replacement|redelivery|priority|order|invoice)\b/i.test(message);

    if (previousIntent === 'booking' && (suppliesBookingDetail || isShortConfirmation)) {
      intent = 'booking';
      topic = 'Appointment & Scheduling';
      confidence = 0.76;
    } else if (previousIntent === 'complaint' && (suppliesComplaintDetail || isShortConfirmation)) {
      intent = 'complaint';
      topic = 'Support & Resolution';
      confidence = 0.76;
    }
  }

  const entities = extractEntities(message, prevContext?.entities || {});
  const languageHistory = Array.from(new Set([...(prevContext?.languageHistory || []), detectedLanguage]));

  const unresolved = [];
  if (intent === 'booking') {
    if (!entities.department) unresolved.push('Department');
    if (!entities.date) unresolved.push('Preferred date');
    if (!entities.time) unresolved.push('Preferred time');
  } else if (intent === 'complaint') {
    if (!entities.referenceId) unresolved.push('Order or invoice ID');
    if (!entities.resolution && !entities.issueType) unresolved.push('Issue details');
  }

  return {
    detectedLanguage,
    effectiveLanguage,
    switchedLanguage: Boolean(explicitSwitch),
    intent,
    topic,
    confidence,
    entities,
    unresolved,
    languageHistory,
    needsClarification: unresolved.length > 0,
  };
}

/**
 * Local meaning-preserving Demo Mode translation pairs & helper.
 */
const PHRASE_GLOSSARY = [
  {
    match: 'నాకు ఒక అపాయింట్మెంట్ బుక్ చేయాలి',
    en: 'I need to book an appointment.',
    hi: 'मुझे एक अपॉइंटमेंट बुक करनी है।',
    ta: 'எனக்கு ஒரு முன்பதிவு (அப்பாயிண்ட்மென்ட்) செய்ய வேண்டும்.',
    kn: 'ನನಗೆ ಒಂದು ಅಪಾಯಿಂಟ್‌ಮೆಂಟ್ ಬುಕ್ ಮಾಡಬೇಕು.',
    ml: 'എനിക്ക് ഒരു അപ്പോയിന്റ്മെന്റ് ബുക്ക് ചെയ്യണം.',
    bn: 'আমাকে একটি অ্যাপয়েন্টমেন্ট বুক করতে হবে।',
    te: 'నాకు ఒక అపాయింట్మెంట్ బుక్ చేయాలి.',
  },
  {
    match: 'I need to book an appointment',
    en: 'I need to book an appointment.',
    te: 'నాకు ఒక అపాయింట్మెంట్ బుక్ చేయాలి.',
    hi: 'मुझे एक अपॉइंटमेंट बुक करनी है।',
    ta: 'எனக்கு ஒரு முன்பதிவு செய்ய வேண்டும்.',
    kn: 'ನನಗೆ ಒಂದು ಅಪಾಯಿಂಟ್‌ಮೆಂಟ್ ಬುಕ್ ಮಾಡಬೇಕು.',
    ml: 'എനിക്ക് ഒരു അപ്പോയിന്റ്മെന്റ് ബുക്ക് ചെയ്യണം.',
    bn: 'আমাকে একটি অ্যাপয়েন্টমেন্ট বুক করতে হবে।',
  },
  {
    match: 'నా ఆర్డర్',
    en: 'My order has not arrived yet. Can you help check its status?',
    hi: 'मेरा ऑर्डर अभी तक नहीं आया है। क्या आप इसकी स्थिति जांच सकते हैं?',
    ta: 'எனது ஆர்டர் இன்னும் வரவில்லை. அதன் நிலையை சரிபார்க்க முடியுமா?',
    kn: 'ನನ್ನ ಆರ್ಡರ್ ಇನ್ನೂ ಬಂದಿಲ್ಲ. ದಯವಿಟ್ಟು ಪರಿಶೀಲಿಸಬಹುದೇ?',
    ml: 'എന്റെ ഓർഡർ ഇതുവരെ എത്തിയിട്ടില്ല. സ്റ്റാറ്റസ് പരിശോധിക്കാമോ?',
    bn: 'আমার অর্ডার এখনো আসেনি। আপনি কি স্ট্যাটাস চেক করতে পারবেন?',
    te: 'నా ఆర్డర్ ఇంకా రాలేదు. దయచేసి స్థితిని తనిఖీ చేయగలరా?',
  },
  {
    match: 'मुझे अपने खाते का पासवर्ड रीसेट करने में मदद चाहिए',
    en: 'I need help resetting my account password.',
    te: 'నా ఖాతా పాస్‌వర్డ్ రీసెట్ చేయడంలో నాకు సహాయం కావాలి.',
    hi: 'मुझे अपने खाते का पासवर्ड रीसेट करने में मदद चाहिए।',
    ta: 'எனது கணக்கு கடவுச்சொல்லை மீட்டமைக்க உதவி தேவை.',
    kn: 'ನನ್ನ ಖಾತೆಯ ಪಾಸ್‌ವರ್ಡ್ ಮರುಹೊಂದಿಸಲು ಸಹಾಯ ಬೇಕು.',
    ml: 'എന്റെ അക്കൗണ്ട് പാസ്‌വേഡ് റീസെറ്റ് ചെയ്യാൻ സഹായം വേണം.',
    bn: 'আমার অ্যাকাউন্টের পাসওয়ার্ড রিসেট করতে সাহায্য দরকার।',
  },
  {
    match: 'ஒளிச்சேர்க்கை என்றால் என்ன',
    en: 'What is photosynthesis? Please explain it simply.',
    te: 'కిరణజన్య సంయోగక్రియ అంటే ఏమిటి? దయచేసి సులభంగా వివరించండి.',
    hi: 'प्रकाश संश्लेषण क्या है? कृपया सरल भाषा में समझाएं।',
    ta: 'ஒளிச்சேர்க்கை என்றால் என்ன? எளிமையாக சொல்லுங்கள்.',
    kn: 'ದ್ಯುತಿಸಂಶ್ಲೇಷಣೆ ಎಂದರೇನು? ಸರಳವಾಗಿ ವಿವರಿಸಿ.',
    ml: 'പ്രകാശസംശ്ലേഷണം എന്താണ്? ലളിതമായി വിശദീകരിക്കൂ.',
    bn: 'সালোকসংশ্লেষণ কী? সহজভাবে বুঝিয়ে দিন।',
  },
];

export function demoTranslate(text, targetLang) {
  const sourceLang = detectLanguage(text);
  const cleaned = text.trim();

  if (sourceLang === targetLang) {
    return {
      sourceLanguage: sourceLang,
      targetLanguage: targetLang,
      translatedText: cleaned,
      note: 'Same source and target language.',
      mode: 'demo',
    };
  }

  const found = PHRASE_GLOSSARY.find((item) =>
    cleaned.toLowerCase().includes(item.match.toLowerCase())
  );
  if (found && found[targetLang]) {
    return {
      sourceLanguage: sourceLang,
      targetLanguage: targetLang,
      translatedText: found[targetLang],
      note: 'Meaning-preserving demo translation (connect Gemini/OpenAI API key for full live neural translation).',
      mode: 'demo',
    };
  }

  const srcName = LANG_MAP[sourceLang]?.name || sourceLang;
  const tgtName = LANG_MAP[targetLang]?.name || targetLang;
  return {
    sourceLanguage: sourceLang,
    targetLanguage: targetLang,
    translatedText: `[Demo Translation • ${srcName} → ${tgtName}] ${cleaned}`,
    note: 'Live AI translation is not configured on this server. Add GEMINI_API_KEY, OPENAI_API_KEY, or ANTHROPIC_API_KEY in .env for real neural translation.',
    mode: 'demo',
  };
}

/**
 * Generates an intelligent, context-aware Demo Mode response in the user's selected language.
 */
export function buildDemoReply({ message, analysis, simpleMode = false }) {
  const lang = analysis.effectiveLanguage || 'en';
  const { intent, entities, unresolved, switchedLanguage } = analysis;

  const langPrefix = switchedLanguage
    ? {
        en: 'Switched to English — keeping our conversation context. ',
        te: 'తెలుగులోకి మారాము — మునుపటి సందర్భం కొనసాగుతోంది. ',
        hi: 'हिंदी में स्विच किया गया — हमारा संदर्भ सुरक्षित है। ',
        ta: 'தமிழுக்கு மாற்றப்பட்டது — முந்தைய சூழல் தொடர்கிறது. ',
        kn: 'ಕನ್ನಡಕ್ಕೆ ಬದಲಾಯಿಸಲಾಗಿದೆ — ಹಿಂದಿನ ಸಂದರ್ಭ ಮುಂದುವರಿಯುತ್ತಿದೆ. ',
        ml: 'മലയാളത്തിലേക്ക് മാറി — മുൻ സന്ദർഭം നിലനിർത്തുന്നു. ',
        bn: 'বাংলায় পরিবর্তন করা হয়েছে — আগের প্রসঙ্গ বজায় আছে। ',
      }[lang] || ''
    : '';

  // Booking flow that remembers department / date / time across turns
  if (intent === 'booking') {
    const dept = entities.department;
    const date = entities.date;
    const time = entities.time;

    if (!dept) {
      const text = {
        en: 'I can help you book that appointment. Which department do you need (for example: Dental, General Medicine, Pediatrics, or Cardiology)?',
        te: 'ఖచ్చితంగా, మీ అపాయింట్మెంట్ బుక్ చేయడంలో సహాయం చేస్తాను. ఏ డిపార్ట్‌మెంట్‌కు కావాలి? (ఉదా: డెంటల్, జనరల్ మెడిసిన్, పీడియాట్రిక్స్)',
        hi: 'मैं आपकी अपॉइंटमेंट बुक करने में मदद कर सकता हूँ। आपको किस विभाग (जैसे डेंटल, जनरल मेडिसिन, पीडियाट्रिक्स) के लिए चाहिए?',
        ta: 'உங்கள் முன்பதிவில் உதவுகிறேன். எந்தத் துறைக்கு (எ.கா. பல் மருத்துவம், பொது மருத்துவம்) தேவை?',
        kn: 'ನಿಮ್ಮ ಅಪಾಯಿಂಟ್‌ಮೆಂಟ್ ಬುಕ್ ಮಾಡಲು ಸಹಾಯ ಮಾಡುತ್ತೇನೆ. ಯಾವ ವಿಭಾಗ ಬೇಕು? (ಉದಾ: ಡೆಂಟಲ್, ಜನರಲ್ ಮೆಡಿಸಿನ್)',
        ml: 'അപ്പോയിന്റ്മെന്റ് ബുക്ക് ചെയ്യാൻ സഹായിക്കാം. ഏത് വിഭാഗത്തിലേക്കാണ് (ഉദാ: ഡെന്റൽ, ജനറൽ മെഡിസിൻ)?',
        bn: 'আমি আপনার অ্যাপয়েন্টমেন্ট বুক করতে সাহায্য করছি। কোন বিভাগের জন্য প্রয়োজন (যেমন: ডেন্টাল, জেনারেল মেডিসিন)?',
      }[lang] || 'Which department would you like to book?';
      return { text: `${langPrefix}${text}`, translation: lang === 'en' ? '' : 'I can help you book that appointment. Which department do you need?' };
    }

    if (!date) {
      const text = {
        en: `Got it — ${dept} department. Which date works best for you?`,
        te: `సరే, ${dept} డిపార్ట్‌మెంట్ నమోదు చేశాను. ఏ తేదీ మీకు అనుకూలంగా ఉంటుంది?`,
        hi: `ठीक है, ${dept} विभाग नोट किया। आपके लिए कौन सी तारीख़ सही रहेगी?`,
        ta: `சரி, ${dept} துறை குறித்துக்கொண்டேன். எந்தத் தேதி உங்களுக்கு வசதியாக இருக்கும்?`,
        kn: `ಸರಿ, ${dept} ವಿಭಾಗವನ್ನು ಗುರುತಿಸಲಾಗಿದೆ. ಯಾವ ದಿನಾಂಕ ನಿಮಗೆ ಅನುಕೂಲವಾಗಿದೆ?`,
        ml: `ശരി, ${dept} വിഭാഗം കുറിച്ചെടുത്തു. ഏത് തീയതിയാണ് അനുയോജ്യം?`,
        bn: `ঠিক আছে, ${dept} বিভাগ নোট করেছি। কোন তারিখ আপনার জন্য সুবিধাজনক?`,
      }[lang] || `Got it — ${dept}. Which date works best?`;
      return { text: `${langPrefix}${text}`, translation: lang === 'en' ? '' : `Got it — ${dept} department. Which date works best for you?` };
    }

    if (!time) {
      const text = {
        en: `Great, keeping ${dept} for ${date}. What time slot do you prefer (for example: 10:30 AM or evening)?`,
        te: `బాగుంది! ${dept} డిపార్ట్‌మెంట్, ${date} అని గుర్తుంచుకున్నాను. మీకు ఏ సమయం అనుకూలంగా ఉంటుంది? (ఉదా: ఉదయం 10:30 లేదా సాయంత్రం)`,
        hi: `बढ़िया! ${dept} विभाग, ${date} याद रखा है। आपको कौन सा समय पसंद है (जैसे सुबह 10:30 या शाम)?`,
        ta: `நல்லது! ${dept} துறை, ${date} குறித்துக்கொண்டேன். எந்த நேரம் வசதியாக இருக்கும்?`,
        kn: `ಚೆನ್ನಾಗಿದೆ! ${dept} ವಿಭಾಗ, ${date} ನೆನಪಿದೆ. ಯಾವ ಸಮಯ ಸೂಕ್ತ?`,
        ml: `നല്ലത്! ${dept} വിഭാഗം, ${date} ഓർത്തിട്ടുണ്ട്. ഏത് സമയമാണ് വേണ്ടത്?`,
        bn: `দারুণ! ${dept} বিভাগ, ${date} মনে রেখেছি। কোন সময় আপনার জন্য ভালো হবে?`,
      }[lang] || `Keeping ${dept} for ${date}. What time do you prefer?`;
      return { text: `${langPrefix}${text}`, translation: lang === 'en' ? '' : `Great, keeping ${dept} for ${date}. What time slot do you prefer?` };
    }

    const summary = simpleMode
      ? `Summary: ${dept}, ${date}, ${time}. This is Demo Mode, so no real booking was made yet.`
      : `All details captured: ${dept} department, ${date}, at ${time}. Since YAPLY is running in Demo Mode, this request is simulated and no external appointment was submitted. Would you like to adjust any detail?`;
    const text = {
      en: summary,
      te: `మీ అన్ని వివరాలు సిద్ధమయ్యాయి: ${dept} డిపార్ట్‌మెంట్, ${date}, ${time}. (డెమో మోడ్‌లో ఉన్నందున వాస్తవ బుకింగ్ జరగలేదు.) ఏదైనా మార్చాలా?`,
      hi: `सभी विवरण सुरक्षित हैं: ${dept} विभाग, ${date}, ${time}। (डेमो मोड में वास्तविक बुकिंग नहीं की गई है।) क्या कुछ बदलना है?`,
      ta: `அனைத்து விவரங்களும் தயார்: ${dept} துறை, ${date}, ${time}. (டெமோ பயன்முறை — உண்மையான முன்பதிவு செய்யப்படவில்லை.)`,
      kn: `ಎಲ್ಲಾ ವಿವರಗಳು ಸಿದ್ಧವಾಗಿವೆ: ${dept} ವಿಭಾಗ, ${date}, ${time}. (ಡೆಮೊ ಮೋಡ್ — ನಿಜವಾದ ಬುಕಿಂಗ್ ಮಾಡಲಾಗಿಲ್ಲ.)`,
      ml: `എല്ലാ വിവരങ്ങളും തയ്യാർ: ${dept}, ${date}, ${time}. (ഡെമോ മോഡ് — യഥാർത്ഥ ബുക്കിംഗ് നടത്തിയിട്ടില്ല.)`,
      bn: `সব তথ্য নেওয়া হয়েছে: ${dept} বিভাগ, ${date}, ${time}। (ডেমো মোড — কোনো আসল বুকিং করা হয়নি।)`,
    }[lang] || summary;
    return { text: `${langPrefix}${text}`, translation: lang === 'en' ? '' : summary };
  }

  // Complaint flow
  if (intent === 'complaint') {
    const ref = entities.referenceId;
    if (!ref) {
      const text = {
        en: 'I am sorry you ran into an issue. To help track it accurately without guessing, could you share your order ID or invoice number?',
        te: 'మీకు కలిగిన అసౌకర్యానికి చింతిస్తున్నాను. సరైన సహాయం కోసం మీ ఆర్డర్ ఐడి లేదా ఇన్‌వాయిస్ నంబర్ చెప్తారా?',
        hi: 'आपको हुई परेशानी के लिए खेद है। सही जानकारी जांचने के लिए कृपया अपना ऑर्डर या इनवॉइस नंबर बताएं।',
        ta: 'உங்களுக்கு ஏற்பட்ட சிரமத்திற்கு வருந்துகிறேன். உங்கள் ஆர்டர் அல்லது இன்வாய்ஸ் எண்ணை பகிர முடியுமா?',
        kn: 'ನಿಮಗಾದ ತೊಂದರೆಗೆ ವಿಷಾದಿಸುತ್ತೇವೆ. ದಯವಿಟ್ಟು ನಿಮ್ಮ ಆರ್ಡರ್ ಅಥವಾ ಇನ್‌ವಾಯ್ಸ್ ಸಂಖ್ಯೆ ತಿಳಿಸಿ.',
        ml: 'ഉണ്ടായ ബുദ്ധിമുട്ടിന് ഖേദിക്കുന്നു. ദയവായി നിങ്ങളുടെ ഓർഡർ അല്ലെങ്കിൽ ഇൻവോയ്സ് നമ്പർ പങ്കിടൂ.',
        bn: 'আপনার অসুবিধার জন্য দুঃখিত। দ্রুত যাচাইয়ের জন্য আপনার অর্ডার বা ইনভয়েস নম্বরটি জানাবেন?',
      }[lang] || 'Could you share your order or invoice ID?';
      return { text: `${langPrefix}${text}`, translation: lang === 'en' ? '' : 'I am sorry for the issue. Could you share your order or invoice number?' };
    }
    const text = {
      en: `I have logged your concern for reference ${ref} (${entities.issueType || 'support issue'}). Would you prefer a priority replacement, refund review, or a direct follow-up update? (Demo Mode — no external ticket was created.)`,
      te: `మీ రిఫరెన్స్ ${ref} (${entities.issueType || 'సమస్య'}) నమోదు చేయబడింది. మీరు ప్రయారిటీ రీడెలివరీ, రీఫండ్ సమీక్ష లేదా అప్‌డేట్ కావాలనుకుంటున్నారా? (డెమో మోడ్)`,
      hi: `संदर्भ ${ref} के लिए आपकी शिकायत नोट कर ली गई है। क्या आप प्राथमिकता री-डिलीवरी या रिफंड समीक्षा चाहेंगे? (डेमो मोड)`,
    }[lang] || `Logged reference ${ref}. Would you prefer priority redelivery or a refund review? (Demo Mode)`;
    return { text: `${langPrefix}${text}`, translation: lang === 'en' ? '' : `Logged concern for ${ref}. Would you prefer priority redelivery or a refund review?` };
  }

  // Technical assistance
  if (intent === 'technical_assistance') {
    const text = {
      en: 'For account or technical issues: try clearing cache, verifying microphone permission in browser settings, or using "Forgot password" on Sign In. What exact error message are you seeing?',
      te: 'సాంకేతిక సమస్యల కోసం బ్రౌజర్ మైక్రోఫోన్ అనుమతిని తనిఖీ చేయండి లేదా లాగిన్ పేజీలో "Forgot password" ఉపయోగించండి. మీకు ఏ ఎర్రర్ మెసేజ్ కనిపిస్తోంది?',
      hi: 'तकनीकी मदद के लिए ब्राउज़र में माइक्रोफोन अनुमति जांचें या Sign In पेज पर "Forgot password" चुनें। आपको कौन सा एरर मैसेज दिख रहा है?',
    }[lang] || 'Could you share the exact error message you see so I can help accurately?';
    return { text: `${langPrefix}${text}`, translation: lang === 'en' ? '' : 'Try checking browser permissions or resetting your password. What exact error message appears?' };
  }

  // Education
  if (intent === 'education') {
    if (entities.subject === 'Photosynthesis') {
      const text = {
        en: 'Photosynthesis is how plants make their own food using sunlight, water, and carbon dioxide. As a bonus, they release oxygen that we breathe.',
        te: 'కిరణజన్య సంయోగక్రియ అంటే మొక్కలు సూర్యకాంతి, నీరు మరియు కార్బన్ డయాక్సైడ్‌ను ఉపయోగించి ఆహారం తయారు చేసుకునే ప్రక్రియ. ఈ ప్రక్రియలో ఆక్సిజన్ విడుదల అవుతుంది.',
        hi: 'प्रकाश संश्लेषण वह प्रक्रिया है जिसमें पौधे धूप, पानी और कार्बन डाइऑक्साइड से अपना भोजन बनाते हैं और ऑक्सीजन छोड़ते हैं।',
        ta: 'ஒளிச்சேர்க்கை என்பது தாவரங்கள் சூரிய ஒளி, நீர் மற்றும் கார்பன் டை ஆக்சைடைப் பயன்படுத்தி உணவு தயாரிக்கும் செயல்முறை; இது ஆக்ஸிஜனை வெளியிடுகிறது.',
      }[lang] || 'Photosynthesis is how plants turn sunlight, water, and carbon dioxide into food and oxygen.';
      return { text: `${langPrefix}${text}`, translation: lang === 'en' ? '' : 'Photosynthesis is how plants make food using sunlight, water, and carbon dioxide, releasing oxygen.' };
    }
    return {
      text: `${langPrefix}Happy to explain clearly${simpleMode ? ' in simple steps' : ''}! Which concept or topic would you like to learn about?`,
      translation: '',
    };
  }

  // Feedback
  if (intent === 'feedback') {
    const text = {
      en: 'Thank you for sharing your feedback! It helps improve clarity and accessibility across every language YAPLY supports.',
      te: 'మీ విలువైన అభిప్రాయానికి ధన్యవాదాలు! ఇది YAPLY అనుభవాన్ని మరింత మెరుగుపరచడానికి సహాయపడుతుంది.',
      hi: 'आपकी प्रतिक्रिया के लिए धन्यवाद! यह YAPLY को और बेहतर बनाने में मदद करती है।',
      ta: 'உங்கள் கருத்துக்கு நன்றி! இது YAPLY சேவையை மேம்படுத்த உதவுகிறது.',
      kn: 'ನಿಮ್ಮ ಪ್ರತಿಕ್ರಿಯೆಗೆ ಧನ್ಯವಾದಗಳು!',
      ml: 'നിങ്ങളുടെ അഭിപ്രായത്തിന് വളരെ നന്ദി!',
      bn: 'আপনার মতামতের জন্য ধন্যবাদ!',
    }[lang] || 'Thank you for your feedback!';
    return { text: `${langPrefix}${text}`, translation: lang === 'en' ? '' : 'Thank you for sharing your feedback!' };
  }

  // Default helpful response in Demo Mode
  const pendingNote = unresolved.length > 0 ? ` To help further, I still need: ${unresolved.join(', ')}.` : '';
  const defaultEn = `I understood: "${message}".${pendingNote} What would you like to do next?`;
  const defaultLocalized = {
    te: `మీ సందేశాన్ని అర్థం చేసుకున్నాను: "${message}". మీకు తర్వాత ఏ విషయంలో సహాయం కావాలి?`,
    hi: `मैंने आपका संदेश समझ लिया: "${message}"। अब आप किस बारे में मदद चाहते हैं?`,
    ta: `உங்கள் செய்தியைப் புரிந்துகொண்டேன்: "${message}". அடுத்து எதில் உதவ வேண்டும்?`,
    kn: `ನಿಮ್ಮ ಸಂದೇಶ ಅರ್ಥವಾಗಿದೆ: "${message}". ಮುಂದೇನು ಸಹಾಯ ಬೇಕು?`,
    ml: `നിങ്ങളുടെ സന്ദേശം മനസ്സിലാക്കി: "${message}". ഇനി എന്തിൽ സഹായിക്കണം?`,
    bn: `আপনার বার্তাটি বুঝেছি: "${message}"। এরপর কীভাবে সাহায্য করতে পারি?`,
  }[lang];

  return {
    text: `${langPrefix}${defaultLocalized || defaultEn}`,
    translation: lang === 'en' ? '' : defaultEn,
  };
}
