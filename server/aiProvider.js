import { LANG_MAP, buildDemoReply, demoTranslate } from './contextSense.js';

export function getAiStatus() {
  const explicit = (process.env.AI_PROVIDER || '').toLowerCase();
  if ((explicit === 'gemini' || (!explicit && process.env.GEMINI_API_KEY)) && process.env.GEMINI_API_KEY) {
    return { mode: 'live', provider: 'gemini', model: process.env.GEMINI_MODEL || 'gemini-2.5-flash' };
  }
  if ((explicit === 'openai' || (!explicit && process.env.OPENAI_API_KEY)) && process.env.OPENAI_API_KEY) {
    return { mode: 'live', provider: 'openai', model: process.env.OPENAI_MODEL || 'gpt-4o-mini' };
  }
  if ((explicit === 'anthropic' || (!explicit && process.env.ANTHROPIC_API_KEY)) && process.env.ANTHROPIC_API_KEY) {
    return { mode: 'live', provider: 'anthropic', model: process.env.ANTHROPIC_MODEL || 'claude-3-5-sonnet-20241022' };
  }
  return { mode: 'demo', provider: 'demo-contextsense', model: 'local-contextsense-v1' };
}

function buildSystemPrompt(analysis, simpleMode) {
  const langName = LANG_MAP[analysis.effectiveLanguage]?.name || 'English';
  return [
    'You are YAPLY, a next-generation multilingual AI voice and conversational intelligence assistant.',
    `Tagline: "Say It. YAPLY Gets It."`,
    `Always respond in ${langName} (preserve meaning and context, never translate literally word-for-word).`,
    simpleMode ? 'Use simple, short, clear sentences suitable for accessibility simple-language mode.' : 'Keep replies natural, concise, helpful, and easy to speak aloud.',
    `Current ContextSense state: intent=${analysis.intent}, topic=${analysis.topic}, known_entities=${JSON.stringify(analysis.entities)}, unresolved=${JSON.stringify(analysis.unresolved)}.`,
    'Follow the user\'s latest message and explicit request. Do not assume the user wants an appointment, booking, or any fixed workflow unless they clearly ask for it.',
    'Re-evaluate intent on every turn. Use prior context only when the latest message is clearly a follow-up or supplies a missing detail; otherwise answer the new request directly.',
    'Never steer unrelated conversations toward appointments, bookings, or scheduling. Ask only relevant clarifying questions.',
    'Never ask the user to repeat details already in known_entities. Do not invent facts when details are unclear—ask a short clarifying question instead.',
    'Return ONLY JSON with keys: {"reply": string, "englishTranslation": string}. Set englishTranslation to "" if reply is already in English.',
  ].join('\n');
}

function parseJsonReply(rawText) {
  try {
    const cleaned = rawText.replace(/^```json\s*/i, '').replace(/```$/i, '').trim();
    const parsed = JSON.parse(cleaned);
    if (parsed && typeof parsed.reply === 'string') {
      return { text: parsed.reply, translation: parsed.englishTranslation || '' };
    }
  } catch {
    // Fallback to raw text if model did not strictly format JSON
  }
  return { text: String(rawText).trim(), translation: '' };
}

async function callGeminiWithFallback({ preferredModel, apiKey, body }) {
  const candidates = Array.from(
    new Set([preferredModel, 'gemini-2.5-flash', 'gemini-flash-latest', 'gemini-2.5-flash-lite'])
  ).filter(Boolean);

  let lastError = null;
  for (const model of candidates) {
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`;
    const res = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-goog-api-key': apiKey,
      },
      body: JSON.stringify(body),
    });

    if (res.ok) {
      const data = await res.json();
      const raw = data?.candidates?.[0]?.content?.parts?.[0]?.text || '';
      return { raw, model };
    }

    const status = res.status;
    lastError = new Error(`Gemini HTTP ${status} (${model})`);
    // Retry on deprecated/missing model (404) or transient overload (429/503)
    if (status === 404 || status === 429 || status === 503) {
      continue;
    }
    throw lastError;
  }
  throw lastError || new Error('Gemini request failed');
}

export async function generateAiReply({ message, history = [], analysis, simpleMode = false }) {
  const status = getAiStatus();
  if (status.mode === 'demo') {
    const demo = buildDemoReply({ message, analysis, simpleMode });
    return { ...demo, mode: 'demo', provider: status.provider };
  }

  const systemPrompt = buildSystemPrompt(analysis, simpleMode);
  const recentHistory = history.slice(-10).map((m) => ({
    role: m.role === 'assistant' ? 'assistant' : 'user',
    content: m.text,
  }));

  try {
    if (status.provider === 'gemini') {
      const contents = recentHistory.map((h) => ({
        role: h.role === 'assistant' ? 'model' : 'user',
        parts: [{ text: h.content }],
      }));
      contents.push({ role: 'user', parts: [{ text: message }] });

      const { raw } = await callGeminiWithFallback({
        preferredModel: status.model,
        apiKey: process.env.GEMINI_API_KEY,
        body: {
          systemInstruction: { parts: [{ text: systemPrompt }] },
          contents,
          generationConfig: { temperature: 0.4, maxOutputTokens: 500 },
        },
      });
      return { ...parseJsonReply(raw), mode: 'live', provider: 'gemini' };
    }

    if (status.provider === 'openai') {
      const res = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${process.env.OPENAI_API_KEY}`,
        },
        body: JSON.stringify({
          model: status.model,
          temperature: 0.4,
          messages: [
            { role: 'system', content: systemPrompt },
            ...recentHistory,
            { role: 'user', content: message },
          ],
        }),
      });
      if (!res.ok) throw new Error(`OpenAI HTTP ${res.status}`);
      const data = await res.json();
      const raw = data?.choices?.[0]?.message?.content || '';
      return { ...parseJsonReply(raw), mode: 'live', provider: 'openai' };
    }

    if (status.provider === 'anthropic') {
      const res = await fetch('https://api.anthropic.com/v1/messages', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-api-key': process.env.ANTHROPIC_API_KEY,
          'anthropic-version': '2023-06-01',
        },
        body: JSON.stringify({
          model: status.model,
          max_tokens: 500,
          system: systemPrompt,
          messages: [...recentHistory, { role: 'user', content: message }],
        }),
      });
      if (!res.ok) throw new Error(`Anthropic HTTP ${res.status}`);
      const data = await res.json();
      const raw = data?.content?.[0]?.text || '';
      return { ...parseJsonReply(raw), mode: 'live', provider: 'anthropic' };
    }
  } catch (err) {
    console.error('[YAPLY AI Provider Error]', err?.message || err);
    const demo = buildDemoReply({ message, analysis, simpleMode });
    return {
      ...demo,
      mode: 'demo',
      provider: 'demo-fallback',
      warning: `Live provider (${status.provider}) failed: ${err?.message || 'unknown error'}. Falling back to Demo Mode.`,
    };
  }

  const demo = buildDemoReply({ message, analysis, simpleMode });
  return { ...demo, mode: 'demo', provider: 'demo-contextsense' };
}

export async function translateText({ text, targetLanguage }) {
  const status = getAiStatus();
  if (status.mode === 'demo') {
    return demoTranslate(text, targetLanguage);
  }

  const targetName = LANG_MAP[targetLanguage]?.name || targetLanguage;
  const prompt = `Translate the following text into ${targetName}. Preserve original meaning, tone, and intent rather than translating word-for-word. Return ONLY the translated text.\n\n${text}`;

  try {
    if (status.provider === 'gemini') {
      const { raw } = await callGeminiWithFallback({
        preferredModel: status.model,
        apiKey: process.env.GEMINI_API_KEY,
        body: {
          contents: [{ role: 'user', parts: [{ text: prompt }] }],
          generationConfig: { temperature: 0.2, maxOutputTokens: 400 },
        },
      });
      return { translatedText: raw.trim(), targetLanguage, mode: 'live', provider: 'gemini' };
    }
    if (status.provider === 'openai') {
      const res = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${process.env.OPENAI_API_KEY}`,
        },
        body: JSON.stringify({
          model: status.model,
          temperature: 0.2,
          messages: [{ role: 'user', content: prompt }],
        }),
      });
      if (!res.ok) throw new Error(`OpenAI HTTP ${res.status}`);
      const data = await res.json();
      const translatedText = data?.choices?.[0]?.message?.content?.trim() || '';
      return { translatedText, targetLanguage, mode: 'live', provider: 'openai' };
    }
  } catch (err) {
    console.error('[YAPLY Translate Error]', err?.message || err);
  }

  return demoTranslate(text, targetLanguage);
}
