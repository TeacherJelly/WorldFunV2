import JSZip from 'jszip';
import { transform as sucraseTransform } from 'sucrase';
import {
  CustomGameAvailability,
  CustomGameMeta,
  CustomGameRecord,
  CustomGameSavedSetup,
  UploadedGameFile,
} from '../types';
import {
  VfsAssetEntry,
  escapeInlineScript,
  escapeInlineStyle,
  getFileExtension,
  guessMimeType,
  injectRuntimeShimIntoHtml,
  isTextFilePath,
  resolveVirtualPath,
  sanitizeCustomGameStorage,
  sanitizeRelativeGamePath,
  shouldSkipProjectPath,
  stripCommonRootFolder,
} from './gameRuntimeShim';
import {
  clearCustomGameSaveDirty,
  clearCustomGameSaveUpdatedAt,
  getCustomGameSaveDirtyAt,
  getCustomGameSaveUpdatedAt,
  setCustomGameSaveUpdatedAt,
} from './storage';
import { getAppAssetUrlCandidates } from './appPaths';
import { discoverPublicGitHubConfig } from './githubSync';

const IDB_NAME = 'wordfun_custom_games_db';
const IDB_VERSION = 1;
const STORE_META = 'meta';
const STORE_BUNDLES = 'bundles';
const META_FALLBACK_LS_KEY = 'wordfun_custom_games_meta_v1';
const DELETED_BUNDLED_LS_KEY = 'wordfun_deleted_bundled_games_v1';
const GAME_SAVE_PREFIX = 'wordfun_cg_save_';
const MAX_GAME_SAVE_BYTES = 8 * 1024 * 1024; // 8 MB per custom game

export const MAX_UPLOAD_FILES = 450;
export const MAX_UPLOAD_TOTAL_BYTES = 45 * 1024 * 1024; // 45 MB uncompressed
export const MAX_SINGLE_UPLOAD_BYTES = 18 * 1024 * 1024; // 18 MB per file

export function createCustomGameId(): string {
  const bytes = new Uint8Array(8);
  if (typeof crypto !== 'undefined' && crypto.getRandomValues) {
    crypto.getRandomValues(bytes);
  } else {
    for (let i = 0; i < bytes.length; i++) bytes[i] = Math.floor(Math.random() * 256);
  }
  const hex = Array.from(bytes, b => b.toString(16).padStart(2, '0')).join('');
  return `cg_${hex}`;
}

export function isCustomGameId(id: string): boolean {
  return /^cg_[a-z0-9]{6,32}$/.test(id);
}

export function formatBytes(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return '0 B';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

// ============================================================================
// IndexedDB Offline-First Persistence (Supports large binary/bundled games!)
// ============================================================================

function openGamesDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('IndexedDB unavailable'));
      return;
    }
    const req = indexedDB.open(IDB_NAME, IDB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_META)) {
        db.createObjectStore(STORE_META, { keyPath: 'id' });
      }
      if (!db.objectStoreNames.contains(STORE_BUNDLES)) {
        db.createObjectStore(STORE_BUNDLES, { keyPath: 'id' });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error || new Error('Failed to open custom games database'));
  });
}

function mirrorMetaToLocalStorage(metas: CustomGameMeta[]): void {
  try {
    localStorage.setItem(META_FALLBACK_LS_KEY, JSON.stringify(metas));
  } catch {
    // Ignore storage quota issues for fallback mirror
  }
}

function loadDeletedBundledGameIds(): Set<string> {
  try {
    const raw = localStorage.getItem(DELETED_BUNDLED_LS_KEY);
    if (!raw) return new Set();
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return new Set();
    return new Set(parsed.filter((id): id is string => typeof id === 'string' && isCustomGameId(id)));
  } catch {
    return new Set();
  }
}

function saveDeletedBundledGameIds(ids: Set<string>): void {
  try {
    if (ids.size === 0) {
      localStorage.removeItem(DELETED_BUNDLED_LS_KEY);
    } else {
      localStorage.setItem(DELETED_BUNDLED_LS_KEY, JSON.stringify([...ids]));
    }
  } catch {
    // Ignore storage quota issues
  }
}

function getEmbeddedBundledCatalog(): CustomGameMeta[] {
  try {
    const raw =
      typeof __BUNDLED_GAMES_CATALOG__ !== 'undefined' ? __BUNDLED_GAMES_CATALOG__ : [];
    if (!Array.isArray(raw)) return [];
    return raw.filter(
      (item): item is CustomGameMeta =>
        Boolean(item) && typeof item === 'object' && isCustomGameId((item as CustomGameMeta).id)
    );
  } catch {
    return [];
  }
}

function mergeWithEmbeddedCatalog(localList: CustomGameMeta[]): CustomGameMeta[] {
  const embedded = getEmbeddedBundledCatalog();
  if (embedded.length === 0) return localList;
  const deletedIds = loadDeletedBundledGameIds();
  const byId = new Map<string, CustomGameMeta>();
  for (const g of localList) {
    if (g && isCustomGameId(g.id)) byId.set(g.id, g);
  }
  for (const b of embedded) {
    if (deletedIds.has(b.id)) continue;
    if (!byId.has(b.id)) {
      byId.set(b.id, { ...b, syncedToServer: false });
    }
  }
  return [...byId.values()].sort(
    (a, b) => (Date.parse(b.createdAt) || 0) - (Date.parse(a.createdAt) || 0)
  );
}

async function readStoredLocalMetaOnly(): Promise<CustomGameMeta[]> {
  try {
    const db = await openGamesDb();
    const list = await new Promise<CustomGameMeta[]>((resolve, reject) => {
      const tx = db.transaction(STORE_META, 'readonly');
      const req = tx.objectStore(STORE_META).getAll();
      req.onsuccess = () => resolve((req.result as CustomGameMeta[]) || []);
      req.onerror = () => reject(req.error);
    });
    db.close();
    const sorted = list.sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt));
    mirrorMetaToLocalStorage(sorted);
    return sorted;
  } catch {
    try {
      const raw = localStorage.getItem(META_FALLBACK_LS_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {
      // Ignore fallback errors
    }
    return [];
  }
}

export async function loadCustomGamesMetaLocal(): Promise<CustomGameMeta[]> {
  const stored = await readStoredLocalMetaOnly();
  return mergeWithEmbeddedCatalog(stored);
}

export async function saveCustomGameLocal(record: CustomGameRecord): Promise<void> {
  const { bundleHtml, ...meta } = record;
  const deletedIds = loadDeletedBundledGameIds();
  if (deletedIds.delete(meta.id)) {
    saveDeletedBundledGameIds(deletedIds);
  }
  const db = await openGamesDb();
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction([STORE_META, STORE_BUNDLES], 'readwrite');
    tx.objectStore(STORE_META).put(meta);
    if (typeof bundleHtml === 'string') {
      tx.objectStore(STORE_BUNDLES).put({ id: meta.id, bundleHtml });
    }
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error || new Error('Failed to save custom game locally'));
  });
  db.close();
  const all = await readStoredLocalMetaOnly();
  mirrorMetaToLocalStorage(all);
}

export async function loadCustomGameBundleLocal(id: string): Promise<string | null> {
  if (!isCustomGameId(id)) return null;
  try {
    const db = await openGamesDb();
    const result = await new Promise<{ id: string; bundleHtml: string } | undefined>(
      (resolve, reject) => {
        const tx = db.transaction(STORE_BUNDLES, 'readonly');
        const req = tx.objectStore(STORE_BUNDLES).get(id);
        req.onsuccess = () => resolve(req.result as { id: string; bundleHtml: string } | undefined);
        req.onerror = () => reject(req.error);
      }
    );
    db.close();
    return result?.bundleHtml ?? null;
  } catch {
    return null;
  }
}

export async function deleteCustomGameLocal(id: string): Promise<void> {
  if (!isCustomGameId(id)) return;
  const deletedIds = loadDeletedBundledGameIds();
  deletedIds.add(id);
  saveDeletedBundledGameIds(deletedIds);
  try {
    const db = await openGamesDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction([STORE_META, STORE_BUNDLES], 'readwrite');
      tx.objectStore(STORE_META).delete(id);
      tx.objectStore(STORE_BUNDLES).delete(id);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
    db.close();
  } catch {
    // Ignore IDB delete error
  }
  clearCustomGameSaveData(id);
  const all = await readStoredLocalMetaOnly();
  mirrorMetaToLocalStorage(all);
}

// ============================================================================
// Optional Online Server Sync (Merges cleanly with Offline IndexedDB!)
// ============================================================================

const inFlightServerBackfills = new Set<string>();

function extractCatalogArray(data: unknown): CustomGameMeta[] | null {
  const rawList = Array.isArray(data)
    ? data
    : data && typeof data === 'object' && Array.isArray((data as { games?: unknown }).games)
      ? (data as { games: unknown[] }).games
      : null;
  if (!rawList) return null;
  return rawList.filter(
    (item): item is CustomGameMeta =>
      Boolean(item) && typeof item === 'object' && isCustomGameId((item as CustomGameMeta).id)
  );
}

async function fetchServerOrBundledCatalog(): Promise<{
  games: CustomGameMeta[] | null;
  fromApi: boolean;
}> {
  try {
    const res = await fetch('/api/custom-games', {
      headers: { Accept: 'application/json' },
    });
    const contentType = res.headers.get('content-type') || '';
    if (res.ok && contentType.includes('json')) {
      const data = (await res.json()) as { games?: CustomGameMeta[] };
      if (Array.isArray(data.games)) {
        return { games: data.games, fromApi: true };
      }
    }
  } catch {
    // Fall through to bundled static catalog
  }

  for (const candidate of getAppAssetUrlCandidates('bundled-games/catalog.json')) {
    try {
      const staticRes = await fetch(candidate, {
        headers: { Accept: 'application/json' },
      });
      if (!staticRes.ok) continue;
      const contentType = staticRes.headers.get('content-type') || '';
      if (contentType && !contentType.includes('json') && !contentType.includes('text/plain')) {
        continue;
      }
      const data = await staticRes.json();
      const list = extractCatalogArray(data);
      if (list) {
        return { games: list, fromApi: false };
      }
    } catch {
      // Try next URL candidate
    }
  }

  try {
    const ghCfg = await discoverPublicGitHubConfig();
    if (ghCfg.repo) {
      const rawUrl = `https://raw.githubusercontent.com/${ghCfg.repo}/${encodeURIComponent(
        ghCfg.branch || 'main'
      )}/public/bundled-games/catalog.json`;
      const ghRes = await fetch(rawUrl, { headers: { Accept: 'application/json, text/plain' } });
      if (ghRes.ok) {
        const list = extractCatalogArray(await ghRes.json());
        if (list) {
          return { games: list, fromApi: false };
        }
      }
    }
  } catch {
    // Ignore raw GitHub fallback error
  }

  const embedded = getEmbeddedBundledCatalog();
  if (embedded.length > 0) {
    return { games: embedded, fromApi: false };
  }

  return { games: null, fromApi: false };
}

export async function syncCustomGamesFromServer(): Promise<CustomGameMeta[]> {
  const local = await loadCustomGamesMetaLocal();
  if (typeof navigator !== 'undefined' && navigator.onLine === false) {
    return local;
  }
  try {
    const { games: remoteGames, fromApi } = await fetchServerOrBundledCatalog();
    if (!remoteGames) return local;

    const deletedIds = fromApi ? new Set<string>() : loadDeletedBundledGameIds();
    const merged = new Map<string, CustomGameMeta>();
    for (const g of local) {
      if (g && isCustomGameId(g.id)) merged.set(g.id, g);
    }

    const remoteIds = new Set<string>();
    for (const remote of remoteGames) {
      if (!remote || !isCustomGameId(remote.id)) continue;
      if (!fromApi && deletedIds.has(remote.id)) continue;
      remoteIds.add(remote.id);
      const existing = merged.get(remote.id);
      const remoteTs = Date.parse(remote.updatedAt) || 0;
      const localTs = existing ? Date.parse(existing.updatedAt) || 0 : -1;
      if (!existing || remoteTs > localTs) {
        const nextMeta: CustomGameMeta = { ...remote, syncedToServer: fromApi };
        merged.set(remote.id, nextMeta);
        // Save metadata locally so it shows even offline next time
        await saveCustomGameLocal(nextMeta).catch(() => {});
      }
    }

    // Backfill any locally installed games missing from server storage (data/custom-games/)
    // so every compiled game in the launcher stays part of the project source files.
    if (fromApi) {
      for (const localGame of local) {
        if (!localGame || !isCustomGameId(localGame.id) || remoteIds.has(localGame.id)) {
          continue;
        }
        if (inFlightServerBackfills.has(localGame.id)) continue;
        inFlightServerBackfills.add(localGame.id);
        void (async () => {
          try {
            const bundleHtml =
              localGame.sourceType === 'online_url'
                ? undefined
                : await loadCustomGameBundleLocal(localGame.id);
            if (localGame.sourceType !== 'online_url' && !bundleHtml) {
              return;
            }
            const ok = await pushCustomGameToServer({
              ...localGame,
              ...(bundleHtml ? { bundleHtml } : {}),
            });
            if (ok) {
              await saveCustomGameLocal({ ...localGame, syncedToServer: true }).catch(() => {});
            }
          } finally {
            inFlightServerBackfills.delete(localGame.id);
          }
        })();
      }
    }

    return [...merged.values()].sort(
      (a, b) => (Date.parse(b.createdAt) || 0) - (Date.parse(a.createdAt) || 0)
    );
  } catch {
    return local;
  }
}

const CHUNKED_UPLOAD_THRESHOLD_BYTES = 320 * 1024; // Keep every HTTP request safely under proxy limits
const FILE_SLICE_MAX_CHARS = 120_000;
const CHUNK_BATCH_MAX_BYTES = 260 * 1024;

function utf8ByteLength(text: string): number {
  return new TextEncoder().encode(text).byteLength;
}

async function readErrorMessageFromResponse(res: Response, fallback: string): Promise<string> {
  try {
    const data = (await res.json()) as { error?: string };
    if (data && typeof data.error === 'string' && data.error.trim()) {
      return data.error.trim();
    }
  } catch {
    // Non-JSON proxy error page (e.g. nginx/Cloud Run HTML 413)
  }
  return fallback;
}

async function pushCustomGameChunkedToServer(record: CustomGameRecord): Promise<boolean> {
  const { bundleHtml, ...meta } = record;
  const html = typeof bundleHtml === 'string' ? bundleHtml : '';
  const sliceLen = Math.max(FILE_SLICE_MAX_CHARS, Math.ceil((html.length || 1) / 480));
  const parts: string[] = [];
  for (let offset = 0; offset < html.length; offset += sliceLen) {
    parts.push(html.slice(offset, offset + sliceLen));
  }

  const initRes = await fetch(`/api/custom-games/${encodeURIComponent(record.id)}/save-init`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-Requested-With': 'wordfun-launcher',
    },
    body: JSON.stringify({
      meta,
      totalParts: parts.length,
    }),
  });
  if (!initRes.ok) return false;
  const initData = (await initRes.json().catch(() => ({}))) as { sessionId?: string };
  if (!initData.sessionId) return false;

  for (let i = 0; i < parts.length; i++) {
    const chunkRes = await fetch(`/api/custom-games/${encodeURIComponent(record.id)}/save-chunk`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Requested-With': 'wordfun-launcher',
      },
      body: JSON.stringify({
        sessionId: initData.sessionId,
        partIndex: i,
        data: parts[i],
      }),
    });
    if (!chunkRes.ok) return false;
  }

  const finishRes = await fetch(`/api/custom-games/${encodeURIComponent(record.id)}/save-finish`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-Requested-With': 'wordfun-launcher',
    },
    body: JSON.stringify({ sessionId: initData.sessionId }),
  });
  return finishRes.ok;
}

export async function pushCustomGameToServer(record: CustomGameRecord): Promise<boolean> {
  if (typeof navigator !== 'undefined' && navigator.onLine === false) return false;
  try {
    const serialized = JSON.stringify(record);
    if (utf8ByteLength(serialized) > CHUNKED_UPLOAD_THRESHOLD_BYTES) {
      return await pushCustomGameChunkedToServer(record);
    }
    const res = await fetch(`/api/custom-games/${encodeURIComponent(record.id)}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'X-Requested-With': 'wordfun-launcher',
      },
      body: serialized,
    });
    if (res.status === 413) {
      return await pushCustomGameChunkedToServer(record);
    }
    return res.ok;
  } catch {
    return false;
  }
}

function isValidCustomGameBundleHtml(htmlText: string): boolean {
  if (!htmlText || htmlText.length === 0) return false;
  const head = htmlText.slice(0, 1600);
  if (!/<(?:!doctype|html|script|head|body)/i.test(head)) return false;
  // Reject launcher SPA fallback HTML (e.g. GitHub Pages 404 -> index.html)
  if (
    /<title>\s*Connect the Dots Word Game\s*[—-]\s*Word Fun!\s*<\/title>/i.test(head) ||
    head.includes('/src/main.tsx')
  ) {
    return false;
  }
  return true;
}

export async function fetchAndCacheCustomGameBundle(id: string): Promise<string | null> {
  if (!isCustomGameId(id)) return null;
  const local = await loadCustomGameBundleLocal(id);
  if (local) return local;
  if (typeof navigator !== 'undefined' && navigator.onLine === false) return null;

  let bundleHtml: string | null = null;
  try {
    const res = await fetch(`/api/custom-games/${encodeURIComponent(id)}/bundle`);
    const contentType = res.headers.get('content-type') || '';
    if (res.ok && contentType.includes('json')) {
      const data = (await res.json()) as { bundleHtml?: string };
      if (typeof data.bundleHtml === 'string' && data.bundleHtml.length > 0) {
        bundleHtml = data.bundleHtml;
      }
    }
  } catch {
    // Fall through to static bundled HTML fallback
  }

  if (!bundleHtml) {
    for (const candidate of getAppAssetUrlCandidates(
      `bundled-games/${encodeURIComponent(id)}.html`
    )) {
      try {
        const staticRes = await fetch(candidate);
        if (!staticRes.ok) continue;
        const htmlText = await staticRes.text();
        if (isValidCustomGameBundleHtml(htmlText)) {
          bundleHtml = htmlText;
          break;
        }
      } catch {
        // Try next URL candidate
      }
    }
  }

  if (!bundleHtml) {
    try {
      const ghCfg = await discoverPublicGitHubConfig();
      if (ghCfg.repo) {
        const rawUrl = `https://raw.githubusercontent.com/${ghCfg.repo}/${encodeURIComponent(
          ghCfg.branch || 'main'
        )}/public/bundled-games/${encodeURIComponent(id)}.html`;
        const ghRes = await fetch(rawUrl);
        if (ghRes.ok) {
          const htmlText = await ghRes.text();
          if (isValidCustomGameBundleHtml(htmlText)) {
            bundleHtml = htmlText;
          }
        }
      }
    } catch {
      // Ignore raw GitHub fallback error
    }
  }

  if (bundleHtml) {
    const metas = await loadCustomGamesMetaLocal();
    const meta = metas.find(m => m.id === id);
    if (meta) {
      await saveCustomGameLocal({ ...meta, bundleHtml }).catch(() => {});
    }
    return bundleHtml;
  }
  return null;
}

export async function deleteCustomGameOnServer(id: string): Promise<void> {
  if (typeof navigator !== 'undefined' && navigator.onLine === false) return;
  try {
    await fetch(`/api/custom-games/${encodeURIComponent(id)}`, {
      method: 'DELETE',
      headers: { 'X-Requested-With': 'wordfun-launcher' },
    });
  } catch {
    // Ignore offline delete error
  }
}

// ============================================================================
// Per-Game Isolated localStorage Persistence (for sandboxed iframes)
// ============================================================================

export function loadCustomGameSaveData(gameId: string): Record<string, string> {
  if (!isCustomGameId(gameId)) return {};
  try {
    const raw = localStorage.getItem(`${GAME_SAVE_PREFIX}${gameId}`);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return {};
    const out: Record<string, string> = {};
    for (const [k, v] of Object.entries(parsed)) {
      if (typeof k === 'string' && typeof v === 'string') out[k] = v;
    }
    return out;
  } catch {
    return {};
  }
}

export function persistCustomGameSaveData(
  gameId: string,
  data: Record<string, string>,
  updatedAtIso?: string
): boolean {
  if (!isCustomGameId(gameId)) return false;
  try {
    const serialized = JSON.stringify(data);
    if (serialized.length > MAX_GAME_SAVE_BYTES) return false;
    localStorage.setItem(`${GAME_SAVE_PREFIX}${gameId}`, serialized);
    setCustomGameSaveUpdatedAt(gameId, updatedAtIso || new Date().toISOString());
    return true;
  } catch {
    return false;
  }
}

export function clearCustomGameSaveData(gameId: string): void {
  if (!isCustomGameId(gameId)) return;
  try {
    localStorage.removeItem(`${GAME_SAVE_PREFIX}${gameId}`);
    clearCustomGameSaveUpdatedAt(gameId);
  } catch {
    // Ignore
  }
}

function pickNewerIso(a?: string | null, b?: string | null): string {
  const aMs = a ? Date.parse(a) : NaN;
  const bMs = b ? Date.parse(b) : NaN;
  if (Number.isFinite(aMs) && Number.isFinite(bMs)) {
    return aMs >= bMs ? (a as string) : (b as string);
  }
  if (Number.isFinite(aMs)) return a as string;
  if (Number.isFinite(bMs)) return b as string;
  return new Date().toISOString();
}

export function loadAllCustomGameSaves(
  catalog: CustomGameMeta[] = [],
  remoteSaves: Record<string, CustomGameSavedSetup> = {},
  deletedGameIds?: ReadonlySet<string>
): Record<string, CustomGameSavedSetup> {
  const merged: Record<string, CustomGameSavedSetup> = {};
  const metaById = new Map<string, CustomGameMeta>();
  for (const g of catalog) {
    if (g && isCustomGameId(g.id)) {
      metaById.set(g.id, g);
    }
  }

  for (const [id, entry] of Object.entries(remoteSaves)) {
    if (!isCustomGameId(id) || deletedGameIds?.has(id) || !entry) continue;
    const { cleaned } = sanitizeCustomGameStorage(entry.storage || {});
    if (Object.keys(cleaned).length === 0 && !entry.relaxedOnlineSandbox) continue;
    const meta = metaById.get(id);
    merged[id] = {
      gameId: id,
      ...(meta?.title || entry.gameTitle ? { gameTitle: meta?.title || entry.gameTitle } : {}),
      updatedAt: entry.updatedAt || meta?.updatedAt || new Date().toISOString(),
      ...(typeof meta?.relaxedOnlineSandbox === 'boolean'
        ? { relaxedOnlineSandbox: meta.relaxedOnlineSandbox }
        : typeof entry.relaxedOnlineSandbox === 'boolean'
          ? { relaxedOnlineSandbox: entry.relaxedOnlineSandbox }
          : {}),
      storage: cleaned,
    };
  }

  if (typeof window !== 'undefined') {
    try {
      for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        if (!key || !key.startsWith(GAME_SAVE_PREFIX)) continue;
        const id = key.slice(GAME_SAVE_PREFIX.length);
        if (!isCustomGameId(id) || deletedGameIds?.has(id)) continue;
        const localData = loadCustomGameSaveData(id);
        const { cleaned } = sanitizeCustomGameStorage(localData);
        const meta = metaById.get(id);
        const localSavedAt = getCustomGameSaveUpdatedAt(id) || getCustomGameSaveDirtyAt(id);
        const existingRemote = merged[id];
        if (Object.keys(cleaned).length > 0 || meta?.relaxedOnlineSandbox) {
          const remoteMs = existingRemote?.updatedAt ? Date.parse(existingRemote.updatedAt) : NaN;
          const localMs = localSavedAt ? Date.parse(localSavedAt) : NaN;
          // If in-memory remoteSaves entry already holds a strictly newer save (e.g. localStorage write
          // hit quota or lagged), keep the newer storage rather than rolling back to stale localStorage.
          const keepRemoteStorage =
            existingRemote &&
            Object.keys(existingRemote.storage || {}).length > 0 &&
            Number.isFinite(remoteMs) &&
            (!Number.isFinite(localMs) || remoteMs > localMs);

          merged[id] = {
            gameId: id,
            ...(meta?.title || existingRemote?.gameTitle
              ? { gameTitle: meta?.title || existingRemote?.gameTitle }
              : {}),
            updatedAt: pickNewerIso(localSavedAt, existingRemote?.updatedAt || meta?.updatedAt),
            ...(typeof meta?.relaxedOnlineSandbox === 'boolean'
              ? { relaxedOnlineSandbox: meta.relaxedOnlineSandbox }
              : typeof existingRemote?.relaxedOnlineSandbox === 'boolean'
                ? { relaxedOnlineSandbox: existingRemote.relaxedOnlineSandbox }
                : {}),
            storage: keepRemoteStorage ? existingRemote.storage : cleaned,
          };
        }
      }
    } catch {
      // Ignore storage enumeration errors
    }
  }

  // Also include catalog entries with relaxedOnlineSandbox even if localStorage map is empty
  for (const meta of catalog) {
    if (!meta || !isCustomGameId(meta.id) || deletedGameIds?.has(meta.id)) continue;
    if (meta.relaxedOnlineSandbox && !merged[meta.id]) {
      merged[meta.id] = {
        gameId: meta.id,
        gameTitle: meta.title,
        updatedAt: meta.updatedAt || new Date().toISOString(),
        relaxedOnlineSandbox: true,
        storage: {},
      };
    }
  }

  return merged;
}

export function applyParsedCustomGameSaves(
  gameSaves: Record<string, CustomGameSavedSetup> | undefined,
  targetGameId?: string,
  forceOverwrite = true
): string[] {
  if (!gameSaves || typeof window === 'undefined') return [];
  const appliedIds: string[] = [];
  for (const [id, entry] of Object.entries(gameSaves)) {
    if (!isCustomGameId(id) || !entry) continue;
    if (targetGameId && id !== targetGameId) continue;

    if (!forceOverwrite) {
      const dirtyAt = getCustomGameSaveDirtyAt(id);
      const savedAt = getCustomGameSaveUpdatedAt(id);
      const localStamp = pickNewerIso(dirtyAt, savedAt);
      const hasLocalData = Object.keys(loadCustomGameSaveData(id)).length > 0;
      if (dirtyAt || (hasLocalData && savedAt)) {
        const localMs = Date.parse(localStamp);
        const remoteMs = entry.updatedAt ? Date.parse(entry.updatedAt) : NaN;
        if (!Number.isFinite(remoteMs) || (Number.isFinite(localMs) && localMs > remoteMs)) {
          continue;
        }
        if (dirtyAt && Number.isFinite(remoteMs) && Date.parse(dirtyAt) >= remoteMs) {
          continue;
        }
      }
    }

    const { cleaned } = sanitizeCustomGameStorage(entry.storage || {});
    if (Object.keys(cleaned).length > 0) {
      persistCustomGameSaveData(id, cleaned, entry.updatedAt);
    } else {
      clearCustomGameSaveData(id);
    }
    clearCustomGameSaveDirty(id);
    appliedIds.push(id);
  }
  return appliedIds;
}

export function findMatchingGameSaveSetup(
  gameSaves: Record<string, CustomGameSavedSetup> | undefined,
  gameId: string,
  gameTitle?: string
): CustomGameSavedSetup | null {
  if (!gameSaves) return null;
  if (isCustomGameId(gameId) && gameSaves[gameId]) {
    return gameSaves[gameId];
  }
  const cleanTitle = (gameTitle || '').trim().toLowerCase();
  if (!cleanTitle) return null;
  const entries = Object.values(gameSaves).filter((e): e is CustomGameSavedSetup => Boolean(e));
  const titleMatches = entries.filter(
    entry => (entry.gameTitle || '').trim().toLowerCase() === cleanTitle
  );
  if (titleMatches.length === 1) return titleMatches[0];
  if (titleMatches.length > 1) {
    return [...titleMatches].sort((a, b) => (Date.parse(b.updatedAt) || 0) - (Date.parse(a.updatedAt) || 0))[0];
  }

  const normalizeTitle = (s: string) =>
    s.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
  const normTarget = normalizeTitle(cleanTitle);
  if (!normTarget) return null;
  const fuzzyMatches = entries.filter(
    entry => normalizeTitle(entry.gameTitle || '') === normTarget
  );
  if (fuzzyMatches.length >= 1) {
    return [...fuzzyMatches].sort((a, b) => (Date.parse(b.updatedAt) || 0) - (Date.parse(a.updatedAt) || 0))[0];
  }

  // Fallback for renamed/reinstalled games whose subtitle changed (e.g. "Word Genius — Interactive..." -> "Word Genius")
  const stripSubtitle = (s: string) =>
    normalizeTitle(s.split(/[—–:\-(]/)[0] || s);
  const baseTarget = stripSubtitle(cleanTitle);
  if (baseTarget.length >= 4) {
    const baseMatches = entries.filter(entry => {
      const candidateBase = stripSubtitle(entry.gameTitle || '');
      return candidateBase && candidateBase === baseTarget;
    });
    if (baseMatches.length >= 1) {
      return [...baseMatches].sort((a, b) => (Date.parse(b.updatedAt) || 0) - (Date.parse(a.updatedAt) || 0))[0];
    }
  }
  return null;
}

// ============================================================================
// Online URL & Embed Snippet Validation + Smart Platform Normalization
// ============================================================================

export interface ParsedOnlineUrlResult {
  valid: boolean;
  url?: string;
  originalUrl?: string;
  detectedPlatform?: string;
  transformedNote?: string;
  mixedContentWarning?: boolean;
  error?: string;
}

export function parseAndValidateOnlineGameInput(rawInput: string): ParsedOnlineUrlResult {
  const trimmed = rawInput.trim();
  if (!trimmed) {
    return { valid: false, error: 'Please enter a game URL or paste an iframe embed snippet.' };
  }

  let candidate = trimmed;

  // Support pasting full <iframe src="..."></iframe> embed snippets from Scratch, itch.io, Wordwall, CodePen, etc.
  if (/<iframe\b/i.test(trimmed)) {
    try {
      const parser = new DOMParser();
      const doc = parser.parseFromString(trimmed, 'text/html');
      const iframe = doc.querySelector('iframe');
      const srcAttr = iframe?.getAttribute('src')?.trim();
      if (!srcAttr) {
        return { valid: false, error: 'The pasted iframe snippet does not contain a src URL.' };
      }
      candidate = srcAttr;
    } catch {
      return { valid: false, error: 'Could not read the URL from the pasted iframe snippet.' };
    }
  }

  // Handle protocol-relative URLs safely by upgrading to https:
  if (candidate.startsWith('//')) {
    candidate = `https:${candidate}`;
  } else if (!/^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(candidate)) {
    // Allow users to type `example.com/game` or `localhost:5173` directly
    if (/^(localhost|127\.0\.0\.1)(:\d+)?(\/|$)/i.test(candidate)) {
      candidate = `http://${candidate}`;
    } else if (/^[a-z0-9.-]+\.[a-z]{2,}(:\d+)?(\/|$)/i.test(candidate)) {
      candidate = `https://${candidate}`;
    }
  }

  let parsed: URL;
  try {
    parsed = new URL(candidate);
  } catch {
    return { valid: false, error: 'Please enter a valid web address starting with https:// or http://.' };
  }

  if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
    return {
      valid: false,
      error: `Blocked unsafe protocol "${parsed.protocol}". Only https:// and http:// game links are allowed.`,
    };
  }

  if (!parsed.hostname) {
    return { valid: false, error: 'The URL must include a valid domain name.' };
  }

  const originalUrl = parsed.toString();
  let finalUrl = originalUrl;
  let detectedPlatform: string | undefined;
  let transformedNote: string | undefined;

  const host = parsed.hostname.toLowerCase();

  // Smart embed conversions for popular game & educational platforms
  if (host === 'scratch.mit.edu' || host === 'www.scratch.mit.edu') {
    const m = parsed.pathname.match(/^\/projects\/(\d+)\/?$/);
    if (m) {
      finalUrl = `https://scratch.mit.edu/projects/${m[1]}/embed`;
      detectedPlatform = 'Scratch';
      transformedNote = 'Auto-converted to Scratch embed view for full-screen play.';
    } else if (/^\/projects\/\d+\/embed\/?/.test(parsed.pathname)) {
      detectedPlatform = 'Scratch';
    }
  } else if (host === 'codepen.io' || host === 'www.codepen.io') {
    const m = parsed.pathname.match(/^\/([^/]+)\/(?:pen|full)\/([^/]+)\/?$/);
    if (m) {
      finalUrl = `https://codepen.io/${m[1]}/embed/${m[2]}?default-tab=result`;
      detectedPlatform = 'CodePen';
      transformedNote = 'Auto-converted to CodePen live result embed.';
    }
  } else if (host === 'github.com' || host === 'www.github.com') {
    const m = parsed.pathname.match(/^\/([A-Za-z0-9_.-]+)\/([A-Za-z0-9_.-]+)\/?$/);
    if (m) {
      finalUrl = `https://${m[1]}.github.io/${m[2]}/`;
      detectedPlatform = 'GitHub Pages';
      transformedNote =
        'GitHub repo pages block embedding; converted to its GitHub Pages URL (or download the repo as .zip and import in the React/Vite tab for offline play).';
    }
  } else if (host.endsWith('.itch.io') || host === 'itch.io' || host === 'v6p9d9t4.ssl.hwcdn.net' || host === 'html-classic.itch.zone') {
    detectedPlatform = 'itch.io';
  } else if (host.endsWith('.github.io')) {
    detectedPlatform = 'GitHub Pages';
  } else if (host.endsWith('.vercel.app')) {
    detectedPlatform = 'Vercel';
  } else if (host.endsWith('.netlify.app')) {
    detectedPlatform = 'Netlify';
  } else if (host.endsWith('.run.app')) {
    detectedPlatform = 'Cloud Run / Web App';
  } else if (host === 'wordwall.net' || host === 'www.wordwall.net') {
    detectedPlatform = 'Wordwall';
  } else if (host === 'localhost' || host === '127.0.0.1') {
    detectedPlatform = 'Local Dev Server';
  }

  const pageIsHttps =
    typeof window !== 'undefined' && window.location.protocol === 'https:';
  const mixedContentWarning =
    pageIsHttps &&
    finalUrl.startsWith('http://') &&
    host !== 'localhost' &&
    host !== '127.0.0.1';

  return {
    valid: true,
    url: finalUrl,
    originalUrl,
    detectedPlatform,
    transformedNote,
    mixedContentWarning,
  };
}

// ============================================================================
// Safe Cover Image Rasterization (Blocks SVG script vectors & shrinks size)
// ============================================================================

export async function rasterizeCoverImageFile(file: File): Promise<string> {
  if (!file.type.startsWith('image/')) {
    throw new Error('Please choose an image file (PNG, JPG, WebP, or GIF).');
  }
  if (file.size > 12 * 1024 * 1024) {
    throw new Error('Cover image must be under 12 MB.');
  }

  const objectUrl = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error('Could not decode cover image.'));
      el.src = objectUrl;
    });

    const maxW = 800;
    const maxH = 500;
    const ratio = Math.min(1, maxW / (img.naturalWidth || 1), maxH / (img.naturalHeight || 1));
    const targetW = Math.max(1, Math.round((img.naturalWidth || maxW) * ratio));
    const targetH = Math.max(1, Math.round((img.naturalHeight || maxH) * ratio));

    const canvas = document.createElement('canvas');
    canvas.width = targetW;
    canvas.height = targetH;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Canvas unavailable for cover image processing.');
    ctx.drawImage(img, 0, 0, targetW, targetH);

    // Prefer compressed WebP with JPEG fallback
    const webp = canvas.toDataURL('image/webp', 0.84);
    if (webp.startsWith('data:image/webp;base64,') && webp.length < 480_000) {
      return webp;
    }
    return canvas.toDataURL('image/jpeg', 0.82);
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

// ============================================================================
// File / Folder / ZIP Ingestion (Auto-skips node_modules, .git, __MACOSX)
// ============================================================================

function arrayBufferToBase64(buffer: ArrayBuffer): string {
  const bytes = new Uint8Array(buffer);
  const chunkSize = 0x8000;
  let binary = '';
  for (let i = 0; i < bytes.length; i += chunkSize) {
    const slice = bytes.subarray(i, i + chunkSize);
    binary += String.fromCharCode(...slice);
  }
  return btoa(binary);
}

function utf8ToBase64(str: string): string {
  const bytes = new TextEncoder().encode(str);
  return arrayBufferToBase64(bytes.buffer as ArrayBuffer);
}

export interface IngestFilesResult {
  files: UploadedGameFile[];
  skippedCount: number;
  hasDistFolder: boolean;
  hasViteSource: boolean;
  hasHtmlEntry: boolean;
  suggestedTitle?: string;
  suggestedDescription?: string;
  totalBytes: number;
}

export async function ingestSelectedFiles(
  rawFiles: FileList | File[]
): Promise<IngestFilesResult> {
  const inputList = Array.from(rawFiles);
  if (inputList.length === 0) {
    throw new Error('No files selected.');
  }

  const collected: UploadedGameFile[] = [];
  const seen = new Set<string>();
  let skippedCount = 0;
  let totalBytes = 0;

  const pushFile = (rawPath: string, data: string, encoding: 'utf8' | 'base64', size: number) => {
    if (shouldSkipProjectPath(rawPath)) {
      skippedCount++;
      return;
    }
    const safePath = sanitizeRelativeGamePath(rawPath);
    if (!safePath) {
      skippedCount++;
      return;
    }
    if (seen.has(safePath)) return;
    if (size > MAX_SINGLE_UPLOAD_BYTES) {
      throw new Error(`File "${safePath}" is too large (${formatBytes(size)}). Max per file is 18 MB.`);
    }
    totalBytes += size;
    if (totalBytes > MAX_UPLOAD_TOTAL_BYTES) {
      throw new Error(
        `Project exceeds the 45 MB limit (${formatBytes(totalBytes)}). Make sure node_modules or huge videos are excluded.`
      );
    }
    if (collected.length >= MAX_UPLOAD_FILES) {
      throw new Error(`Too many files (max ${MAX_UPLOAD_FILES}). Exclude build caches or node_modules.`);
    }
    seen.add(safePath);
    collected.push({
      path: safePath,
      content: data,
      encoding,
      mimeType: guessMimeType(safePath),
      size,
    });
  };

  // Handle single or multiple .zip archive(s) transparently
  for (const file of inputList) {
    const isZip =
      file.name.toLowerCase().endsWith('.zip') ||
      file.type === 'application/zip' ||
      file.type === 'application/x-zip-compressed';

    if (isZip) {
      const zipBuf = await file.arrayBuffer();
      const zip = await JSZip.loadAsync(zipBuf);
      const entries = Object.values(zip.files);
      for (const entry of entries) {
        if (entry.dir) continue;
        if (shouldSkipProjectPath(entry.name)) {
          skippedCount++;
          continue;
        }
        const safePath = sanitizeRelativeGamePath(entry.name);
        if (!safePath) {
          skippedCount++;
          continue;
        }
        const buf = await entry.async('arraybuffer');
        if (isTextFilePath(safePath)) {
          const text = new TextDecoder('utf-8', { fatal: false }).decode(buf);
          pushFile(safePath, text, 'utf8', buf.byteLength);
        } else {
          pushFile(safePath, arrayBufferToBase64(buf), 'base64', buf.byteLength);
        }
      }
    } else {
      const rel = (file as File & { webkitRelativePath?: string }).webkitRelativePath || file.name;
      if (shouldSkipProjectPath(rel)) {
        skippedCount++;
        continue;
      }
      if (isTextFilePath(rel)) {
        const text = await file.text();
        pushFile(rel, text, 'utf8', file.size);
      } else {
        const buf = await file.arrayBuffer();
        pushFile(rel, arrayBufferToBase64(buf), 'base64', buf.byteLength);
      }
    }
  }

  if (collected.length === 0) {
    throw new Error('No playable files found after filtering node_modules and hidden system files.');
  }

  const normalized = stripCommonRootFolder(collected);
  const paths = normalized.map(f => f.path);

  const hasDistFolder = paths.some(p => p.toLowerCase() === 'dist/index.html');
  const hasViteSource = paths.some(p => {
    if (p.startsWith('dist/')) return false;
    const ext = getFileExtension(p);
    if (ext !== 'ts' && ext !== 'tsx' && ext !== 'jsx') return false;
    const low = p.toLowerCase();
    return (
      !low.endsWith('.d.ts') &&
      low !== 'vite.config.ts' &&
      low !== 'tailwind.config.ts' &&
      low !== 'postcss.config.ts' &&
      low !== 'eslint.config.ts'
    );
  });
  const hasHtmlEntry = paths.some(p => /\.(html?)$/i.test(p));

  // Auto-detect title & description from index.html or package.json or filename
  let suggestedTitle: string | undefined;
  let suggestedDescription: string | undefined;

  const idxFile = normalized.find(
    f => f.path.toLowerCase() === 'index.html' || f.path.toLowerCase() === 'index.htm'
  ) || normalized.find(f => /\.html?$/i.test(f.path));

  if (idxFile && idxFile.encoding === 'utf8') {
    const m = idxFile.content.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
    const t = m?.[1]?.replace(/\s+/g, ' ').trim();
    if (t && !/^vite\s*\+\s*react/i.test(t) && t.toLowerCase() !== 'document') {
      suggestedTitle = t.slice(0, 100);
    }
  }

  const pkgFile = normalized.find(f => f.path === 'package.json');
  if (pkgFile && pkgFile.encoding === 'utf8') {
    try {
      const pkg = JSON.parse(pkgFile.content) as { name?: string; description?: string };
      if (!suggestedTitle && typeof pkg.name === 'string') {
        const clean = pkg.name.replace(/^@[^/]+\//, '').trim();
        if (clean && !['vite-project', 'react-example', 'app'].includes(clean)) {
          suggestedTitle = clean
            .split(/[-_]+/)
            .filter(Boolean)
            .map(w => w.charAt(0).toUpperCase() + w.slice(1))
            .join(' ')
            .slice(0, 100);
        }
      }
      if (typeof pkg.description === 'string' && pkg.description.trim()) {
        suggestedDescription = pkg.description.trim().slice(0, 260);
      }
    } catch {
      // Ignore malformed package.json
    }
  }

  if (!suggestedTitle) {
    const first = inputList[0];
    const rel = (first as File & { webkitRelativePath?: string }).webkitRelativePath;
    const rawName = rel && rel.includes('/') ? rel.split('/')[0] : first.name.replace(/\.[^.]+$/, '');
    const pretty = rawName
      .replace(/[-_]+/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
    if (pretty && pretty.toLowerCase() !== 'index' && pretty.toLowerCase() !== 'dist') {
      suggestedTitle = pretty
        .split(' ')
        .map(w => w.charAt(0).toUpperCase() + w.slice(1))
        .join(' ')
        .slice(0, 100);
    }
  }

  return {
    files: normalized,
    skippedCount,
    hasDistFolder,
    hasViteSource,
    hasHtmlEntry,
    suggestedTitle,
    suggestedDescription,
    totalBytes,
  };
}

// ============================================================================
// Client-Side Self-Contained HTML Packager (100% Offline, Instant!)
// ============================================================================

export interface PackagedGameResult {
  bundleHtml: string;
  detectedTitle?: string;
  detectedDescription?: string;
  fileCount: number;
  bundleSizeBytes: number;
  externalDependencies: string[];
  warnings: string[];
  compilerEngine: 'esbuild-server' | 'static-packager' | 'browser-sucrase';
  availability: CustomGameAvailability;
  entryUsed: string;
}

function fileToDataUri(file: UploadedGameFile): string {
  const b64 = file.encoding === 'base64' ? file.content : utf8ToBase64(file.content);
  return `data:${file.mimeType || guessMimeType(file.path)};base64,${b64}`;
}

export function packageHtmlGameInBrowser(
  files: UploadedGameFile[],
  fallbackTitle?: string
): PackagedGameResult {
  const warnings: string[] = [];
  const normalized = stripCommonRootFolder(files);
  const byPath = new Map<string, UploadedGameFile>();
  const byLower = new Map<string, UploadedGameFile>();
  for (const f of normalized) {
    byPath.set(f.path, f);
    byLower.set(f.path.toLowerCase(), f);
  }

  const entryFile =
    byLower.get('index.html') ||
    byLower.get('index.htm') ||
    normalized.find(f => /\.html?$/i.test(f.path));

  if (!entryFile) {
    throw new Error('No .html or .htm file found. Select an HTML game file, folder, or .zip.');
  }

  const lookupRef = (fromPath: string, rawRef: string): UploadedGameFile | null => {
    const clean = rawRef.trim().split('?')[0].split('#')[0];
    if (!clean || /^(?:[a-zA-Z][a-zA-Z0-9+.-]*:|\/\/|#)/.test(clean)) return null;
    const resolved = resolveVirtualPath(fromPath, clean);
    if (resolved) {
      const hit = byPath.get(resolved) || byLower.get(resolved.toLowerCase());
      if (hit) return hit;
    }
    const stripped = clean.replace(/^\.?\//, '');
    return byPath.get(stripped) || byLower.get(stripped.toLowerCase()) || null;
  };

  const rewriteCss = (css: string, cssPath: string): string =>
    css.replace(/url\(\s*(['"]?)([^'")]+)\1\s*\)/gi, (full, _q, rawUrl) => {
      const hit = lookupRef(cssPath, String(rawUrl || ''));
      return hit ? `url("${fileToDataUri(hit)}")` : full;
    });

  let html = entryFile.encoding === 'utf8' ? entryFile.content : atob(entryFile.content);
  const titleMatch = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
  const detectedTitle = titleMatch?.[1]?.replace(/\s+/g, ' ').trim() || fallbackTitle;
  const inlined = new Set<string>([entryFile.path]);

  // Remove modulepreload hints for local files
  html = html.replace(
    /<link\b[^>]*rel\s*=\s*["']modulepreload["'][^>]*href\s*=\s*["']([^"']+)["'][^>]*\/?>/gi,
    (full, href) => (lookupRef(entryFile.path, href) ? '' : full)
  );

  // Inline local CSS & favicon links
  html = html.replace(
    /<link\b([^>]*?)href\s*=\s*["']([^"']+)["']([^>]*?)\/?>/gi,
    (full, before, href, after) => {
      const attrs = `${before} ${after}`;
      const hit = lookupRef(entryFile.path, href);
      if (!hit) return full;
      if (/rel\s*=\s*["'][^"']*stylesheet[^"']*["']/i.test(attrs)) {
        inlined.add(hit.path);
        const cssRaw = hit.encoding === 'utf8' ? hit.content : atob(hit.content);
        return `<style data-inlined="${hit.path}">${escapeInlineStyle(rewriteCss(cssRaw, hit.path))}</style>`;
      }
      if (/rel\s*=\s*["'][^"']*icon[^"']*["']/i.test(attrs)) {
        return `<link${before}href="${fileToDataUri(hit)}"${after}>`;
      }
      return full;
    }
  );

  // Inline local <script src="...">
  html = html.replace(
    /<script\b([^>]*?)\bsrc\s*=\s*["']([^"']+)["']([^>]*?)>\s*<\/script>/gi,
    (full, before, src, after) => {
      const hit = lookupRef(entryFile.path, src);
      if (!hit) return full;
      inlined.add(hit.path);
      const attrs = `${before} ${after}`;
      const isModule = /\btype\s*=\s*["']module["']/i.test(attrs);
      const jsRaw = hit.encoding === 'utf8' ? hit.content : atob(hit.content);
      return isModule
        ? `<script type="module">${escapeInlineScript(jsRaw)}</script>`
        : `<script>${escapeInlineScript(jsRaw)}</script>`;
    }
  );

  // Inline static media tags
  html = html.replace(
    /<(img|audio|video|source)\b([^>]*?)\bsrc\s*=\s*["']([^"']+)["']([^>]*?)>/gi,
    (full, tag, before, src, after) => {
      const hit = lookupRef(entryFile.path, src);
      if (!hit) return full;
      return `<${tag}${before}src="${fileToDataUri(hit)}"${after}>`;
    }
  );

  // Bundle all remaining sibling assets into the offline VFS bridge
  const vfsAssets: Record<string, VfsAssetEntry> = {};
  for (const f of normalized) {
    if (inlined.has(f.path)) continue;
    if (f.path.endsWith('.map')) continue;
    vfsAssets[f.path] = {
      mime: f.mimeType || guessMimeType(f.path),
      b64: f.encoding === 'base64' ? f.content : utf8ToBase64(f.content),
    };
  }

  // Detect any external script/link URLs just to inform user gracefully
  const externalUrls: string[] = [];
  const extRe = /<(?:script|link)\b[^>]*(?:src|href)\s*=\s*["'](https?:\/\/[^"']+)["']/gi;
  let em: RegExpExecArray | null;
  while ((em = extRe.exec(html)) !== null) {
    try {
      const h = new URL(em[1]).hostname;
      if (!externalUrls.includes(h)) externalUrls.push(h);
    } catch {
      // ignore
    }
  }
  const hasExternalScripts = /<script\b[^>]*\bsrc\s*=\s*["']https?:\/\//i.test(html);
  if (hasExternalScripts) {
    warnings.push(
      `This HTML file references external CDN script(s) (${externalUrls.join(', ')}). Inline scripts will still work offline.`
    );
  }

  const finalHtml = injectRuntimeShimIntoHtml(html, vfsAssets);
  const sizeBytes = new TextEncoder().encode(finalHtml).byteLength;

  return {
    bundleHtml: finalHtml,
    detectedTitle,
    fileCount: normalized.length,
    bundleSizeBytes: sizeBytes,
    externalDependencies: hasExternalScripts ? externalUrls : [],
    warnings,
    compilerEngine: 'static-packager',
    availability: hasExternalScripts ? 'hybrid' : 'offline',
    entryUsed: entryFile.path,
  };
}

// ============================================================================
// Pure Browser Fallback Compiler for TypeScript/React/Vite (Sucrase + ESM)
// Used only when backend Node server is unreachable/static!
// ============================================================================

function compileViteInBrowserFallback(
  files: UploadedGameFile[],
  fallbackTitle?: string
): PackagedGameResult {
  const warnings: string[] = [
    'Server compiler was offline; compiled using the built-in browser TypeScript/JSX transpiler.',
  ];
  const normalized = stripCommonRootFolder(files);
  const byPath = new Map<string, UploadedGameFile>();
  for (const f of normalized) byPath.set(f.path, f);

  const cssBlocks: string[] = [];
  const vfsAssets: Record<string, VfsAssetEntry> = {};
  const moduleDataUrls: Record<string, string> = {};
  const externalSet = new Set<string>();

  for (const f of normalized) {
    if (f.path.startsWith('public/')) {
      const rel = f.path.slice('public/'.length);
      if (rel) {
        vfsAssets[rel] = {
          mime: f.mimeType || guessMimeType(rel),
          b64: f.encoding === 'base64' ? f.content : utf8ToBase64(f.content),
        };
      }
    } else if (f.path.endsWith('.css')) {
      const cleaned = f.content
        .replace(/@import\s+['"]tailwindcss(?:\/[^'"]*)?['"]\s*;/gi, '')
        .replace(/@tailwind\s+(?:base|components|utilities)\s*;/gi, '');
      cssBlocks.push(cleaned);
    }
  }

  const resolveLocal = (from: string, spec: string): string | null => {
    const clean = spec.split('?')[0];
    let target: string | null = null;
    if (clean.startsWith('@/')) {
      const sub = clean.slice(2);
      target = byPath.has(`src/${sub}`) ? `src/${sub}` : sub;
    } else if (clean.startsWith('./') || clean.startsWith('../') || clean.startsWith('/')) {
      target = resolveVirtualPath(from, clean);
    }
    if (!target) return null;
    const tries = [
      target,
      `${target}.tsx`,
      `${target}.ts`,
      `${target}.jsx`,
      `${target}.js`,
      `${target}/index.tsx`,
      `${target}/index.ts`,
      `${target}/index.jsx`,
      `${target}/index.js`,
    ];
    for (const t of tries) {
      if (byPath.has(t)) return t;
    }
    return null;
  };

  // Transpile all TS/TSX/JS/JSX files into virtual CJS-like modules
  const compiledModules: Record<string, string> = {};
  for (const f of normalized) {
    if (f.path.startsWith('dist/') || f.path.startsWith('public/')) continue;
    const ext = getFileExtension(f.path);
    if (['ts', 'tsx', 'js', 'jsx', 'mjs'].includes(ext) && !f.path.endsWith('.d.ts')) {
      const transforms: Array<'typescript' | 'jsx' | 'imports'> = ['imports'];
      if (ext === 'ts' || ext === 'tsx') transforms.push('typescript');
      if (ext === 'tsx' || ext === 'jsx' || ext === 'js') transforms.push('jsx');
      let out = sucraseTransform(f.content, {
        transforms,
        jsxRuntime: 'classic',
        production: true,
        filePath: f.path,
      }).code;
      // Auto-inject React import when JSX is used without importing React
      if (/React\.createElement/.test(out) && !/var React\b|const React\b|function React\b/.test(out)) {
        out = `var React = require("react");\n${out}`;
      }
      // Rewrite local requires and record external bare specifiers
      out = out.replace(/require\((['"])([^'"]+)\1\)/g, (_m, _q, spec: string) => {
        const hit = resolveLocal(f.path, spec);
        if (hit) return `require(${JSON.stringify(hit)})`;
        externalSet.add(spec);
        return `require(${JSON.stringify(spec)})`;
      });
      compiledModules[f.path] = out;
    } else if (ext === 'json' && f.path !== 'package.json' && !f.path.startsWith('tsconfig')) {
      compiledModules[f.path] = `module.exports = ${f.content};`;
    } else if (!['html', 'htm', 'css', 'md'].includes(ext)) {
      moduleDataUrls[f.path] = fileToDataUri(f);
    }
  }

  const entryRel =
    ['src/main.tsx', 'src/main.ts', 'src/main.jsx', 'src/index.tsx', 'main.tsx', 'index.tsx'].find(
      p => compiledModules[p]
    ) ||
    ['src/App.tsx', 'src/App.jsx', 'App.tsx', 'App.jsx'].find(p => compiledModules[p]) ||
    Object.keys(compiledModules).find(p => /\.(tsx|jsx)$/i.test(p)) ||
    Object.keys(compiledModules)[0];

  if (!entryRel) {
    throw new Error('Could not find a TypeScript/React entry file to transpile.');
  }

  const needsAutoMount = !/main\.|index\./i.test(entryRel);
  const title = fallbackTitle || 'Custom React Game';

  const moduleEntriesCode = Object.entries(compiledModules)
    .map(
      ([k, code]) =>
        `${JSON.stringify(k)}: function(require, module, exports) {\n${code}\n}`
    )
    .join(',\n');

  const assetEntriesCode = Object.entries(moduleDataUrls)
    .map(([k, uri]) => `${JSON.stringify(k)}: ${JSON.stringify(uri)}`)
    .join(',\n');

  const extraExternals = [...externalSet].filter(
    s => !['react', 'react-dom', 'react-dom/client', 'lucide-react', 'canvas-confetti'].includes(s) && !s.endsWith('.css')
  );

  const bootScript = `
import React from 'https://esm.sh/react@19.0.1';
import ReactDOM from 'https://esm.sh/react-dom@19.0.1';
import { createRoot } from 'https://esm.sh/react-dom@19.0.1/client';
${externalSet.has('lucide-react') ? "import * as LucideReact from 'https://esm.sh/lucide-react@0.546.0?external=react';" : ''}
${externalSet.has('canvas-confetti') ? "import confetti from 'https://esm.sh/canvas-confetti@1.9.4';" : ''}

const __externals = {
  'react': Object.assign({}, React, { default: React }),
  'react-dom': Object.assign({}, ReactDOM, { default: ReactDOM }),
  'react-dom/client': { createRoot, default: { createRoot } },
  ${externalSet.has('lucide-react') ? "'lucide-react': LucideReact," : ''}
  ${externalSet.has('canvas-confetti') ? "'canvas-confetti': { default: confetti }," : ''}
};
const __assets = { ${assetEntriesCode} };
const __modules = { ${moduleEntriesCode} };
const __cache = {};
function __require(id) {
  if (id.endsWith('.css')) return {};
  if (__externals[id]) return __externals[id];
  if (__assets[id]) return { default: __assets[id] };
  if (__cache[id]) return __cache[id].exports;
  const fn = __modules[id];
  if (!fn) throw new Error('Module not available in offline browser fallback: ' + id);
  const mod = { exports: {} };
  __cache[id] = mod;
  fn(__require, mod, mod.exports);
  return mod.exports;
}
const __entry = __require(${JSON.stringify(entryRel)});
${
  needsAutoMount
    ? `const __Comp = __entry.default || __entry.App || __entry.Game || Object.values(__entry).find(v => typeof v === 'function');
if (__Comp) {
  createRoot(document.getElementById('root')).render(React.createElement(__Comp));
}`
    : ''
}
`;

  const html = `<!doctype html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${title.replace(/[<>&]/g, '')}</title>
  <script src="https://cdn.tailwindcss.com"></script>
  <style>${escapeInlineStyle(cssBlocks.join('\n'))}</style>
</head>
<body class="m-0 p-0">
  <div id="root"></div>
  <script type="module">${escapeInlineScript(bootScript)}</script>
</body>
</html>`;

  const finalHtml = injectRuntimeShimIntoHtml(html, vfsAssets);
  return {
    bundleHtml: finalHtml,
    detectedTitle: fallbackTitle,
    fileCount: normalized.length,
    bundleSizeBytes: new TextEncoder().encode(finalHtml).byteLength,
    externalDependencies: ['react', 'react-dom', ...extraExternals],
    warnings,
    compilerEngine: 'browser-sucrase',
    availability: 'hybrid',
    entryUsed: entryRel,
  };
}

interface UploadCompileFile {
  path: string;
  content: string;
  encoding: 'utf8' | 'base64';
  mimeType?: string;
}

function prepareFilesForServerCompile(
  files: UploadedGameFile[],
  preferPrebuiltDist?: boolean
): UploadCompileFile[] {
  const withoutMaps = files.filter(f => getFileExtension(f.path) !== 'map');
  const pool = withoutMaps.length > 0 ? withoutMaps : files;

  const hasDistIndex = pool.some(f => f.path.toLowerCase() === 'dist/index.html');
  const hasTsOrJsxSource = pool.some(f => {
    const lower = f.path.toLowerCase();
    if (lower.startsWith('dist/')) return false;
    if (!/\.(tsx?|jsx)$/i.test(lower)) return false;
    return (
      !lower.endsWith('.d.ts') &&
      !/^(?:vite|vitest|tailwind|postcss|eslint)\.config\./i.test(lower)
    );
  });

  let filtered = pool;
  if (preferPrebuiltDist && hasDistIndex) {
    const distOnly = pool.filter(f => {
      const lower = f.path.toLowerCase();
      return lower.startsWith('dist/') || lower === 'package.json';
    });
    if (distOnly.length > 0) filtered = distOnly;
  } else if (!preferPrebuiltDist && hasTsOrJsxSource) {
    const srcOnly = pool.filter(f => !f.path.toLowerCase().startsWith('dist/'));
    if (srcOnly.length > 0) filtered = srcOnly;
  }

  return filtered.map(f => ({
    path: f.path,
    content: f.content,
    encoding: f.encoding,
    mimeType: f.mimeType,
  }));
}

async function compileViteViaChunkedUpload(options: {
  files: UploadCompileFile[];
  preferPrebuiltDist: boolean;
  fallbackTitle?: string;
}): Promise<PackagedGameResult> {
  const { files, preferPrebuiltDist, fallbackTitle } = options;

  const initRes = await fetch('/api/custom-games/compile-vite/init', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-Requested-With': 'wordfun-launcher',
    },
    body: JSON.stringify({
      preferPrebuiltDist,
      fallbackTitle,
    }),
  });
  if (!initRes.ok) {
    const msg = await readErrorMessageFromResponse(
      initRes,
      `Failed to initialize project upload (${initRes.status}).`
    );
    throw new Error(msg);
  }
  const initData = (await initRes.json()) as { sessionId?: string };
  if (!initData?.sessionId) {
    throw new Error('Server did not return a valid compile upload session.');
  }
  const sessionId = initData.sessionId;

  interface UploadSliceItem {
    fileIndex: number;
    path: string;
    encoding: 'utf8' | 'base64';
    mimeType?: string;
    partIndex: number;
    totalParts: number;
    data: string;
  }

  const allSlices: UploadSliceItem[] = [];
  for (let fileIndex = 0; fileIndex < files.length; fileIndex++) {
    const f = files[fileIndex];
    const sliceLen = Math.max(FILE_SLICE_MAX_CHARS, Math.ceil((f.content.length || 1) / 480));
    const totalParts = Math.max(1, Math.ceil(f.content.length / sliceLen));
    for (let partIndex = 0; partIndex < totalParts; partIndex++) {
      const start = partIndex * sliceLen;
      const data = f.content.slice(start, start + sliceLen);
      allSlices.push({
        fileIndex,
        path: f.path,
        encoding: f.encoding,
        ...(partIndex === 0 && f.mimeType ? { mimeType: f.mimeType } : {}),
        partIndex,
        totalParts,
        data,
      });
    }
  }

  let currentBatch: UploadSliceItem[] = [];
  let currentBatchBytes = 0;

  const flushBatch = async () => {
    if (currentBatch.length === 0) return;
    const chunkRes = await fetch('/api/custom-games/compile-vite/chunk', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Requested-With': 'wordfun-launcher',
      },
      body: JSON.stringify({
        sessionId,
        slices: currentBatch,
      }),
    });
    if (!chunkRes.ok) {
      const msg = await readErrorMessageFromResponse(
        chunkRes,
        chunkRes.status === 413
          ? 'A file chunk exceeded the upload size limit.'
          : `Failed to upload project chunk (${chunkRes.status}).`
      );
      throw new Error(msg);
    }
    currentBatch = [];
    currentBatchBytes = 0;
  };

  for (const slice of allSlices) {
    const sliceJsonBytes = utf8ByteLength(JSON.stringify(slice));
    if (currentBatch.length > 0 && currentBatchBytes + sliceJsonBytes > CHUNK_BATCH_MAX_BYTES) {
      await flushBatch();
    }
    currentBatch.push(slice);
    currentBatchBytes += sliceJsonBytes;
    if (currentBatchBytes >= CHUNK_BATCH_MAX_BYTES) {
      await flushBatch();
    }
  }
  await flushBatch();

  const finishRes = await fetch('/api/custom-games/compile-vite/finish', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-Requested-With': 'wordfun-launcher',
    },
    body: JSON.stringify({ sessionId }),
  });

  if (finishRes.ok) {
    const data = (await finishRes.json()) as PackagedGameResult;
    if (data && typeof data.bundleHtml === 'string' && data.bundleHtml.length > 0) {
      return data;
    }
    throw new Error('Server returned an empty game bundle.');
  }

  const finishErr = await readErrorMessageFromResponse(
    finishRes,
    finishRes.status === 413
      ? 'Compiled project exceeds server payload limit.'
      : `Build error (${finishRes.status}).`
  );
  throw new Error(finishErr);
}

/**
 * Compile a TypeScript + React + Vite project (or multi-file HTML with ES modules)
 * into a standalone 100% offline HTML bundle using the backend esbuild+Tailwind compiler,
 * falling back smoothly to client-side packaging/transpilation when offline.
 */
export async function buildGameBundle(options: {
  sourceType: 'html_offline' | 'vite_react_offline';
  files: UploadedGameFile[];
  preferPrebuiltDist?: boolean;
  fallbackTitle?: string;
}): Promise<PackagedGameResult> {
  const { sourceType, files, preferPrebuiltDist, fallbackTitle } = options;

  // Single-file or classic HTML without ES module imports? Package instantly on client!
  const hasMultipleJsModules =
    files.filter(f => /\.(m?js)$/i.test(f.path)).length > 1 &&
    files.some(f => /\.html?$/i.test(f.path) && /type\s*=\s*["']module["']/i.test(f.content));

  if (sourceType === 'html_offline' && !hasMultipleJsModules) {
    return packageHtmlGameInBrowser(files, fallbackTitle);
  }

  // Try server programmatic esbuild + Tailwind v4 compiler for 100% OFFLINE standalone output
  const canTryServer = typeof navigator === 'undefined' || navigator.onLine !== false;
  if (canTryServer) {
    try {
      const uploadFiles = prepareFilesForServerCompile(files, preferPrebuiltDist);
      const singleShotJson = JSON.stringify({
        files: uploadFiles,
        preferPrebuiltDist: Boolean(preferPrebuiltDist),
        fallbackTitle,
      });

      // Automatically use chunked upload whenever the payload is above 320 KB so upstream
      // HTTP proxies never reject the request with 413 Payload Too Large.
      if (utf8ByteLength(singleShotJson) > CHUNKED_UPLOAD_THRESHOLD_BYTES) {
        return await compileViteViaChunkedUpload({
          files: uploadFiles,
          preferPrebuiltDist: Boolean(preferPrebuiltDist),
          fallbackTitle,
        });
      }

      const res = await fetch('/api/custom-games/compile-vite', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Requested-With': 'wordfun-launcher',
        },
        body: singleShotJson,
      });

      if (res.ok) {
        const data = (await res.json()) as PackagedGameResult;
        if (data && typeof data.bundleHtml === 'string' && data.bundleHtml.length > 0) {
          return data;
        }
      } else if (res.status === 413) {
        // Transparently retry via chunked upload if an upstream proxy returned 413
        return await compileViteViaChunkedUpload({
          files: uploadFiles,
          preferPrebuiltDist: Boolean(preferPrebuiltDist),
          fallbackTitle,
        });
      } else if (res.status === 422 || res.status === 400) {
        const msg = await readErrorMessageFromResponse(res, `Build error (${res.status}).`);
        throw new Error(msg);
      }
    } catch (err) {
      // If it was a real TypeScript/syntax compile error from the server, surface it clearly!
      if (err instanceof Error && !/Failed to fetch|NetworkError|Load failed/i.test(err.message)) {
        throw err;
      }
    }
  }

  // Fallback when running statically or without backend connectivity
  if (sourceType === 'html_offline') {
    return packageHtmlGameInBrowser(files, fallbackTitle);
  }
  if (preferPrebuiltDist) {
    const distFiles = files
      .filter(f => f.path.startsWith('dist/'))
      .map(f => ({ ...f, path: f.path.slice('dist/'.length) }));
    if (distFiles.length > 0) {
      return packageHtmlGameInBrowser(distFiles, fallbackTitle);
    }
  }
  return compileViteInBrowserFallback(files, fallbackTitle);
}

/**
 * Download a compiled standalone HTML game file for pure local backup / sharing.
 */
export function downloadStandaloneHtmlGame(title: string, bundleHtml: string): void {
  const safeSlug =
    title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 60) || 'custom-game';
  const blob = new Blob([bundleHtml], { type: 'text/html;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${safeSlug}-offline.html`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  window.setTimeout(() => URL.revokeObjectURL(url), 1500);
}
