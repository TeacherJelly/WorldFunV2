import 'dotenv/config';
import crypto from 'crypto';
import express from 'express';
import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';
import { compileViteOrHtmlProject, type IncomingProjectFile } from './server/viteGameCompiler.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const CUSTOM_GAMES_DIR = path.resolve(__dirname, 'data', 'custom-games');
const CUSTOM_GAMES_CATALOG_PATH = path.resolve(CUSTOM_GAMES_DIR, 'catalog.json');
const BUNDLED_GAMES_DIR = path.resolve(__dirname, 'public', 'bundled-games');
const BUNDLED_GAMES_CATALOG_PATH = path.resolve(BUNDLED_GAMES_DIR, 'catalog.json');
const VALID_CUSTOM_GAME_ID_RE = /^cg_[a-z0-9]{6,32}$/;
const VALID_COVER_DATA_URL_RE = /^data:image\/(png|jpeg|jpg|webp|gif);base64,[A-Za-z0-9+/=]+$/;
const VALID_SOURCE_TYPES = new Set(['html_offline', 'vite_react_offline', 'online_url']);
const VALID_AVAILABILITIES = new Set(['offline', 'online', 'hybrid']);
const VALID_ACCENTS = new Set(['coral', 'ocean', 'emerald', 'amber', 'violet', 'rose']);
const MAX_SERVER_CUSTOM_GAMES = 60;
const MAX_SERVER_BUNDLE_BYTES = 48 * 1024 * 1024;

function resolveCustomGameBundlePath(gameId: string, baseDir: string = CUSTOM_GAMES_DIR): string | null {
  if (!VALID_CUSTOM_GAME_ID_RE.test(gameId)) return null;
  const resolved = path.resolve(baseDir, `${gameId}.html`);
  if (!resolved.startsWith(baseDir + path.sep)) return null;
  return resolved;
}

function validateSafeHttpUrl(raw: unknown): string | undefined {
  if (typeof raw !== 'string' || !raw.trim()) return undefined;
  try {
    const parsed = new URL(raw.trim());
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') return undefined;
    return parsed.toString().slice(0, 2048);
  } catch {
    return undefined;
  }
}

async function readCatalogFromFile(catalogPath: string): Promise<Record<string, unknown>[] | null> {
  try {
    const raw = await fs.readFile(catalogPath, 'utf8');
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : null;
  } catch {
    return null;
  }
}

async function readServerCustomGameCatalog(): Promise<Record<string, unknown>[]> {
  const dataCatalog = await readCatalogFromFile(CUSTOM_GAMES_CATALOG_PATH);
  if (dataCatalog && dataCatalog.length > 0) return dataCatalog;
  const bundledCatalog = await readCatalogFromFile(BUNDLED_GAMES_CATALOG_PATH);
  if (bundledCatalog && bundledCatalog.length > 0) return bundledCatalog;
  return dataCatalog || bundledCatalog || [];
}

async function writeCatalogAtomically(dir: string, targetPath: string, serialized: string): Promise<void> {
  await fs.mkdir(dir, { recursive: true });
  const tmp = path.resolve(dir, `.catalog.${Date.now()}.${Math.random().toString(36).slice(2, 7)}.tmp`);
  if (!tmp.startsWith(dir + path.sep)) {
    throw new Error('Invalid catalog path');
  }
  await fs.writeFile(tmp, serialized, 'utf8');
  await fs.rename(tmp, targetPath);
}

async function writeServerCustomGameCatalog(entries: Record<string, unknown>[]): Promise<void> {
  const serialized = JSON.stringify(entries, null, 2);
  await writeCatalogAtomically(CUSTOM_GAMES_DIR, CUSTOM_GAMES_CATALOG_PATH, serialized);
  await writeCatalogAtomically(BUNDLED_GAMES_DIR, BUNDLED_GAMES_CATALOG_PATH, serialized);
}

type GreetingLang = 'en' | 'zh';

const VOICE_PROMPTS: Record<GreetingLang, { text: string; style: string; voiceName: string }> = {
  en: {
    text: 'Hello!',
    style:
      "Adorable, bubbly 6-year-old boy fox mascot greeting warmly and happily in a bright, real cute kid's voice",
    voiceName: 'Puck',
  },
  zh: {
    text: '你好！',
    style:
      "Adorable, bubbly 6-year-old Mandarin-speaking child fox mascot greeting warmly and happily in a bright, real cute kid's voice",
    voiceName: 'Puck',
  },
};

const voiceCache = new Map<GreetingLang, Buffer>();
const inFlightVoices = new Map<GreetingLang, Promise<Buffer>>();

const ttsCache = new Map<string, Buffer>();
const ttsInFlight = new Map<string, Promise<Buffer>>();
const MAX_TTS_CACHE_ENTRIES = 120;

function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error(
      'GEMINI_API_KEY is not configured. Please set it in Settings > Secrets.'
    );
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

async function generateCuteKidVoice(lang: GreetingLang): Promise<Buffer> {
  const cached = voiceCache.get(lang);
  if (cached) return cached;

  const existing = inFlightVoices.get(lang);
  if (existing) return existing;

  const spec = VOICE_PROMPTS[lang];
  const task = (async () => {
    const ai = getGeminiClient();
    let lastError: unknown;

    for (let attempt = 0; attempt < 3; attempt++) {
      try {
        const response = await ai.models.generateContent({
          model: 'gemini-3.8-flash-tts',
          contents: [
            {
              role: 'user',
              parts: [
                {
                  text: spec.text,
                  speechMetadata: {
                    style: spec.style,
                  },
                },
              ],
            },
          ],
          config: {
            responseModalities: ['AUDIO'],
            speechConfig: {
              voiceConfig: {
                prebuiltVoiceConfig: { voiceName: spec.voiceName },
              },
            },
          },
        });

        const parts = response.candidates?.[0]?.content?.parts ?? [];
        const audioPart = parts.find(p => p.inlineData?.data);
        const base64Audio = audioPart?.inlineData?.data;

        if (!base64Audio) {
          throw new Error('Speech model returned no audio data.');
        }

        const wavBuffer = Buffer.from(base64Audio, 'base64');
        voiceCache.set(lang, wavBuffer);
        return wavBuffer;
      } catch (err) {
        lastError = err;
        const msg = err instanceof Error ? err.message : String(err);
        const isTransient =
          msg.includes('429') ||
          msg.includes('503') ||
          msg.includes('500') ||
          msg.includes('ECONNRESET') ||
          msg.includes('ETIMEDOUT');
        if (!isTransient || attempt === 2) {
          throw err;
        }
        await new Promise(resolve => setTimeout(resolve, 350 * Math.pow(2, attempt)));
      }
    }

    throw lastError instanceof Error ? lastError : new Error('Failed to generate speech.');
  })();

  inFlightVoices.set(lang, task);
  try {
    return await task;
  } finally {
    inFlightVoices.delete(lang);
  }
}

type TtsVoicePreset = 'kore' | 'aoede' | 'zephyr' | 'puck';

const TTS_VOICE_SPECS: Record<TtsVoicePreset, { voiceName: string; style: string }> = {
  kore: {
    voiceName: 'Kore',
    style: 'Warm, clear, friendly elementary school teacher pronouncing clearly for kids',
  },
  aoede: {
    voiceName: 'Aoede',
    style: 'Bright, cheerful, encouraging elementary school teacher speaking clearly for kids',
  },
  zephyr: {
    voiceName: 'Zephyr',
    style: 'Gentle, calm, articulate female storyteller pronouncing words clearly for kids',
  },
  puck: {
    voiceName: 'Puck',
    style: 'Playful, friendly young child voice pronouncing words clearly and happily',
  },
};

async function synthesizeGeneralTts(text: string, preset: TtsVoicePreset = 'kore'): Promise<Buffer> {
  const key = text.trim();
  const spec = TTS_VOICE_SPECS[preset] || TTS_VOICE_SPECS.kore;
  const cacheKey = `${preset}::${key}`;
  const cached = ttsCache.get(cacheKey);
  if (cached) return cached;

  const existing = ttsInFlight.get(cacheKey);
  if (existing) return existing;

  const task = (async () => {
    const ai = getGeminiClient();
    let lastError: unknown;

    for (let attempt = 0; attempt < 3; attempt++) {
      try {
        const response = await ai.models.generateContent({
          model: 'gemini-3.8-flash-lite-tts',
          contents: [
            {
              role: 'user',
              parts: [
                {
                  text: key,
                  speechMetadata: {
                    style: spec.style,
                  },
                },
              ],
            },
          ],
          config: {
            responseModalities: ['AUDIO'],
            speechConfig: {
              voiceConfig: {
                prebuiltVoiceConfig: { voiceName: spec.voiceName },
              },
            },
          },
        });

        const parts = response.candidates?.[0]?.content?.parts ?? [];
        const audioPart = parts.find(p => p.inlineData?.data);
        const base64Audio = audioPart?.inlineData?.data;
        if (!base64Audio) {
          throw new Error('Speech model returned no audio data.');
        }

        const wavBuffer = Buffer.from(base64Audio, 'base64');
        if (ttsCache.size >= MAX_TTS_CACHE_ENTRIES) {
          const oldestKey = ttsCache.keys().next().value;
          if (oldestKey !== undefined) ttsCache.delete(oldestKey);
        }
        ttsCache.set(cacheKey, wavBuffer);
        return wavBuffer;
      } catch (err) {
        lastError = err;
        const msg = err instanceof Error ? err.message : String(err);
        const isTransient =
          msg.includes('429') ||
          msg.includes('503') ||
          msg.includes('500') ||
          msg.includes('ECONNRESET') ||
          msg.includes('ETIMEDOUT');
        if (!isTransient || attempt === 2) {
          throw err;
        }
        await new Promise(resolve => setTimeout(resolve, 350 * Math.pow(2, attempt)));
      }
    }

    throw lastError instanceof Error ? lastError : new Error('Failed to synthesize speech.');
  })();

  ttsInFlight.set(cacheKey, task);
  try {
    return await task;
  } finally {
    ttsInFlight.delete(cacheKey);
  }
}

interface GitHubSession {
  token: string;
  login: string;
}

const githubOAuthSessions = new Map<string, GitHubSession>();
const githubOAuthStates = new Map<string, number>();
const GITHUB_COOKIE_NAME = 'wf_gh_session';

function parseCookies(header?: string): Record<string, string> {
  const result: Record<string, string> = {};
  if (!header) return result;
  for (const part of header.split(';')) {
    const idx = part.indexOf('=');
    if (idx === -1) continue;
    const key = part.slice(0, idx).trim();
    const val = part.slice(idx + 1).trim();
    if (key) {
      try {
        result[key] = decodeURIComponent(val);
      } catch {
        result[key] = val;
      }
    }
  }
  return result;
}

function getActiveGitHubOAuthSession(req: express.Request): { sessionId: string; session: GitHubSession } | null {
  const cookies = parseCookies(req.headers.cookie);
  const headerId = typeof req.headers['x-github-session'] === 'string' ? req.headers['x-github-session'].trim() : '';
  const sessionId = cookies[GITHUB_COOKIE_NAME] || headerId;
  if (!sessionId) return null;
  const session = githubOAuthSessions.get(sessionId);
  return session ? { sessionId, session } : null;
}

function resolveGitHubWriteTokens(req: express.Request): string[] {
  const tokens: string[] = [];
  const oauth = getActiveGitHubOAuthSession(req);
  if (oauth?.session.token) tokens.push(oauth.session.token);
  const envToken = process.env.GITHUB_TOKEN?.trim();
  if (envToken && !tokens.includes(envToken)) tokens.push(envToken);
  return tokens;
}

function resolveGitHubWriteToken(req: express.Request): string | null {
  return resolveGitHubWriteTokens(req)[0] || null;
}

function isTrustedCookieWriteRequest(req: express.Request): boolean {
  if (req.headers['x-requested-with'] || req.headers['x-github-session']) {
    return true;
  }
  const origin = req.headers.origin;
  const host = ((req.headers['x-forwarded-host'] as string) || req.get('host') || '').split(',')[0].trim();
  if (origin && host) {
    try {
      return new URL(origin).host === host;
    } catch {
      return false;
    }
  }
  return !req.headers.cookie;
}

function parseValidatedGitHubTarget(rawRepo?: string, rawBranch?: string, rawPath?: string) {
  const repoInput = (rawRepo || process.env.GITHUB_REPO || '').trim();
  let slug = repoInput;
  const urlMatch = repoInput.match(
    /^https?:\/\/(?:www\.)?github\.com\/([A-Za-z0-9_.-]+)\/([A-Za-z0-9_.-]+?)(?:\.git)?(?:\/.*)?$/i
  );
  if (urlMatch) {
    slug = `${urlMatch[1]}/${urlMatch[2]}`;
  } else {
    slug = slug.replace(/\.git$/i, '').replace(/^\/+|\/+$/g, '');
  }

  const slugParts = slug.match(/^([A-Za-z0-9_.-]+)\/([A-Za-z0-9_.-]+)$/);
  if (!slugParts) {
    return null;
  }

  const owner = slugParts[1];
  const repo = slugParts[2];
  const branchRaw = (rawBranch || process.env.GITHUB_BRANCH || 'main').trim();
  const branch = /^[A-Za-z0-9_.\-\/]+$/.test(branchRaw) && !branchRaw.includes('..') ? branchRaw : 'main';

  const pathRaw = (rawPath || process.env.GITHUB_DB_PATH || 'wordfun-database.txt')
    .trim()
    .replace(/^\/+/, '');
  const safePath =
    pathRaw &&
    !pathRaw.includes('..') &&
    /^[A-Za-z0-9_.\-\/]+$/.test(pathRaw)
      ? normalizeTxtDatabasePath(pathRaw)
      : 'wordfun-database.txt';

  return {
    owner,
    repo,
    slug: `${owner}/${repo}`,
    branch,
    filePath: safePath,
  };
}

// Always enforce .txt database path (no .json database needed)
function normalizeTxtDatabasePath(filePath: string): string {
  const clean = filePath.trim().replace(/^\/+/, '') || 'wordfun-database.txt';
  const base = clean.replace(/\.(txt|json)$/i, '') || 'wordfun-database';
  return `${base}.txt`;
}

function encodeGitHubPath(filePath: string): string {
  return filePath
    .split('/')
    .filter(Boolean)
    .map(seg => encodeURIComponent(seg))
    .join('/');
}

function getAppBaseUrl(req: express.Request): string {
  const rawProto = ((req.headers['x-forwarded-proto'] as string) || req.protocol || 'https')
    .split(',')[0]
    .trim()
    .toLowerCase();
  const proto = rawProto === 'http' || rawProto === 'https' ? rawProto : 'https';
  const rawHost = ((req.headers['x-forwarded-host'] as string) || req.get('host') || '')
    .split(',')[0]
    .trim();
  if (rawHost && /^[A-Za-z0-9.-]+(?::\d+)?$/.test(rawHost)) {
    return `${proto}://${rawHost}`;
  }
  const envUrl = process.env.APP_URL?.trim();
  if (envUrl && !envUrl.includes('MY_APP_URL')) {
    return envUrl.replace(/\/+$/, '');
  }
  return 'http://localhost:3000';
}

async function fetchFileFromGitHubSingle(
  owner: string,
  repo: string,
  branch: string,
  candidatePath: string,
  token: string | null
): Promise<{
  found: boolean;
  content?: string;
  sha?: string | null;
  source?: 'api' | 'raw';
  authRejected?: boolean;
}> {
  const encodedPath = encodeGitHubPath(candidatePath);

  if (token) {
    const apiUrl = `https://api.github.com/repos/${owner}/${repo}/contents/${encodedPath}?ref=${encodeURIComponent(branch)}`;
    const ghRes = await fetch(apiUrl, {
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: 'application/vnd.github+json',
        'User-Agent': 'WordFun-App',
        'Cache-Control': 'no-cache',
      },
    });

    if (ghRes.ok) {
      const data = (await ghRes.json()) as {
        content?: string;
        encoding?: string;
        sha?: string;
        download_url?: string;
      };

      let content = '';
      if (data.content && data.encoding === 'base64') {
        content = Buffer.from(data.content.replace(/\n/g, ''), 'base64').toString('utf-8');
      } else if (data.download_url) {
        const rawRes = await fetch(data.download_url, {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (rawRes.ok) {
          content = await rawRes.text();
        }
      }

      if (content.trim()) {
        return { found: true, content, sha: data.sha || null, source: 'api' };
      }
    } else if (ghRes.status !== 404 && ghRes.status !== 401 && ghRes.status !== 403) {
      const errBody = await ghRes.text().catch(() => '');
      throw new Error(`GitHub API error (${ghRes.status}): ${errBody.slice(0, 200)}`);
    }
  }

  // Fallback to public raw.githubusercontent.com (also recovers if token expired or lacks scope on a public repo)
  const rawUrl = `https://raw.githubusercontent.com/${owner}/${repo}/${encodeURIComponent(branch)}/${encodedPath}?t=${Date.now()}`;
  const rawRes = await fetch(rawUrl, {
    headers: { 'Cache-Control': 'no-cache' },
  });

  if (rawRes.ok) {
    const content = await rawRes.text();
    if (content.trim()) {
      return { found: true, content, sha: null, source: 'raw' };
    }
  } else if (rawRes.status !== 404) {
    throw new Error(`GitHub raw fetch error (${rawRes.status})`);
  }

  return { found: false };
}

async function startServer() {
  const app = express();
  app.set('trust proxy', 1);
  const defaultJsonParser = express.json({ limit: '35mb' });
  app.use((req, res, next) => {
    if (req.path.startsWith('/api/custom-games')) {
      next();
      return;
    }
    defaultJsonParser(req, res, next);
  });

  app.get('/api/mascot-voice', async (req, res) => {
    const rawLang = typeof req.query.lang === 'string' ? req.query.lang.toLowerCase() : 'en';
    if (rawLang !== 'en' && rawLang !== 'zh') {
      res.status(400).json({ error: 'Invalid lang parameter. Expected "en" or "zh".' });
      return;
    }

    try {
      const wavBuffer = await generateCuteKidVoice(rawLang);
      res.setHeader('Content-Type', 'audio/wav');
      res.setHeader('Cache-Control', 'public, max-age=86400');
      res.send(wavBuffer);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to synthesize mascot voice.';
      const status =
        message.includes('GEMINI_API_KEY') || message.includes('API_KEY_INVALID')
          ? 400
          : message.includes('PERMISSION_DENIED')
            ? 403
            : message.includes('RESOURCE_EXHAUSTED') || message.includes('429')
              ? 429
              : 500;
      res.status(status).json({ error: message });
    }
  });

  app.get('/api/tts', async (req, res) => {
    const rawText = typeof req.query.text === 'string' ? req.query.text.trim() : '';
    const rawVoice = typeof req.query.voice === 'string' ? req.query.voice.toLowerCase() : 'kore';
    const voicePreset: TtsVoicePreset =
      rawVoice in TTS_VOICE_SPECS ? (rawVoice as TtsVoicePreset) : 'kore';

    if (!rawText || rawText.length > 240) {
      res.status(400).json({ error: 'Invalid text parameter.' });
      return;
    }

    try {
      const wavBuffer = await synthesizeGeneralTts(rawText, voicePreset);
      res.setHeader('Content-Type', 'audio/wav');
      res.setHeader('Cache-Control', 'public, max-age=86400');
      res.send(wavBuffer);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to synthesize speech.';
      const status =
        message.includes('GEMINI_API_KEY') || message.includes('API_KEY_INVALID')
          ? 400
          : message.includes('PERMISSION_DENIED')
            ? 403
            : message.includes('RESOURCE_EXHAUSTED') || message.includes('429')
              ? 429
              : 500;
      res.status(status).json({ error: message });
    }
  });

  // --- Safe Automatic Vocabulary Image Lookup (Wikipedia / Wikimedia Commons) ---
  interface AutoImageCandidate {
    dataUrl: string;
    label: string;
    source: 'wikipedia' | 'wikimedia';
  }
  const autoImageCache = new Map<string, { candidates: AutoImageCandidate[]; queryUsed: string; cachedAt: number }>();
  const autoImageInFlight = new Map<string, Promise<{ candidates: AutoImageCandidate[]; queryUsed: string }>>();
  const autoImageRateMap = new Map<string, number[]>();
  const MAX_AUTO_IMAGE_CACHE = 150;
  const MAX_AUTO_IMAGE_BYTES = 360 * 1024;
  const ALLOWED_MEDIA_IMAGE_MIMES = new Set(['image/jpeg', 'image/png', 'image/webp', 'image/gif']);
  const ALLOWED_WIKIMEDIA_THUMB_HOSTS = new Set(['upload.wikimedia.org', 'thumb.wikimedia.org']);
  const AUTO_IMAGE_USER_AGENT = 'WordDotEducationalApp/1.0 (https://github.com/; vocabulary-flashcards)';

  const SENTENCE_STOP_WORDS = new Set([
    'a', 'an', 'the', 'and', 'or', 'but', 'if', 'then', 'so', 'as', 'at', 'by', 'for', 'from',
    'in', 'into', 'near', 'of', 'off', 'on', 'onto', 'out', 'over', 'to', 'under', 'up', 'with',
    'is', 'am', 'are', 'was', 'were', 'be', 'been', 'being', 'have', 'has', 'had', 'do', 'does', 'did',
    'will', 'would', 'shall', 'should', 'can', 'could', 'may', 'might', 'must',
    'i', 'me', 'my', 'mine', 'you', 'your', 'yours', 'he', 'him', 'his', 'she', 'her', 'hers',
    'it', 'its', 'we', 'us', 'our', 'ours', 'they', 'them', 'their', 'theirs',
    'this', 'that', 'these', 'those', 'there', 'here', 'where', 'when', 'why', 'how', 'who', 'what', 'which',
    'very', 'really', 'too', 'just', 'now', 'always', 'never', 'often', 'every', 'all', 'some',
    'many', 'much', 'more', 'most', 'few', 'little', 'big', 'small', 'tall', 'short', 'long', 'old', 'new',
    'tiny', 'huge', 'giant', 'young', 'pretty', 'beautiful', 'favorite', 'favourite', 'fresh', 'sweet', 'sour',
    'warm', 'cold', 'hot', 'cool', 'soft', 'hard', 'clean', 'dirty', 'shiny', 'funny', 'silly', 'brave', 'kind',
    'good', 'bad', 'nice', 'cute', 'happy', 'sad', 'angry', 'tired', 'hungry', 'thirsty', 'sleepy',
    'fast', 'slow', 'loud', 'quiet', 'bright', 'dark', 'round',
    'red', 'blue', 'green', 'yellow', 'pink', 'purple', 'orange', 'brown', 'black', 'white', 'gray', 'grey', 'golden', 'silver',
    'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'first', 'second', 'third',
    'like', 'likes', 'liked', 'love', 'loves', 'loved', 'want', 'wants', 'wanted', 'need', 'needs',
    'see', 'sees', 'saw', 'look', 'looks', 'looked', 'watch', 'watches', 'watching', 'find', 'finds', 'found',
    'go', 'goes', 'went', 'going', 'come', 'comes', 'came', 'coming', 'live', 'lives', 'living',
    'make', 'makes', 'made', 'making', 'get', 'gets', 'got', 'give', 'gives', 'gave', 'take', 'takes', 'took',
    'put', 'puts', 'keep', 'keeps', 'hold', 'holds', 'holding', 'carry', 'carries', 'carrying', 'use', 'uses', 'using',
    'wear', 'wears', 'wearing', 'buy', 'buys', 'buying', 'open', 'opens', 'close', 'closes', 'grow', 'grows', 'growing',
    'play', 'plays', 'played', 'playing', 'run', 'runs', 'ran', 'running',
    'eat', 'eats', 'ate', 'eating', 'drink', 'drinks', 'drank', 'drinking',
    'jump', 'jumps', 'jumped', 'jumping', 'walk', 'walks', 'walked', 'walking',
    'sit', 'sits', 'sat', 'sitting', 'stand', 'stands', 'stood', 'standing',
    'sleep', 'sleeps', 'slept', 'sleeping', 'read', 'reads', 'reading', 'write', 'writes', 'writing',
    'today', 'tomorrow', 'yesterday', 'morning', 'afternoon', 'evening', 'around', 'away', 'back', 'down', 'about',
  ]);

  const NOISY_IMAGE_TITLE_RE =
    /\b(flag|coat of arms|emblem|seal|logo|map|locator|distribution|diagram|chart|graph|signature|autograph|disambig|icon|stamp|coin|banknote|medal|manuscript|page|scan|wikisource|wiktionary|grave|tomb|plaque|letter|document|newspaper|poster|cover|book|text|formula|equation|spectrogram|range map|album|soundtrack|discography|single)\b/i;

  const NOISY_PAGE_TITLE_RE =
    /\((?:\d{4}\s+)?(?:film|movie|song|album|single|band|tv series|television|video game|novel|comic|episode|musical|play|company|brand|disambiguation)\)/i;

  function extractUrlFileName(rawUrl: string): string {
    try {
      const parsed = new URL(rawUrl);
      const last = parsed.pathname.split('/').pop() || '';
      return decodeURIComponent(last).replace(/^\d+px-/i, '').replace(/[_-]+/g, ' ');
    } catch {
      return '';
    }
  }

  function singularizeToken(word: string): string {
    if (word.length <= 3) return word;
    if (word.endsWith('ies') && word.length > 4) return `${word.slice(0, -3)}y`;
    if (/(ches|shes|xes|zes|ses)$/.test(word) && word.length > 5) return word.slice(0, -2);
    if (word.endsWith('s') && !word.endsWith('ss') && !word.endsWith('us') && !word.endsWith('is')) {
      return word.slice(0, -1);
    }
    return word;
  }

  function extractAutoImageQueries(rawText: string): string[] {
    const cleaned = rawText
      .replace(/[\u0000-\u001F\u007F]/g, ' ')
      .replace(/[^A-Za-z0-9\s'-]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
    if (!cleaned) return [];

    const rawTokens = cleaned
      .split(/\s+/)
      .map(t => t.replace(/^['-]+|['-]+$/g, ''))
      .filter(t => t.length >= 2);
    if (rawTokens.length === 0) return [];

    const queries: string[] = [];
    const pushUnique = (q: string) => {
      const norm = q.trim().toLowerCase();
      if (!norm || norm.length < 2) return;
      if (!queries.some(existing => existing.toLowerCase() === norm)) {
        queries.push(q.trim());
      }
    };

    if (rawTokens.length <= 2) {
      pushUnique(rawTokens.join(' '));
      const singJoined = rawTokens.map(t => singularizeToken(t.toLowerCase())).join(' ');
      pushUnique(singJoined);
    }

    const keywords = rawTokens
      .map(t => t.toLowerCase())
      .filter(t => !SENTENCE_STOP_WORDS.has(t) && t.length >= 2);

    const uniqueKeywords: string[] = [];
    for (const kw of keywords) {
      const s = singularizeToken(kw);
      if (!uniqueKeywords.includes(s)) uniqueKeywords.push(s);
    }

    if (rawTokens.length <= 2) {
      for (const kw of uniqueKeywords.slice(0, 2)) {
        pushUnique(kw);
      }
    } else {
      // For full sentences, prioritize concrete primary subject nouns first so two unrelated words don't match obscure songs/albums
      for (const kw of uniqueKeywords.slice(0, 3)) {
        pushUnique(kw);
      }
      if (uniqueKeywords.length >= 2) {
        pushUnique(`${uniqueKeywords[0]} ${uniqueKeywords[1]}`);
      }
    }

    if (queries.length === 0) {
      const longest = [...rawTokens].sort((a, b) => b.length - a.length)[0];
      if (longest) pushUnique(singularizeToken(longest.toLowerCase()));
    }
    return queries.slice(0, 4);
  }

  function isAllowedWikimediaThumbUrl(rawUrl: string): URL | null {
    try {
      const parsed = new URL(rawUrl);
      if (parsed.protocol !== 'https:') return null;
      if (!ALLOWED_WIKIMEDIA_THUMB_HOSTS.has(parsed.hostname)) return null;
      if (parsed.username || parsed.password || parsed.port) return null;
      return parsed;
    } catch {
      return null;
    }
  }

  async function fetchWikimediaThumbAsDataUrl(rawUrl: string): Promise<string | null> {
    let current = isAllowedWikimediaThumbUrl(rawUrl);
    if (!current) return null;

    // Follow at most 2 redirects, re-validating the allowlisted host on every hop
    for (let hop = 0; hop < 3; hop++) {
      const response = await fetch(current.toString(), {
        headers: {
          'User-Agent': AUTO_IMAGE_USER_AGENT,
          Accept: 'image/webp,image/jpeg,image/png,image/gif,*/*;q=0.1',
        },
        redirect: 'manual',
        signal: AbortSignal.timeout(5000),
      });

      if (response.status >= 300 && response.status < 400) {
        const loc = response.headers.get('location');
        response.body?.cancel?.().catch(() => {});
        if (!loc) return null;
        try {
          const next = new URL(loc, current.toString());
          const validated = isAllowedWikimediaThumbUrl(next.toString());
          if (!validated) return null;
          current = validated;
          continue;
        } catch {
          return null;
        }
      }

      if (!response.ok) {
        response.body?.cancel?.().catch(() => {});
        return null;
      }
      const mime = (response.headers.get('content-type') || '').split(';')[0].trim().toLowerCase();
      if (!ALLOWED_MEDIA_IMAGE_MIMES.has(mime)) {
        response.body?.cancel?.().catch(() => {});
        return null;
      }

      const contentLen = Number(response.headers.get('content-length') || '0');
      if (Number.isFinite(contentLen) && contentLen > MAX_AUTO_IMAGE_BYTES) {
        response.body?.cancel?.().catch(() => {});
        return null;
      }

      const arrayBuf = await response.arrayBuffer();
      if (arrayBuf.byteLength === 0 || arrayBuf.byteLength > MAX_AUTO_IMAGE_BYTES) return null;

      const base64 = Buffer.from(arrayBuf).toString('base64');
      return `data:${mime};base64,${base64}`;
    }
    return null;
  }

  async function searchWikipediaSummaryThumb(
    query: string,
    maxResults = 4
  ): Promise<Array<{ url: string; label: string; source: 'wikipedia' }>> {
    const out: Array<{ url: string; label: string; source: 'wikipedia' }> = [];
    const seen = new Set<string>();
    const cap = Math.max(2, Math.min(8, maxResults));

    const titleSlug = query
      .split(/\s+/)
      .filter(Boolean)
      .map((w, i) => (i === 0 ? w.charAt(0).toUpperCase() + w.slice(1) : w))
      .join('_');

    try {
      const summaryUrl = `https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(titleSlug)}`;
      const r = await fetch(summaryUrl, {
        headers: { 'User-Agent': AUTO_IMAGE_USER_AGENT, Accept: 'application/json' },
        signal: AbortSignal.timeout(3800),
      });
      if (r.ok) {
        const data = (await r.json()) as {
          type?: string;
          title?: string;
          thumbnail?: { source?: string; width?: number; height?: number };
        };
        const src = data?.thumbnail?.source;
        const fileName = typeof src === 'string' ? extractUrlFileName(src) : '';
        if (
          data?.type === 'standard' &&
          typeof src === 'string' &&
          !NOISY_IMAGE_TITLE_RE.test(fileName) &&
          !NOISY_PAGE_TITLE_RE.test(data.title || '') &&
          !/\.svg(\/|$|\?)/i.test(src)
        ) {
          seen.add(src);
          out.push({
            url: src,
            label: data.title || query,
            source: 'wikipedia',
          });
        }
      }
    } catch {
      // Ignore single source timeout
    }

    // Fallback: Wikipedia generator search for pageimages
    try {
      const apiUrl = new URL('https://en.wikipedia.org/w/api.php');
      apiUrl.searchParams.set('action', 'query');
      apiUrl.searchParams.set('generator', 'search');
      apiUrl.searchParams.set('gsrsearch', query);
      apiUrl.searchParams.set('gsrlimit', String(Math.min(15, Math.max(5, cap * 2))));
      apiUrl.searchParams.set('prop', 'pageimages');
      apiUrl.searchParams.set('piprop', 'thumbnail');
      apiUrl.searchParams.set('pithumbsize', '320');
      apiUrl.searchParams.set('pilicense', 'any');
      apiUrl.searchParams.set('format', 'json');
      const r = await fetch(apiUrl.toString(), {
        headers: { 'User-Agent': AUTO_IMAGE_USER_AGENT, Accept: 'application/json' },
        signal: AbortSignal.timeout(4000),
      });
      if (r.ok) {
        const data = (await r.json()) as {
          query?: {
            pages?: Record<
              string,
              {
                index?: number;
                title?: string;
                thumbnail?: { source?: string; width?: number; height?: number };
              }
            >;
          };
        };
        const pages = Object.values(data?.query?.pages || {}).sort(
          (a, b) => (a.index ?? 99) - (b.index ?? 99)
        );
        for (const p of pages) {
          const src = p.thumbnail?.source;
          const title = p.title || query;
          if (!src || seen.has(src)) continue;
          const fileName = extractUrlFileName(src);
          if (
            NOISY_IMAGE_TITLE_RE.test(fileName) ||
            NOISY_IMAGE_TITLE_RE.test(title) ||
            NOISY_PAGE_TITLE_RE.test(title)
          ) {
            continue;
          }
          if (/\.svg(\/|$|\?)/i.test(src)) continue;
          const w = p.thumbnail?.width ?? 320;
          const h = p.thumbnail?.height ?? 320;
          if (w < 60 || h < 60) continue;
          if (Math.max(w / h, h / w) > 2.6) continue;
          seen.add(src);
          out.push({ url: src, label: title, source: 'wikipedia' });
          if (out.length >= cap) break;
        }
      }
    } catch {
      // Ignore fallback timeout
    }

    return out;
  }

  async function searchWikimediaCommonsThumbs(
    query: string,
    limit: number
  ): Promise<Array<{ url: string; label: string; source: 'wikimedia' }>> {
    const out: Array<{ url: string; label: string; source: 'wikimedia' }> = [];
    try {
      const apiUrl = new URL('https://commons.wikimedia.org/w/api.php');
      apiUrl.searchParams.set('action', 'query');
      apiUrl.searchParams.set('generator', 'search');
      apiUrl.searchParams.set('gsrnamespace', '6');
      apiUrl.searchParams.set('gsrsearch', `${query} filetype:bitmap`);
      apiUrl.searchParams.set('gsrlimit', String(Math.min(36, Math.max(12, limit * 2 + 4))));
      apiUrl.searchParams.set('prop', 'imageinfo');
      apiUrl.searchParams.set('iiprop', 'url|mime|size');
      apiUrl.searchParams.set('iiurlwidth', '320');
      apiUrl.searchParams.set('format', 'json');

      const r = await fetch(apiUrl.toString(), {
        headers: { 'User-Agent': AUTO_IMAGE_USER_AGENT, Accept: 'application/json' },
        signal: AbortSignal.timeout(4800),
      });
      if (!r.ok) return out;
      const data = (await r.json()) as {
        query?: {
          pages?: Record<
            string,
            {
              index?: number;
              title?: string;
              imageinfo?: Array<{
                thumburl?: string;
                thumbwidth?: number;
                thumbheight?: number;
                mime?: string;
              }>;
            }
          >;
        };
      };
      const pages = Object.values(data?.query?.pages || {}).sort(
        (a, b) => (a.index ?? 99) - (b.index ?? 99)
      );
      for (const p of pages) {
        const info = p.imageinfo?.[0];
        const thumbUrl = info?.thumburl;
        const rawTitle = (p.title || '').replace(/^File:/i, '').replace(/\.[a-z0-9]+$/i, '');
        if (!thumbUrl) continue;
        if (info?.mime && !ALLOWED_MEDIA_IMAGE_MIMES.has(info.mime.toLowerCase())) continue;
        const cleanTitle = rawTitle.replace(/[_-]+/g, ' ').trim();
        if (NOISY_IMAGE_TITLE_RE.test(cleanTitle)) continue;
        const w = info?.thumbwidth ?? 320;
        const h = info?.thumbheight ?? 320;
        if (w < 60 || h < 60) continue;
        if (Math.max(w / h, h / w) > 2.6) continue;
        const cleanLabel = cleanTitle.slice(0, 60) || query;
        out.push({ url: thumbUrl, label: cleanLabel, source: 'wikimedia' });
        if (out.length >= limit) break;
      }
    } catch {
      // Ignore commons timeout
    }
    return out;
  }

  async function resolveAutoImagesForText(
    rawQuery: string,
    limit: number
  ): Promise<{ candidates: AutoImageCandidate[]; queryUsed: string }> {
    const queries = extractAutoImageQueries(rawQuery);
    if (queries.length === 0) {
      return { candidates: [], queryUsed: '' };
    }

    const cacheKey = `${queries.join('|').toLowerCase()}::${limit}`;
    const cached = autoImageCache.get(cacheKey);
    const cacheTtlMs = cached && cached.candidates.length === 0 ? 1000 * 60 * 2 : 1000 * 60 * 60 * 12;
    if (cached && Date.now() - cached.cachedAt < cacheTtlMs) {
      return { candidates: cached.candidates, queryUsed: cached.queryUsed };
    }

    const existing = autoImageInFlight.get(cacheKey);
    if (existing) return existing;

    const task = (async () => {
      const urlQueue: Array<{ url: string; label: string; source: 'wikipedia' | 'wikimedia' }> = [];
      const seenUrls = new Set<string>();
      const seenFiles = new Set<string>();
      let queryUsed = queries[0];
      const wikiCap = Math.min(6, Math.max(3, Math.ceil(limit * 0.4)));
      const targetQueueSize = limit + 6;

      for (const q of queries) {
        const [wikiRes, commonsRes] = await Promise.all([
          searchWikipediaSummaryThumb(q, wikiCap),
          searchWikimediaCommonsThumbs(q, Math.max(6, limit + 4)),
        ]);
        const combined = [...wikiRes, ...commonsRes];
        if (combined.length > 0 && urlQueue.length === 0) {
          queryUsed = q;
        }
        for (const item of combined) {
          if (seenUrls.has(item.url)) continue;
          if (!isAllowedWikimediaThumbUrl(item.url)) continue;
          const fileKey = extractUrlFileName(item.url).trim().toLowerCase();
          if (fileKey && seenFiles.has(fileKey)) continue;
          seenUrls.add(item.url);
          if (fileKey) seenFiles.add(fileKey);
          urlQueue.push(item);
        }
        if (urlQueue.length >= targetQueueSize) break;
      }

      // Download in bounded batches of 6 and stop early once `limit` valid thumbnails are gathered
      const toDownload = urlQueue.slice(0, limit + 8);
      const candidates: AutoImageCandidate[] = [];
      const batchSize = 6;
      for (let i = 0; i < toDownload.length && candidates.length < limit; i += batchSize) {
        const slice = toDownload.slice(i, i + batchSize);
        const downloaded = await Promise.all(
          slice.map(async entry => {
            try {
              const dataUrl = await fetchWikimediaThumbAsDataUrl(entry.url);
              if (!dataUrl) return null;
              return {
                dataUrl,
                label: entry.label,
                source: entry.source,
              } satisfies AutoImageCandidate;
            } catch {
              return null;
            }
          })
        );
        for (const item of downloaded) {
          if (!item) continue;
          candidates.push(item);
          if (candidates.length >= limit) break;
        }
      }

      if (autoImageCache.size >= MAX_AUTO_IMAGE_CACHE) {
        const oldestKey = autoImageCache.keys().next().value;
        if (oldestKey) autoImageCache.delete(oldestKey);
      }
      autoImageCache.set(cacheKey, { candidates, queryUsed, cachedAt: Date.now() });
      return { candidates, queryUsed };
    })();

    autoImageInFlight.set(cacheKey, task);
    try {
      return await task;
    } finally {
      autoImageInFlight.delete(cacheKey);
    }
  }

  app.get('/api/library/auto-image', async (req, res) => {
    const rawQ = typeof req.query.q === 'string' ? req.query.q.trim() : '';
    const parsedLimit = Number(req.query.limit ?? 12);
    const limit = Number.isFinite(parsedLimit)
      ? Math.max(1, Math.min(16, Math.round(parsedLimit)))
      : 12;

    if (!rawQ || rawQ.length > 200) {
      res.status(400).json({ error: 'Query must be between 1 and 200 characters.', candidates: [] });
      return;
    }

    // Simple per-IP sliding window limit (60 requests / minute)
    const clientIp = String(req.ip || req.socket.remoteAddress || 'local');
    const now = Date.now();
    const recent = (autoImageRateMap.get(clientIp) || []).filter(ts => now - ts < 60_000);
    if (recent.length >= 60) {
      res.status(429).json({ error: 'Too many image lookup requests. Please wait a moment.', candidates: [] });
      return;
    }
    recent.push(now);
    autoImageRateMap.set(clientIp, recent);
    if (autoImageRateMap.size > 200) {
      for (const [ip, stamps] of autoImageRateMap.entries()) {
        if (stamps.every(ts => now - ts >= 60_000)) autoImageRateMap.delete(ip);
      }
    }

    try {
      const result = await resolveAutoImagesForText(rawQ, limit);
      res.setHeader('Cache-Control', 'public, max-age=3600');
      res.json({
        queryUsed: result.queryUsed,
        candidates: result.candidates,
      });
    } catch {
      res.json({ queryUsed: '', candidates: [] });
    }
  });

  // --- GitHub Notepad Database Sync & Optional 3P OAuth ---
  app.get('/api/github-db/status', (req, res) => {
    const oauth = getActiveGitHubOAuthSession(req);
    const defaultTarget = parseValidatedGitHubTarget();
    res.json({
      backendAvailable: true,
      serverTokenConfigured: Boolean(process.env.GITHUB_TOKEN?.trim()),
      oauthEnabled: Boolean(process.env.GITHUB_CLIENT_ID?.trim() && process.env.GITHUB_CLIENT_SECRET?.trim()),
      oauthConnected: Boolean(oauth),
      oauthLogin: oauth?.session.login || null,
      defaultRepo: defaultTarget?.slug || '',
      defaultBranch: (process.env.GITHUB_BRANCH || 'main').trim(),
      defaultPath: (process.env.GITHUB_DB_PATH || 'wordfun-database.txt').trim(),
      oauthCallbackUrl: `${getAppBaseUrl(req)}/auth/github/callback`,
    });
  });

  app.get('/api/github/auth/url', (req, res) => {
    const clientId = process.env.GITHUB_CLIENT_ID?.trim();
    const clientSecret = process.env.GITHUB_CLIENT_SECRET?.trim();
    if (!clientId || !clientSecret) {
      res.status(400).json({
        error: 'GitHub OAuth is not configured on the server (GITHUB_CLIENT_ID / GITHUB_CLIENT_SECRET).',
      });
      return;
    }
    const now = Date.now();
    for (const [k, exp] of githubOAuthStates.entries()) {
      if (exp < now) githubOAuthStates.delete(k);
    }
    const state = crypto.randomBytes(16).toString('hex');
    githubOAuthStates.set(state, now + 10 * 60 * 1000);

    const redirectUri = `${getAppBaseUrl(req)}/auth/github/callback`;
    const params = new URLSearchParams({
      client_id: clientId,
      redirect_uri: redirectUri,
      scope: 'repo',
      state,
    });
    res.json({ url: `https://github.com/login/oauth/authorize?${params.toString()}` });
  });

  const handleGitHubOAuthCallback = async (req: express.Request, res: express.Response) => {
    const code = typeof req.query.code === 'string' ? req.query.code : '';
    const state = typeof req.query.state === 'string' ? req.query.state : '';
    const clientId = process.env.GITHUB_CLIENT_ID?.trim();
    const clientSecret = process.env.GITHUB_CLIENT_SECRET?.trim();

    if (!code || !clientId || !clientSecret) {
      res.status(400).send('<p>Missing authorization code or GitHub OAuth configuration.</p>');
      return;
    }

    const stateExpiry = state ? githubOAuthStates.get(state) : undefined;
    if (!state || !stateExpiry || stateExpiry < Date.now()) {
      res.status(400).send('<p>Invalid or expired GitHub sign-in state. Please try connecting again.</p>');
      return;
    }
    githubOAuthStates.delete(state);

    try {
      const redirectUri = `${getAppBaseUrl(req)}/auth/github/callback`;
      const tokenRes = await fetch('https://github.com/login/oauth/access_token', {
        method: 'POST',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          client_id: clientId,
          client_secret: clientSecret,
          code,
          redirect_uri: redirectUri,
        }),
      });
      const tokenData = (await tokenRes.json()) as { access_token?: string; error?: string; error_description?: string };
      if (!tokenData.access_token) {
        throw new Error(tokenData.error_description || tokenData.error || 'GitHub token exchange failed.');
      }

      const userRes = await fetch('https://api.github.com/user', {
        headers: {
          Authorization: `Bearer ${tokenData.access_token}`,
          Accept: 'application/vnd.github+json',
          'User-Agent': 'WordFun-App',
        },
      });
      const userData = (await userRes.json()) as { login?: string };
      const login = userData.login || 'GitHub User';

      const sessionId = crypto.randomBytes(24).toString('hex');
      githubOAuthSessions.set(sessionId, { token: tokenData.access_token, login });

      const appBase = getAppBaseUrl(req);
      const isHttps = appBase.startsWith('https://');
      const cookieAttrs = [
        `${GITHUB_COOKIE_NAME}=${encodeURIComponent(sessionId)}`,
        'Path=/',
        'HttpOnly',
        `Max-Age=${60 * 60 * 24 * 14}`,
        ...(isHttps ? ['Secure', 'SameSite=None', 'Partitioned'] : ['SameSite=Lax']),
      ];
      res.setHeader('Set-Cookie', cookieAttrs.join('; '));

      const safePayload = JSON.stringify({
        type: 'GITHUB_OAUTH_SUCCESS',
        login,
        sessionId,
      });

      res.send(`
        <html>
          <body style="font-family: sans-serif; text-align: center; padding: 32px;">
            <script>
              if (window.opener) {
                window.opener.postMessage(${safePayload}, '*');
                window.close();
              } else {
                window.location.href = '/';
              }
            </script>
            <p>GitHub connected! You may close this window.</p>
          </body>
        </html>
      `);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'GitHub sign-in failed.';
      res.status(500).send(`<p>GitHub authentication error: ${msg.replace(/[<>&]/g, '')}</p>`);
    }
  };

  app.get(['/auth/github/callback', '/auth/github/callback/'], handleGitHubOAuthCallback);

  app.post('/api/github/auth/logout', (req, res) => {
    if (!isTrustedCookieWriteRequest(req)) {
      res.status(403).json({ error: 'Untrusted request origin.' });
      return;
    }
    const oauth = getActiveGitHubOAuthSession(req);
    if (oauth) {
      githubOAuthSessions.delete(oauth.sessionId);
    }
    const isHttps = getAppBaseUrl(req).startsWith('https://');
    res.setHeader(
      'Set-Cookie',
      [
        `${GITHUB_COOKIE_NAME}=`,
        'Path=/',
        'HttpOnly',
        'Max-Age=0',
        ...(isHttps ? ['Secure', 'SameSite=None', 'Partitioned'] : ['SameSite=Lax']),
      ].join('; ')
    );
    res.json({ success: true });
  });

  app.get('/api/github-db', async (req, res) => {
    const target = parseValidatedGitHubTarget(
      typeof req.query.repo === 'string' ? req.query.repo : undefined,
      typeof req.query.branch === 'string' ? req.query.branch : undefined,
      typeof req.query.path === 'string' ? req.query.path : undefined
    );

    if (!target) {
      res.status(400).json({ error: 'Valid GitHub repository (owner/repo) is required.' });
      return;
    }

    const tokens = resolveGitHubWriteTokens(req);
    const txtPath = normalizeTxtDatabasePath(target.filePath);

    try {
      for (const token of [...tokens, null]) {
        const attempt = await fetchFileFromGitHubSingle(
          target.owner,
          target.repo,
          target.branch,
          txtPath,
          token
        );
        if (attempt.found && attempt.content) {
          res.json({
            exists: true,
            content: attempt.content,
            sha: attempt.sha || null,
            repo: target.slug,
            branch: target.branch,
            filePath: txtPath,
            source: attempt.source || 'raw',
          });
          return;
        }
      }

      // If branch was default 'main' and returned 404, check repository's actual default_branch (e.g. 'master')
      if (target.branch === 'main') {
        const token = tokens[0] || null;
        const repoMetaRes = await fetch(`https://api.github.com/repos/${target.owner}/${target.repo}`, {
          headers: {
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
            Accept: 'application/vnd.github+json',
            'User-Agent': 'WordFun-App',
          },
        }).catch(() => null);

        if (repoMetaRes && repoMetaRes.ok) {
          const meta = (await repoMetaRes.json()) as { default_branch?: string };
          const actualBranch = meta.default_branch?.trim();
          if (actualBranch && actualBranch !== target.branch && !actualBranch.includes('..')) {
            for (const tk of [...tokens, null]) {
              const attempt = await fetchFileFromGitHubSingle(
                target.owner,
                target.repo,
                actualBranch,
                txtPath,
                tk
              );
              if (attempt.found && attempt.content) {
                res.json({
                  exists: true,
                  content: attempt.content,
                  sha: attempt.sha || null,
                  repo: target.slug,
                  branch: actualBranch,
                  filePath: txtPath,
                  source: attempt.source || 'raw',
                });
                return;
              }
            }
          }
        }
      }

      res.json({
        exists: false,
        repo: target.slug,
        branch: target.branch,
        filePath: txtPath,
      });
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Failed to load .txt database from GitHub.';
      res.status(502).json({ error: msg });
    }
  });

  app.put('/api/github-db', async (req, res) => {
    if (!isTrustedCookieWriteRequest(req)) {
      res.status(403).json({ error: 'Untrusted request origin.' });
      return;
    }

    const body = (req.body || {}) as {
      content?: string;
      repo?: string;
      branch?: string;
      path?: string;
      message?: string;
    };

    if (typeof body.content !== 'string' || !body.content.trim()) {
      res.status(400).json({ error: 'Database content is required.' });
      return;
    }

    const target = parseValidatedGitHubTarget(body.repo, body.branch, body.path);
    if (!target) {
      res.status(400).json({ error: 'Please enter a valid GitHub repository (owner/repo).' });
      return;
    }

    const tokens = resolveGitHubWriteTokens(req);
    if (tokens.length === 0) {
      res.status(401).json({
        code: 'AUTH_REQUIRED',
        error: 'GitHub write access is not configured yet. Connect GitHub or set GITHUB_TOKEN in Secrets.',
      });
      return;
    }

    const txtPath = normalizeTxtDatabasePath(target.filePath);
    const encodedPath = encodeGitHubPath(txtPath);
    const contentsApiUrl = `https://api.github.com/repos/${target.owner}/${target.repo}/contents/${encodedPath}`;
    const base64Content = Buffer.from(body.content, 'utf-8').toString('base64');
    const commitMessage =
      typeof body.message === 'string' && body.message.trim()
        ? body.message.trim().slice(0, 120)
        : `Update ${txtPath} via Word Fun!`;

    const trySaveWithTokenAndBranch = async (token: string, branchName: string) => {
      const fetchExistingSha = async (): Promise<string | undefined> => {
        const lookupRes = await fetch(`${contentsApiUrl}?ref=${encodeURIComponent(branchName)}`, {
          headers: {
            Authorization: `Bearer ${token}`,
            Accept: 'application/vnd.github+json',
            'User-Agent': 'WordFun-App',
          },
        });
        if (lookupRes.ok) {
          const meta = (await lookupRes.json()) as { sha?: string };
          return meta.sha;
        }
        return undefined;
      };

      for (let attempt = 0; attempt < 3; attempt++) {
        const currentSha = await fetchExistingSha();
        const putRes = await fetch(contentsApiUrl, {
          method: 'PUT',
          headers: {
            Authorization: `Bearer ${token}`,
            Accept: 'application/vnd.github+json',
            'Content-Type': 'application/json',
            'User-Agent': 'WordFun-App',
          },
          body: JSON.stringify({
            message: commitMessage,
            content: base64Content,
            branch: branchName,
            ...(currentSha ? { sha: currentSha } : {}),
          }),
        });

        if (putRes.status === 409 && attempt < 2) {
          continue;
        }

        if (putRes.ok) {
          const result = (await putRes.json()) as {
            content?: { sha?: string };
            commit?: { html_url?: string };
          };
          return {
            ok: true as const,
            status: putRes.status,
            branch: branchName,
            sha: result.content?.sha || null,
            commitUrl: result.commit?.html_url || null,
          };
        }

        const errJson = (await putRes.json().catch(() => ({}))) as { message?: string };
        return {
          ok: false as const,
          status: putRes.status,
          error: errJson.message || `GitHub save failed (${putRes.status})`,
        };
      }

      return { ok: false as const, status: 409, error: 'GitHub conflict persisted after retries.' };
    };

    try {
      let lastFailure: { status: number; error: string } = { status: 502, error: 'GitHub save failed.' };

      for (const token of tokens) {
        let saveAttempt = await trySaveWithTokenAndBranch(token, target.branch);
        if (saveAttempt.ok) {
          res.json({
            success: true,
            repo: target.slug,
            branch: saveAttempt.branch,
            filePath: txtPath,
            sha: saveAttempt.sha,
            commitUrl: saveAttempt.commitUrl,
          });
          return;
        }

        // Auto-fix branch mismatch (e.g. 'main' vs 'master')
        if ((saveAttempt.status === 404 || saveAttempt.status === 422) && target.branch === 'main') {
          const repoMetaRes = await fetch(`https://api.github.com/repos/${target.owner}/${target.repo}`, {
            headers: {
              Authorization: `Bearer ${token}`,
              Accept: 'application/vnd.github+json',
              'User-Agent': 'WordFun-App',
            },
          }).catch(() => null);
          if (repoMetaRes && repoMetaRes.ok) {
            const meta = (await repoMetaRes.json()) as { default_branch?: string };
            const actualBranch = meta.default_branch?.trim();
            if (actualBranch && actualBranch !== target.branch && !actualBranch.includes('..')) {
              saveAttempt = await trySaveWithTokenAndBranch(token, actualBranch);
              if (saveAttempt.ok) {
                res.json({
                  success: true,
                  repo: target.slug,
                  branch: saveAttempt.branch,
                  filePath: txtPath,
                  sha: saveAttempt.sha,
                  commitUrl: saveAttempt.commitUrl,
                });
                return;
              }
            }
          }
        }

        lastFailure = { status: saveAttempt.status, error: saveAttempt.error };
        if (saveAttempt.status !== 401 && saveAttempt.status !== 403 && saveAttempt.status !== 404) {
          break;
        }
      }

      const statusCode = lastFailure.status === 401 || lastFailure.status === 403 ? 401 : 502;
      res.status(statusCode).json({
        code: lastFailure.status === 401 || lastFailure.status === 403 ? 'AUTH_REQUIRED' : 'SAVE_FAILED',
        error: lastFailure.error,
      });
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Failed to save database to GitHub.';
      res.status(502).json({ error: msg });
    }
  });

  // Publish non-secret repository pointer (public/github-sync.json) into the GitHub repo
  // so any future static/multi-device deployment automatically knows where to load .txt data from.
  app.post('/api/github-db/publish-config', async (req, res) => {
    if (!isTrustedCookieWriteRequest(req)) {
      res.status(403).json({ error: 'Untrusted request origin.' });
      return;
    }

    const body = (req.body || {}) as {
      repo?: string;
      branch?: string;
      path?: string;
    };

    const target = parseValidatedGitHubTarget(body.repo, body.branch, body.path);
    if (!target) {
      res.status(400).json({ error: 'Please enter a valid GitHub repository (owner/repo).' });
      return;
    }

    const token = resolveGitHubWriteToken(req);
    if (!token) {
      res.status(401).json({
        code: 'AUTH_REQUIRED',
        error: 'GitHub write access is required to publish public/github-sync.json.',
      });
      return;
    }

    const manifestPayload = JSON.stringify(
      {
        repo: target.slug,
        branch: target.branch,
        filePath: target.filePath,
      },
      null,
      2
    );
    const configApiUrl = `https://api.github.com/repos/${target.owner}/${target.repo}/contents/public/github-sync.json`;

    try {
      let existingSha: string | undefined;
      const lookupRes = await fetch(`${configApiUrl}?ref=${encodeURIComponent(target.branch)}`, {
        headers: {
          Authorization: `Bearer ${token}`,
          Accept: 'application/vnd.github+json',
          'User-Agent': 'WordFun-App',
        },
      });
      if (lookupRes.ok) {
        const meta = (await lookupRes.json()) as { sha?: string };
        existingSha = meta.sha;
      }

      const putRes = await fetch(configApiUrl, {
        method: 'PUT',
        headers: {
          Authorization: `Bearer ${token}`,
          Accept: 'application/vnd.github+json',
          'Content-Type': 'application/json',
          'User-Agent': 'WordFun-App',
        },
        body: JSON.stringify({
          message: `Enable multi-device GitHub auto-load (${target.slug})`,
          content: Buffer.from(`${manifestPayload}\n`, 'utf-8').toString('base64'),
          branch: target.branch,
          ...(existingSha ? { sha: existingSha } : {}),
        }),
      });

      if (!putRes.ok) {
        const errJson = (await putRes.json().catch(() => ({}))) as { message?: string };
        throw new Error(errJson.message || `Failed to publish config (${putRes.status})`);
      }

      const result = (await putRes.json()) as { commit?: { html_url?: string } };
      res.json({
        success: true,
        repo: target.slug,
        branch: target.branch,
        filePath: target.filePath,
        commitUrl: result.commit?.html_url || null,
      });
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Failed to publish multi-device auto-connect config.';
      res.status(502).json({ error: msg });
    }
  });

  // --- Custom Games Compiler (HTML / TypeScript + React + Vite) & Sync Store ---
  const customGameJsonParser = express.json({ limit: '52mb' });
  const customGameChunkParser = express.json({ limit: '2mb' });

  const VALID_CHUNK_SESSION_ID_RE = /^cs_[a-f0-9]{24}$/;
  const UPLOAD_SESSION_TTL_MS = 5 * 60 * 1000;
  const MAX_COMPILE_SESSIONS = 12;
  const MAX_SAVE_SESSIONS = 12;
  const MAX_SESSION_FILES = 450;
  const MAX_SESSION_PARTS_PER_FILE = 512;
  const MAX_COMPILE_SESSION_CHARS = 65 * 1024 * 1024;
  const MAX_SAVE_SESSION_CHARS = 52 * 1024 * 1024;

  interface ChunkedFileAssembler {
    path: string;
    encoding: 'utf8' | 'base64';
    mimeType?: string;
    totalParts: number;
    parts: Array<string | undefined>;
    receivedCount: number;
  }

  interface CompileUploadSession {
    id: string;
    preferPrebuiltDist: boolean;
    fallbackTitle?: string;
    filesByIndex: Map<number, ChunkedFileAssembler>;
    totalChars: number;
    createdAt: number;
    updatedAt: number;
  }

  interface SaveUploadSession {
    id: string;
    gameId: string;
    metaBody: Record<string, unknown>;
    totalParts: number;
    parts: Array<string | undefined>;
    receivedCount: number;
    totalChars: number;
    createdAt: number;
    updatedAt: number;
  }

  const compileUploadSessions = new Map<string, CompileUploadSession>();
  const saveUploadSessions = new Map<string, SaveUploadSession>();

  function cleanupExpiredUploadSessions(): void {
    const now = Date.now();
    for (const [id, sess] of compileUploadSessions) {
      if (now - sess.updatedAt > UPLOAD_SESSION_TTL_MS) {
        compileUploadSessions.delete(id);
      }
    }
    for (const [id, sess] of saveUploadSessions) {
      if (now - sess.updatedAt > UPLOAD_SESSION_TTL_MS) {
        saveUploadSessions.delete(id);
      }
    }
  }

  const uploadCleanupTimer = setInterval(cleanupExpiredUploadSessions, 60_000);
  if (typeof uploadCleanupTimer.unref === 'function') {
    uploadCleanupTimer.unref();
  }

  async function saveCustomGameRecordToServer(
    gameId: string,
    body: Record<string, unknown>
  ): Promise<{ status: number; payload: Record<string, unknown> }> {
    const bundlePath = resolveCustomGameBundlePath(gameId);
    if (!bundlePath) {
      return { status: 400, payload: { error: 'Invalid game identifier.' } };
    }

    const sourceType =
      typeof body.sourceType === 'string' && VALID_SOURCE_TYPES.has(body.sourceType)
        ? body.sourceType
        : null;
    const title = typeof body.title === 'string' ? body.title.trim().slice(0, 100) : '';
    if (!sourceType || !title) {
      return { status: 400, payload: { error: 'Valid game title and sourceType are required.' } };
    }

    const onlineUrl = sourceType === 'online_url' ? validateSafeHttpUrl(body.onlineUrl) : undefined;
    if (sourceType === 'online_url' && !onlineUrl) {
      return {
        status: 400,
        payload: { error: 'Online games require a valid http:// or https:// URL.' },
      };
    }

    const rawCover = typeof body.coverImage === 'string' ? body.coverImage.trim() : '';
    const coverImage =
      rawCover && rawCover.length <= 600_000 && VALID_COVER_DATA_URL_RE.test(rawCover)
        ? rawCover
        : undefined;

    const availability =
      typeof body.availability === 'string' && VALID_AVAILABILITIES.has(body.availability)
        ? body.availability
        : sourceType === 'online_url'
          ? 'online'
          : 'offline';

    const coverAccent =
      typeof body.coverAccent === 'string' && VALID_ACCENTS.has(body.coverAccent)
        ? body.coverAccent
        : 'coral';

    const bundleHtml = typeof body.bundleHtml === 'string' ? body.bundleHtml : undefined;
    if (bundleHtml && Buffer.byteLength(bundleHtml, 'utf8') > MAX_SERVER_BUNDLE_BYTES) {
      return {
        status: 413,
        payload: { error: 'Compiled game bundle exceeds maximum server storage size (48 MB).' },
      };
    }

    const catalog = await readServerCustomGameCatalog();
    const existingIdx = catalog.findIndex(item => item && item.id === gameId);
    if (existingIdx === -1 && catalog.length >= MAX_SERVER_CUSTOM_GAMES) {
      return {
        status: 400,
        payload: { error: `Server storage supports up to ${MAX_SERVER_CUSTOM_GAMES} custom games.` },
      };
    }

    const bundledPath = resolveCustomGameBundlePath(gameId, BUNDLED_GAMES_DIR);
    await fs.mkdir(CUSTOM_GAMES_DIR, { recursive: true });
    await fs.mkdir(BUNDLED_GAMES_DIR, { recursive: true });
    if (bundleHtml !== undefined && sourceType !== 'online_url') {
      await fs.writeFile(bundlePath, bundleHtml, 'utf8');
      if (bundledPath) {
        await fs.writeFile(bundledPath, bundleHtml, 'utf8');
      }
    }

    const nowIso = new Date().toISOString();
    const existingCreated =
      existingIdx !== -1 && typeof catalog[existingIdx].createdAt === 'string'
        ? catalog[existingIdx].createdAt
        : typeof body.createdAt === 'string'
          ? body.createdAt.slice(0, 40)
          : nowIso;

    const meta: Record<string, unknown> = {
      id: gameId,
      title,
      subtitle: typeof body.subtitle === 'string' ? body.subtitle.trim().slice(0, 120) : '',
      category:
        typeof body.category === 'string' && body.category.trim()
          ? body.category.trim().slice(0, 50)
          : 'Custom Game',
      playersLabel:
        typeof body.playersLabel === 'string' && body.playersLabel.trim()
          ? body.playersLabel.trim().slice(0, 30)
          : '1 Player',
      description: typeof body.description === 'string' ? body.description.trim().slice(0, 320) : '',
      sourceType,
      availability,
      ...(onlineUrl ? { onlineUrl } : {}),
      ...(coverImage ? { coverImage } : {}),
      coverAccent,
      fileCount: Number.isFinite(Number(body.fileCount))
        ? Math.max(0, Math.min(1000, Math.round(Number(body.fileCount))))
        : 1,
      bundleSizeBytes: bundleHtml
        ? Buffer.byteLength(bundleHtml, 'utf8')
        : Number.isFinite(Number(body.bundleSizeBytes))
          ? Math.max(0, Math.round(Number(body.bundleSizeBytes)))
          : 0,
      externalDependencies: Array.isArray(body.externalDependencies)
        ? body.externalDependencies.filter((d): d is string => typeof d === 'string').slice(0, 40)
        : [],
      buildWarnings: Array.isArray(body.buildWarnings)
        ? body.buildWarnings.filter((w): w is string => typeof w === 'string').slice(0, 20)
        : [],
      compilerEngine:
        body.compilerEngine === 'esbuild-server' ||
        body.compilerEngine === 'static-packager' ||
        body.compilerEngine === 'browser-sucrase' ||
        body.compilerEngine === 'url'
          ? body.compilerEngine
          : sourceType === 'online_url'
            ? 'url'
            : 'static-packager',
      relaxedOnlineSandbox: Boolean(body.relaxedOnlineSandbox),
      syncedToServer: true,
      createdAt: existingCreated,
      updatedAt: nowIso,
    };

    if (existingIdx !== -1) {
      catalog[existingIdx] = meta;
    } else {
      catalog.unshift(meta);
    }
    await writeServerCustomGameCatalog(catalog);
    return { status: 200, payload: { success: true, game: meta } };
  }

  app.post('/api/custom-games/compile-vite', customGameJsonParser, async (req, res) => {
    if (!isTrustedCookieWriteRequest(req)) {
      res.status(403).json({ error: 'Untrusted request origin.' });
      return;
    }
    const body = (req.body || {}) as {
      files?: IncomingProjectFile[];
      preferPrebuiltDist?: boolean;
      fallbackTitle?: string;
    };
    if (!Array.isArray(body.files) || body.files.length === 0) {
      res.status(400).json({ error: 'Please provide at least one project file to compile.' });
      return;
    }

    try {
      const compiled = await compileViteOrHtmlProject({
        files: body.files,
        preferPrebuiltDist: Boolean(body.preferPrebuiltDist),
        fallbackTitle: typeof body.fallbackTitle === 'string' ? body.fallbackTitle.slice(0, 100) : undefined,
      });
      res.json(compiled);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Failed to compile project files.';
      res.status(422).json({ error: msg.slice(0, 1200) });
    }
  });

  app.post('/api/custom-games/compile-vite/init', customGameChunkParser, (req, res) => {
    if (!isTrustedCookieWriteRequest(req)) {
      res.status(403).json({ error: 'Untrusted request origin.' });
      return;
    }
    cleanupExpiredUploadSessions();
    if (compileUploadSessions.size >= MAX_COMPILE_SESSIONS) {
      res.status(429).json({ error: 'Too many active game builds. Please wait a moment and try again.' });
      return;
    }
    const body = (req.body || {}) as {
      preferPrebuiltDist?: boolean;
      fallbackTitle?: string;
    };
    const sessionId = `cs_${crypto.randomBytes(12).toString('hex')}`;
    const now = Date.now();
    compileUploadSessions.set(sessionId, {
      id: sessionId,
      preferPrebuiltDist: Boolean(body.preferPrebuiltDist),
      fallbackTitle: typeof body.fallbackTitle === 'string' ? body.fallbackTitle.slice(0, 100) : undefined,
      filesByIndex: new Map(),
      totalChars: 0,
      createdAt: now,
      updatedAt: now,
    });
    res.json({ sessionId });
  });

  app.post('/api/custom-games/compile-vite/chunk', customGameChunkParser, (req, res) => {
    if (!isTrustedCookieWriteRequest(req)) {
      res.status(403).json({ error: 'Untrusted request origin.' });
      return;
    }
    cleanupExpiredUploadSessions();
    const body = (req.body || {}) as {
      sessionId?: string;
      slices?: Array<{
        fileIndex?: number;
        path?: string;
        encoding?: string;
        mimeType?: string;
        partIndex?: number;
        totalParts?: number;
        data?: string;
      }>;
    };
    if (typeof body.sessionId !== 'string' || !VALID_CHUNK_SESSION_ID_RE.test(body.sessionId)) {
      res.status(400).json({ error: 'Invalid compile upload session identifier.' });
      return;
    }
    const session = compileUploadSessions.get(body.sessionId);
    if (!session) {
      res.status(404).json({ error: 'Compile upload session expired. Please retry installing.' });
      return;
    }
    if (!Array.isArray(body.slices) || body.slices.length === 0) {
      res.status(400).json({ error: 'Missing project file chunk data.' });
      return;
    }

    for (const slice of body.slices) {
      if (!slice || typeof slice !== 'object') {
        res.status(400).json({ error: 'Malformed file chunk entry.' });
        return;
      }
      const fileIndex = slice.fileIndex;
      const partIndex = slice.partIndex;
      const totalParts = slice.totalParts;
      const relPath = slice.path;
      const encoding = slice.encoding;
      const data = slice.data;

      if (
        typeof fileIndex !== 'number' ||
        !Number.isInteger(fileIndex) ||
        fileIndex < 0 ||
        fileIndex >= MAX_SESSION_FILES
      ) {
        res.status(400).json({ error: 'File index out of allowed bounds.' });
        return;
      }
      if (
        typeof totalParts !== 'number' ||
        !Number.isInteger(totalParts) ||
        totalParts < 1 ||
        totalParts > MAX_SESSION_PARTS_PER_FILE ||
        typeof partIndex !== 'number' ||
        !Number.isInteger(partIndex) ||
        partIndex < 0 ||
        partIndex >= totalParts
      ) {
        res.status(400).json({ error: 'Invalid chunk part indexing.' });
        return;
      }
      if (typeof relPath !== 'string' || !relPath.trim() || relPath.length > 512) {
        res.status(400).json({ error: 'Invalid project file path in chunk.' });
        return;
      }
      if (encoding !== 'utf8' && encoding !== 'base64') {
        res.status(400).json({ error: 'Invalid project file encoding.' });
        return;
      }
      if (typeof data !== 'string') {
        res.status(400).json({ error: 'Invalid project file chunk payload.' });
        return;
      }

      session.totalChars += data.length;
      if (session.totalChars > MAX_COMPILE_SESSION_CHARS) {
        compileUploadSessions.delete(session.id);
        res.status(413).json({ error: 'Project exceeds the 45 MB upload limit.' });
        return;
      }

      let assembler = session.filesByIndex.get(fileIndex);
      if (!assembler) {
        if (session.filesByIndex.size >= MAX_SESSION_FILES) {
          compileUploadSessions.delete(session.id);
          res.status(400).json({ error: `Too many files (max ${MAX_SESSION_FILES}).` });
          return;
        }
        assembler = {
          path: relPath,
          encoding,
          mimeType: typeof slice.mimeType === 'string' ? slice.mimeType.slice(0, 120) : undefined,
          totalParts,
          parts: new Array<string | undefined>(totalParts),
          receivedCount: 0,
        };
        session.filesByIndex.set(fileIndex, assembler);
      } else if (assembler.totalParts !== totalParts || assembler.path !== relPath) {
        res.status(400).json({ error: 'Conflicting chunk metadata for file.' });
        return;
      }

      if (assembler.parts[partIndex] === undefined) {
        assembler.receivedCount += 1;
      }
      assembler.parts[partIndex] = data;
    }

    session.updatedAt = Date.now();
    res.json({ ok: true, receivedFiles: session.filesByIndex.size });
  });

  app.post('/api/custom-games/compile-vite/finish', customGameChunkParser, async (req, res) => {
    if (!isTrustedCookieWriteRequest(req)) {
      res.status(403).json({ error: 'Untrusted request origin.' });
      return;
    }
    cleanupExpiredUploadSessions();
    const body = (req.body || {}) as { sessionId?: string };
    if (typeof body.sessionId !== 'string' || !VALID_CHUNK_SESSION_ID_RE.test(body.sessionId)) {
      res.status(400).json({ error: 'Invalid compile upload session identifier.' });
      return;
    }
    const session = compileUploadSessions.get(body.sessionId);
    if (!session) {
      res.status(404).json({ error: 'Compile upload session expired. Please retry installing.' });
      return;
    }
    // Consume immediately so finished/failed sessions do not linger in memory
    compileUploadSessions.delete(session.id);

    const sortedIndices = [...session.filesByIndex.keys()].sort((a, b) => a - b);
    const assembledFiles: IncomingProjectFile[] = [];
    for (const idx of sortedIndices) {
      const entry = session.filesByIndex.get(idx);
      if (!entry) continue;
      if (entry.receivedCount !== entry.totalParts) {
        res.status(400).json({
          error: `Incomplete upload for "${entry.path}" (${entry.receivedCount}/${entry.totalParts} parts).`,
        });
        return;
      }
      assembledFiles.push({
        path: entry.path,
        encoding: entry.encoding,
        mimeType: entry.mimeType,
        content: entry.parts.join(''),
      });
    }

    if (assembledFiles.length === 0) {
      res.status(400).json({ error: 'No project files were uploaded to compile.' });
      return;
    }

    try {
      const compiled = await compileViteOrHtmlProject({
        files: assembledFiles,
        preferPrebuiltDist: session.preferPrebuiltDist,
        fallbackTitle: session.fallbackTitle,
      });
      res.json(compiled);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Failed to compile project files.';
      res.status(422).json({ error: msg.slice(0, 1200) });
    }
  });

  app.get('/api/custom-games', async (_req, res) => {
    try {
      const catalog = await readServerCustomGameCatalog();
      res.json({ games: catalog });
    } catch {
      res.json({ games: [] });
    }
  });

  app.get('/api/custom-games/:id/bundle', async (req, res) => {
    const bundlePath = resolveCustomGameBundlePath(req.params.id, CUSTOM_GAMES_DIR);
    const bundledPath = resolveCustomGameBundlePath(req.params.id, BUNDLED_GAMES_DIR);
    if (!bundlePath || !bundledPath) {
      res.status(400).json({ error: 'Invalid game identifier.' });
      return;
    }
    let html: string | null = null;
    try {
      html = await fs.readFile(bundlePath, 'utf8');
    } catch {
      try {
        html = await fs.readFile(bundledPath, 'utf8');
      } catch {
        html = null;
      }
    }
    if (html === null) {
      res.status(404).json({ error: 'Game bundle not found on server.' });
      return;
    }
    res.setHeader('Content-Type', 'application/json; charset=utf-8');
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Cache-Control', 'no-store');
    res.json({ id: req.params.id, bundleHtml: html });
  });

  app.put('/api/custom-games/:id', customGameJsonParser, async (req, res) => {
    if (!isTrustedCookieWriteRequest(req)) {
      res.status(403).json({ error: 'Untrusted request origin.' });
      return;
    }
    try {
      const body = (req.body || {}) as Record<string, unknown>;
      const result = await saveCustomGameRecordToServer(req.params.id, body);
      res.status(result.status).json(result.payload);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Failed to save custom game.';
      res.status(500).json({ error: msg });
    }
  });

  app.post('/api/custom-games/:id/save-init', customGameChunkParser, (req, res) => {
    if (!isTrustedCookieWriteRequest(req)) {
      res.status(403).json({ error: 'Untrusted request origin.' });
      return;
    }
    cleanupExpiredUploadSessions();
    const gameId = req.params.id;
    if (!resolveCustomGameBundlePath(gameId)) {
      res.status(400).json({ error: 'Invalid game identifier.' });
      return;
    }
    if (saveUploadSessions.size >= MAX_SAVE_SESSIONS) {
      res.status(429).json({ error: 'Too many active game save uploads. Try again shortly.' });
      return;
    }
    const body = (req.body || {}) as {
      meta?: Record<string, unknown>;
      totalParts?: number;
    };
    const totalParts = Number(body.totalParts);
    if (!Number.isInteger(totalParts) || totalParts < 0 || totalParts > MAX_SESSION_PARTS_PER_FILE) {
      res.status(400).json({ error: 'Invalid save chunk count.' });
      return;
    }
    const metaBody = body.meta && typeof body.meta === 'object' ? { ...body.meta } : {};
    delete metaBody.bundleHtml;
    const sessionId = `cs_${crypto.randomBytes(12).toString('hex')}`;
    const now = Date.now();
    saveUploadSessions.set(sessionId, {
      id: sessionId,
      gameId,
      metaBody,
      totalParts,
      parts: new Array<string | undefined>(totalParts),
      receivedCount: 0,
      totalChars: 0,
      createdAt: now,
      updatedAt: now,
    });
    res.json({ sessionId });
  });

  app.post('/api/custom-games/:id/save-chunk', customGameChunkParser, (req, res) => {
    if (!isTrustedCookieWriteRequest(req)) {
      res.status(403).json({ error: 'Untrusted request origin.' });
      return;
    }
    cleanupExpiredUploadSessions();
    const body = (req.body || {}) as {
      sessionId?: string;
      partIndex?: number;
      data?: string;
    };
    if (typeof body.sessionId !== 'string' || !VALID_CHUNK_SESSION_ID_RE.test(body.sessionId)) {
      res.status(400).json({ error: 'Invalid save upload session identifier.' });
      return;
    }
    const session = saveUploadSessions.get(body.sessionId);
    if (!session || session.gameId !== req.params.id) {
      res.status(404).json({ error: 'Save upload session expired.' });
      return;
    }
    const partIndex = Number(body.partIndex);
    if (!Number.isInteger(partIndex) || partIndex < 0 || partIndex >= session.totalParts) {
      res.status(400).json({ error: 'Invalid save chunk part index.' });
      return;
    }
    if (typeof body.data !== 'string') {
      res.status(400).json({ error: 'Invalid save chunk payload.' });
      return;
    }
    session.totalChars += body.data.length;
    if (session.totalChars > MAX_SAVE_SESSION_CHARS) {
      saveUploadSessions.delete(session.id);
      res.status(413).json({ error: 'Compiled game bundle exceeds maximum server storage size (48 MB).' });
      return;
    }
    if (session.parts[partIndex] === undefined) {
      session.receivedCount += 1;
    }
    session.parts[partIndex] = body.data;
    session.updatedAt = Date.now();
    res.json({ ok: true });
  });

  app.post('/api/custom-games/:id/save-finish', customGameChunkParser, async (req, res) => {
    if (!isTrustedCookieWriteRequest(req)) {
      res.status(403).json({ error: 'Untrusted request origin.' });
      return;
    }
    cleanupExpiredUploadSessions();
    const body = (req.body || {}) as { sessionId?: string };
    if (typeof body.sessionId !== 'string' || !VALID_CHUNK_SESSION_ID_RE.test(body.sessionId)) {
      res.status(400).json({ error: 'Invalid save upload session identifier.' });
      return;
    }
    const session = saveUploadSessions.get(body.sessionId);
    if (!session || session.gameId !== req.params.id) {
      res.status(404).json({ error: 'Save upload session expired.' });
      return;
    }
    saveUploadSessions.delete(session.id);
    if (session.receivedCount !== session.totalParts) {
      res.status(400).json({ error: 'Incomplete save bundle upload.' });
      return;
    }
    try {
      const fullBody: Record<string, unknown> = {
        ...session.metaBody,
        ...(session.totalParts > 0 ? { bundleHtml: session.parts.join('') } : {}),
      };
      const result = await saveCustomGameRecordToServer(req.params.id, fullBody);
      res.status(result.status).json(result.payload);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Failed to save custom game.';
      res.status(500).json({ error: msg });
    }
  });

  app.delete('/api/custom-games/:id', async (req, res) => {
    if (!isTrustedCookieWriteRequest(req)) {
      res.status(403).json({ error: 'Untrusted request origin.' });
      return;
    }
    const gameId = req.params.id;
    const bundlePath = resolveCustomGameBundlePath(gameId, CUSTOM_GAMES_DIR);
    const bundledPath = resolveCustomGameBundlePath(gameId, BUNDLED_GAMES_DIR);
    if (!bundlePath || !bundledPath) {
      res.status(400).json({ error: 'Invalid game identifier.' });
      return;
    }
    try {
      const catalog = await readServerCustomGameCatalog();
      const next = catalog.filter(item => item && item.id !== gameId);
      await writeServerCustomGameCatalog(next);
      await fs.unlink(bundlePath).catch(() => {});
      await fs.unlink(bundledPath).catch(() => {});
      res.json({ success: true });
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Failed to remove custom game.';
      res.status(500).json({ error: msg });
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  const resolveListenPort = (): number => {
    const portFlagIdx = process.argv.indexOf('--port');
    if (portFlagIdx !== -1 && process.argv[portFlagIdx + 1]) {
      const cliPort = Number(process.argv[portFlagIdx + 1]);
      if (Number.isInteger(cliPort) && cliPort > 0) {
        return cliPort;
      }
    }
    const envPort = Number(process.env.PORT);
    const nginxPort = Number(process.env.NGINX_PORT);
    const defaultAppPort = Number(process.env.DEFAULT_APP_PORT) || 3000;
    if (
      process.env.NODE_ENV !== 'production' &&
      nginxPort > 0 &&
      envPort === nginxPort
    ) {
      return defaultAppPort;
    }
    return Number.isInteger(envPort) && envPort > 0 ? envPort : defaultAppPort;
  };

  const port = resolveListenPort();
  app.listen(port, '0.0.0.0', () => {
    console.log(`Server listening on http://0.0.0.0:${port}`);
  });
}

startServer().catch(err => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
