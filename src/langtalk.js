// Dil Laboratuvarı — Sesli AI Konuşma Partneri (Piple / Praktika tarzı sesli sohbet)
// @google/genai Interactions API kullanır:
// - gemini-4-hydrogen: doğal konuşma yanıtı, Türkçe çeviri ve kısa koçluk ipucu
// - gemini-3.5-transcribe: mikrofon kaydından konuşma çözümü (Web Speech API olmayan tarayıcılar için)
// - gemini-3.8-flash-lite-tts: doğal insan sesli WAV yanıt üretimi (apiVersion: v1beta)

const { AiError } = require('./ai');

const TEXT_MODEL = 'gemini-helium';
const TEXT_MODEL_CHAIN = ['gemini-helium', 'gemini-3.5-flash-lite', 'gemini-4-hydrogen'];
const TTS_MODEL = 'gemini-3.8-flash-lite-tts';
const TRANSCRIBE_MODEL = 'gemini-3.5-transcribe';
const VOICES = new Set(['Kore', 'Puck', 'Zephyr', 'Charon', 'Fenrir']);
const SCENARIOS = {
  free: 'Serbest günlük sohbet — doğal, samimi ve merak uyandıran sorular sor',
  cafe: 'Kafe ve restoran — sipariş verme, öneri sorma ve ödeme diyaloğu',
  travel: 'Seyahat ve yol tarifi — şehirde adres sorma, ulaşım ve bilet diyaloğu',
  school: 'Okul, dersler ve arkadaşlar — hobiler, okul günü ve planlar',
  intro: 'Tanışma ve kendini ifade etme — yeni tanışma veya kısa mülakat provası',
};
const LEVELS = {
  A1: 'A1-A2 Başlangıç (çok basit, kısa, anlaşılır cümleler ve temel kelimeler kullan)',
  B1: 'B1-B2 Orta (günlük doğal konuşma akışı ve orta düzey deyimler kullan)',
  C1: 'C1 İleri (akıcı, zengin ve doğal anadil konuşması kullan)',
};

let clientsPromise = null;
async function getClients() {
  if (!clientsPromise) {
    clientsPromise = import('@google/genai').then(({ GoogleGenAI }) => {
      const apiKey = process.env.GEMINI_API_KEY;
      const headers = { 'User-Agent': 'aistudio-build' };
      return {
        ai: new GoogleGenAI({ apiKey, httpOptions: { headers } }),
        audioAi: new GoogleGenAI({ apiKey, apiVersion: 'v1beta', httpOptions: { headers } }),
      };
    });
  }
  return clientsPromise;
}

const wait = ms => new Promise(resolve => setTimeout(resolve, ms));

function isTransientError(err) {
  const status = Number(err?.status || err?.code || 0);
  const msg = String(err?.message || '');
  return (
    status === 429 || status === 500 || status === 502 || status === 503 || status === 504
    || /RESOURCE_EXHAUSTED|UNAVAILABLE|OVERLOADED|DEADLINE_EXCEEDED|ECONNRESET|ETIMEDOUT|fetch failed/i.test(msg)
  );
}

function mapSdkError(err) {
  const status = Number(err?.status || err?.code || 0);
  const msg = String(err?.message || '');
  if (status === 429 || /RESOURCE_EXHAUSTED/i.test(msg)) {
    return new AiError(429, 'Sesli AI konuşma limiti geçici olarak doldu (429). Lütfen 15–30 saniye bekleyip tekrar deneyin.');
  }
  if (status === 503 || /UNAVAILABLE|OVERLOADED/i.test(msg)) {
    return new AiError(503, 'Sesli AI servisi şu an geçici olarak çok yoğun (503). Birkaç saniye bekleyip tekrar deneyin.');
  }
  if (status === 401 || status === 403 || /PERMISSION_DENIED/i.test(msg)) {
    return new AiError(503, 'Gemini API anahtarı yetkisi doğrulanamadı. Ayarlar > Secrets panelini kontrol edin.');
  }
  if (status === 400 || /API_KEY_INVALID|INVALID_ARGUMENT/i.test(msg)) {
    return new AiError(400, 'Sesli konuşma isteği işlenemedi. API anahtarını veya gönderilen ifadeyi kontrol edin.');
  }
  if (status === 404 || /NOT_FOUND/i.test(msg)) {
    return new AiError(503, 'Sesli konuşma modeli şu an erişilebilir değil.');
  }
  return new AiError(502, 'Sesli AI partnerine şu an ulaşılamıyor. Lütfen tekrar deneyin.');
}

function extractText(interaction) {
  if (interaction?.output_text) return String(interaction.output_text).trim();
  if (!Array.isArray(interaction?.steps)) return '';
  let out = '';
  for (const step of interaction.steps) {
    if (step?.type === 'model_output' && Array.isArray(step.content)) {
      for (const c of step.content) {
        if (c?.type === 'text' && c.text) out += c.text;
      }
    }
  }
  return out.trim();
}

function parseTurnJson(raw) {
  const cleaned = String(raw || '').trim();
  const match = cleaned.match(/```json\s*([\s\S]*?)\s*```/i) || cleaned.match(/(\{[\s\S]*\})/);
  return JSON.parse(match ? match[1] : cleaned);
}

async function transcribeAudio({ audioBase64, mimeType, langName }) {
  const { audioAi } = await getClients();
  let lastErr = null;
  for (let attempt = 0; attempt < 3; attempt += 1) {
    try {
      const interaction = await audioAi.interactions.create({
        model: TRANSCRIBE_MODEL,
        input: [
          {
            type: 'audio',
            data: audioBase64,
            mime_type: mimeType || 'audio/webm',
          },
          {
            type: 'text',
            text: `Transcribe the spoken ${langName} audio verbatim. Return only the spoken words.`,
          },
        ],
        store: false,
      });
      return extractText(interaction);
    } catch (err) {
      lastErr = err;
      if (attempt < 2 && isTransientError(err)) {
        await wait(350 * (attempt + 1));
        continue;
      }
      break;
    }
  }
  console.error('Gemini ses çözümleme hatası:', lastErr?.status || lastErr?.name || 'error');
  throw mapSdkError(lastErr);
}

async function generateTurn({
  langName, langNative, level = 'A1', scenario = 'free',
  userText, history = [], startGreeting = false,
}) {
  const { ai } = await getClients();
  const levelGuide = LEVELS[level] || LEVELS.A1;
  const scenarioGuide = SCENARIOS[scenario] || SCENARIOS.free;

  const systemInstruction = [
    `Sen samimi, sabırlı ve teşvik edici bir ${langName} (${langNative}) sesli konuşma partnerisin.`,
    `Öğrenci bu dilde yalnızca sesli pratik yapıyor.`,
    `Dil düzeyi: ${levelGuide}.`,
    `Senaryo: ${scenarioGuide}.`,
    `Kurallar:`,
    `1. "reply" alanı KESİNLİKLE yalnızca ${langName} dilinde, 1-3 kısa ve doğal konuşma cümlesi olsun; metin sesli okunacağı için markdown, yıldız, madde işareti veya emoji koyma ve diyaloğu sürdürecek kısa bir soru ekle.`,
    `2. "translationTr" alanına "reply" metninin doğal Türkçe çevirisini yaz.`,
    `3. "coachTip" alanına öğrencinin son cümlesinde dilbilgisi/kelime hatası varsa çok nazik 1 cümlelik Türkçe düzeltme veya güzel söylediyse kısa bir övgü yaz (ilk karşılama turundaysa boş string "" bırakabilirsin).`,
    `4. "suggestions" alanına öğrencinin sıradaki turda söyleyebileceği 2 kısa doğal ${langName} yanıt önerisi ve Türkçe karşılığını ekle.`,
    `5. Kişisel veri isteme ve güvenli, yaşa uygun içerikte kal.`,
  ].join('\n');

  const trimmedHistory = Array.isArray(history)
    ? history.slice(-8).map(m => `${m.role === 'assistant' ? 'Partner' : 'Öğrenci'}: ${String(m.text || '').slice(0, 400)}`).join('\n')
    : '';

  const prompt = startGreeting
    ? `Konuşmayı başlat: Öğrenciyi ${langName} dilinde sıcak şekilde selamla, kendini kısaca tanıt ve seçilen senaryoya uygun ilk kolay soruyu sor.`
    : trimmedHistory
      ? `Önceki konuşma:\n${trimmedHistory}\n\nÖğrencinin yeni sözü: ${userText}`
      : `Öğrencinin sözü: ${userText}`;

  const responseFormat = {
    type: 'text',
    mime_type: 'application/json',
    schema: {
      type: 'object',
      properties: {
        reply: { type: 'string', description: 'Spoken reply strictly in target language, plain text, 1-3 natural sentences.' },
        translationTr: { type: 'string', description: 'Natural Turkish translation of reply.' },
        coachTip: { type: 'string', description: 'Short friendly Turkish coaching tip or empty string.' },
        suggestions: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              target: { type: 'string', description: 'Short suggested reply in target language.' },
              tr: { type: 'string', description: 'Turkish meaning of suggested reply.' },
            },
            required: ['target', 'tr'],
          },
        },
      },
      required: ['reply', 'translationTr', 'coachTip', 'suggestions'],
    },
  };

  let lastErr = null;
  for (let i = 0; i < TEXT_MODEL_CHAIN.length; i += 1) {
    const model = TEXT_MODEL_CHAIN[i];
    const req = {
      model,
      input: prompt,
      system_instruction: systemInstruction,
      response_format: responseFormat,
      store: false,
    };
    if (model !== 'gemini-3.5-flash-lite') {
      req.generation_config = { thinking_level: 'low' };
    }
    try {
      const interaction = await ai.interactions.create(req);
      const raw = extractText(interaction);
      const parsed = parseTurnJson(raw);
      return {
        reply: String(parsed.reply || '').trim(),
        translationTr: String(parsed.translationTr || '').trim(),
        coachTip: String(parsed.coachTip || '').trim(),
        suggestions: Array.isArray(parsed.suggestions)
          ? parsed.suggestions.slice(0, 3).map(s => ({
              target: String(s?.target || '').trim(),
              tr: String(s?.tr || '').trim(),
            })).filter(s => s.target)
          : [],
      };
    } catch (err) {
      lastErr = err;
      if (err instanceof SyntaxError) {
        console.warn(`Gemini JSON ayrıştırma uyarısı (${model}), sonraki modele geçiliyor.`);
        continue;
      }
      if (isTransientError(err) && i < TEXT_MODEL_CHAIN.length - 1) {
        console.warn(`Gemini konuşma modeli yedeklenecek (${model}):`, err?.status || err?.name || 'error');
        await wait(350 * (i + 1));
        continue;
      }
      break;
    }
  }

  if (lastErr instanceof SyntaxError) {
    throw new AiError(502, 'Sesli AI yanıtı beklenen biçimde dönmedi. Lütfen tekrar deneyin.');
  }
  console.error('Gemini konuşma turu hatası:', lastErr?.status || lastErr?.name || 'error');
  throw mapSdkError(lastErr);
}

async function synthesizeSpeech({ text, langBcp, voice = 'Kore' }) {
  if (!text) return { audioBase64: null, audioMime: null };
  const { audioAi } = await getClients();
  const safeVoice = VOICES.has(voice) ? voice : 'Kore';
  try {
    const interaction = await audioAi.interactions.create({
      model: TTS_MODEL,
      input: [
        {
          type: 'text',
          text,
          annotations: [
            {
              type: 'speech_metadata',
              style: 'Warm, natural, friendly language conversation partner speaking clearly',
            },
          ],
        },
      ],
      response_format: { type: 'audio' },
      generation_config: {
        speech_config: [
          {
            language: langBcp || 'en-US',
            voice: safeVoice,
          },
        ],
      },
      store: false,
    });
    const audio = interaction.output_audio;
    if (audio?.data) {
      return {
        audioBase64: audio.data,
        audioMime: audio.mime_type || 'audio/wav',
      };
    }
  } catch (err) {
    // Ses üretimi bazı nadir dillerde desteklenmezse tarayıcı TTS yedek olarak devralır.
    console.warn('Gemini TTS yedek moda geçti:', err?.status || err?.name || 'error');
  }
  return { audioBase64: null, audioMime: null };
}

async function voiceTurn({
  langCode, langName, langNative, langBcp,
  level = 'A1', scenario = 'free', voice = 'Kore',
  userText = '', audioBase64 = '', audioMime = '',
  history = [], startGreeting = false,
}) {
  let transcript = String(userText || '').trim();
  if (!transcript && audioBase64 && !startGreeting) {
    transcript = await transcribeAudio({ audioBase64, mimeType: audioMime, langName });
    if (!transcript) {
      throw new AiError(400, 'Sesiniz çözümlenemedi. Mikrofona biraz daha yakın ve net konuşmayı deneyin.');
    }
  }
  const turn = await generateTurn({
    langCode,
    langName,
    langNative,
    level,
    scenario,
    userText: transcript,
    history,
    startGreeting,
  });
  if (!turn.reply) {
    throw new AiError(502, 'Sesli yanıt oluşturulamadı. Lütfen tekrar deneyin.');
  }
  const speech = await synthesizeSpeech({ text: turn.reply, langBcp, voice });
  return {
    userTranscript: transcript,
    reply: turn.reply,
    translationTr: turn.translationTr,
    coachTip: turn.coachTip,
    suggestions: turn.suggestions,
    audioBase64: speech.audioBase64,
    audioMime: speech.audioMime,
  };
}

module.exports = {
  TEXT_MODEL, TTS_MODEL, TRANSCRIBE_MODEL, VOICES, SCENARIOS, LEVELS,
  voiceTurn, generateTurn, synthesizeSpeech, transcribeAudio,
};
