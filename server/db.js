import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import crypto from 'node:crypto';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const isServerless = Boolean(process.env.VERCEL || process.env.AWS_LAMBDA_FUNCTION_NAME);
const DATA_DIR = isServerless ? '/tmp/yaply-data' : path.join(__dirname, 'data');
const DB_PATH = path.join(DATA_DIR, 'db.json');

function createSeedConversations() {
  const now = Date.now();
  const h = 3600 * 1000;
  const d = 24 * h;

  return [
    {
      id: 'demo-telugu-appointment',
      userId: null,
      title: 'Telugu Dental Appointment',
      mode: 'voice',
      language: 'te',
      detectedLanguage: 'te',
      summary: 'User spoke in Telugu asking to book a dental appointment for tomorrow. ContextSense tracked department and date across turns.',
      intent: 'booking',
      topic: 'Healthcare Appointment',
      status: 'resolved',
      isDemo: true,
      feedback: 5,
      responseTimeMs: 420,
      createdAt: new Date(now - 2 * h).toISOString(),
      updatedAt: new Date(now - 2 * h + 180000).toISOString(),
      contextState: {
        intent: 'booking',
        topic: 'Healthcare Appointment',
        entities: { department: 'Dental', date: 'tomorrow', time: '10:30 AM' },
        unresolved: [],
        languageHistory: ['te'],
      },
      messages: [
        {
          id: 'm-te-1',
          role: 'user',
          text: 'నాకు ఒక అపాయింట్మెంట్ బుక్ చేయాలి.',
          translation: 'I need to book an appointment.',
          language: 'te',
          mode: 'voice',
          timestamp: new Date(now - 2 * h).toISOString(),
        },
        {
          id: 'm-te-2',
          role: 'assistant',
          text: 'ఖచ్చితంగా! ఏ డిపార్ట్‌మెంట్‌కు అపాయింట్మెంట్ బుక్ చేయాలి? (ఉదాహరణకు: డెంటల్, జనరల్ మెడిసిన్, పీడియాట్రిక్స్)',
          translation: 'Of course! Which department would you like to book the appointment for? (e.g., Dental, General Medicine, Pediatrics)',
          language: 'te',
          mode: 'voice',
          source: 'demo',
          timestamp: new Date(now - 2 * h + 400).toISOString(),
        },
        {
          id: 'm-te-3',
          role: 'user',
          text: 'డెంటల్ డిపార్ట్‌మెంట్, రేపు ఉదయం 10:30కి.',
          translation: 'Dental department, tomorrow morning at 10:30.',
          language: 'te',
          mode: 'voice',
          timestamp: new Date(now - 2 * h + 60000).toISOString(),
        },
        {
          id: 'm-te-4',
          role: 'assistant',
          text: 'మీ డెంటల్ అపాయింట్మెంట్ రేపు ఉదయం 10:30కి రిక్వెస్ట్ సిద్ధమైంది. (డెమో మోడ్) — నిర్ధారించడానికి మీరు ఏదైనా అదనపు సూచన ఇవ్వాలనుకుంటున్నారా?',
          translation: 'Your Dental appointment request for tomorrow at 10:30 AM is ready. (Demo Mode) — Would you like to add any extra notes before confirming?',
          language: 'te',
          mode: 'voice',
          source: 'demo',
          timestamp: new Date(now - 2 * h + 60420).toISOString(),
        },
      ],
    },
    {
      id: 'demo-lang-switch',
      userId: null,
      title: 'Telugu → English Language Switch',
      mode: 'voice',
      language: 'en',
      detectedLanguage: 'en',
      summary: 'User started in Telugu about a delivery delay and switched to English mid-conversation while preserving order context.',
      intent: 'complaint',
      topic: 'Order & Delivery',
      status: 'unresolved',
      isDemo: true,
      feedback: 5,
      responseTimeMs: 390,
      createdAt: new Date(now - 9 * h).toISOString(),
      updatedAt: new Date(now - 9 * h + 120000).toISOString(),
      contextState: {
        intent: 'complaint',
        topic: 'Order & Delivery',
        entities: { orderId: 'YP-4092', issueType: 'Delivery delay' },
        unresolved: ['Preferred resolution (refund vs. priority redelivery)'],
        languageHistory: ['te', 'en'],
      },
      messages: [
        {
          id: 'm-sw-1',
          role: 'user',
          text: 'నా ఆర్డర్ YP-4092 ఇంకా రాలేదు.',
          translation: 'My order YP-4092 has not arrived yet.',
          language: 'te',
          mode: 'voice',
          timestamp: new Date(now - 9 * h).toISOString(),
        },
        {
          id: 'm-sw-2',
          role: 'assistant',
          text: 'క్షమించండి! మీ ఆర్డర్ YP-4092 ఆలస్యం కావడానికి చింతిస్తున్నాను. మీకు రీఫండ్ కావాలా లేదా ప్రయారిటీ రీడెలివరీ కావాలా?',
          translation: 'I am sorry your order YP-4092 is delayed. Would you prefer a refund or priority redelivery?',
          language: 'te',
          mode: 'voice',
          source: 'demo',
          timestamp: new Date(now - 9 * h + 380).toISOString(),
        },
        {
          id: 'm-sw-3',
          role: 'user',
          text: 'Actually let us continue in English. Can you expedite it instead?',
          translation: 'Actually let us continue in English. Can you expedite it instead?',
          language: 'en',
          mode: 'voice',
          timestamp: new Date(now - 9 * h + 60000).toISOString(),
        },
        {
          id: 'm-sw-4',
          role: 'assistant',
          text: 'Switching to English seamlessly — keeping your order YP-4092 context. I have flagged this delivery delay for priority redelivery review (Demo Mode). Should I also send SMS updates to your registered phone?',
          translation: '',
          language: 'en',
          mode: 'voice',
          source: 'demo',
          timestamp: new Date(now - 9 * h + 60400).toISOString(),
        },
      ],
    },
    {
      id: 'demo-hindi-support',
      userId: null,
      title: 'Hindi Technical Assistance',
      mode: 'text',
      language: 'hi',
      detectedLanguage: 'hi',
      summary: 'User requested help resetting account login in Hindi. ContextSense identified technical assistance intent.',
      intent: 'technical_assistance',
      topic: 'Account Access',
      status: 'resolved',
      isDemo: true,
      feedback: 4,
      responseTimeMs: 360,
      createdAt: new Date(now - 1 * d).toISOString(),
      updatedAt: new Date(now - 1 * d + 90000).toISOString(),
      contextState: {
        intent: 'technical_assistance',
        topic: 'Account Access',
        entities: { issueType: 'Password reset' },
        unresolved: [],
        languageHistory: ['hi'],
      },
      messages: [
        {
          id: 'm-hi-1',
          role: 'user',
          text: 'मुझे अपने खाते का पासवर्ड रीसेट करने में मदद चाहिए।',
          translation: 'I need help resetting my account password.',
          language: 'hi',
          mode: 'text',
          timestamp: new Date(now - 1 * d).toISOString(),
        },
        {
          id: 'm-hi-2',
          role: 'assistant',
          text: 'ज़रूर! पासवर्ड रीसेट करने के लिए Sign In पेज पर "Forgot password" चुनें और अपना ईमेल दर्ज करें। क्या आपको रीसेट लिंक ईमेल में नहीं मिल रहा है?',
          translation: 'Certainly! To reset your password, select "Forgot password" on the Sign In page and enter your email. Are you having trouble receiving the reset link?',
          language: 'hi',
          mode: 'text',
          source: 'demo',
          timestamp: new Date(now - 1 * d + 360).toISOString(),
        },
      ],
    },
    {
      id: 'demo-tamil-edu',
      userId: null,
      title: 'Tamil Education Query',
      mode: 'voice',
      language: 'ta',
      detectedLanguage: 'ta',
      summary: 'Student asked for a simple explanation of photosynthesis in Tamil.',
      intent: 'education',
      topic: 'Biology Study Help',
      status: 'resolved',
      isDemo: true,
      feedback: 5,
      responseTimeMs: 445,
      createdAt: new Date(now - 2 * d).toISOString(),
      updatedAt: new Date(now - 2 * d + 40000).toISOString(),
      contextState: {
        intent: 'education',
        topic: 'Biology Study Help',
        entities: { subject: 'Photosynthesis' },
        unresolved: [],
        languageHistory: ['ta'],
      },
      messages: [
        {
          id: 'm-ta-1',
          role: 'user',
          text: 'ஒளிச்சேர்க்கை என்றால் என்ன? எளிமையாக சொல்லுங்கள்.',
          translation: 'What is photosynthesis? Explain simply.',
          language: 'ta',
          mode: 'voice',
          timestamp: new Date(now - 2 * d).toISOString(),
        },
        {
          id: 'm-ta-2',
          role: 'assistant',
          text: 'ஒளிச்சேர்க்கை என்பது தாவரங்கள் சூரிய ஒளி, நீர் மற்றும் கார்பன் டை ஆக்சைடைப் பயன்படுத்தி தங்களுக்குத் தேவையான உணவைத் தயாரிக்கும் செயல்முறை. இதனால் நமக்கு ஆக்ஸிஜனும் கிடைக்கிறது.',
          translation: 'Photosynthesis is the process by which plants use sunlight, water, and carbon dioxide to make their food, releasing oxygen for us.',
          language: 'ta',
          mode: 'voice',
          source: 'demo',
          timestamp: new Date(now - 2 * d + 445).toISOString(),
        },
      ],
    },
    {
      id: 'demo-kannada-info',
      userId: null,
      title: 'Kannada Clinic Hours',
      mode: 'text',
      language: 'kn',
      detectedLanguage: 'kn',
      summary: 'Information request regarding weekend clinic timings in Kannada.',
      intent: 'information',
      topic: 'Public Services',
      status: 'resolved',
      isDemo: true,
      feedback: 4,
      responseTimeMs: 310,
      createdAt: new Date(now - 3 * d).toISOString(),
      updatedAt: new Date(now - 3 * d + 30000).toISOString(),
      contextState: {
        intent: 'information',
        topic: 'Public Services',
        entities: { queryType: 'Operating hours' },
        unresolved: [],
        languageHistory: ['kn'],
      },
      messages: [
        {
          id: 'm-kn-1',
          role: 'user',
          text: 'ವಾರಾಂತ್ಯದಲ್ಲಿ ಕ್ಲಿನಿಕ್ ಸಮಯ ಏನು?',
          translation: 'What are the clinic timings on weekends?',
          language: 'kn',
          mode: 'text',
          timestamp: new Date(now - 3 * d).toISOString(),
        },
        {
          id: 'm-kn-2',
          role: 'assistant',
          text: 'ಶನಿವಾರ ಬೆಳಿಗ್ಗೆ 9:00 ರಿಂದ ಸಂಜೆ 5:00 ರವರೆಗೆ ಕ್ಲಿನಿಕ್ ತೆರೆದಿರುತ್ತದೆ. ಭಾನುವಾರ ತುರ್ತು ಸೇವೆಗಳು ಮಾತ್ರ ಲಭ್ಯವಿರುತ್ತವೆ. (ಡెమో ಡೇಟಾ)',
          translation: 'The clinic is open Saturday 9:00 AM to 5:00 PM. Only emergency services are available on Sunday. (Demo data)',
          language: 'kn',
          mode: 'text',
          source: 'demo',
          timestamp: new Date(now - 3 * d + 310).toISOString(),
        },
      ],
    },
    {
      id: 'demo-malayalam-feedback',
      userId: null,
      title: 'Malayalam Service Feedback',
      mode: 'voice',
      language: 'ml',
      detectedLanguage: 'ml',
      summary: 'Positive feedback submitted in Malayalam about voice clarity.',
      intent: 'feedback',
      topic: 'Product Experience',
      status: 'resolved',
      isDemo: true,
      feedback: 5,
      responseTimeMs: 280,
      createdAt: new Date(now - 4 * d).toISOString(),
      updatedAt: new Date(now - 4 * d + 20000).toISOString(),
      contextState: {
        intent: 'feedback',
        topic: 'Product Experience',
        entities: { sentiment: 'positive' },
        unresolved: [],
        languageHistory: ['ml'],
      },
      messages: [
        {
          id: 'm-ml-1',
          role: 'user',
          text: 'ഈ വോയ്‌സ് അസിസ്റ്റന്റ് വളരെ വ്യക്തവും ഉപയോഗിക്കാൻ എളുപ്പവുമാണ്.',
          translation: 'This voice assistant is very clear and easy to use.',
          language: 'ml',
          mode: 'voice',
          timestamp: new Date(now - 4 * d).toISOString(),
        },
        {
          id: 'm-ml-2',
          role: 'assistant',
          text: 'വളരെ നന്ദി! നിങ്ങളുടെ അഭിപ്രായം ഞങ്ങൾക്ക് പ്രധാനപ്പെട്ടതാണ്. ഇനിയും എങ്ങനെയാണ് സഹായിക്കേണ്ടത്?',
          translation: 'Thank you so much! Your feedback is important to us. How else may I help you?',
          language: 'ml',
          mode: 'voice',
          source: 'demo',
          timestamp: new Date(now - 4 * d + 280).toISOString(),
        },
      ],
    },
    {
      id: 'demo-bengali-support',
      userId: null,
      title: 'Bengali Billing Inquiry',
      mode: 'text',
      language: 'bn',
      detectedLanguage: 'bn',
      summary: 'Billing clarification request in Bengali; awaiting invoice number.',
      intent: 'complaint',
      topic: 'Billing & Refunds',
      status: 'unresolved',
      isDemo: true,
      feedback: 3,
      responseTimeMs: 495,
      createdAt: new Date(now - 5 * d).toISOString(),
      updatedAt: new Date(now - 5 * d + 40000).toISOString(),
      contextState: {
        intent: 'complaint',
        topic: 'Billing & Refunds',
        entities: { issueType: 'Duplicate charge' },
        unresolved: ['Invoice or transaction ID'],
        languageHistory: ['bn'],
      },
      messages: [
        {
          id: 'm-bn-1',
          role: 'user',
          text: 'আমার অ্যাকাউন্ট থেকে দুবার টাকা কাটা হয়েছে।',
          translation: 'Money was deducted twice from my account.',
          language: 'bn',
          mode: 'text',
          timestamp: new Date(now - 5 * d).toISOString(),
        },
        {
          id: 'm-bn-2',
          role: 'assistant',
          text: 'আমি দুঃখিত যে আপনাকে এই সমস্যায় পড়তে হয়েছে। দ্রুত যাচাইয়ের জন্য আপনার ইনভয়েস বা ট্রানজেকশন আইডিটি বলবেন?',
          translation: 'I am sorry you experienced this. Could you share your invoice or transaction ID so I can review it quickly?',
          language: 'bn',
          mode: 'text',
          source: 'demo',
          timestamp: new Date(now - 5 * d + 495).toISOString(),
        },
      ],
    },
  ];
}

function defaultDb() {
  return {
    users: [],
    conversations: createSeedConversations(),
  };
}

function ensureDataFile() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(DB_PATH)) {
    fs.writeFileSync(DB_PATH, JSON.stringify(defaultDb(), null, 2), 'utf-8');
  }
}

export function readDb() {
  ensureDataFile();
  try {
    const raw = fs.readFileSync(DB_PATH, 'utf-8');
    const parsed = JSON.parse(raw);
    return {
      users: Array.isArray(parsed.users) ? parsed.users : [],
      conversations: Array.isArray(parsed.conversations) ? parsed.conversations : [],
    };
  } catch {
    const fresh = defaultDb();
    writeDb(fresh);
    return fresh;
  }
}

export function writeDb(data) {
  ensureDataFile();
  const tmpPath = `${DB_PATH}.${crypto.randomBytes(4).toString('hex')}.tmp`;
  fs.writeFileSync(tmpPath, JSON.stringify(data, null, 2), 'utf-8');
  fs.renameSync(tmpPath, DB_PATH);
}

export function newId(prefix = 'id') {
  return `${prefix}-${crypto.randomUUID().slice(0, 12)}`;
}
