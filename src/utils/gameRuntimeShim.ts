/**
 * Shared runtime compatibility & Virtual File System (VFS) bridge injected into
 * offline HTML and compiled TypeScript/React/Vite custom games so they execute
 * reliably inside a strict sandboxed iframe (opaque origin, no allow-same-origin)
 * both offline and online.
 *
 * Pure JS/TS module safe for both browser and Node (server.ts) execution.
 */

export interface VfsAssetEntry {
  mime: string;
  /** Base64 encoded binary content */
  b64: string;
}

export interface WordFunLibraryFolder {
  id: string;
  name: string;
  description: string;
  isStarter?: boolean;
  itemCount: number;
  wordCount: number;
  sentenceCount: number;
}

export interface WordFunLibraryItem {
  id: string;
  folderId: string;
  folderName: string;
  text: string;
  mode: 'spelling' | 'sentence';
  category: string;
  source: 'global_library';
  imageUrl?: string;
  imageName?: string;
  hint?: string;
  isCustom?: boolean;
}

export interface WordFunLibraryCategory {
  id: string;
  folderId: string;
  name: string;
  description: string;
  source: 'global_library';
  isActive: boolean;
  isStarter?: boolean;
  items: WordFunLibraryItem[];
  words: WordFunLibraryItem[];
  sentences: WordFunLibraryItem[];
  wordTexts: string[];
  sentenceTexts: string[];
  allTexts: string[];
  itemCount: number;
  wordCount: number;
  sentenceCount: number;
}

export interface WordFunLibrarySnapshot {
  version: 1;
  mode: 'merge';
  /** Legacy compatibility field: false because global library merges instead of overriding game settings. */
  overrideActive: false;
  overrideMode: 'merge';
  updatedAt: string;
  selectedFolderId: string;
  /** Compatibility alias for selectedFolderId. */
  activeFolderId: string;
  activeFolder: WordFunLibraryFolder | null;
  activeCategory: WordFunLibraryCategory | null;
  folders: WordFunLibraryFolder[];
  /** Every global library folder represented as a ready-to-merge category group with strictly its own items. */
  categories: WordFunLibraryCategory[];
  /** Items belonging ONLY to the active global folder (matches words, sentences, getItems(), and /wordfun/items.json). */
  items: WordFunLibraryItem[];
  /** Explicit alias for the active folder's items. */
  activeItems: WordFunLibraryItem[];
  /** All global library items across all folders (each tagged with its own folderId & folderName). */
  allItems: WordFunLibraryItem[];
  /** Strict per-folder item map keyed by folderId. */
  itemsByFolder: Record<string, WordFunLibraryItem[]>;
  /** Strict per-folder spelling/word item map keyed by folderId. */
  wordsByFolder: Record<string, WordFunLibraryItem[]>;
  /** Strict per-folder sentence item map keyed by folderId. */
  sentencesByFolder: Record<string, WordFunLibraryItem[]>;
  /** Active folder spelling/vocabulary items. */
  words: WordFunLibraryItem[];
  /** Active folder sentence items. */
  sentences: WordFunLibraryItem[];
  /** All spelling/vocabulary items across every global folder. */
  allWords: WordFunLibraryItem[];
  /** All sentence items across every global folder. */
  allSentences: WordFunLibraryItem[];
  wordTexts: string[];
  sentenceTexts: string[];
  activeTexts: string[];
  allWordTexts: string[];
  allSentenceTexts: string[];
  /** Every item text across all global folders (both words and sentences). */
  allTexts: string[];
}

/**
 * Matches ephemeral game-side localStorage caches of the host's Global Library
 * (e.g. `word_genius_wordfun_cache_v1`). Because the launcher always injects
 * the authoritative live library snapshot on every boot, persisting additive
 * game-side caches causes stale/moved/deleted or previously mixed items to
 * stick around across sessions.
 */
export function isEphemeralWordFunCacheKey(key: string): boolean {
  return typeof key === 'string' && (/wordfun[_-]?cache/i.test(key) || key === '__wfHydrateSilent');
}

/**
 * Strip transient launcher-merged folder entries (`source === 'launcher'`) from
 * additive custom-folder caches such as Bubble Pop!'s `bubble_pop_custom_folders_v1`,
 * while preserving user-created local custom folders intact.
 */
export function stripAdditiveLauncherFolderCacheValue(
  key: string,
  value: string
): { value: string; removeKey: boolean; hadLauncherEntries: boolean } {
  if (key !== 'bubble_pop_custom_folders_v1' || typeof value !== 'string') {
    return { value, removeKey: false, hadLauncherEntries: false };
  }
  try {
    const parsed = JSON.parse(value);
    if (!Array.isArray(parsed)) {
      return { value, removeKey: false, hadLauncherEntries: false };
    }
    let hadLauncherEntries = false;
    const retained = parsed.filter(entry => {
      if (
        entry &&
        typeof entry === 'object' &&
        !Array.isArray(entry) &&
        (entry as { source?: unknown }).source === 'launcher'
      ) {
        hadLauncherEntries = true;
        return false;
      }
      return true;
    });
    if (!hadLauncherEntries) {
      return { value, removeKey: false, hadLauncherEntries: false };
    }
    return {
      value: JSON.stringify(retained),
      removeKey: retained.length === 0,
      hadLauncherEntries: true,
    };
  } catch {
    return { value, removeKey: false, hadLauncherEntries: false };
  }
}

/**
 * Return a shallow copy of per-game saved localStorage with ephemeral
 * WordFun library cache keys (and legacy shim helper artifacts) stripped while
 * keeping all game settings, user-created local folders, quick access profiles,
 * override preferences, and save progress intact.
 */
export function sanitizeCustomGameStorage(
  storage: Record<string, string>
): { cleaned: Record<string, string>; removedKeys: string[] } {
  const cleaned: Record<string, string> = {};
  const removedKeys: string[] = [];
  if (!storage || typeof storage !== 'object') {
    return { cleaned, removedKeys };
  }
  for (const [k, v] of Object.entries(storage)) {
    if (
      typeof k !== 'string' ||
      typeof v !== 'string' ||
      k === '__proto__' ||
      k === 'constructor' ||
      k === 'prototype'
    ) {
      continue;
    }
    if (isEphemeralWordFunCacheKey(k)) {
      removedKeys.push(k);
      continue;
    }
    const stripped = stripAdditiveLauncherFolderCacheValue(k, v);
    if (stripped.hadLauncherEntries) {
      removedKeys.push(k);
      if (stripped.removeKey) {
        continue;
      }
      cleaned[k] = stripped.value;
      continue;
    }
    cleaned[k] = v;
  }
  return { cleaned, removedKeys };
}

interface RawFolderLike {
  id: string;
  name: string;
  description?: string;
  isStarter?: boolean;
}

interface RawItemLike {
  id: string;
  folderId: string;
  text: string;
  mode: 'spelling' | 'sentence';
  category?: string;
  imageUrl?: string;
  imageName?: string;
  hint?: string;
  isCustom?: boolean;
}

/**
 * Build a standardized snapshot of the Global Central Folder Library.
 * Operates in non-destructive merge mode: exposes every global folder as a
 * categorized group alongside its items so games keep their own default
 * template data and merge global folders right beside it.
 */
export function buildWordFunLibrarySnapshot(
  rawFolders: RawFolderLike[],
  rawItems: RawItemLike[],
  selectedFolderId?: string
): WordFunLibrarySnapshot {
  const folderNameById = new Map<string, string>();
  for (const f of rawFolders) {
    const cleanId = String(f.id ?? '').trim();
    if (!cleanId) continue;
    folderNameById.set(cleanId, String(f.name ?? '').trim() || 'Library');
  }

  const safeItems: WordFunLibraryItem[] = rawItems.map(it => {
    const fId = String(it.folderId ?? '').trim();
    const fName =
      folderNameById.get(fId) ||
      (typeof it.category === 'string' && it.category.trim()) ||
      'Library';
    return {
      id: String(it.id),
      folderId: fId,
      folderName: fName,
      text: String(it.text),
      mode: it.mode === 'sentence' ? 'sentence' : 'spelling',
      category: typeof it.category === 'string' ? it.category : '',
      source: 'global_library',
      ...(typeof it.imageUrl === 'string' && it.imageUrl ? { imageUrl: it.imageUrl } : {}),
      ...(typeof it.imageName === 'string' && it.imageName ? { imageName: it.imageName } : {}),
      ...(typeof it.hint === 'string' && it.hint ? { hint: it.hint } : {}),
      ...(typeof it.isCustom === 'boolean' ? { isCustom: it.isCustom } : {}),
    };
  });

  const itemsByFolder = new Map<string, WordFunLibraryItem[]>();
  for (const it of safeItems) {
    if (!it.folderId) continue;
    const list = itemsByFolder.get(it.folderId);
    if (list) list.push(it);
    else itemsByFolder.set(it.folderId, [it]);
  }

  const safeFolders: WordFunLibraryFolder[] = rawFolders
    .map(f => {
      const fId = String(f.id ?? '').trim();
      if (!fId) return null;
      const list = itemsByFolder.get(fId) || [];
      let wordCount = 0;
      let sentenceCount = 0;
      for (const it of list) {
        if (it.mode === 'sentence') sentenceCount += 1;
        else wordCount += 1;
      }
      return {
        id: fId,
        name: String(f.name ?? '').trim() || 'Library',
        description: typeof f.description === 'string' ? f.description : '',
        ...(f.isStarter ? { isStarter: true } : {}),
        itemCount: list.length,
        wordCount,
        sentenceCount,
      };
    })
    .filter((f): f is WordFunLibraryFolder => Boolean(f));

  const normalizedSelectedId =
    typeof selectedFolderId === 'string' ? selectedFolderId.trim() : '';
  const activeFolder =
    safeFolders.find(f => f.id === normalizedSelectedId) || safeFolders[0] || null;
  const resolvedFolderId = activeFolder ? activeFolder.id : '';

  const itemsByFolderRecord: Record<string, WordFunLibraryItem[]> = {};
  const wordsByFolderRecord: Record<string, WordFunLibraryItem[]> = {};
  const sentencesByFolderRecord: Record<string, WordFunLibraryItem[]> = {};

  const categories: WordFunLibraryCategory[] = safeFolders.map(f => {
    const fItems = itemsByFolder.get(f.id) || [];
    const fWords = fItems.filter(it => it.mode === 'spelling');
    const fSentences = fItems.filter(it => it.mode === 'sentence');
    itemsByFolderRecord[f.id] = fItems;
    wordsByFolderRecord[f.id] = fWords;
    sentencesByFolderRecord[f.id] = fSentences;
    return {
      id: f.id,
      folderId: f.id,
      name: f.name,
      description: f.description,
      source: 'global_library',
      isActive: f.id === resolvedFolderId,
      ...(f.isStarter ? { isStarter: true } : {}),
      items: fItems,
      words: fWords,
      sentences: fSentences,
      wordTexts: fWords.map(w => w.text),
      sentenceTexts: fSentences.map(s => s.text),
      allTexts: fItems.map(it => it.text),
      itemCount: fItems.length,
      wordCount: fWords.length,
      sentenceCount: fSentences.length,
    };
  });

  const activeCategory =
    categories.find(c => c.folderId === resolvedFolderId) || categories[0] || null;
  const activeItems = resolvedFolderId
    ? itemsByFolder.get(resolvedFolderId) || []
    : [];
  const words = activeItems.filter(it => it.mode === 'spelling');
  const sentences = activeItems.filter(it => it.mode === 'sentence');
  const allWords = safeItems.filter(it => it.mode === 'spelling');
  const allSentences = safeItems.filter(it => it.mode === 'sentence');

  return {
    version: 1,
    mode: 'merge',
    overrideActive: false,
    overrideMode: 'merge',
    updatedAt: new Date().toISOString(),
    selectedFolderId: resolvedFolderId,
    activeFolderId: resolvedFolderId,
    activeFolder,
    activeCategory,
    folders: safeFolders,
    categories,
    items: activeItems,
    activeItems,
    allItems: safeItems,
    itemsByFolder: itemsByFolderRecord,
    wordsByFolder: wordsByFolderRecord,
    sentencesByFolder: sentencesByFolderRecord,
    words,
    sentences,
    allWords,
    allSentences,
    wordTexts: words.map(w => w.text),
    sentenceTexts: sentences.map(s => s.text),
    activeTexts: activeItems.map(it => it.text),
    allWordTexts: allWords.map(w => w.text),
    allSentenceTexts: allSentences.map(s => s.text),
    allTexts: safeItems.map(it => it.text),
  };
}

const MIME_BY_EXT: Record<string, string> = {
  html: 'text/html; charset=utf-8',
  htm: 'text/html; charset=utf-8',
  css: 'text/css; charset=utf-8',
  js: 'application/javascript; charset=utf-8',
  mjs: 'application/javascript; charset=utf-8',
  cjs: 'application/javascript; charset=utf-8',
  ts: 'text/plain; charset=utf-8',
  tsx: 'text/plain; charset=utf-8',
  jsx: 'text/plain; charset=utf-8',
  json: 'application/json; charset=utf-8',
  map: 'application/json; charset=utf-8',
  txt: 'text/plain; charset=utf-8',
  md: 'text/markdown; charset=utf-8',
  csv: 'text/csv; charset=utf-8',
  xml: 'application/xml; charset=utf-8',
  svg: 'image/svg+xml',
  png: 'image/png',
  jpg: 'image/jpeg',
  jpeg: 'image/jpeg',
  gif: 'image/gif',
  webp: 'image/webp',
  avif: 'image/avif',
  bmp: 'image/bmp',
  ico: 'image/x-icon',
  mp3: 'audio/mpeg',
  wav: 'audio/wav',
  ogg: 'audio/ogg',
  m4a: 'audio/mp4',
  aac: 'audio/aac',
  flac: 'audio/flac',
  opus: 'audio/opus',
  mp4: 'video/mp4',
  webm: 'video/webm',
  ogv: 'video/ogg',
  woff: 'font/woff',
  woff2: 'font/woff2',
  ttf: 'font/ttf',
  otf: 'font/otf',
  eot: 'application/vnd.ms-fontobject',
  wasm: 'application/wasm',
  glb: 'model/gltf-binary',
  gltf: 'model/gltf+json',
  bin: 'application/octet-stream',
  glsl: 'text/plain; charset=utf-8',
  vert: 'text/plain; charset=utf-8',
  frag: 'text/plain; charset=utf-8',
  wgsl: 'text/plain; charset=utf-8',
  atlas: 'text/plain; charset=utf-8',
  fnt: 'text/plain; charset=utf-8',
  tmx: 'application/xml; charset=utf-8',
  tsxmap: 'application/xml; charset=utf-8',
  yaml: 'text/yaml; charset=utf-8',
  yml: 'text/yaml; charset=utf-8',
};

const TEXT_EXTS = new Set([
  'html',
  'htm',
  'css',
  'scss',
  'sass',
  'less',
  'js',
  'mjs',
  'cjs',
  'ts',
  'tsx',
  'jsx',
  'json',
  'txt',
  'md',
  'csv',
  'xml',
  'svg',
  'glsl',
  'vert',
  'frag',
  'wgsl',
  'atlas',
  'fnt',
  'tmx',
  'yaml',
  'yml',
  'env',
  'gitignore',
]);

const SKIPPED_PATH_SEGMENTS = new Set([
  'node_modules',
  '.git',
  '.svn',
  '.hg',
  '__macosx',
  '.vite',
  '.cache',
  '.next',
  '.nuxt',
  '.turbo',
  '.parcel-cache',
  '.idea',
  '.vscode',
]);

const SKIPPED_FILENAMES = new Set([
  '.ds_store',
  'thumbs.db',
  'desktop.ini',
  'package-lock.json',
  'yarn.lock',
  'pnpm-lock.yaml',
  'bun.lock',
  'bun.lockb',
]);

export function getFileExtension(filePath: string): string {
  const clean = filePath.split('?')[0].split('#')[0];
  const base = clean.split('/').pop() || '';
  const dot = base.lastIndexOf('.');
  if (dot <= 0) return '';
  return base.slice(dot + 1).toLowerCase();
}

export function guessMimeType(filePath: string): string {
  const ext = getFileExtension(filePath);
  return MIME_BY_EXT[ext] || 'application/octet-stream';
}

export function isTextFilePath(filePath: string): boolean {
  const ext = getFileExtension(filePath);
  return TEXT_EXTS.has(ext);
}

export function shouldSkipProjectPath(rawPath: string): boolean {
  const normalized = rawPath.replace(/\\/g, '/').replace(/^\/+/, '');
  if (!normalized || normalized.endsWith('/')) return true;
  const parts = normalized.split('/').filter(Boolean);
  if (parts.length === 0) return true;
  for (const part of parts) {
    if (SKIPPED_PATH_SEGMENTS.has(part.toLowerCase())) return true;
  }
  const base = parts[parts.length - 1].toLowerCase();
  if (SKIPPED_FILENAMES.has(base)) return true;
  return false;
}

/**
 * Strictly sanitize a relative archive/folder path against path traversal,
 * null bytes, drive prefixes, and control characters.
 */
export function sanitizeRelativeGamePath(rawPath: string): string | null {
  if (typeof rawPath !== 'string') return null;
  if (rawPath.includes('\0') || /[\x00-\x1f\x7f]/.test(rawPath)) return null;
  let cleaned = rawPath.replace(/\\/g, '/').trim();
  // Reject Windows drive letters or URI schemes
  if (/^[a-zA-Z]:/.test(cleaned) || /^[a-zA-Z][a-zA-Z0-9+.-]*:\/\//.test(cleaned)) {
    return null;
  }
  cleaned = cleaned.replace(/^\/+/, '').replace(/\/+$/, '');
  if (!cleaned) return null;

  const parts = cleaned.split('/').filter(Boolean);
  if (parts.length === 0 || parts.length > 24) return null;

  const safeParts: string[] = [];
  for (const part of parts) {
    if (part === '.' || part === '..' || part.length > 200) return null;
    safeParts.push(part);
  }
  return safeParts.join('/');
}

/**
 * If every file sits inside a single common top-level wrapper folder
 * (e.g. `my-game-main/package.json`, `my-game-main/src/App.tsx`), unwrap it.
 */
export function stripCommonRootFolder<T extends { path: string }>(files: T[]): T[] {
  if (files.length === 0) return files;
  const split = files.map(f => f.path.split('/'));
  if (split.some(parts => parts.length < 2)) return files;
  const firstRoot = split[0][0];
  if (!firstRoot) return files;
  if (split.every(parts => parts[0] === firstRoot)) {
    return files.map((f, idx) => ({
      ...f,
      path: split[idx].slice(1).join('/'),
    }));
  }
  return files;
}

/**
 * Escape script content safely so `</script>` or `<!--` inside strings
 * never prematurely close an inline HTML `<script>` element.
 */
export function escapeInlineScript(code: string): string {
  return code
    .replace(/<\/script/gi, '<\\/script')
    .replace(/<!--/g, '<\\!--');
}

/**
 * Escape style content safely so `</style>` inside CSS content strings
 * never prematurely closes an inline `<style>` element.
 */
export function escapeInlineStyle(css: string): string {
  return css.replace(/<\/style/gi, '<\\/style');
}

/**
 * Resolve a relative asset path from a source file inside a virtual directory.
 */
export function resolveVirtualPath(fromFile: string, refPath: string): string | null {
  const cleanRef = refPath.trim().split('?')[0].split('#')[0];
  if (!cleanRef) return null;
  if (/^(?:[a-zA-Z][a-zA-Z0-9+.-]*:|\/\/)/.test(cleanRef)) {
    return null; // External URL, data:, blob:, etc.
  }

  let baseParts: string[] = [];
  if (cleanRef.startsWith('/')) {
    baseParts = [];
  } else {
    const fromParts = fromFile.replace(/^\/+/, '').split('/');
    fromParts.pop();
    baseParts = fromParts;
  }

  const refParts = cleanRef.replace(/^\/+/, '').split('/');
  const out = [...baseParts];
  for (const seg of refParts) {
    if (!seg || seg === '.') continue;
    if (seg === '..') {
      if (out.length === 0) return null;
      out.pop();
    } else {
      out.push(seg);
    }
  }
  return out.join('/');
}

/**
 * Generate the self-contained Global Central Folder Library client bridge code.
 * Exposes `window.WordFunLibrary`, `window.__WORDFUN_LIBRARY__`, read-only
 * `localStorage` mirror keys, virtual `/wordfun/*.json` `fetch()` endpoints,
 * DOM CustomEvents (`wordfun:library-ready`, `wordfun:library-update`,
 * `wordfun:play-item`), and bidirectional `postMessage` sync with the host.
 */
function buildLibraryBridgeBody(serializedLibrary: string): string {
  return `
  // Global Central Folder Library Bridge (window.WordFunLibrary)
  var HOST_TAG = 'WORDFUN_HOST';
  var LIB_BRIDGE_TAG = 'WORDFUN_CUSTOM_GAME';
  function postLibHost(kind, payload) {
    try {
      if (window.parent && window.parent !== window) {
        window.parent.postMessage({ source: LIB_BRIDGE_TAG, kind: kind, payload: payload }, '*');
      }
    } catch (_) {}
  }

  function makeEmptyLib() {
    return {
      version: 1,
      mode: 'merge',
      overrideActive: false,
      overrideMode: 'merge',
      updatedAt: '',
      selectedFolderId: '',
      activeFolderId: '',
      activeFolder: null,
      activeCategory: null,
      folders: [],
      categories: [],
      items: [],
      activeItems: [],
      allItems: [],
      itemsByFolder: {},
      wordsByFolder: {},
      sentencesByFolder: {},
      words: [],
      sentences: [],
      allWords: [],
      allSentences: [],
      wordTexts: [],
      sentenceTexts: [],
      activeTexts: [],
      allWordTexts: [],
      allSentenceTexts: [],
      allTexts: []
    };
  }

  var seedLibrary = ${serializedLibrary};
  var currentLib = (seedLibrary && typeof seedLibrary === 'object') ? seedLibrary : makeEmptyLib();
  var libListeners = [];
  var playItemListeners = [];
  var libReadyDispatched = false;
  var launcherInitDispatched = false;
  var lastPulledLauncherSig = null;
  var lastEventLauncherSig = null;
  var launcherInitDomListeners = [];
  var launcherSyncDomListeners = [];
  var pendingDomInitReplay = false;
  var notifiedSubscriber = false;
  var notifiedAccessed = false;

  function hasActiveLauncherDomListeners() {
    return launcherInitDomListeners.length > 0 || launcherSyncDomListeners.length > 0;
  }

  function markLiveSubscriber() {
    markLibraryAccessed();
    if (!notifiedSubscriber) {
      notifiedSubscriber = true;
      postLibHost('library_subscribed', {});
    }
  }

  function markLibraryAccessed() {
    if (!notifiedAccessed) {
      notifiedAccessed = true;
      postLibHost('library_accessed', {});
    }
  }

  var MIRROR_KEYS = {
    wordfun_folders_v1: true,
    wordfun_categories_v1: true,
    wordfun_items_v4: true,
    wordfun_active_folder_id: true,
    wordfun_active_folder_name: true,
    wordfun_active_items: true,
    wordfun_words: true,
    wordfun_sentences: true,
    wordfun_texts: true,
    wordfun_all_texts: true,
    wordfun_settings_v4: true,
    wordfun_library_v1: true
  };

  function getAllItemsList() {
    if (!currentLib) return [];
    if (Array.isArray(currentLib.allItems)) return currentLib.allItems.slice();
    if (Array.isArray(currentLib.categories) && currentLib.categories.length > 0) {
      var fromCats = [];
      for (var c = 0; c < currentLib.categories.length; c++) {
        var catItems = currentLib.categories[c] && currentLib.categories[c].items;
        if (Array.isArray(catItems)) {
          for (var j = 0; j < catItems.length; j++) fromCats.push(catItems[j]);
        }
      }
      return fromCats;
    }
    if (currentLib.itemsByFolder && typeof currentLib.itemsByFolder === 'object') {
      var fromMap = [];
      var fKeys = Object.keys(currentLib.itemsByFolder);
      for (var k = 0; k < fKeys.length; k++) {
        var fList = currentLib.itemsByFolder[fKeys[k]];
        if (Array.isArray(fList)) {
          for (var m = 0; m < fList.length; m++) fromMap.push(fList[m]);
        }
      }
      return fromMap;
    }
    if (Array.isArray(currentLib.items)) return currentLib.items.slice();
    if (Array.isArray(currentLib.activeItems)) return currentLib.activeItems.slice();
    return [];
  }

  function getActiveItemsList() {
    if (!currentLib) return [];
    if (Array.isArray(currentLib.activeItems)) return currentLib.activeItems.slice();
    var sel = currentLib.selectedFolderId || currentLib.activeFolderId || '';
    if (sel && currentLib.itemsByFolder && Object.prototype.hasOwnProperty.call(currentLib.itemsByFolder, sel)) {
      var mapped = currentLib.itemsByFolder[sel];
      return Array.isArray(mapped) ? mapped.slice() : [];
    }
    if (!sel) return [];
    return getAllItemsList().filter(function(it) { return it && it.folderId === sel; });
  }

  function getCategoriesListFor(lib) {
    if (lib && Array.isArray(lib.categories)) {
      return lib.categories.slice();
    }
    var folders = (lib && Array.isArray(lib.folders)) ? lib.folders : [];
    var all = [];
    if (lib && Array.isArray(lib.allItems)) {
      all = lib.allItems.slice();
    } else if (lib && lib.itemsByFolder && typeof lib.itemsByFolder === 'object') {
      var fk = Object.keys(lib.itemsByFolder);
      for (var fi = 0; fi < fk.length; fi++) {
        var fl = lib.itemsByFolder[fk[fi]];
        if (Array.isArray(fl)) {
          for (var fj = 0; fj < fl.length; fj++) all.push(fl[fj]);
        }
      }
    }
    var sel = (lib && (lib.selectedFolderId || lib.activeFolderId)) || '';
    return folders.map(function(f) {
      var list = (lib && lib.itemsByFolder && Object.prototype.hasOwnProperty.call(lib.itemsByFolder, f.id) && Array.isArray(lib.itemsByFolder[f.id]))
        ? lib.itemsByFolder[f.id].slice()
        : all.filter(function(it) { return it && it.folderId === f.id; });
      var words = list.filter(function(it) { return it.mode === 'spelling'; });
      var sentences = list.filter(function(it) { return it.mode === 'sentence'; });
      return {
        id: f.id,
        folderId: f.id,
        name: f.name,
        description: f.description || '',
        source: 'global_library',
        isActive: f.id === sel,
        items: list,
        words: words,
        sentences: sentences,
        wordTexts: words.map(function(w) { return w.text; }),
        sentenceTexts: sentences.map(function(s) { return s.text; }),
        allTexts: list.map(function(it) { return it.text; }),
        itemCount: list.length,
        wordCount: words.length,
        sentenceCount: sentences.length
      };
    });
  }

  function getCategoriesList() {
    return getCategoriesListFor(currentLib);
  }

  function buildLauncherPayload(lib) {
    var targetLib = (lib && typeof lib === 'object') ? lib : currentLib;
    var cats = getCategoriesListFor(targetLib);
    var outFolders = [];
    for (var i = 0; i < cats.length; i++) {
      var cat = cats[i];
      if (!cat) continue;
      var rawItems = Array.isArray(cat.items) ? cat.items : [];
      var texts = [];
      for (var j = 0; j < rawItems.length; j++) {
        var entry = rawItems[j];
        var txt = typeof entry === 'string'
          ? entry
          : (entry && typeof entry.text === 'string' ? entry.text : '');
        if (txt && txt.trim()) texts.push(txt.trim());
      }
      outFolders.push({
        id: String(cat.folderId || cat.id || ''),
        name: String(cat.name || 'Library'),
        description: typeof cat.description === 'string' ? cat.description : '',
        items: texts,
        source: 'launcher',
        isActive: Boolean(cat.isActive)
      });
    }
    return {
      folders: outFolders,
      selectedFolderId: (targetLib && (targetLib.selectedFolderId || targetLib.activeFolderId)) || ''
    };
  }

  function computeLauncherPayloadSig(payload) {
    if (!payload || !Array.isArray(payload.folders)) return '';
    var parts = [];
    for (var i = 0; i < payload.folders.length; i++) {
      var f = payload.folders[i];
      if (!f) continue;
      var itemsStr = Array.isArray(f.items) ? f.items.join('\x1f') : '';
      parts.push(
        String(f.id || '') + '\x1e' +
        String(f.name || '') + '\x1e' +
        String(f.description || '') + '\x1e' +
        itemsStr
      );
    }
    return parts.join('\x1d');
  }

  function getMirroredStorageValue(key) {
    if (!currentLib || !MIRROR_KEYS[key]) return null;
    markLibraryAccessed();
    try {
      var all = getAllItemsList();
      var active = getActiveItemsList();
      if (key === 'wordfun_folders_v1') return JSON.stringify(currentLib.folders || []);
      if (key === 'wordfun_categories_v1') return JSON.stringify(getCategoriesList());
      if (key === 'wordfun_items_v4') return JSON.stringify(all);
      if (key === 'wordfun_active_folder_id') return String(currentLib.selectedFolderId || '');
      if (key === 'wordfun_active_folder_name') return String((currentLib.activeFolder && currentLib.activeFolder.name) || '');
      if (key === 'wordfun_active_items') return JSON.stringify(active);
      if (key === 'wordfun_words') return JSON.stringify(currentLib.wordTexts || []);
      if (key === 'wordfun_sentences') return JSON.stringify(currentLib.sentenceTexts || []);
      if (key === 'wordfun_texts') return JSON.stringify(currentLib.activeTexts || active.map(function(it) { return it.text; }));
      if (key === 'wordfun_all_texts') return JSON.stringify(currentLib.allTexts || all.map(function(it) { return it.text; }));
      if (key === 'wordfun_settings_v4') return JSON.stringify({ selectedFolderId: currentLib.selectedFolderId || '', globalFolderOverride: false, globalFolderMerge: true });
      if (key === 'wordfun_library_v1') return JSON.stringify(currentLib);
    } catch (_) {}
    return null;
  }
  window.__WORDFUN_LIB_STORAGE_GET__ = getMirroredStorageValue;

  // Resolve items by optional scope: omitted/'active' => active folder, 'all'/'*' => all folders,
  // or a specific folderId / folderName (never falling back to fuzzy folderName when folderId is known).
  function resolveScopedItems(scope) {
    if (scope === 'all' || scope === '*') {
      return getAllItemsList();
    }
    if (typeof scope === 'string' && scope.trim() && scope !== 'active') {
      var target = scope.trim();
      if (
        currentLib &&
        currentLib.itemsByFolder &&
        Object.prototype.hasOwnProperty.call(currentLib.itemsByFolder, target)
      ) {
        var directList = currentLib.itemsByFolder[target];
        return Array.isArray(directList) ? directList.slice() : [];
      }
      var all = getAllItemsList();
      var folders = (currentLib && Array.isArray(currentLib.folders)) ? currentLib.folders : [];
      var matchesKnownId = folders.some(function(f) { return f && f.id === target; });
      var byId = all.filter(function(it) { return it && it.folderId === target; });
      if (matchesKnownId || byId.length > 0) return byId;
      var targetLower = target.toLowerCase();
      return all.filter(function(it) {
        return it && typeof it.folderName === 'string' && it.folderName.toLowerCase() === targetLower;
      });
    }
    return getActiveItemsList();
  }

  function filterByMode(list, mode) {
    if (mode === 'spelling' || mode === 'words' || mode === 'word') {
      return list.filter(function(it) { return it && it.mode === 'spelling'; });
    }
    if (mode === 'sentence' || mode === 'sentences') {
      return list.filter(function(it) { return it && it.mode === 'sentence'; });
    }
    return list;
  }

  function extractEntryKey(entry, customKeyFn) {
    if (typeof customKeyFn === 'function') {
      try { return String(customKeyFn(entry) || '').trim().toLowerCase(); } catch (_) {}
    }
    if (typeof entry === 'string') return entry.trim().toLowerCase();
    if (entry && typeof entry === 'object') {
      var candidate = entry.text || entry.word || entry.sentence || entry.label || entry.name || entry.title || entry.value || entry.id;
      if (typeof candidate === 'string') return candidate.trim().toLowerCase();
    }
    return '';
  }

  function cloneShallow(obj) {
    var out = {};
    var keys = Object.keys(obj);
    for (var i = 0; i < keys.length; i++) out[keys[i]] = obj[keys[i]];
    return out;
  }

  function toMergedGlobalObject(it) {
    var folderLabel = it.folderName || it.category || 'Library';
    var copy = cloneShallow(it);
    copy.folderName = folderLabel;
    copy.itemCategory = it.category || '';
    copy.category = folderLabel;
    copy.source = 'global_library';
    return copy;
  }

  function mergeItemsHelper(defaultItems, options) {
    markLibraryAccessed();
    var opts = (options && typeof options === 'object') ? options : {};
    var baseList = Array.isArray(defaultItems) ? defaultItems : [];
    var scope = opts.scope || 'all';
    var globalRaw = filterByMode(resolveScopedItems(scope), opts.mode || 'all');
    var expectsStrings = opts.format === 'texts' || (opts.format !== 'items' && baseList.length > 0 && typeof baseList[0] === 'string');
    var mappedGlobal = globalRaw.map(function(it) {
      if (typeof opts.mapItem === 'function') {
        var folderObj = (currentLib.folders || []).find(function(f) { return f.id === it.folderId; }) || null;
        return opts.mapItem(it, folderObj);
      }
      return expectsStrings ? it.text : toMergedGlobalObject(it);
    }).filter(function(v) { return v !== null && v !== undefined; });

    var mappedDefaults = baseList.map(function(entry) {
      if (entry && typeof entry === 'object' && !Array.isArray(entry) && !entry.source) {
        var cloned = cloneShallow(entry);
        cloned.source = 'game_default';
        return cloned;
      }
      return entry;
    });

    var ordered = opts.globalFirst ? mappedGlobal.concat(mappedDefaults) : mappedDefaults.concat(mappedGlobal);
    var out = [];
    var seen = Object.create(null);
    for (var i = 0; i < ordered.length; i++) {
      var item = ordered[i];
      var key = extractEntryKey(item, opts.getKey);
      if (key) {
        if (seen[key]) continue;
        seen[key] = true;
      }
      out.push(item);
    }
    return out;
  }

  function mergeTextsHelper(defaultTexts, options) {
    var opts = (options && typeof options === 'object') ? cloneShallow(options) : {};
    opts.format = 'texts';
    var base = Array.isArray(defaultTexts)
      ? defaultTexts.filter(function(s) { return typeof s === 'string' && s.trim(); })
      : [];
    return mergeItemsHelper(base, opts);
  }

  function detectCategoryItemsKey(sample) {
    if (!sample || typeof sample !== 'object') return 'items';
    var candidates = ['items', 'words', 'sentences', 'entries', 'cards', 'list', 'data'];
    for (var i = 0; i < candidates.length; i++) {
      if (Array.isArray(sample[candidates[i]])) return candidates[i];
    }
    return 'items';
  }

  function getScopedCategories(opts) {
    var cats = getCategoriesList();
    if (opts.scope === 'active') {
      cats = cats.filter(function(c) { return c.isActive; });
    }
    if (opts.includeEmpty === false) {
      cats = cats.filter(function(c) { return filterByMode(c.items || [], opts.mode || 'all').length > 0; });
    }
    if (opts.activeFirst) {
      cats = cats.slice().sort(function(a, b) {
        if (a.isActive && !b.isActive) return -1;
        if (!a.isActive && b.isActive) return 1;
        return 0;
      });
    }
    return cats;
  }

  function mergeDictionaryHelper(defaultMap, options) {
    markLibraryAccessed();
    var opts = (options && typeof options === 'object') ? options : {};
    var result = {};
    var keyLookup = Object.create(null);
    var sampleIsString = null;

    if (defaultMap && typeof defaultMap === 'object' && !Array.isArray(defaultMap)) {
      var origKeys = Object.keys(defaultMap);
      for (var i = 0; i < origKeys.length; i++) {
        var k = origKeys[i];
        var arr = Array.isArray(defaultMap[k]) ? defaultMap[k].slice() : [];
        if (sampleIsString === null && arr.length > 0) {
          sampleIsString = typeof arr[0] === 'string';
        }
        result[k] = arr;
        keyLookup[k.trim().toLowerCase()] = k;
      }
    }

    var expectsStrings = opts.format === 'texts' || (opts.format !== 'items' && sampleIsString !== false);
    var prefix = typeof opts.labelPrefix === 'string' ? opts.labelPrefix : '';
    var mergeSameName = opts.mergeSameName !== false;
    var cats = getScopedCategories(opts);

    for (var c = 0; c < cats.length; c++) {
      var cat = cats[c];
      var catItems = filterByMode(cat.items || [], opts.mode || 'all');
      if (catItems.length === 0 && opts.includeEmpty !== true) continue;

      var normName = String(cat.name || '').trim().toLowerCase();
      var targetKey = (mergeSameName && keyLookup[normName]) ? keyLookup[normName] : (prefix + cat.name);
      var existing = Array.isArray(result[targetKey]) ? result[targetKey].slice() : [];
      var seen = Object.create(null);
      for (var e = 0; e < existing.length; e++) {
        var ek = extractEntryKey(existing[e], opts.getKey);
        if (ek) seen[ek] = true;
      }
      var additions = [];
      for (var j = 0; j < catItems.length; j++) {
        var raw = catItems[j];
        var mapped = typeof opts.mapItem === 'function'
          ? opts.mapItem(raw, cat)
          : (expectsStrings ? raw.text : toMergedGlobalObject(raw));
        if (mapped === null || mapped === undefined) continue;
        var mk = extractEntryKey(mapped, opts.getKey);
        if (mk && seen[mk]) continue;
        if (mk) seen[mk] = true;
        additions.push(mapped);
      }
      result[targetKey] = opts.globalFirst ? additions.concat(existing) : existing.concat(additions);
      keyLookup[targetKey.trim().toLowerCase()] = targetKey;
    }
    return result;
  }

  function mergeCategoriesHelper(defaultCategories, options) {
    markLibraryAccessed();
    var opts = (options && typeof options === 'object') ? options : {};
    if (defaultCategories && typeof defaultCategories === 'object' && !Array.isArray(defaultCategories)) {
      return mergeDictionaryHelper(defaultCategories, opts);
    }

    var baseCats = Array.isArray(defaultCategories) ? defaultCategories : [];
    var itemsKey = typeof opts.itemsKey === 'string' && opts.itemsKey
      ? opts.itemsKey
      : detectCategoryItemsKey(baseCats[0]);
    var sampleEntry = null;
    for (var s = 0; s < baseCats.length; s++) {
      var arr = baseCats[s] && baseCats[s][itemsKey];
      if (Array.isArray(arr) && arr.length > 0) {
        sampleEntry = arr[0];
        break;
      }
    }
    var expectsStrings = opts.format === 'texts' || (opts.format !== 'items' && typeof sampleEntry === 'string');
    var prefix = typeof opts.labelPrefix === 'string' ? opts.labelPrefix : '';
    var mergeSameName = opts.mergeSameName !== false;

    var out = [];
    var byNameIndex = Object.create(null);
    for (var i = 0; i < baseCats.length; i++) {
      var orig = baseCats[i];
      if (!orig || typeof orig !== 'object') continue;
      var cloned = cloneShallow(orig);
      if (Array.isArray(orig[itemsKey])) cloned[itemsKey] = orig[itemsKey].slice();
      if (!cloned.source) cloned.source = 'game_default';
      var label = String(cloned.name || cloned.title || cloned.label || cloned.id || '').trim().toLowerCase();
      if (label) byNameIndex[label] = out.length;
      out.push(cloned);
    }

    var cats = getScopedCategories(opts);
    var globalAdded = [];
    for (var c = 0; c < cats.length; c++) {
      var cat = cats[c];
      var catItems = filterByMode(cat.items || [], opts.mode || 'all');
      if (catItems.length === 0 && opts.includeEmpty === false) continue;

      var mappedEntries = catItems.map(function(raw) {
        if (typeof opts.mapItem === 'function') return opts.mapItem(raw, cat);
        return expectsStrings ? raw.text : toMergedGlobalObject(raw);
      }).filter(function(v) { return v !== null && v !== undefined; });

      var normName = String(cat.name || '').trim().toLowerCase();
      if (mergeSameName && Object.prototype.hasOwnProperty.call(byNameIndex, normName)) {
        var targetCat = out[byNameIndex[normName]];
        var existingList = Array.isArray(targetCat[itemsKey]) ? targetCat[itemsKey].slice() : [];
        var seen = Object.create(null);
        for (var e = 0; e < existingList.length; e++) {
          var ek = extractEntryKey(existingList[e], opts.getKey);
          if (ek) seen[ek] = true;
        }
        var extra = [];
        for (var m = 0; m < mappedEntries.length; m++) {
          var mk = extractEntryKey(mappedEntries[m], opts.getKey);
          if (mk && seen[mk]) continue;
          if (mk) seen[mk] = true;
          extra.push(mappedEntries[m]);
        }
        targetCat[itemsKey] = opts.globalFirst ? extra.concat(existingList) : existingList.concat(extra);
        targetCat.mergedWithGlobal = true;
        targetCat.folderId = cat.folderId;
        targetCat.folderName = cat.name;
        targetCat.isActive = Boolean(cat.isActive);
      } else {
        var displayName = prefix + cat.name;
        var entry = {
          id: 'wf_folder_' + cat.id,
          folderId: cat.folderId,
          name: displayName,
          title: displayName,
          label: displayName,
          description: cat.description || '',
          source: 'global_library',
          isGlobalFolder: true,
          isActive: Boolean(cat.isActive),
          items: catItems.map(toMergedGlobalObject),
          words: (cat.words || []).slice(),
          sentences: (cat.sentences || []).slice(),
          wordTexts: (cat.wordTexts || []).slice(),
          sentenceTexts: (cat.sentenceTexts || []).slice(),
          allTexts: (cat.allTexts || []).slice(),
          itemCount: mappedEntries.length,
          wordCount: cat.wordCount || 0,
          sentenceCount: cat.sentenceCount || 0
        };
        entry[itemsKey] = mappedEntries;
        globalAdded.push(entry);
      }
    }

    return opts.globalFirst ? globalAdded.concat(out) : out.concat(globalAdded);
  }

  function emitLibraryEvent(name, detail) {
    try {
      window.dispatchEvent(new CustomEvent(name, { detail: detail }));
    } catch (_) {}
  }

  function applyLibrarySnapshot(snap) {
    if (!snap || typeof snap !== 'object') return;
    currentLib = snap;
    window.__WORDFUN_LIBRARY__ = currentLib;
    if (!libReadyDispatched) {
      libReadyDispatched = true;
      emitLibraryEvent('wordfun:library-ready', currentLib);
    }
    emitLibraryEvent('wordfun:library-update', currentLib);
    var launcherPayload = buildLauncherPayload(currentLib);
    var sig = computeLauncherPayloadSig(launcherPayload);
    if (hasActiveLauncherDomListeners() && sig !== lastEventLauncherSig) {
      if (launcherPayload.folders.length > 0 || lastEventLauncherSig !== null) {
        lastEventLauncherSig = sig;
        lastPulledLauncherSig = sig;
        if (!launcherInitDispatched) {
          launcherInitDispatched = true;
          emitLibraryEvent('wordfun:launcher-init', launcherPayload);
        } else {
          emitLibraryEvent('wordfun:sync-data', launcherPayload);
        }
      }
    }
    for (var i = 0; i < libListeners.length; i++) {
      try { libListeners[i](currentLib); } catch (_) {}
    }
  }

  var libraryApi = {
    version: 1,
    mode: 'merge',
    overrideActive: false,
    isMergeMode: function() { return true; },
    isOverrideActive: function() { return false; },
    isReady: function() { return Boolean(currentLib && Array.isArray(currentLib.folders)); },
    getSnapshot: function() { markLibraryAccessed(); return currentLib; },
    getFolders: function() { markLibraryAccessed(); return (currentLib.folders || []).slice(); },
    getAllFolders: function() { markLibraryAccessed(); return (currentLib.folders || []).slice(); },
    listFolders: function() { markLibraryAccessed(); return (currentLib.folders || []).slice(); },
    getCategories: function() { markLibraryAccessed(); return getCategoriesList(); },
    getActiveFolder: function() { markLibraryAccessed(); return currentLib.activeFolder || null; },
    getActiveCategory: function() { markLibraryAccessed(); return currentLib.activeCategory || null; },
    getSelectedFolderId: function() { markLibraryAccessed(); return currentLib.selectedFolderId || ''; },
    getAllItems: function() { markLibraryAccessed(); return getAllItemsList(); },
    getItems: function(folderId) { markLibraryAccessed(); return resolveScopedItems(folderId); },
    getFolderItems: function(folderId) {
      markLibraryAccessed();
      if (typeof folderId !== 'string' || !folderId.trim()) return [];
      return resolveScopedItems(folderId.trim());
    },
    getItemsForFolder: function(folderId) {
      markLibraryAccessed();
      if (typeof folderId !== 'string' || !folderId.trim()) return [];
      return resolveScopedItems(folderId.trim());
    },
    getWords: function(folderId) {
      markLibraryAccessed();
      return resolveScopedItems(folderId).filter(function(it) { return it && it.mode === 'spelling'; });
    },
    getSentences: function(folderId) {
      markLibraryAccessed();
      return resolveScopedItems(folderId).filter(function(it) { return it && it.mode === 'sentence'; });
    },
    getWordTexts: function(folderId) {
      markLibraryAccessed();
      return resolveScopedItems(folderId)
        .filter(function(it) { return it && it.mode === 'spelling' && typeof it.text === 'string'; })
        .map(function(it) { return it.text; });
    },
    getSentenceTexts: function(folderId) {
      markLibraryAccessed();
      return resolveScopedItems(folderId)
        .filter(function(it) { return it && it.mode === 'sentence' && typeof it.text === 'string'; })
        .map(function(it) { return it.text; });
    },
    getTexts: function(folderId) {
      markLibraryAccessed();
      return resolveScopedItems(folderId)
        .filter(function(it) { return it && typeof it.text === 'string'; })
        .map(function(it) { return it.text; });
    },
    mergeItems: mergeItemsHelper,
    mergeTexts: mergeTextsHelper,
    mergeCategories: mergeCategoriesHelper,
    mergeDictionary: mergeDictionaryHelper,
    selectFolder: function(folderId) {
      if (typeof folderId === 'string' && folderId.trim()) {
        postLibHost('library_select_folder', { folderId: folderId.trim() });
      }
    },
    openLibrary: function() {
      postLibHost('library_open', {});
    },
    addItem: function(item) {
      if (!item || typeof item !== 'object') return;
      if (typeof item.text !== 'string' || !item.text.trim()) return;
      var targetFolder = (typeof item.folderId === 'string' && item.folderId.trim())
        ? item.folderId.trim()
        : (currentLib.selectedFolderId || '');
      postLibHost('library_add_item', {
        text: item.text.trim().slice(0, 240),
        mode: item.mode === 'sentence' ? 'sentence' : 'spelling',
        category: typeof item.category === 'string' ? item.category.trim().slice(0, 60) : 'Custom',
        hint: typeof item.hint === 'string' ? item.hint.trim().slice(0, 200) : '',
        folderId: targetFolder
      });
    },
    requestSync: function() {
      postLibHost('library_request', {});
    },
    subscribe: function(cb) {
      if (typeof cb !== 'function') return function() {};
      markLiveSubscriber();
      libListeners.push(cb);
      try { cb(currentLib); } catch (_) {}
      return function() {
        var idx = libListeners.indexOf(cb);
        if (idx !== -1) libListeners.splice(idx, 1);
      };
    },
    onChange: function(cb) {
      return libraryApi.subscribe(cb);
    },
    onPlayItem: function(cb) {
      if (typeof cb !== 'function') return function() {};
      markLiveSubscriber();
      playItemListeners.push(cb);
      return function() {
        var idx = playItemListeners.indexOf(cb);
        if (idx !== -1) playItemListeners.splice(idx, 1);
      };
    },
    get storage() {
      return window.WordFunStorage || null;
    },
    saveGameData: function(gameKey, data) {
      if (window.WordFunStorage && typeof window.WordFunStorage.saveGameData === 'function') {
        return window.WordFunStorage.saveGameData(gameKey, data);
      }
      return Promise.resolve(false);
    },
    loadGameData: function(gameKey) {
      if (window.WordFunStorage && typeof window.WordFunStorage.loadGameData === 'function') {
        return window.WordFunStorage.loadGameData(gameKey);
      }
      return Promise.resolve(null);
    },
    saveFolders: function(folders) {
      if (window.WordFunStorage && typeof window.WordFunStorage.saveFolders === 'function') {
        return window.WordFunStorage.saveFolders(folders);
      }
      return Promise.resolve(false);
    },
    loadFolders: function() {
      if (window.WordFunStorage && typeof window.WordFunStorage.loadFolders === 'function') {
        return window.WordFunStorage.loadFolders();
      }
      return Promise.resolve(null);
    },
    saveSettings: function(settingsObj) {
      if (window.WordFunStorage && typeof window.WordFunStorage.saveSettings === 'function') {
        return window.WordFunStorage.saveSettings(settingsObj);
      }
      return Promise.resolve(false);
    },
    saveProfiles: function(profiles) {
      if (window.WordFunStorage && typeof window.WordFunStorage.saveProfiles === 'function') {
        return window.WordFunStorage.saveProfiles(profiles);
      }
      return Promise.resolve(false);
    },
    loadProfiles: function() {
      if (window.WordFunStorage && typeof window.WordFunStorage.loadProfiles === 'function') {
        return window.WordFunStorage.loadProfiles();
      }
      return Promise.resolve(null);
    }
  };

  window.WordFunLibrary = libraryApi;
  window.__WORDFUN_LIBRARY__ = currentLib;

  var launcherApi = {
    name: 'Word Fun! Game Launcher',
    getPayload: function() {
      markLibraryAccessed();
      var payload = buildLauncherPayload(currentLib);
      var sig = computeLauncherPayloadSig(payload);
      if (sig === lastPulledLauncherSig) {
        // Avoid re-triggering React init -> setCustomFolders -> re-init infinite loops in games
        // like Bubble Pop! Official while keeping the returned payload shape valid.
        return {
          folders: [],
          selectedFolderId: payload.selectedFolderId
        };
      }
      lastPulledLauncherSig = sig;
      lastEventLauncherSig = sig;
      if (payload.folders.length > 0) {
        launcherInitDispatched = true;
      }
      return payload;
    },
    onGameReady: function(info) {
      markLiveSubscriber();
      postLibHost('game_ready', info && typeof info === 'object' ? info : {});
    },
    onDataSync: function(snapshot) {
      postLibHost('game_data_sync', snapshot && typeof snapshot === 'object' ? snapshot : {});
    },
    onRoundComplete: function(result) {
      postLibHost('round_complete', result && typeof result === 'object' ? result : {});
    },
    exitToLauncher: function() {
      postLibHost('exit_to_launcher', {});
    }
  };
  window.WordFunLauncher = launcherApi;
  window.__WORD_FUN_LAUNCHER__ = launcherApi;

  // Detect games that listen to DOM library / launcher sync events directly
  if (typeof window.addEventListener === 'function' && !window.__WORDFUN_LIB_EVT_PATCHED__) {
    window.__WORDFUN_LIB_EVT_PATCHED__ = true;
    var origAddEvt = window.addEventListener.bind(window);
    var origRemEvt = typeof window.removeEventListener === 'function'
      ? window.removeEventListener.bind(window)
      : null;
    window.addEventListener = function(type, listener, options) {
      if (type === 'wordfun:library-update' || type === 'wordfun:sync-data') {
        markLiveSubscriber();
        if (type === 'wordfun:sync-data' && typeof listener === 'function' && launcherSyncDomListeners.indexOf(listener) === -1) {
          launcherSyncDomListeners.push(listener);
        }
      } else if (type === 'wordfun:library-ready' || type === 'wordfun:launcher-init') {
        markLibraryAccessed();
        if (type === 'wordfun:launcher-init' && typeof listener === 'function' && launcherInitDomListeners.indexOf(listener) === -1) {
          launcherInitDomListeners.push(listener);
          if (!launcherInitDispatched && lastPulledLauncherSig === null && lastEventLauncherSig === null && !pendingDomInitReplay) {
            pendingDomInitReplay = true;
            setTimeout(function() {
              pendingDomInitReplay = false;
              if (!launcherInitDispatched && lastPulledLauncherSig === null && lastEventLauncherSig === null && launcherInitDomListeners.length > 0) {
                var replayPayload = buildLauncherPayload(currentLib);
                var replaySig = computeLauncherPayloadSig(replayPayload);
                if (replayPayload.folders.length > 0) {
                  lastEventLauncherSig = replaySig;
                  lastPulledLauncherSig = replaySig;
                  launcherInitDispatched = true;
                  emitLibraryEvent('wordfun:launcher-init', replayPayload);
                }
              }
            }, 0);
          }
        }
      }
      return origAddEvt(type, listener, options);
    };
    if (origRemEvt) {
      window.removeEventListener = function(type, listener, options) {
        if (type === 'wordfun:launcher-init') {
          var idxInit = launcherInitDomListeners.indexOf(listener);
          if (idxInit !== -1) launcherInitDomListeners.splice(idxInit, 1);
        } else if (type === 'wordfun:sync-data') {
          var idxSync = launcherSyncDomListeners.indexOf(listener);
          if (idxSync !== -1) launcherSyncDomListeners.splice(idxSync, 1);
        }
        return origRemEvt(type, listener, options);
      };
    }
  }

  // Virtual JSON fetch endpoints for /wordfun/*.json (full merge & categorized folder support)
  if (typeof window.fetch === 'function' && !window.__WORDFUN_LIB_FETCH_PATCHED__) {
    window.__WORDFUN_LIB_FETCH_PATCHED__ = true;
    var prevFetch = window.fetch.bind(window);
    window.fetch = function(input, init) {
      var reqUrl = typeof input === 'string' ? input : (input && typeof input.url === 'string' ? input.url : '');
      if (typeof reqUrl === 'string') {
        var cleanPath = reqUrl.trim().split('?')[0].split('#')[0].replace(/^\\.?\\/+/, '').toLowerCase();
        var payload = null;
        if (cleanPath === 'wordfun/library.json') payload = currentLib;
        else if (cleanPath === 'wordfun/folders.json') payload = currentLib.folders || [];
        else if (cleanPath === 'wordfun/categories.json') payload = getCategoriesList();
        else if (cleanPath === 'wordfun/active-category.json') payload = currentLib.activeCategory || null;
        else if (cleanPath === 'wordfun/items.json') payload = getActiveItemsList();
        else if (cleanPath === 'wordfun/all-items.json') payload = getAllItemsList();
        else if (cleanPath === 'wordfun/words.json') payload = currentLib.words || [];
        else if (cleanPath === 'wordfun/all-words.json') payload = currentLib.allWords || getAllItemsList().filter(function(it) { return it.mode === 'spelling'; });
        else if (cleanPath === 'wordfun/sentences.json') payload = currentLib.sentences || [];
        else if (cleanPath === 'wordfun/all-sentences.json') payload = currentLib.allSentences || getAllItemsList().filter(function(it) { return it.mode === 'sentence'; });
        else if (cleanPath === 'wordfun/texts.json') payload = currentLib.activeTexts || getActiveItemsList().map(function(it) { return it.text; });
        else if (cleanPath === 'wordfun/all-texts.json') payload = currentLib.allTexts || getAllItemsList().map(function(it) { return it.text; });
        if (payload !== null) {
          markLibraryAccessed();
          return Promise.resolve(new Response(JSON.stringify(payload), {
            status: 200,
            statusText: 'OK',
            headers: { 'Content-Type': 'application/json; charset=utf-8' }
          }));
        }
      }
      return prevFetch(input, init);
    };
  }

  // Listen for live host updates when user switches folders or edits words/sentences
  window.addEventListener('message', function(ev) {
    if (ev.source !== window.parent) return;
    var msg = ev.data;
    if (!msg || typeof msg !== 'object' || msg.source !== HOST_TAG) return;
    if (msg.kind === 'library_sync' && msg.payload) {
      applyLibrarySnapshot(msg.payload);
    } else if (msg.kind === 'play_item' && msg.payload) {
      emitLibraryEvent('wordfun:play-item', msg.payload);
      for (var j = 0; j < playItemListeners.length; j++) {
        try { playItemListeners[j](msg.payload); } catch (_) {}
      }
    }
  });

  if (seedLibrary && typeof seedLibrary === 'object') {
    libReadyDispatched = true;
    setTimeout(function() {
      emitLibraryEvent('wordfun:library-ready', currentLib);
      if (launcherInitDomListeners.length > 0 && lastPulledLauncherSig === null) {
        var bootPayload = buildLauncherPayload(currentLib);
        var bootSig = computeLauncherPayloadSig(bootPayload);
        if (bootPayload.folders.length > 0 && bootSig !== lastEventLauncherSig) {
          lastEventLauncherSig = bootSig;
          lastPulledLauncherSig = bootSig;
          launcherInitDispatched = true;
          emitLibraryEvent('wordfun:launcher-init', bootPayload);
        }
      }
    }, 0);
  }
  postLibHost('library_request', {});
`;
}

/**
 * Generate a standalone companion `<script data-wordfun-library="1">` for
 * hydrating previously packaged games whose runtime shim pre-dates the Global Library SDK.
 */
export function buildLibraryCompanionTag(
  initialLibrary: WordFunLibrarySnapshot | null = null
): string {
  const serializedLibrary = initialLibrary
    ? escapeInlineScript(JSON.stringify(initialLibrary))
    : 'null';
  const wrapLegacyStorage = `
  // Mirror strict global folder keys inside legacy localStorage shim too
  try {
    if (!window.__WORDFUN_LIB_STORAGE_WRAPPED__ && window.localStorage) {
      window.__WORDFUN_LIB_STORAGE_WRAPPED__ = true;
      var baseLs = window.localStorage;
      var wrappedLs = new Proxy(baseLs, {
        get: function(target, prop) {
          if (prop === 'getItem') {
            return function(k) {
              var sk = String(k);
              var mirrored = window.__WORDFUN_LIB_STORAGE_GET__ ? window.__WORDFUN_LIB_STORAGE_GET__(sk) : null;
              if (mirrored !== null) return mirrored;
              return target.getItem(sk);
            };
          }
          if (prop === 'setItem') {
            return function(k, v) {
              var sk = String(k);
              if (window.__WORDFUN_LIB_STORAGE_GET__ && window.__WORDFUN_LIB_STORAGE_GET__(sk) !== null) return;
              return target.setItem(sk, v);
            };
          }
          if (typeof prop === 'string' && !(prop in target)) {
            var direct = window.__WORDFUN_LIB_STORAGE_GET__ ? window.__WORDFUN_LIB_STORAGE_GET__(prop) : null;
            if (direct !== null) return direct;
          }
          var val = target[prop];
          return typeof val === 'function' ? val.bind(target) : val;
        }
      });
      Object.defineProperty(window, 'localStorage', { value: wrappedLs, configurable: true });
    }
  } catch (_) {}
`;
  const code = `(function(){\n'use strict';\n${buildLibraryBridgeBody(serializedLibrary)}\n${wrapLegacyStorage}\n})();`;
  return `<script data-wordfun-library="1">${escapeInlineScript(code)}</script>`;
}

/**
 * Generates an inline script body that intercepts embedded game `requestFullscreen`
 * and `exitFullscreen` calls and promotes them to the host launcher's root document
 * via `postMessage`. That keeps the game visually full-screen while allowing the
 * launcher's Global Library modal to render on top instead of being hidden behind
 * the iframe's browser Top Layer. Falls back cleanly to native fullscreen when the
 * game runs standalone or if host fullscreen is denied.
 */
function buildFullscreenBridgeBody(): string {
  return `
  (function(){
    if (window.__WORDFUN_FS_BRIDGE_INSTALLED__) return;
    window.__WORDFUN_FS_BRIDGE_INSTALLED__ = true;
    var FS_BRIDGE_TAG = 'WORDFUN_CUSTOM_GAME';
    var FS_HOST_TAG = 'WORDFUN_HOST';
    var origElProto = window.Element && Element.prototype;
    var origDocProto = window.Document && Document.prototype;
    if (!origElProto || !origDocProto) return;

    var origReqFs = origElProto.requestFullscreen || origElProto.webkitRequestFullscreen || origElProto.msRequestFullscreen || null;
    var origExitFs = origDocProto.exitFullscreen || origDocProto.webkitExitFullscreen || origDocProto.msExitFullscreen || null;

    function getDescriptor(prop) {
      try {
        return Object.getOwnPropertyDescriptor(document, prop) || Object.getOwnPropertyDescriptor(origDocProto, prop) || null;
      } catch (_) {
        return null;
      }
    }

    var fsElDesc = getDescriptor('fullscreenElement');
    var webkitFsElDesc = getDescriptor('webkitFullscreenElement');
    var msFsElDesc = getDescriptor('msFullscreenElement');

    function getNativeFsEl() {
      try {
        if (fsElDesc && typeof fsElDesc.get === 'function') {
          var el = fsElDesc.get.call(document);
          if (el) return el;
        }
        if (webkitFsElDesc && typeof webkitFsElDesc.get === 'function') {
          var wel = webkitFsElDesc.get.call(document);
          if (wel) return wel;
        }
        if (msFsElDesc && typeof msFsElDesc.get === 'function') {
          var mel = msFsElDesc.get.call(document);
          if (mel) return mel;
        }
      } catch (_) {}
      return null;
    }

    var hostFullscreenActive = false;
    var virtualFsEl = null;
    var pendingFsTarget = null;
    var pendingFsResolvers = [];
    var pendingFsTimer = null;

    function isEmbeddedInLauncher() {
      try {
        return Boolean(window.parent && window.parent !== window);
      } catch (_) {
        return false;
      }
    }

    function postFsHost(kind, payload) {
      try {
        if (window.parent && window.parent !== window) {
          window.parent.postMessage({ source: FS_BRIDGE_TAG, kind: kind, payload: payload }, '*');
        }
      } catch (_) {}
    }

    function flushPendingResolvers() {
      if (pendingFsTimer !== null) {
        clearTimeout(pendingFsTimer);
        pendingFsTimer = null;
      }
      var list = pendingFsResolvers.splice(0, pendingFsResolvers.length);
      for (var i = 0; i < list.length; i++) {
        try { list[i](); } catch (_) {}
      }
    }

    function emitFsChange(target) {
      try {
        var evt = typeof Event === 'function' ? new Event('fullscreenchange', { bubbles: true }) : null;
        if (evt) {
          if (
            target &&
            target !== document &&
            target.isConnected !== false &&
            typeof target.dispatchEvent === 'function'
          ) {
            target.dispatchEvent(evt);
          } else {
            document.dispatchEvent(evt);
          }
        }
      } catch (_) {}
      try {
        var wevt = typeof Event === 'function' ? new Event('webkitfullscreenchange', { bubbles: true }) : null;
        if (wevt) document.dispatchEvent(wevt);
      } catch (_) {}
    }

    function currentVirtualFsEl() {
      return getNativeFsEl() || (hostFullscreenActive ? (virtualFsEl || document.documentElement || document.body) : null);
    }

    function defineDocGetter(prop, getter) {
      try {
        Object.defineProperty(document, prop, {
          configurable: true,
          enumerable: true,
          get: getter
        });
      } catch (_) {}
    }

    defineDocGetter('fullscreenElement', currentVirtualFsEl);
    defineDocGetter('webkitFullscreenElement', currentVirtualFsEl);
    defineDocGetter('msFullscreenElement', currentVirtualFsEl);
    defineDocGetter('fullscreen', function() { return Boolean(currentVirtualFsEl()); });
    defineDocGetter('webkitIsFullScreen', function() { return Boolean(currentVirtualFsEl()); });

    function patchedRequestFullscreen() {
      var target = this || document.documentElement;
      if (!isEmbeddedInLauncher()) {
        if (typeof origReqFs === 'function') {
          try {
            return Promise.resolve(origReqFs.apply(target, arguments));
          } catch (err) {
            return Promise.reject(err);
          }
        }
        return Promise.resolve();
      }
      if (hostFullscreenActive) {
        virtualFsEl = target;
        return Promise.resolve();
      }
      pendingFsTarget = target;
      return new Promise(function(resolve) {
        pendingFsResolvers.push(resolve);
        if (pendingFsTimer !== null) clearTimeout(pendingFsTimer);
        pendingFsTimer = setTimeout(function() {
          pendingFsTarget = null;
          flushPendingResolvers();
        }, 700);
        postFsHost('fullscreen_request', { enter: true });
      });
    }

    function patchedExitFullscreen() {
      var nativeEl = getNativeFsEl();
      if (nativeEl && typeof origExitFs === 'function') {
        try {
          var res = origExitFs.apply(document, arguments);
          if (!hostFullscreenActive) return Promise.resolve(res);
        } catch (_) {}
      }
      if (!isEmbeddedInLauncher()) {
        return Promise.resolve();
      }
      if (!hostFullscreenActive) {
        return Promise.resolve();
      }
      return new Promise(function(resolve) {
        pendingFsResolvers.push(resolve);
        if (pendingFsTimer !== null) clearTimeout(pendingFsTimer);
        pendingFsTimer = setTimeout(function() {
          flushPendingResolvers();
        }, 700);
        postFsHost('fullscreen_request', { enter: false });
      });
    }

    try { origElProto.requestFullscreen = patchedRequestFullscreen; } catch (_) {}
    try { if ('webkitRequestFullscreen' in origElProto) origElProto.webkitRequestFullscreen = patchedRequestFullscreen; } catch (_) {}
    try { if ('msRequestFullscreen' in origElProto) origElProto.msRequestFullscreen = patchedRequestFullscreen; } catch (_) {}
    try { origDocProto.exitFullscreen = patchedExitFullscreen; } catch (_) {}
    try { if ('webkitExitFullscreen' in origDocProto) origDocProto.webkitExitFullscreen = patchedExitFullscreen; } catch (_) {}
    try { if ('msExitFullscreen' in origDocProto) origDocProto.msExitFullscreen = patchedExitFullscreen; } catch (_) {}

    window.addEventListener('message', function(ev) {
      if (ev.source !== window.parent) return;
      var msg = ev.data;
      if (!msg || typeof msg !== 'object' || msg.source !== FS_HOST_TAG) return;
      if (msg.kind !== 'fullscreen_sync' || !msg.payload) return;

      var payload = msg.payload;
      if (payload.fallbackNative && pendingFsTarget && typeof origReqFs === 'function') {
        var fallbackEl = pendingFsTarget;
        pendingFsTarget = null;
        try {
          Promise.resolve(origReqFs.call(fallbackEl)).catch(function() {}).finally(flushPendingResolvers);
        } catch (_) {
          flushPendingResolvers();
        }
        return;
      }

      var nextActive = Boolean(payload.isFullscreen) && !getNativeFsEl();
      var prevActive = hostFullscreenActive;
      var prevTarget = virtualFsEl;
      hostFullscreenActive = nextActive;
      virtualFsEl = nextActive ? (pendingFsTarget || virtualFsEl || document.documentElement || document.body) : null;
      pendingFsTarget = null;
      flushPendingResolvers();

      if (nextActive !== prevActive) {
        emitFsChange(nextActive ? virtualFsEl : prevTarget);
      }
    });
  })();
`;
}

/**
 * Standalone companion `<script data-wordfun-fullscreen="1">` injected during hydration
 * for previously compiled offline game bundles that pre-date the fullscreen promotion bridge.
 */
export function buildFullscreenCompanionTag(): string {
  const code = `(function(){\n'use strict';\n${buildFullscreenBridgeBody()}\n})();`;
  return `<script data-wordfun-fullscreen="1">${escapeInlineScript(code)}</script>`;
}

/**
 * Generate the self-contained runtime bridge `<script>` injected at the top of `<head>`.
 * Handles:
 *  - Isolated per-game `localStorage` & `sessionStorage` shim synced to host via `postMessage`
 *    (plus automatic read-only central library keys `wordfun_folders_v1`, `wordfun_items_v4`, etc.)
/**
 * Generates Section 3 of the runtime shim:
 *  - Isolated per-game `localStorage` & `sessionStorage` with complete Proxy traps (`has`, `ownKeys`, `set`, `deleteProperty`)
 *  - Host-synced `indexedDB` sandbox shim when opaque `srcdoc` origins block native IndexedDB
 *  - Live `storage_snapshot_request` & `pagehide` flush so manual/auto GitHub saves capture 100% of current game settings & profiles
 */
function buildStorageBridgeBody(serializedStorage: string): string {
  return `  var BLOCKED_LS_KEYS = { '__proto__': 1, 'constructor': 1, 'prototype': 1, '__wfHydrateSilent': 1 };
  function isSafeStorageKey(k) {
    return typeof k === 'string' && k.length > 0 && !Object.prototype.hasOwnProperty.call(BLOCKED_LS_KEYS, k);
  }
  function isEphemeralHostMirrorKey(k) {
    if (typeof k !== 'string') return true;
    if (/wordfun[_-]?cache/i.test(k) || k === '__wfHydrateSilent') return true;
    return k === 'wordfun_folders_v1' || k === 'wordfun_items_v4' || k === 'wordfun_settings_v4' || k === 'wordfun_library_v1';
  }
  function needsStorageShim(name) {
    try {
      var s = window[name];
      if (!s) return true;
      var k = '__wf_probe__';
      s.setItem(k, '1');
      s.removeItem(k);
      return false;
    } catch (_) {
      return true;
    }
  }
  function isOpaqueSandboxContext() {
    try {
      if (!window.location) return true;
      if (window.location.origin === 'null' || window.location.protocol === 'about:' || window.location.protocol === 'blob:') {
        return true;
      }
    } catch (_) {
      return true;
    }
    return false;
  }
  var storageChangeListeners = [];
  function notifyStorageChange(detail) {
    try {
      window.dispatchEvent(new CustomEvent('wordfun:storage-sync', { detail: detail }));
    } catch (_) {}
    for (var i = 0; i < storageChangeListeners.length; i++) {
      try { storageChangeListeners[i](detail); } catch (_) {}
    }
  }
  function makeMemStorage(initial, persistToHost, onHydrateRegister) {
    var store = Object.create(null);
    if (initial && typeof initial === 'object') {
      Object.keys(initial).forEach(function(k) {
        if (isSafeStorageKey(k) && typeof initial[k] === 'string') store[k] = initial[k];
      });
    }
    var api = {
      get length() { return Object.keys(store).length; },
      key: function(i) { var keys = Object.keys(store); return i >= 0 && i < keys.length ? keys[i] : null; },
      getItem: function(k) {
        var sk = String(k);
        if (!isSafeStorageKey(sk)) return null;
        if (persistToHost && typeof window.__WORDFUN_LIB_STORAGE_GET__ === 'function') {
          var mirrored = window.__WORDFUN_LIB_STORAGE_GET__(sk);
          if (mirrored !== null) return mirrored;
        }
        return Object.prototype.hasOwnProperty.call(store, sk) ? store[sk] : null;
      },
      setItem: function(k, v) {
        var sk = String(k); var sv = String(v);
        if (!isSafeStorageKey(sk)) return;
        if (persistToHost && typeof window.__WORDFUN_LIB_STORAGE_GET__ === 'function' && window.__WORDFUN_LIB_STORAGE_GET__(sk) !== null) {
          return;
        }
        var isUnchanged = Object.prototype.hasOwnProperty.call(store, sk) && store[sk] === sv;
        store[sk] = sv;
        if (persistToHost && !isUnchanged) {
          postHost('storage_set', { key: sk, value: sv });
          notifyStorageChange({ action: 'set', key: sk, value: sv });
        }
      },
      removeItem: function(k) {
        var sk = String(k);
        if (!isSafeStorageKey(sk)) return;
        var existed = Object.prototype.hasOwnProperty.call(store, sk);
        delete store[sk];
        if (persistToHost && existed) {
          postHost('storage_remove', { key: sk });
          notifyStorageChange({ action: 'remove', key: sk });
        }
      },
      clear: function() {
        var hadKeys = Object.keys(store).length > 0;
        store = Object.create(null);
        if (persistToHost && hadKeys) {
          postHost('storage_clear', {});
          notifyStorageChange({ action: 'clear' });
        }
      }
    };
    var proxy = new Proxy(api, {
      get: function(target, prop) {
        if (prop in target) return typeof target[prop] === 'function' ? target[prop].bind(target) : target[prop];
        if (typeof prop === 'string' && isSafeStorageKey(prop)) {
          if (persistToHost && typeof window.__WORDFUN_LIB_STORAGE_GET__ === 'function') {
            var directMirror = window.__WORDFUN_LIB_STORAGE_GET__(prop);
            if (directMirror !== null) return directMirror;
          }
          if (Object.prototype.hasOwnProperty.call(store, prop)) return store[prop];
        }
        return undefined;
      },
      has: function(target, prop) {
        if (prop in target) return true;
        return typeof prop === 'string' && isSafeStorageKey(prop) && Object.prototype.hasOwnProperty.call(store, prop);
      },
      set: function(target, prop, value) {
        if (typeof prop === 'string' && !(prop in target) && isSafeStorageKey(prop)) {
          target.setItem(prop, value);
          return true;
        }
        return false;
      },
      deleteProperty: function(target, prop) {
        if (typeof prop === 'string' && isSafeStorageKey(prop)) { target.removeItem(prop); return true; }
        return false;
      },
      ownKeys: function() { return Object.keys(store); },
      getOwnPropertyDescriptor: function(target, prop) {
        if (typeof prop === 'string' && isSafeStorageKey(prop) && Object.prototype.hasOwnProperty.call(store, prop)) {
          return { enumerable: true, configurable: true, value: store[prop] };
        }
        return Object.getOwnPropertyDescriptor(target, prop);
      }
    });
    if (typeof onHydrateRegister === 'function') {
      onHydrateRegister(function(nextMap, replaceAll) {
        if (replaceAll) store = Object.create(null);
        if (nextMap && typeof nextMap === 'object') {
          Object.keys(nextMap).forEach(function(k) {
            if (isSafeStorageKey(k) && typeof nextMap[k] === 'string' && !isEphemeralHostMirrorKey(k)) {
              store[k] = nextMap[k];
            }
          });
        }
      });
    }
    return proxy;
  }

  var seedStorage = ${serializedStorage};
  var localProxyRef = null;
  var localHydrateSilent = null;
  var sessionProxyRef = null;
  var lsNeedsShim = needsStorageShim('localStorage');
  if (lsNeedsShim) {
    try {
      localProxyRef = makeMemStorage(seedStorage, true, function(fn) { localHydrateSilent = fn; });
      Object.defineProperty(window, 'localStorage', { value: localProxyRef, configurable: true });
    } catch (_) {}
  } else {
    try {
      var nativeLs = window.localStorage;
      if (seedStorage && typeof seedStorage === 'object') {
        Object.keys(seedStorage).forEach(function(k) {
          if (isSafeStorageKey(k) && typeof seedStorage[k] === 'string') {
            try { nativeLs.setItem(k, seedStorage[k]); } catch (_) {}
          }
        });
      }
      var mirroredLs = new Proxy(nativeLs, {
        get: function(target, prop) {
          if (prop === 'getItem') {
            return function(k) {
              var sk = String(k);
              if (!isSafeStorageKey(sk)) return null;
              var mirrored = typeof window.__WORDFUN_LIB_STORAGE_GET__ === 'function'
                ? window.__WORDFUN_LIB_STORAGE_GET__(sk)
                : null;
              if (mirrored !== null) return mirrored;
              return target.getItem(sk);
            };
          }
          if (prop === 'setItem') {
            return function(k, v) {
              var sk = String(k);
              var sv = String(v);
              if (!isSafeStorageKey(sk)) return;
              if (typeof window.__WORDFUN_LIB_STORAGE_GET__ === 'function' && window.__WORDFUN_LIB_STORAGE_GET__(sk) !== null) {
                return;
              }
              var res = target.setItem(sk, sv);
              postHost('storage_set', { key: sk, value: sv });
              notifyStorageChange({ action: 'set', key: sk, value: sv });
              return res;
            };
          }
          if (prop === 'removeItem') {
            return function(k) {
              var sk = String(k);
              if (!isSafeStorageKey(sk)) return;
              if (typeof window.__WORDFUN_LIB_STORAGE_GET__ === 'function' && window.__WORDFUN_LIB_STORAGE_GET__(sk) !== null) {
                return;
              }
              var res = target.removeItem(sk);
              postHost('storage_remove', { key: sk });
              notifyStorageChange({ action: 'remove', key: sk });
              return res;
            };
          }
          if (prop === 'clear') {
            return function() {
              var res = target.clear();
              postHost('storage_clear', {});
              notifyStorageChange({ action: 'clear' });
              return res;
            };
          }
          if (typeof prop === 'string' && !(prop in target) && isSafeStorageKey(prop) && typeof window.__WORDFUN_LIB_STORAGE_GET__ === 'function') {
            var direct = window.__WORDFUN_LIB_STORAGE_GET__(prop);
            if (direct !== null) return direct;
          }
          var val = target[prop];
          return typeof val === 'function' ? val.bind(target) : val;
        },
        set: function(target, prop, value) {
          if (typeof prop === 'string' && !(prop in target) && isSafeStorageKey(prop)) {
            if (typeof window.__WORDFUN_LIB_STORAGE_GET__ === 'function' && window.__WORDFUN_LIB_STORAGE_GET__(prop) !== null) {
              return true;
            }
            var sv = String(value);
            target.setItem(prop, sv);
            postHost('storage_set', { key: prop, value: sv });
            notifyStorageChange({ action: 'set', key: prop, value: sv });
            return true;
          }
          return false;
        },
        deleteProperty: function(target, prop) {
          if (typeof prop === 'string' && isSafeStorageKey(prop)) {
            target.removeItem(prop);
            postHost('storage_remove', { key: prop });
            notifyStorageChange({ action: 'remove', key: prop });
            return true;
          }
          return false;
        }
      });
      localProxyRef = mirroredLs;
      Object.defineProperty(window, 'localStorage', { value: mirroredLs, configurable: true });
    } catch (_) {}
  }

  if (needsStorageShim('sessionStorage')) {
    try {
      sessionProxyRef = makeMemStorage({}, false);
      Object.defineProperty(window, 'sessionStorage', { value: sessionProxyRef, configurable: true });
    } catch (_) {}
  }

  // Prevent Storage.prototype.setItem.call(localStorage, ...) from throwing Illegal invocation on shimmed Proxy
  try {
    if (window.Storage && window.Storage.prototype) {
      var sp = window.Storage.prototype;
      var origSpGet = sp.getItem;
      var origSpSet = sp.setItem;
      var origSpRem = sp.removeItem;
      var origSpClr = sp.clear;
      var origSpKey = sp.key;
      var isWrappedRef = function(ctx) {
        return ctx && (ctx === localProxyRef || ctx === sessionProxyRef || ctx === window.localStorage || ctx === window.sessionStorage);
      };
      sp.getItem = function(k) { return isWrappedRef(this) ? this.getItem(k) : origSpGet.call(this, k); };
      sp.setItem = function(k, v) { return isWrappedRef(this) ? this.setItem(k, v) : origSpSet.call(this, k, v); };
      sp.removeItem = function(k) { return isWrappedRef(this) ? this.removeItem(k) : origSpRem.call(this, k); };
      sp.clear = function() { return isWrappedRef(this) ? this.clear() : origSpClr.call(this); };
      sp.key = function(i) { return isWrappedRef(this) ? this.key(i) : origSpKey.call(this, i); };
    }
  } catch (_) {}

  // Safe isolated virtual document.cookie shim when sandboxed srcdoc blocks native cookies
  (function() {
    var cookiesBlocked = false;
    try {
      void document.cookie;
    } catch (_) {
      cookiesBlocked = true;
    }
    if (!cookiesBlocked) return;
    var COOKIE_STORE_KEY = '__wf_cookies_v1__';
    function readCookieMap() {
      try {
        var raw = window.localStorage.getItem(COOKIE_STORE_KEY);
        var parsed = raw ? JSON.parse(raw) : null;
        return parsed && typeof parsed === 'object' ? parsed : {};
      } catch (_) {
        return {};
      }
    }
    function writeCookieMap(map) {
      try {
        window.localStorage.setItem(COOKIE_STORE_KEY, JSON.stringify(map));
      } catch (_) {}
    }
    try {
      Object.defineProperty(document, 'cookie', {
        configurable: true,
        get: function() {
          var map = readCookieMap();
          return Object.keys(map).map(function(k) { return k + '=' + map[k]; }).join('; ');
        },
        set: function(cookieStr) {
          var s = String(cookieStr || '');
          var first = s.split(';')[0];
          var eq = first.indexOf('=');
          if (eq <= 0) return;
          var name = first.slice(0, eq).trim();
          var val = first.slice(eq + 1).trim();
          if (!isSafeStorageKey(name)) return;
          var map = readCookieMap();
          if (/max-age\s*=\s*0/i.test(s)) {
            delete map[name];
          } else {
            map[name] = val;
          }
          writeCookieMap(map);
        }
      });
    } catch (_) {}
  })();

  // 3B. Persistent IndexedDB sandbox shim backed by localStorage (synced to host & GitHub)
  // Always installs in opaque srcdoc origins (where native indexedDB.open fails asynchronously)
  // or whenever native indexedDB is blocked/unavailable.
  (function() {
    var needsIdbShim = lsNeedsShim || isOpaqueSandboxContext();
    if (!needsIdbShim) {
      try {
        var idb = window.indexedDB;
        if (!idb || typeof idb.open !== 'function') {
          needsIdbShim = true;
        }
      } catch (_) {
        needsIdbShim = true;
      }
    }
    if (!needsIdbShim) return;

    var IDB_PREFIX = '__wf_idb_v1__::';
    function asyncTick(fn) { setTimeout(fn, 0); }
    function loadDbState(dbName) {
      try {
        var raw = window.localStorage.getItem(IDB_PREFIX + dbName);
        if (raw) {
          var parsed = JSON.parse(raw);
          if (parsed && typeof parsed === 'object' && parsed.stores) return parsed;
        }
      } catch (_) {}
      return { version: 1, stores: {} };
    }
    function saveDbState(dbName, state) {
      try {
        window.localStorage.setItem(IDB_PREFIX + dbName, JSON.stringify(state));
      } catch (_) {}
    }
    function attachEvents(target) {
      var listeners = Object.create(null);
      target.addEventListener = function(type, fn) {
        if (typeof fn !== 'function') return;
        if (!listeners[type]) listeners[type] = [];
        listeners[type].push(fn);
      };
      target.removeEventListener = function(type, fn) {
        if (!listeners[type]) return;
        listeners[type] = listeners[type].filter(function(f) { return f !== fn; });
      };
      target._emit = function(type, ev) {
        var prop = target['on' + type];
        if (typeof prop === 'function') {
          try { prop.call(target, ev); } catch (_) {}
        }
        var list = listeners[type];
        if (Array.isArray(list)) {
          for (var i = 0; i < list.length; i++) {
            try { list[i].call(target, ev); } catch (_) {}
          }
        }
      };
      return target;
    }
    function makeNameList(namesFn) {
      return {
        get length() { return namesFn().length; },
        contains: function(name) { return namesFn().indexOf(name) !== -1; },
        item: function(idx) { var arr = namesFn(); return idx >= 0 && idx < arr.length ? arr[idx] : null; }
      };
    }
    function makeReq(executor) {
      var req = attachEvents({ result: undefined, error: null, readyState: 'pending', onsuccess: null, onerror: null, onupgradeneeded: null });
      asyncTick(function() { executor(req); });
      return req;
    }
    function matchesQuery(key, query) {
      if (query === undefined || query === null) return true;
      if (typeof query === 'object' && query.__isWfKeyRange) {
        if (typeof query.includes === 'function') return query.includes(key);
      }
      return String(key) === String(query);
    }
    function makeStoreApi(dbName, state, storeName, tx) {
      function getStore() {
        if (!state.stores[storeName]) {
          state.stores[storeName] = { keyPath: null, autoIncrement: false, nextId: 1, indexes: {}, rows: {} };
        }
        if (!state.stores[storeName].indexes) state.stores[storeName].indexes = {};
        return state.stores[storeName];
      }
      function commitOp(fn) {
        return makeReq(function(req) {
          try {
            var res = fn(getStore());
            saveDbState(dbName, state);
            req.result = res;
            req.readyState = 'done';
            req._emit('success', { target: req });
          } catch (err) {
            req.error = err;
            req.readyState = 'done';
            req._emit('error', { target: req });
          }
          tx._finishOp();
        });
      }
      function readOp(fn) {
        return makeReq(function(req) {
          try {
            var res = fn(getStore());
            req.result = res;
            req.readyState = 'done';
            req._emit('success', { target: req });
          } catch (err) {
            req.error = err;
            req.readyState = 'done';
            req._emit('error', { target: req });
          }
          tx._finishOp();
        });
      }
      function resolveKey(storeObj, val, explicitKey) {
        if (explicitKey !== undefined) return String(explicitKey);
        if (storeObj.keyPath && val && typeof val === 'object' && val[storeObj.keyPath] !== undefined) {
          return String(val[storeObj.keyPath]);
        }
        if (storeObj.autoIncrement) {
          var id = storeObj.nextId++;
          if (storeObj.keyPath && val && typeof val === 'object') val[storeObj.keyPath] = id;
          return String(id);
        }
        return String(Date.now()) + '_' + Math.random().toString(36).slice(2, 7);
      }
      function makeCursorReq(entriesFn, keysOnly) {
        var req = attachEvents({ result: null, error: null, readyState: 'pending', onsuccess: null, onerror: null });
        var idx = 0;
        var entries = null;
        function step() {
          if (entries === null) {
            try { entries = entriesFn(); } catch (err) {
              req.error = err; req.readyState = 'done'; req._emit('error', { target: req }); tx._finishOp(); return;
            }
          }
          if (idx >= entries.length) {
            req.result = null; req.readyState = 'done'; req._emit('success', { target: req }); tx._finishOp(); return;
          }
          var curEntry = entries[idx++];
          req.result = {
            key: curEntry.key,
            primaryKey: curEntry.primaryKey,
            value: keysOnly ? undefined : curEntry.value,
            continue: function() { asyncTick(step); },
            advance: function(cnt) { idx += Math.max(0, (Number(cnt) || 1) - 1); asyncTick(step); },
            update: function(nextVal) {
              return commitOp(function(s) { s.rows[String(curEntry.primaryKey)] = nextVal; return curEntry.primaryKey; });
            },
            delete: function() {
              return commitOp(function(s) { delete s.rows[String(curEntry.primaryKey)]; return undefined; });
            }
          };
          req.readyState = 'done';
          req._emit('success', { target: req });
        }
        asyncTick(step);
        return req;
      }
      return {
        name: storeName,
        get keyPath() { return getStore().keyPath; },
        get autoIncrement() { return Boolean(getStore().autoIncrement); },
        indexNames: makeNameList(function() { return Object.keys(getStore().indexes || {}); }),
        createIndex: function(indexName, keyPath, opts) {
          var s = getStore();
          s.indexes[String(indexName)] = { keyPath: String(keyPath || indexName), unique: Boolean(opts && opts.unique) };
          saveDbState(dbName, state);
          return this.index(String(indexName));
        },
        deleteIndex: function(indexName) {
          var s = getStore();
          delete s.indexes[String(indexName)];
          saveDbState(dbName, state);
        },
        index: function(indexName) {
          var s = getStore();
          var meta = s.indexes[String(indexName)] || { keyPath: String(indexName) };
          function getIndexEntries(query) {
            return Object.keys(s.rows).map(function(pk) {
              var row = s.rows[pk];
              var idxKey = row && typeof row === 'object' ? row[meta.keyPath] : undefined;
              return { key: idxKey, primaryKey: pk, value: row };
            }).filter(function(e) { return e.key !== undefined && matchesQuery(e.key, query); });
          }
          return {
            name: String(indexName),
            keyPath: meta.keyPath,
            get: function(q) { return readOp(function() { var list = getIndexEntries(q); return list.length ? list[0].value : undefined; }); },
            getKey: function(q) { return readOp(function() { var list = getIndexEntries(q); return list.length ? list[0].primaryKey : undefined; }); },
            getAll: function(q) { return readOp(function() { return getIndexEntries(q).map(function(e) { return e.value; }); }); },
            getAllKeys: function(q) { return readOp(function() { return getIndexEntries(q).map(function(e) { return e.primaryKey; }); }); },
            count: function(q) { return readOp(function() { return getIndexEntries(q).length; }); },
            openCursor: function(q) { return makeCursorReq(function() { return getIndexEntries(q); }, false); },
            openKeyCursor: function(q) { return makeCursorReq(function() { return getIndexEntries(q); }, true); }
          };
        },
        get: function(key) { return readOp(function(s) { var sk = String(key); return Object.prototype.hasOwnProperty.call(s.rows, sk) ? s.rows[sk] : undefined; }); },
        getKey: function(key) { return readOp(function(s) { var sk = String(key); return Object.prototype.hasOwnProperty.call(s.rows, sk) ? sk : undefined; }); },
        getAll: function(q) { return readOp(function(s) { return Object.keys(s.rows).filter(function(k) { return matchesQuery(k, q); }).map(function(k) { return s.rows[k]; }); }); },
        getAllKeys: function(q) { return readOp(function(s) { return Object.keys(s.rows).filter(function(k) { return matchesQuery(k, q); }); }); },
        count: function(q) { return readOp(function(s) { return Object.keys(s.rows).filter(function(k) { return matchesQuery(k, q); }).length; }); },
        openCursor: function(q) {
          return makeCursorReq(function() {
            var s = getStore();
            return Object.keys(s.rows).filter(function(k) { return matchesQuery(k, q); }).map(function(k) {
              return { key: k, primaryKey: k, value: s.rows[k] };
            });
          }, false);
        },
        openKeyCursor: function(q) {
          return makeCursorReq(function() {
            var s = getStore();
            return Object.keys(s.rows).filter(function(k) { return matchesQuery(k, q); }).map(function(k) {
              return { key: k, primaryKey: k, value: undefined };
            });
          }, true);
        },
        put: function(val, key) { return commitOp(function(s) { var k = resolveKey(s, val, key); s.rows[k] = val; return k; }); },
        add: function(val, key) { return commitOp(function(s) { var k = resolveKey(s, val, key); s.rows[k] = val; return k; }); },
        delete: function(key) { return commitOp(function(s) { delete s.rows[String(key)]; return undefined; }); },
        clear: function() { return commitOp(function(s) { s.rows = {}; return undefined; }); }
      };
    }
    var fakeIdb = {
      open: function(dbName, version) {
        var state = loadDbState(String(dbName));
        var req = attachEvents({ result: null, error: null, readyState: 'pending', transaction: null, onsuccess: null, onerror: null, onupgradeneeded: null });
        var upgradeTx = { _finishOp: function() {} };
        var dbObj = {
          name: String(dbName),
          version: Number(version) || state.version || 1,
          objectStoreNames: makeNameList(function() { return Object.keys(state.stores); }),
          createObjectStore: function(storeName, opts) {
            if (!state.stores[storeName]) {
              state.stores[storeName] = {
                keyPath: opts && opts.keyPath ? String(opts.keyPath) : null,
                autoIncrement: Boolean(opts && opts.autoIncrement),
                nextId: 1,
                indexes: {},
                rows: {}
              };
              saveDbState(String(dbName), state);
            }
            return makeStoreApi(String(dbName), state, String(storeName), upgradeTx);
          },
          deleteObjectStore: function(storeName) {
            delete state.stores[String(storeName)];
            saveDbState(String(dbName), state);
          },
          transaction: function() {
            var pending = 0;
            var tx = attachEvents({
              oncomplete: null,
              onerror: null,
              onabort: null,
              abort: function() { tx._emit('abort', { target: tx }); },
              _finishOp: function() {
                pending--;
                if (pending <= 0) {
                  asyncTick(function() { tx._emit('complete', { target: tx }); });
                }
              },
              objectStore: function(storeName) {
                pending++;
                return makeStoreApi(String(dbName), state, String(storeName), tx);
              }
            });
            asyncTick(function() {
              if (pending === 0) tx._emit('complete', { target: tx });
            });
            return tx;
          },
          close: function() {}
        };
        asyncTick(function() {
          req.result = dbObj;
          if ((Number(version) || 1) > (state.version || 0) || Object.keys(state.stores).length === 0) {
            state.version = Number(version) || 1;
            req.transaction = upgradeTx;
            req._emit('upgradeneeded', { target: req, oldVersion: 0, newVersion: state.version });
            req.transaction = null;
            saveDbState(String(dbName), state);
          }
          req.readyState = 'done';
          req._emit('success', { target: req });
        });
        return req;
      },
      deleteDatabase: function(dbName) {
        return makeReq(function(req) {
          try { window.localStorage.removeItem(IDB_PREFIX + String(dbName)); } catch (_) {}
          req.readyState = 'done';
          req._emit('success', { target: req });
        });
      }
    };
    try { Object.defineProperty(window, 'indexedDB', { value: fakeIdb, configurable: true }); } catch (_) {}
    if (typeof window.IDBKeyRange === 'undefined') {
      window.IDBKeyRange = {
        only: function(v) { return { __isWfKeyRange: true, lower: v, upper: v, includes: function(k) { return String(k) === String(v); } }; },
        lowerBound: function(l, open) { return { __isWfKeyRange: true, lower: l, lowerOpen: Boolean(open), includes: function(k) { return open ? k > l : k >= l; } }; },
        upperBound: function(u, open) { return { __isWfKeyRange: true, upper: u, upperOpen: Boolean(open), includes: function(k) { return open ? k < u : k <= u; } }; },
        bound: function(l, u, lo, uo) { return { __isWfKeyRange: true, lower: l, upper: u, includes: function(k) { return (lo ? k > l : k >= l) && (uo ? k < u : k <= u); } }; }
      };
    }
  })();

  function snapshotGameStorage() {
    var out = {};
    try {
      var ls = window.localStorage;
      if (ls && typeof ls.length === 'number') {
        for (var i = 0; i < ls.length; i++) {
          var k = ls.key(i);
          if (!isSafeStorageKey(k) || isEphemeralHostMirrorKey(k)) continue;
          var v = ls.getItem(k);
          if (typeof v === 'string') out[k] = v;
        }
      }
    } catch (_) {}
    return out;
  }

  function hydrateStorageFromHost(nextMap, replaceAll) {
    if (!nextMap || typeof nextMap !== 'object') return;
    try {
      if (typeof localHydrateSilent === 'function') {
        localHydrateSilent(nextMap, Boolean(replaceAll));
      } else {
        var nativeLs = window.localStorage;
        if (replaceAll) nativeLs.clear();
        Object.keys(nextMap).forEach(function(k) {
          if (isSafeStorageKey(k) && typeof nextMap[k] === 'string' && !isEphemeralHostMirrorKey(k)) {
            try { nativeLs.setItem(k, nextMap[k]); } catch (_) {}
          }
        });
      }
      lastSyncedSnap = snapshotGameStorage();
      notifyStorageChange({ action: 'hydrate', storage: nextMap });
    } catch (_) {}
  }

  // Watchdog: compare live storage periodically & on lifecycle hooks so even bypassed writes sync cleanly
  var lastSyncedSnap = snapshotGameStorage();
  function diffAndFlushIfChanged(force) {
    var snap = snapshotGameStorage();
    var prevKeys = Object.keys(lastSyncedSnap);
    var nextKeys = Object.keys(snap);
    var changed = force || prevKeys.length !== nextKeys.length;
    if (!changed) {
      for (var i = 0; i < nextKeys.length; i++) {
        var nk = nextKeys[i];
        if (!Object.prototype.hasOwnProperty.call(lastSyncedSnap, nk) || lastSyncedSnap[nk] !== snap[nk]) {
          changed = true;
          break;
        }
      }
    }
    if (!changed) {
      for (var j = 0; j < prevKeys.length; j++) {
        if (!Object.prototype.hasOwnProperty.call(snap, prevKeys[j])) {
          changed = true;
          break;
        }
      }
    }
    if (changed) {
      lastSyncedSnap = snap;
      postHost('storage_flush', { storage: snap, replaceMissing: true });
    }
  }
  window.__WORDFUN_STORAGE_SNAPSHOT__ = snapshotGameStorage;
  window.__WORDFUN_STORAGE_HYDRATE__ = hydrateStorageFromHost;
  window.__WORDFUN_STORAGE_FLUSH__ = function() { diffAndFlushIfChanged(true); };
  window.__WORDFUN_STORAGE_SUBSCRIBE__ = function(cb) {
    if (typeof cb !== 'function') return function() {};
    storageChangeListeners.push(cb);
    return function() {
      var idx = storageChangeListeners.indexOf(cb);
      if (idx !== -1) storageChangeListeners.splice(idx, 1);
    };
  };

  setInterval(function() { diffAndFlushIfChanged(false); }, 2000);
  window.addEventListener('blur', function() { diffAndFlushIfChanged(false); });
  window.addEventListener('pagehide', function() { diffAndFlushIfChanged(true); });
  window.addEventListener('beforeunload', function() { diffAndFlushIfChanged(true); });
  document.addEventListener('visibilitychange', function() {
    if (document.visibilityState === 'hidden') diffAndFlushIfChanged(true);
  });

  window.addEventListener('message', function(ev) {
    if (ev.source !== window.parent) return;
    var msg = ev.data;
    if (!msg || typeof msg !== 'object' || msg.source !== 'WORDFUN_HOST') return;
    if (msg.kind === 'storage_snapshot_request') {
      var snapNow = snapshotGameStorage();
      lastSyncedSnap = snapNow;
      postHost('storage_snapshot', {
        requestId: msg.payload && msg.payload.requestId,
        storage: snapNow,
        replaceMissing: true
      });
    } else if (msg.kind === 'storage_hydrate' && msg.payload && msg.payload.storage) {
      hydrateStorageFromHost(msg.payload.storage, Boolean(msg.payload.replaceAll));
    }
  });`;
}

export interface WordFunRuntimeGameMeta {
  gameId?: string;
  gameTitle?: string;
}

/**
 * Generates Section 8 of the runtime shim:
 *  - Direct Launcher Database Connector SDK (`window.WordFunDatabase` / `window.WordFunDB`)
 *  - Connects Word Genius & all future compiled games directly to the launcher's GitHub `.txt` `[GAME_SAVE]` database
 */
function buildDatabaseBridgeBody(serializedGameMeta: string): string {
  return `
  // Direct Launcher Database Connector SDK (window.WordFunDatabase)
  var dbGameMeta = ${serializedGameMeta};
  var pendingDbRequests = Object.create(null);

  function postDbRequest(kind, payload) {
    return new Promise(function(resolve) {
      var reqId = 'db_' + Date.now() + '_' + Math.random().toString(36).slice(2, 7);
      var timer = setTimeout(function() {
        delete pendingDbRequests[reqId];
        resolve({ success: false, message: 'Launcher database sync timed out.' });
      }, 20000);
      pendingDbRequests[reqId] = function(res) {
        clearTimeout(timer);
        delete pendingDbRequests[reqId];
        resolve(res || { success: false, message: 'No response from launcher.' });
      };
      var msgPayload = {};
      if (payload && typeof payload === 'object') {
        Object.keys(payload).forEach(function(k) { msgPayload[k] = payload[k]; });
      }
      msgPayload.requestId = reqId;
      postHost(kind, msgPayload);
    });
  }

  window.addEventListener('message', function(ev) {
    if (ev.source !== window.parent) return;
    var msg = ev.data;
    if (!msg || typeof msg !== 'object' || msg.source !== 'WORDFUN_HOST') return;
    if ((msg.kind === 'database_save_result' || msg.kind === 'database_load_result') && msg.payload) {
      var rId = msg.payload.requestId;
      if (rId && typeof pendingDbRequests[rId] === 'function') {
        pendingDbRequests[rId](msg.payload);
      }
    }
  });

  function readStorageAll() {
    return typeof window.__WORDFUN_STORAGE_SNAPSHOT__ === 'function'
      ? window.__WORDFUN_STORAGE_SNAPSHOT__()
      : {};
  }

  function safeParseJson(raw, fallback) {
    if (typeof raw !== 'string') return fallback;
    try { return JSON.parse(raw); } catch (_) { return fallback; }
  }

  function defaultKeyPrefix() {
    var base = String((dbGameMeta && dbGameMeta.gameTitle) || (dbGameMeta && dbGameMeta.gameId) || 'game')
      .toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_+|_+$/g, '').slice(0, 32);
    return (base || 'wordfun_game') + '_';
  }

  var GAME_DATA_KEY_PREFIX = '__wf_game_data_v1__::';
  function isWordGeniusKey(gameKey) {
    var norm = String(gameKey || '').trim().toLowerCase();
    if (norm === 'word-genius' || norm === 'word_genius' || norm === 'wordgenius') return true;
    var titleLow = String((dbGameMeta && dbGameMeta.gameTitle) || document.title || '').toLowerCase();
    return !norm && titleLow.indexOf('word genius') !== -1;
  }
  function resolveScopedStorageKey(suffix) {
    if (
      window.localStorage.getItem('word_genius_' + suffix) !== null ||
      String((dbGameMeta && dbGameMeta.gameTitle) || document.title || '').toLowerCase().indexOf('word genius') !== -1
    ) {
      return 'word_genius_' + suffix;
    }
    return defaultKeyPrefix() + suffix;
  }
  function persistUnifiedGameData(gameKey, payload) {
    if (!payload || typeof payload !== 'object') return false;
    var cleanGameKey = String(gameKey || (dbGameMeta && dbGameMeta.gameId) || 'default').trim().slice(0, 120) || 'default';
    var ok = true;
    if (isWordGeniusKey(cleanGameKey)) {
      if (Array.isArray(payload.folders)) {
        ok = dbApi.setJson('word_genius_folders_v1', payload.folders) && ok;
      }
      if (payload.settings && typeof payload.settings === 'object' && !Array.isArray(payload.settings)) {
        ok = dbApi.setJson('word_genius_settings_v1', payload.settings) && ok;
      }
      if (Array.isArray(payload.quickProfiles)) {
        ok = dbApi.setJson('word_genius_profiles_v1', payload.quickProfiles) && ok;
      }
      var extraKeys = Object.keys(payload).filter(function(k) {
        return k !== 'folders' && k !== 'settings' && k !== 'quickProfiles' && k !== 'updatedAt';
      });
      if (extraKeys.length > 0) {
        var extras = {};
        extraKeys.forEach(function(k) { extras[k] = payload[k]; });
        ok = dbApi.setJson(GAME_DATA_KEY_PREFIX + cleanGameKey, extras) && ok;
      }
      return ok;
    }
    return dbApi.setJson(GAME_DATA_KEY_PREFIX + cleanGameKey, payload);
  }
  function loadUnifiedGameData(gameKey) {
    var cleanGameKey = String(gameKey || (dbGameMeta && dbGameMeta.gameId) || 'default').trim().slice(0, 120) || 'default';
    if (isWordGeniusKey(cleanGameKey)) {
      var rawFolders = dbApi.getJson('word_genius_folders_v1', null);
      var rawSettings = dbApi.getJson('word_genius_settings_v1', null);
      var rawProfiles = dbApi.getJson('word_genius_profiles_v1', null);
      var rawExtra = dbApi.getJson(GAME_DATA_KEY_PREFIX + cleanGameKey, null);
      if (rawFolders === null && rawSettings === null && rawProfiles === null && rawExtra === null) {
        return null;
      }
      var combined = (rawExtra && typeof rawExtra === 'object' && !Array.isArray(rawExtra)) ? Object.assign({}, rawExtra) : {};
      if (Array.isArray(rawFolders)) combined.folders = rawFolders;
      if (rawSettings && typeof rawSettings === 'object' && !Array.isArray(rawSettings)) combined.settings = rawSettings;
      if (Array.isArray(rawProfiles)) combined.quickProfiles = rawProfiles;
      return combined;
    }
    return dbApi.getJson(GAME_DATA_KEY_PREFIX + cleanGameKey, null);
  }

  var dbApi = {
    version: 1,
    isConnected: function() { return true; },
    getGameInfo: function() {
      var all = readStorageAll();
      return {
        gameId: (dbGameMeta && dbGameMeta.gameId) || '',
        gameTitle: (dbGameMeta && dbGameMeta.gameTitle) || document.title || '',
        mode: 'github_txt_sync',
        storageKeys: Object.keys(all)
      };
    },
    get: function(key, fallback) {
      try {
        var v = window.localStorage.getItem(String(key));
        return v !== null ? v : (fallback !== undefined ? fallback : null);
      } catch (_) {
        return fallback !== undefined ? fallback : null;
      }
    },
    getItem: function(key) {
      try {
        return window.localStorage.getItem(String(key));
      } catch (_) {
        return null;
      }
    },
    set: function(key, value) {
      try {
        var sv = typeof value === 'string' ? value : JSON.stringify(value);
        window.localStorage.setItem(String(key), sv);
        return true;
      } catch (_) {
        return false;
      }
    },
    setItem: function(key, value) {
      return dbApi.set(key, value);
    },
    remove: function(key) {
      try { window.localStorage.removeItem(String(key)); return true; } catch (_) { return false; }
    },
    removeItem: function(key) {
      return dbApi.remove(key);
    },
    getJson: function(key, fallback) {
      return safeParseJson(dbApi.get(key, null), fallback !== undefined ? fallback : null);
    },
    setJson: function(key, value) {
      try {
        window.localStorage.setItem(String(key), JSON.stringify(value));
        return true;
      } catch (_) {
        return false;
      }
    },
    getAll: readStorageAll,
    setAll: function(map) {
      if (!map || typeof map !== 'object') return false;
      Object.keys(map).forEach(function(k) {
        var val = map[k];
        if (val === undefined) return;
        dbApi.set(k, typeof val === 'string' ? val : JSON.stringify(val));
      });
      return true;
    },
    saveGameData: function(gameKey, data) {
      var ok = persistUnifiedGameData(gameKey, data);
      return Promise.resolve(ok);
    },
    loadGameData: function(gameKey) {
      return Promise.resolve(loadUnifiedGameData(gameKey));
    },
    save: function(gameKey, data) {
      return dbApi.saveGameData(gameKey, data);
    },
    load: function(gameKey) {
      return dbApi.loadGameData(gameKey);
    },
    saveFolders: function(folders, key) {
      return Promise.resolve(dbApi.setJson(key || resolveScopedStorageKey('folders_v1'), folders));
    },
    loadFolders: function(fallback, key) {
      return Promise.resolve(dbApi.getJson(key || resolveScopedStorageKey('folders_v1'), fallback !== undefined ? fallback : null));
    },
    saveSettings: function(settingsObj, key) {
      return Promise.resolve(dbApi.setJson(key || resolveScopedStorageKey('settings_v1'), settingsObj));
    },
    loadSettings: function(fallback, key) {
      return dbApi.getJson(key || resolveScopedStorageKey('settings_v1'), fallback);
    },
    saveProfiles: function(profiles, key) {
      return Promise.resolve(dbApi.setJson(key || resolveScopedStorageKey('profiles_v1'), profiles));
    },
    loadProfiles: function(fallback, key) {
      return dbApi.getJson(key || resolveScopedStorageKey('profiles_v1'), fallback !== undefined ? fallback : []);
    },
    saveSetup: function(setupObj, key) {
      return dbApi.setJson(key || (defaultKeyPrefix() + 'setup_v1'), setupObj);
    },
    loadSetup: function(fallback, key) {
      return dbApi.getJson(key || (defaultKeyPrefix() + 'setup_v1'), fallback);
    },
    syncToGitHub: function() {
      var snap = readStorageAll();
      return postDbRequest('database_save_request', { storage: snap });
    },
    saveToGitHub: function() {
      return dbApi.syncToGitHub();
    },
    loadFromGitHub: function(forceOverwrite) {
      return postDbRequest('database_load_request', { forceOverwrite: forceOverwrite !== false });
    },
    subscribe: function(cb) {
      return typeof window.__WORDFUN_STORAGE_SUBSCRIBE__ === 'function'
        ? window.__WORDFUN_STORAGE_SUBSCRIBE__(cb)
        : function() {};
    },
    onChange: function(cb) {
      return dbApi.subscribe(cb);
    },
    get library() {
      return window.WordFunLibrary || null;
    }
  };

  window.WordFunDatabase = dbApi;
  window.WordFunDB = dbApi;
  window.WordFunStorage = dbApi;

  // Capture custom game-save events (e.g. Word Genius's wordgenius:save CustomEvent)
  window.addEventListener('wordgenius:save', function(ev) {
    try {
      var detail = ev && ev.detail;
      if (detail && detail.payload && typeof detail.payload === 'object') {
        persistUnifiedGameData(detail.gameId || 'word-genius', detail.payload);
      }
    } catch (_) {}
  });

  // Virtual /wordfun/game-save.json fetch endpoint for direct declarative reads
  if (typeof window.fetch === 'function' && !window.__WORDFUN_DB_FETCH_PATCHED__) {
    window.__WORDFUN_DB_FETCH_PATCHED__ = true;
    var dbPrevFetch = window.fetch.bind(window);
    window.fetch = function(input, init) {
      var reqUrl = typeof input === 'string' ? input : (input && typeof input.url === 'string' ? input.url : '');
      if (typeof reqUrl === 'string') {
        var cleanPath = reqUrl.trim().split('?')[0].split('#')[0].replace(/^\\.?\\/+/, '').toLowerCase();
        if (cleanPath === 'wordfun/game-save.json' || cleanPath === 'wordfun/database.json') {
          var data = cleanPath === 'wordfun/database.json'
            ? { game: dbApi.getGameInfo(), save: readStorageAll(), library: window.__WORDFUN_LIBRARY__ || null }
            : readStorageAll();
          return Promise.resolve(new Response(JSON.stringify(data), {
            status: 200,
            statusText: 'OK',
            headers: { 'Content-Type': 'application/json; charset=utf-8' }
          }));
        }
      }
      return dbPrevFetch(input, init);
    };
  }

  try {
    setTimeout(function() {
      try {
        window.dispatchEvent(new CustomEvent('wordfun:database-ready', { detail: dbApi.getGameInfo() }));
      } catch (_) {}
    }, 0);
  } catch (_) {}
`;
}

/**
 * Generate the self-contained runtime bridge `<script>` injected at the top of `<head>`.
 * Handles:
 *  - Isolated per-game `localStorage`, `sessionStorage`, `indexedDB`, & virtual `document.cookie`
 *    bridge synced to host via `postMessage` + automatic diff watchdog
 *    (plus automatic read-only central library keys `wordfun_folders_v1`, `wordfun_items_v4`, etc.)
 *  - Global Central Folder Library SDK (`window.WordFunLibrary`, `/wordfun/*.json`, live sync)
 *  - Direct Launcher Database Connector SDK (`window.WordFunDatabase`, `/wordfun/game-save.json`, GitHub save/load)
 *  - Safe `history.pushState` / `replaceState` fallback for React Router / Vite apps in `srcdoc`
 *  - Safe `process.env` polyfill (`NODE_ENV: 'production'`)
 *  - Full Virtual File System (VFS) lookup for `fetch`, `XHR`, `Image`, `Audio`, `<video>`,
 *    `<source>`, `setAttribute`, CSS `url(...)`, and `WebAssembly.instantiateStreaming`
 *  - Clean error reporting back to the launcher player diagnostics drawer
 */
export function buildRuntimeShimTag(
  vfsAssets: Record<string, VfsAssetEntry> = {},
  initialStorage: Record<string, string> = {},
  initialLibrary: WordFunLibrarySnapshot | null = null,
  gameMeta: WordFunRuntimeGameMeta = {}
): string {
  const hasAssets = Object.keys(vfsAssets).length > 0;
  const serializedVfs = hasAssets ? escapeInlineScript(JSON.stringify(vfsAssets)) : '{}';
  const serializedStorage = escapeInlineScript(JSON.stringify(initialStorage));
  const serializedLibrary = initialLibrary
    ? escapeInlineScript(JSON.stringify(initialLibrary))
    : 'null';
  const serializedGameMeta = escapeInlineScript(
    JSON.stringify({
      gameId: gameMeta.gameId || '',
      gameTitle: gameMeta.gameTitle || '',
    })
  );

  const code = `
(function(){
  'use strict';
  var BRIDGE_TAG = 'WORDFUN_CUSTOM_GAME';
  function postHost(kind, payload) {
    try {
      if (window.parent && window.parent !== window) {
        window.parent.postMessage({ source: BRIDGE_TAG, kind: kind, payload: payload }, '*');
      }
    } catch (_) {}
  }

  // 1. Safe process.env polyfill for React/Vite libraries
  if (typeof window.process === 'undefined') {
    window.process = { env: { NODE_ENV: 'production' } };
  } else if (!window.process.env) {
    window.process.env = { NODE_ENV: 'production' };
  }
  if (typeof window.global === 'undefined') {
    window.global = window;
  }

  // 2. Safe history.pushState / replaceState inside opaque srcdoc/blob origins
  try {
    var origPush = history.pushState.bind(history);
    var origReplace = history.replaceState.bind(history);
    history.pushState = function(state, title, url) {
      try { return origPush(state, title, url); } catch (_) {
        try { if (typeof url === 'string' && url) window.location.hash = '#' + url.replace(/^#/, ''); } catch (__) {}
      }
    };
    history.replaceState = function(state, title, url) {
      try { return origReplace(state, title, url); } catch (_) {
        try { if (typeof url === 'string' && url) window.location.hash = '#' + url.replace(/^#/, ''); } catch (__) {}
      }
    };
  } catch (_) {}

  // 3. Per-game sandboxed localStorage / sessionStorage bridge
${buildStorageBridgeBody(serializedStorage)}

  // 4. Runtime error telemetry for diagnostics bar
  window.addEventListener('error', function(e) {
    var msg = e && (e.message || (e.error && e.error.message)) || 'Runtime error';
    if (e && e.target && e.target !== window && (e.target.src || e.target.href)) {
      msg = 'Failed to load resource: ' + (e.target.src || e.target.href);
    }
    postHost('error', { message: String(msg).slice(0, 500) });
  }, true);
  window.addEventListener('unhandledrejection', function(e) {
    var reason = e && e.reason;
    var msg = reason && reason.message ? reason.message : String(reason || 'Unhandled promise rejection');
    postHost('error', { message: String(msg).slice(0, 500) });
  });

  // 5. Virtual File System (VFS) for offline public/ and sibling assets
  var rawVfs = ${serializedVfs};
  var vfsKeys = Object.keys(rawVfs);
  if (vfsKeys.length > 0) {
    var vfsLower = Object.create(null);
    var blobCache = Object.create(null);
    vfsKeys.forEach(function(k) {
      var norm = k.replace(/^\\.?\\/+/, '');
      vfsLower[norm.toLowerCase()] = norm;
      rawVfs[norm] = rawVfs[k];
    });
    function normalizeLookup(url) {
      if (typeof url !== 'string') return null;
      var s = url.trim();
      if (!s || s.startsWith('data:') || s.startsWith('blob:') || s.startsWith('javascript:') || s.startsWith('#')) return null;
      if (/^https?:\\/\\//i.test(s) || s.startsWith('//')) {
        try {
          if (window.location && window.location.origin && window.location.origin !== 'null' && s.startsWith(window.location.origin + '/')) {
            s = s.slice(window.location.origin.length);
          } else {
            return null;
          }
        } catch (_) { return null; }
      }
      var stripped = s.split('?')[0].split('#')[0];
      try { stripped = decodeURIComponent(stripped); } catch (_) {}
      var parts = stripped.replace(/^\\/+/, '').split('/');
      var stack = [];
      for (var i = 0; i < parts.length; i++) {
        var seg = parts[i];
        if (!seg || seg === '.') continue;
        if (seg === '..') { stack.pop(); } else { stack.push(seg); }
      }
      var key = stack.join('/');
      if (Object.prototype.hasOwnProperty.call(rawVfs, key)) return key;
      var low = vfsLower[key.toLowerCase()];
      return low || null;
    }
    function b64ToBytes(b64) {
      var bin = atob(b64);
      var len = bin.length;
      var bytes = new Uint8Array(len);
      for (var i = 0; i < len; i++) bytes[i] = bin.charCodeAt(i);
      return bytes;
    }
    function getVfsBlobUrl(url) {
      var key = normalizeLookup(url);
      if (!key) return null;
      if (blobCache[key]) return blobCache[key];
      var entry = rawVfs[key];
      var blob = new Blob([b64ToBytes(entry.b64)], { type: entry.mime || 'application/octet-stream' });
      var bUrl = URL.createObjectURL(blob);
      blobCache[key] = bUrl;
      return bUrl;
    }
    window.__WORDFUN_VFS_RESOLVE__ = getVfsBlobUrl;

    // Patch fetch()
    if (typeof window.fetch === 'function') {
      var origFetch = window.fetch.bind(window);
      window.fetch = function(input, init) {
        var reqUrl = typeof input === 'string' ? input : (input && typeof input.url === 'string' ? input.url : '');
        var key = normalizeLookup(reqUrl);
        if (key) {
          var entry = rawVfs[key];
          var bytes = b64ToBytes(entry.b64);
          return Promise.resolve(new Response(bytes, {
            status: 200,
            statusText: 'OK',
            headers: { 'Content-Type': entry.mime || 'application/octet-stream' }
          }));
        }
        return origFetch(input, init);
      };
    }

    // Patch WebAssembly.instantiateStreaming to support synthetic Response objects
    if (typeof WebAssembly !== 'undefined' && typeof WebAssembly.instantiateStreaming === 'function') {
      var origWasmStream = WebAssembly.instantiateStreaming.bind(WebAssembly);
      WebAssembly.instantiateStreaming = function(source, importObject) {
        return origWasmStream(source, importObject).catch(function() {
          return Promise.resolve(source)
            .then(function(res) { return res.arrayBuffer(); })
            .then(function(buf) { return WebAssembly.instantiate(buf, importObject); });
        });
      };
    }

    // Patch XMLHttpRequest.open()
    if (typeof XMLHttpRequest !== 'undefined') {
      var origXhrOpen = XMLHttpRequest.prototype.open;
      XMLHttpRequest.prototype.open = function(method, url) {
        var resolved = getVfsBlobUrl(typeof url === 'string' ? url : String(url || ''));
        var args = Array.prototype.slice.call(arguments);
        if (resolved) args[1] = resolved;
        return origXhrOpen.apply(this, args);
      };
    }

    // Patch src property setters on Image, Audio, Media, Source, Script
    function patchSrcProto(Proto, prop) {
      if (!Proto) return;
      var desc = Object.getOwnPropertyDescriptor(Proto, prop);
      if (!desc || !desc.set || !desc.configurable) return;
      Object.defineProperty(Proto, prop, {
        get: desc.get,
        set: function(val) {
          var mapped = typeof val === 'string' ? getVfsBlobUrl(val) : null;
          return desc.set.call(this, mapped || val);
        },
        configurable: true,
        enumerable: desc.enumerable
      });
    }
    patchSrcProto(window.HTMLImageElement && HTMLImageElement.prototype, 'src');
    patchSrcProto(window.HTMLMediaElement && HTMLMediaElement.prototype, 'src');
    patchSrcProto(window.HTMLSourceElement && HTMLSourceElement.prototype, 'src');
    patchSrcProto(window.HTMLScriptElement && HTMLScriptElement.prototype, 'src');
    patchSrcProto(window.HTMLLinkElement && HTMLLinkElement.prototype, 'href');

    if (typeof window.Audio === 'function') {
      var OrigAudio = window.Audio;
      window.Audio = function(src) {
        var mapped = typeof src === 'string' ? getVfsBlobUrl(src) : null;
        return new OrigAudio(mapped || src);
      };
      window.Audio.prototype = OrigAudio.prototype;
    }

    if (window.Element && Element.prototype.setAttribute) {
      var origSetAttr = Element.prototype.setAttribute;
      Element.prototype.setAttribute = function(name, value) {
        var lower = typeof name === 'string' ? name.toLowerCase() : '';
        if ((lower === 'src' || lower === 'href' || lower === 'poster') && typeof value === 'string') {
          var mapped = getVfsBlobUrl(value);
          if (mapped) return origSetAttr.call(this, name, mapped);
        }
        return origSetAttr.call(this, name, value);
      };
    }
  }

  // 6. Global Central Folder Library SDK & Live Sync
${buildLibraryBridgeBody(serializedLibrary)}

  // 7. Host-promoted Fullscreen bridge (keeps launcher Library modal visible on top)
${buildFullscreenBridgeBody()}

  // 8. Launcher Database Connector SDK (window.WordFunDatabase)
${buildDatabaseBridgeBody(serializedGameMeta)}

  // Notify host once DOM is interactive/loaded
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function() { postHost('ready', {}); });
  } else {
    postHost('ready', {});
  }
})();
`;

  return `<script data-wordfun-runtime="1">${escapeInlineScript(code)}</script>`;
}

/**
 * Inject the runtime bridge script at the earliest point in an HTML document's `<head>`
 * (or prepend cleanly if the user's HTML snippet has no `<head>`).
 */
export function injectRuntimeShimIntoHtml(
  html: string,
  vfsAssets: Record<string, VfsAssetEntry> = {},
  initialStorage: Record<string, string> = {},
  initialLibrary: WordFunLibrarySnapshot | null = null,
  gameMeta: WordFunRuntimeGameMeta = {}
): string {
  // Replace an existing bridge if re-injecting saved storage state
  const existingRe = /<script\s+data-wordfun-runtime="1">[\s\S]*?<\/script>/i;
  const tag = buildRuntimeShimTag(vfsAssets, initialStorage, initialLibrary, gameMeta);
  if (existingRe.test(html)) {
    return html.replace(existingRe, () => tag);
  }
  const headOpenMatch = html.match(/<head(?:\s[^>]*)?>/i);
  if (headOpenMatch && headOpenMatch.index !== undefined) {
    const pos = headOpenMatch.index + headOpenMatch[0].length;
    return `${html.slice(0, pos)}\n${tag}\n${html.slice(pos)}`;
  }
  const htmlOpenMatch = html.match(/<html(?:\s[^>]*)?>/i);
  if (htmlOpenMatch && htmlOpenMatch.index !== undefined) {
    const pos = htmlOpenMatch.index + htmlOpenMatch[0].length;
    return `${html.slice(0, pos)}\n<head>${tag}</head>\n${html.slice(pos)}`;
  }
  return `<!doctype html><html><head><meta charset="UTF-8" /><meta name="viewport" content="width=device-width, initial-scale=1.0" />${tag}</head><body>${html}</body></html>`;
}

/**
 * Safely hydrate a compiled offline game HTML document with both per-game saved
 * storage, the Launcher Database Connector SDK, AND the live Global Central Folder
 * Library snapshot WITHOUT wiping previously bundled VFS assets. Supports both newly
 * compiled bundles and previously installed bundles.
 */
export function hydrateGameHtmlWithRuntime(
  html: string,
  initialStorage: Record<string, string> = {},
  initialLibrary: WordFunLibrarySnapshot | null = null,
  gameMeta: WordFunRuntimeGameMeta = {}
): string {
  // Always strip stale ephemeral WordFun library caches so games start strictly
  // from the authoritative live snapshot with every folder's items intact.
  const { cleaned: safeStorage } = sanitizeCustomGameStorage(initialStorage);

  const runtimeOpenToken = '<script data-wordfun-runtime="1">';
  let runtimeStart = html.indexOf(runtimeOpenToken);
  let runtimeOpenLen = runtimeOpenToken.length;
  if (runtimeStart === -1) {
    const looseMatch = html.match(/<script\s+data-wordfun-runtime="1">/i);
    if (!looseMatch || looseMatch.index === undefined) {
      return injectRuntimeShimIntoHtml(html, {}, safeStorage, initialLibrary, gameMeta);
    }
    runtimeStart = looseMatch.index;
    runtimeOpenLen = looseMatch[0].length;
  }

  const runtimeCloseStart = html.indexOf('</script>', runtimeStart + runtimeOpenLen);
  if (runtimeCloseStart === -1) {
    return injectRuntimeShimIntoHtml(html, {}, safeStorage, initialLibrary, gameMeta);
  }

  let runtimeBody = html.slice(runtimeStart + runtimeOpenLen, runtimeCloseStart);
  const beforeRuntime = html.slice(0, runtimeStart + runtimeOpenLen);
  let afterRuntime = html.slice(runtimeCloseStart);

  // 1. Always upgrade Section 3 storage + IndexedDB bridge and seed per-game isolated
  //    storage cleanly inside the runtime shim body (works for empty {}, re-hydrated
  //    bundles, and previously compiled games alike).
  const serializedSeed = escapeInlineScript(JSON.stringify(safeStorage));
  const storageSectionStartMarker = '// 3. Per-game sandboxed localStorage / sessionStorage bridge';
  const storageSectionEndMarker = '// 4. Runtime error telemetry for diagnostics bar';
  const storageSecStart = runtimeBody.indexOf(storageSectionStartMarker);
  const storageSecEnd =
    storageSecStart !== -1
      ? runtimeBody.indexOf(storageSectionEndMarker, storageSecStart)
      : -1;
  if (storageSecStart !== -1 && storageSecEnd !== -1) {
    const freshStorageBridge = escapeInlineScript(buildStorageBridgeBody(serializedSeed));
    runtimeBody =
      runtimeBody.slice(0, storageSecStart) +
      `${storageSectionStartMarker}\n${freshStorageBridge}\n\n  ` +
      runtimeBody.slice(storageSecEnd);
  } else {
    const legacySeedMatch = runtimeBody.match(/var\s+seedStorage\s*=\s*\{[\s\S]*?\};/);
    if (legacySeedMatch && legacySeedMatch.index !== undefined) {
      runtimeBody =
        runtimeBody.slice(0, legacySeedMatch.index) +
        `var seedStorage = ${serializedSeed};` +
        runtimeBody.slice(legacySeedMatch.index + legacySeedMatch[0].length);
    }
  }

  // 2. Always upgrade Section 6 library bridge inside existing runtime shims
  //    (without touching bundled VFS assets) so previously compiled games cached
  //    on disk or in browser IndexedDB receive strict per-folder scoping fixes.
  let libraryInjectedInShim = false;
  const serializedLibrary = initialLibrary
    ? escapeInlineScript(JSON.stringify(initialLibrary))
    : 'null';
  const libSectionStartMarker = '// 6. Global Central Folder Library SDK & Live Sync';
  const libSectionStart = runtimeBody.indexOf(libSectionStartMarker);
  if (libSectionStart !== -1) {
    let libSectionEnd = runtimeBody.indexOf(
      '// 7. Host-promoted Fullscreen bridge',
      libSectionStart
    );
    if (libSectionEnd === -1) {
      libSectionEnd = runtimeBody.indexOf(
        '// 8. Launcher Database Connector SDK',
        libSectionStart
      );
    }
    if (libSectionEnd === -1) {
      libSectionEnd = runtimeBody.indexOf(
        '// Notify host once DOM is interactive/loaded',
        libSectionStart
      );
    }
    if (libSectionEnd !== -1) {
      const freshBridge = escapeInlineScript(buildLibraryBridgeBody(serializedLibrary));
      runtimeBody =
        runtimeBody.slice(0, libSectionStart) +
        `${libSectionStartMarker}\n${freshBridge}\n\n  ` +
        runtimeBody.slice(libSectionEnd);
      libraryInjectedInShim = true;
    } else if (initialLibrary) {
      const libMarker = 'var seedLibrary = null;';
      const libIdx = runtimeBody.indexOf(libMarker, libSectionStart);
      if (libIdx !== -1) {
        runtimeBody =
          runtimeBody.slice(0, libIdx) +
          `var seedLibrary = ${serializedLibrary};` +
          runtimeBody.slice(libIdx + libMarker.length);
        libraryInjectedInShim = true;
      }
    }
  }

  // 3. Always install/upgrade Section 8 Launcher Database Connector SDK inside existing shims
  const serializedGameMeta = escapeInlineScript(
    JSON.stringify({
      gameId: gameMeta.gameId || '',
      gameTitle: gameMeta.gameTitle || '',
    })
  );
  const dbSectionStartMarker = '// 8. Launcher Database Connector SDK (window.WordFunDatabase)';
  const readyMarker = '// Notify host once DOM is interactive/loaded';
  const dbSecStart = runtimeBody.indexOf(dbSectionStartMarker);
  const readyIdx = runtimeBody.indexOf(readyMarker);
  if (readyIdx !== -1) {
    const freshDbBridge = escapeInlineScript(buildDatabaseBridgeBody(serializedGameMeta));
    if (dbSecStart !== -1 && dbSecStart < readyIdx) {
      runtimeBody =
        runtimeBody.slice(0, dbSecStart) +
        `${dbSectionStartMarker}\n${freshDbBridge}\n\n  ` +
        runtimeBody.slice(readyIdx);
    } else {
      runtimeBody =
        runtimeBody.slice(0, readyIdx) +
        `${dbSectionStartMarker}\n${freshDbBridge}\n\n  ` +
        runtimeBody.slice(readyIdx);
    }
  }

  // Fallback for legacy bundles compiled before Section 6 existed
  const closeTagLen = '</script>'.length;
  let injectedCompanions = '';
  if (initialLibrary && !libraryInjectedInShim) {
    const companionTag = buildLibraryCompanionTag(initialLibrary);
    const existingCompanion = /<script\s+data-wordfun-library="1">[\s\S]*?<\/script>/i;
    if (existingCompanion.test(afterRuntime)) {
      afterRuntime = afterRuntime.replace(existingCompanion, () => companionTag);
    } else {
      injectedCompanions += `\n${companionTag}`;
    }
  }

  // 4. Ensure host-promoted Fullscreen bridge is attached even for previously compiled bundles
  if (
    !runtimeBody.includes('__WORDFUN_FS_BRIDGE_INSTALLED__') &&
    !/<script\s+data-wordfun-fullscreen="1">/i.test(afterRuntime)
  ) {
    injectedCompanions += `\n${buildFullscreenCompanionTag()}`;
  }

  if (injectedCompanions) {
    afterRuntime =
      afterRuntime.slice(0, closeTagLen) +
      injectedCompanions +
      '\n' +
      afterRuntime.slice(closeTagLen);
  }

  return `${beforeRuntime}${runtimeBody}${afterRuntime}`;
}
