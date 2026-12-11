import type { Branch, Color, IconKey, MapData } from './mindmap-data';

export type Provider = 'gemini' | 'claude';

export const PROVIDERS: Record<Provider, { label: string; defaultModel: string; keyUrl: string; keyHint: string }> = {
  gemini: { label: 'Google Gemini (free key)', defaultModel: 'gemini-3.5-flash-lite', keyUrl: 'https://aistudio.google.com/apikey', keyHint: 'AIza…' },
  claude: { label: 'Anthropic Claude', defaultModel: 'claude-sonnet-5-5', keyUrl: 'https://console.anthropic.com/settings/keys', keyHint: 'sk-ant-…' },
};

export type AiSettings = { provider: Provider; apiKey: string; model: string };

const SETTINGS_KEY = 'noelmap-ai-settings-v1';
export function loadSettings(): AiSettings {
  try {
    const raw = JSON.parse(localStorage.getItem(SETTINGS_KEY) ?? 'null');
    if (raw && (raw.provider === 'gemini' || raw.provider === 'claude')) {
      return { provider: raw.provider, apiKey: String(raw.apiKey ?? ''), model: String(raw.model ?? '') || PROVIDERS[raw.provider as Provider].defaultModel };
    }
  } catch { /* storage unavailable */ }
  return { provider: 'gemini', apiKey: '', model: PROVIDERS.gemini.defaultModel };
}
export function saveSettings(s: AiSettings) {
  try { localStorage.setItem(SETTINGS_KEY, JSON.stringify(s)); } catch { /* ignore */ }
}

const SYSTEM_PROMPT = `You turn study notes, reports or any pasted text into a mindmap. Reply with ONE JSON object and nothing else (no markdown, no code fences).

Schema:
{
  "kicker": string,            // short label above the title, max 3 words, e.g. "CHAPTER 2" or "TOPIC"
  "title": string,             // central topic, max 8 words
  "summary": string,           // 1-3 sentences describing the whole text
  "tag": string,               // 1-3 word subject label, e.g. a brand, course or project name
  "legend": { "red": string, "green": string, "gold": string },  // what each colour group means, max 4 words each
  "branches": [                // 4 to 8 main branches
    {
      "title": string,         // max 5 words
      "subtitle": string,      // optional, max 6 words
      "color": "red" | "green" | "gold",
      "icon": "building" | "compass" | "chart" | "gift" | "network" | "flag",
      "items": [               // 2 to 5 key ideas per branch
        { "title": string, "detail": string }   // title max 6 words; detail 1-3 sentences taken from the text
      ]
    }
  ]
}

Rules:
- Write in the SAME language as the user's text (Vietnamese in, Vietnamese out).
- Only use information that is in the text. Do not invent facts, numbers or sources.
- Group related ideas under one branch. Use all three colours so the legend is meaningful.
- Keep titles short: they must fit in a small node.`;

function extractJson(text: string): unknown {
  const start = text.indexOf('{'); const end = text.lastIndexOf('}');
  if (start < 0 || end <= start) throw new Error('The AI did not return a mindmap. Try again or shorten the text.');
  try { return JSON.parse(text.slice(start, end + 1)); } catch { throw new Error('The AI reply was cut off or malformed. Try again, or use a shorter text.'); }
}

async function readError(res: Response): Promise<string> {
  let msg = '';
  try { const j = await res.json(); msg = j?.error?.message ?? j?.error ?? ''; } catch { /* ignore */ }
  if (res.status === 400 && /api key/i.test(String(msg))) return 'The API key looks invalid.';
  if (res.status === 401 || res.status === 403) return `The API key was rejected (${res.status}). Check the key and that it belongs to the selected provider.`;
  if (res.status === 404) return `Model not found. Change the model name in the AI settings. ${msg ? `(${String(msg).slice(0, 140)})` : ''}`;
  if (res.status === 429) return 'Rate limit or free quota reached. Wait a minute and try again.';
  return `Request failed (${res.status}). ${String(msg).slice(0, 200)}`;
}

async function callGemini(s: AiSettings, text: string, signal: AbortSignal): Promise<string> {
  const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(s.model)}:generateContent`, {
    method: 'POST', signal,
    headers: { 'Content-Type': 'application/json', 'x-goog-api-key': s.apiKey },
    body: JSON.stringify({
      systemInstruction: { parts: [{ text: SYSTEM_PROMPT }] },
      contents: [{ role: 'user', parts: [{ text }] }],
      generationConfig: { responseMimeType: 'application/json', temperature: 0.4 },
    }),
  });
  if (!res.ok) throw new Error(await readError(res));
  const j = await res.json();
  const out = (j?.candidates?.[0]?.content?.parts ?? []).map((p: { text?: string }) => p.text ?? '').join('');
  if (!out) throw new Error('The AI returned an empty answer (it may have been blocked). Try different wording.');
  return out;
}

async function callClaude(s: AiSettings, text: string, signal: AbortSignal): Promise<string> {
  const res = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST', signal,
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': s.apiKey,
      'anthropic-version': '2023-06-01',
      'anthropic-dangerous-direct-browser-access': 'true',
    },
    body: JSON.stringify({ model: s.model, max_tokens: 6000, system: SYSTEM_PROMPT, messages: [{ role: 'user', content: text }] }),
  });
  if (!res.ok) throw new Error(await readError(res));
  const j = await res.json();
  const out = (j?.content ?? []).filter((b: { type: string }) => b.type === 'text').map((b: { text: string }) => b.text).join('');
  if (!out) throw new Error('The AI returned an empty answer. Try again.');
  return out;
}

const COLOR_LIST: Color[] = ['red', 'green', 'gold'];
const ICON_LIST: IconKey[] = ['building', 'compass', 'chart', 'gift', 'network', 'flag'];
const str = (v: unknown, max: number, fallback = '') => (typeof v === 'string' && v.trim() ? v.trim().slice(0, max) : fallback);

type RawItem = { title?: unknown; detail?: unknown };
type RawBranch = { title?: unknown; subtitle?: unknown; color?: unknown; icon?: unknown; items?: unknown };
type RawMap = { kicker?: unknown; title?: unknown; summary?: unknown; tag?: unknown; legend?: { red?: unknown; green?: unknown; gold?: unknown }; branches?: unknown };

/** Turns the model's JSON into a MapData that the renderer can always draw. */
export function toMapData(raw: unknown): MapData {
  const r: RawMap = raw && typeof raw === 'object' ? (raw as RawMap) : {};
  const rb: unknown[] = Array.isArray(r.branches) ? r.branches : [];
  const branches: Branch[] = [];
  const load = { left: 0, right: 0 };
  rb.slice(0, 8).forEach((x, i) => {
    const b: RawBranch = x && typeof x === 'object' ? (x as RawBranch) : {};
    const title = str(b.title, 60);
    const rawItems: unknown[] = Array.isArray(b.items) ? b.items : [];
    const items = rawItems.slice(0, 6).map((it, j) => {
      const o: RawItem = it && typeof it === 'object' ? (it as RawItem) : {};
      return { id: `b${i + 1}-${j + 1}`, title: str(o.title, 70), detail: str(o.detail, 700) };
    }).filter(it => it.title);
    if (!title || items.length === 0) return;
    const side: 'left' | 'right' = load.left <= load.right ? 'left' : 'right';
    load[side] += items.length;
    const color: Color = COLOR_LIST.includes(b.color as Color) ? (b.color as Color) : (COLOR_LIST[i % 3] ?? 'red');
    const icon: IconKey = ICON_LIST.includes(b.icon as IconKey) ? (b.icon as IconKey) : (ICON_LIST[i % ICON_LIST.length] ?? 'gift');
    branches.push({ id: `b${i + 1}`, title, en: str(b.subtitle, 60), color, side, icon, items });
  });
  if (branches.length < 2) throw new Error('The AI could not find enough structure in this text. Add more content and try again.');
  const lg = r.legend ?? {};
  return {
    centerKicker: str(r.kicker, 24, 'TOPIC').toUpperCase(),
    centerTitle: str(r.title, 80, 'My mindmap'),
    centerDetail: str(r.summary, 600),
    tag: str(r.tag, 28),
    legend: { red: str(lg.red, 36, 'Group 1'), green: str(lg.green, 36, 'Group 2'), gold: str(lg.gold, 36, 'Group 3') },
    origin: 'ai',
    branches,
  };
}

export async function generateMindmap(text: string, settings: AiSettings, signal: AbortSignal): Promise<MapData> {
  const clean = text.trim().slice(0, 30000);
  if (clean.length < 40) throw new Error('Please paste a bit more content (at least a couple of sentences).');
  if (!settings.apiKey.trim()) throw new Error('Add your API key first (open “AI settings”).');
  const s = { ...settings, apiKey: settings.apiKey.trim(), model: settings.model.trim() || PROVIDERS[settings.provider].defaultModel };
  try {
    const out = s.provider === 'gemini' ? await callGemini(s, clean, signal) : await callClaude(s, clean, signal);
    return toMapData(extractJson(out));
  } catch (e) {
    if (e instanceof TypeError) throw new Error('Could not reach the AI service. Check your internet connection (or an ad-blocker).');
    throw e;
  }
}
