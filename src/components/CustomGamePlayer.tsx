import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  Check,
  ChevronDown,
  ChevronUp,
  CloudDownload,
  CloudUpload,
  ExternalLink,
  Globe,
  Loader2,
  Maximize2,
  Minimize2,
  RefreshCw,
  RotateCcw,
  Shield,
  ShieldCheck,
  WifiOff,
  X,
} from 'lucide-react';
import { CustomGameMeta, GameItem, GameMode, VocabFolder } from '../types';
import {
  clearCustomGameSaveData,
  fetchAndCacheCustomGameBundle,
  loadCustomGameSaveData,
  parseAndValidateOnlineGameInput,
  persistCustomGameSaveData,
} from '../utils/customGames';
import {
  buildWordFunLibrarySnapshot,
  hydrateGameHtmlWithRuntime,
  isEphemeralWordFunCacheKey,
  sanitizeCustomGameStorage,
  stripAdditiveLauncherFolderCacheValue,
} from '../utils/gameRuntimeShim';
import {
  clearCustomGameSaveDirty,
  markCustomGameSaveDirty,
} from '../utils/storage';
import {
  ensureRootFullscreenForModal,
  enterFullscreenSafe,
  exitFullscreenSafe,
  getFullscreenElement,
  isRootFullscreen,
} from '../hooks/useFullscreen';

export interface CustomGameNewLibraryItem {
  text: string;
  mode: GameMode;
  category: string;
  hint?: string;
  folderId: string;
}

export interface CustomGameGitHubSavePayload {
  gameId: string;
  gameTitle: string;
  storage: Record<string, string>;
  relaxedOnlineSandbox?: boolean;
  isAuto?: boolean;
  forceRemoveIfEmpty?: boolean;
}

export interface CustomGameGitHubLoadResult {
  success: boolean;
  found?: boolean;
  storage?: Record<string, string>;
  updatedAt?: string;
  relaxedOnlineSandbox?: boolean;
  message: string;
}

interface CustomGamePlayerProps {
  game: CustomGameMeta;
  folders: VocabFolder[];
  items: GameItem[];
  selectedFolderId: string;
  playItemRequest?: { item: GameItem; nonce: number } | null;
  onConsumePlayItemRequest?: () => void;
  onSelectFolder: (folderId: string) => void;
  onAddLibraryItem?: (item: CustomGameNewLibraryItem) => void;
  onOpenLibrary: () => void;
  onExitToLauncher: () => void;
  onUpdateGameMeta?: (patch: Partial<CustomGameMeta>) => void;
  onSaveGameSetupToGitHub?: (
    payload: CustomGameGitHubSavePayload
  ) => Promise<{ success: boolean; skipped?: boolean; message: string }>;
  onLoadGameSetupFromGitHub?: (
    gameId: string,
    gameTitle: string,
    forceOverwrite?: boolean
  ) => Promise<CustomGameGitHubLoadResult>;
}

const MAX_ERRORS_SHOWN = 40;
const MAX_KEY_LENGTH = 256;
const MAX_VALUE_LENGTH = 4 * 1024 * 1024; // 4 MB per single localStorage/IndexedDB key
const MAX_ITEMS_ADDED_PER_SESSION = 25;
const BLOCKED_STORAGE_KEYS = new Set(['__proto__', 'constructor', 'prototype', '__wfHydrateSilent']);

export const CustomGamePlayer: React.FC<CustomGamePlayerProps> = ({
  game,
  folders,
  items,
  selectedFolderId,
  playItemRequest,
  onConsumePlayItemRequest,
  onSelectFolder,
  onAddLibraryItem,
  onOpenLibrary,
  onExitToLauncher,
  onUpdateGameMeta,
  onSaveGameSetupToGitHub,
  onLoadGameSetupFromGitHub,
}) => {
  const stageRef = useRef<HTMLDivElement | null>(null);
  const iframeRef = useRef<HTMLIFrameElement | null>(null);
  const saveStoreRef = useRef<Record<string, string>>({});
  const addedItemsCountRef = useRef(0);
  const hasLiveSubscriberRef = useRef(false);
  const hasAccessedLibraryRef = useRef(false);
  const usesAdditiveLibraryCacheRef = useRef(false);
  const prevLibrarySignatureRef = useRef<string | null>(null);
  const prevFolderNamesRef = useRef<Map<string, string>>(new Map());
  const prevItemPlacementRef = useRef<Map<string, string>>(new Map());
  const gameFullscreenActiveRef = useRef(false);
  const barHiddenBeforeGameFsRef = useRef(false);
  const autoSaveTimerRef = useRef<number | null>(null);
  const noticeTimerRef = useRef<number | null>(null);
  const snapshotResolversRef = useRef<Map<string, () => void>>(new Map());
  const hasUnsavedChangesRef = useRef(false);
  const forceRemoveOnAutoSaveRef = useRef(false);
  const mutationSeqRef = useRef(0);
  const gameTitleRef = useRef(game.title);
  gameTitleRef.current = game.title;
  const relaxedSandboxRef = useRef(Boolean(game.relaxedOnlineSandbox));
  const onSaveGameSetupRef = useRef(onSaveGameSetupToGitHub);
  onSaveGameSetupRef.current = onSaveGameSetupToGitHub;
  const onLoadGameSetupRef = useRef(onLoadGameSetupFromGitHub);
  onLoadGameSetupRef.current = onLoadGameSetupFromGitHub;
  const onUpdateGameMetaRef = useRef(onUpdateGameMeta);
  onUpdateGameMetaRef.current = onUpdateGameMeta;
  const handleExitLauncherRef = useRef<() => void>(() => {});

  const [bundleHtml, setBundleHtml] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [reloadNonce, setReloadNonce] = useState(0);
  const [isBarHidden, setIsBarHidden] = useState(false);
  const isBarHiddenRef = useRef(isBarHidden);
  isBarHiddenRef.current = isBarHidden;
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [runtimeErrors, setRuntimeErrors] = useState<string[]>([]);
  const [showConsole, setShowConsole] = useState(false);
  const [hasSaveData, setHasSaveData] = useState(false);
  const [confirmResetSave, setConfirmResetSave] = useState(false);
  const [isOnline, setIsOnline] = useState(() =>
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );
  const [relaxedSandbox, setRelaxedSandbox] = useState(Boolean(game.relaxedOnlineSandbox));
  relaxedSandboxRef.current = relaxedSandbox;
  const [isSavingToGitHub, setIsSavingToGitHub] = useState(false);
  const [isAutoSavingToGitHub, setIsAutoSavingToGitHub] = useState(false);
  const [isLoadingFromGitHub, setIsLoadingFromGitHub] = useState(false);
  const [saveSuccessFlash, setSaveSuccessFlash] = useState(false);
  const [syncNotice, setSyncNotice] = useState<{
    type: 'success' | 'info' | 'error';
    text: string;
  } | null>(null);

  const showSyncNotice = useCallback(
    (type: 'success' | 'info' | 'error', text: string, durationMs = 3800) => {
      if (noticeTimerRef.current) {
        window.clearTimeout(noticeTimerRef.current);
        noticeTimerRef.current = null;
      }
      setSyncNotice({ type, text });
      if (durationMs > 0) {
        noticeTimerRef.current = window.setTimeout(() => {
          noticeTimerRef.current = null;
          setSyncNotice(null);
        }, durationMs);
      }
    },
    []
  );

  // Track online/offline changes
  useEffect(() => {
    const onOnline = () => setIsOnline(true);
    const onOffline = () => setIsOnline(false);
    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);
    return () => {
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
    };
  }, []);

  const loadedGameIdRef = useRef<string | null>(null);

  // Sync per-game isolated storage on game switch without clobbering newer in-memory saves on reloadNonce
  useEffect(() => {
    const isNewGame = loadedGameIdRef.current !== game.id;
    loadedGameIdRef.current = game.id;
    const source = isNewGame ? loadCustomGameSaveData(game.id) : saveStoreRef.current;
    const { cleaned, removedKeys } = sanitizeCustomGameStorage(source);
    if (removedKeys.length > 0) {
      usesAdditiveLibraryCacheRef.current = true;
      if (Object.keys(cleaned).length > 0) {
        persistCustomGameSaveData(game.id, cleaned);
      } else {
        clearCustomGameSaveData(game.id);
      }
    }
    saveStoreRef.current = cleaned;
    setHasSaveData(Object.keys(cleaned).length > 0);
  }, [game.id, reloadNonce]);

  const triggerGitHubSave = useCallback(
    async (options?: {
      isAuto?: boolean;
      forceRemoveIfEmpty?: boolean;
      overrideStorage?: Record<string, string>;
      overrideRelaxed?: boolean;
    }): Promise<{ success: boolean; message: string }> => {
      const saveHandler = onSaveGameSetupRef.current;
      if (!saveHandler) {
        return { success: false, message: 'GitHub save handler unavailable.' };
      }
      const isAuto = Boolean(options?.isAuto);
      const saveSeq = mutationSeqRef.current;
      const storageToSave = options?.overrideStorage ?? saveStoreRef.current;
      const relaxedToSave =
        options?.overrideRelaxed !== undefined
          ? options.overrideRelaxed
          : relaxedSandboxRef.current;

      if (isAuto) {
        setIsAutoSavingToGitHub(true);
      } else {
        setIsSavingToGitHub(true);
      }
      try {
        const res = await saveHandler({
          gameId: game.id,
          gameTitle: gameTitleRef.current,
          storage: storageToSave,
          relaxedOnlineSandbox: relaxedToSave,
          isAuto,
          forceRemoveIfEmpty: options?.forceRemoveIfEmpty,
        });
        if (res.success) {
          if (mutationSeqRef.current === saveSeq) {
            hasUnsavedChangesRef.current = false;
            forceRemoveOnAutoSaveRef.current = false;
            clearCustomGameSaveDirty(game.id);
          } else {
            // A newer edit arrived while this commit was in flight; keep dirty & ensure follow-up push
            hasUnsavedChangesRef.current = true;
            if (!autoSaveTimerRef.current) {
              autoSaveTimerRef.current = window.setTimeout(() => {
                autoSaveTimerRef.current = null;
                void triggerGitHubSave({
                  isAuto: true,
                  forceRemoveIfEmpty: forceRemoveOnAutoSaveRef.current,
                });
              }, 350);
            }
          }
          setSaveSuccessFlash(true);
          window.setTimeout(() => setSaveSuccessFlash(false), 2000);
          if (!isAuto) {
            showSyncNotice('success', `Saved "${gameTitleRef.current}" setups & settings to GitHub.`);
          }
          return { success: true, message: res.message };
        }
        showSyncNotice(
          'error',
          res.message || `Could not ${isAuto ? 'auto-save' : 'save'} "${gameTitleRef.current}" to GitHub.`,
          6000
        );
        return { success: false, message: res.message };
      } catch (err) {
        const msg = err instanceof Error ? err.message : 'Failed to save game to GitHub.';
        showSyncNotice('error', msg, 6000);
        return { success: false, message: msg };
      } finally {
        if (isAuto) {
          setIsAutoSavingToGitHub(false);
        } else {
          setIsSavingToGitHub(false);
        }
      }
    },
    [game.id, showSyncNotice]
  );

  const scheduleAutoSaveToGitHub = useCallback(
    (forceRemoveIfEmpty = false) => {
      hasUnsavedChangesRef.current = true;
      if (forceRemoveIfEmpty) {
        forceRemoveOnAutoSaveRef.current = true;
      }
      if (autoSaveTimerRef.current) {
        window.clearTimeout(autoSaveTimerRef.current);
      }
      autoSaveTimerRef.current = window.setTimeout(() => {
        autoSaveTimerRef.current = null;
        const shouldForceRemove = forceRemoveOnAutoSaveRef.current;
        void triggerGitHubSave({
          isAuto: true,
          forceRemoveIfEmpty: shouldForceRemove,
        });
      }, 850);
    },
    [triggerGitHubSave]
  );

  const flushPendingAutoSave = useCallback((): Promise<void> => {
    if (autoSaveTimerRef.current) {
      window.clearTimeout(autoSaveTimerRef.current);
      autoSaveTimerRef.current = null;
    }
    if (hasUnsavedChangesRef.current && onSaveGameSetupRef.current) {
      const saveSeq = mutationSeqRef.current;
      const shouldForceRemove = forceRemoveOnAutoSaveRef.current;
      return onSaveGameSetupRef.current({
        gameId: game.id,
        gameTitle: gameTitleRef.current,
        storage: saveStoreRef.current,
        relaxedOnlineSandbox: relaxedSandboxRef.current,
        isAuto: true,
        forceRemoveIfEmpty: shouldForceRemove,
      }).then(res => {
        if (res.success && mutationSeqRef.current === saveSeq) {
          hasUnsavedChangesRef.current = false;
          forceRemoveOnAutoSaveRef.current = false;
        }
      }).catch(() => {});
    }
    return Promise.resolve();
  }, [game.id]);

  // Flush unsaved game settings when hiding tab, closing window, or unmounting
  useEffect(() => {
    const onPageHide = () => {
      void flushPendingAutoSave();
    };
    const onVisChange = () => {
      if (document.visibilityState === 'hidden') {
        void flushPendingAutoSave();
      }
    };
    window.addEventListener('pagehide', onPageHide);
    document.addEventListener('visibilitychange', onVisChange);
    return () => {
      window.removeEventListener('pagehide', onPageHide);
      document.removeEventListener('visibilitychange', onVisChange);
      if (noticeTimerRef.current) {
        window.clearTimeout(noticeTimerRef.current);
        noticeTimerRef.current = null;
      }
      snapshotResolversRef.current.forEach(resolve => resolve());
      snapshotResolversRef.current.clear();
      void flushPendingAutoSave();
    };
  }, [flushPendingAutoSave]);

  // Boot game: simultaneously load offline bundle AND auto-load saved setups/settings from GitHub
  const loadBundleAndSync = useCallback(async () => {
    setIsLoading(true);
    setLoadError(null);

    const loadLocalInitial = () => {
      const local = loadCustomGameSaveData(game.id);
      const { cleaned } = sanitizeCustomGameStorage(local);
      saveStoreRef.current = cleaned;
      setHasSaveData(Object.keys(cleaned).length > 0);
    };
    loadLocalInitial();

    const bundlePromise =
      game.sourceType === 'online_url'
        ? Promise.resolve<string | null>(null)
        : fetchAndCacheCustomGameBundle(game.id);

    const githubPromise = (async () => {
      const loader = onLoadGameSetupRef.current;
      if (!loader) return null;
      try {
        const timeoutPromise = new Promise<null>(resolve =>
          window.setTimeout(() => resolve(null), 15000)
        );
        return await Promise.race([loader(game.id, gameTitleRef.current, false), timeoutPromise]);
      } catch {
        return null;
      }
    })();

    try {
      const [htmlResult, ghResult] = await Promise.all([bundlePromise, githubPromise]);

      if (ghResult && ghResult.success && ghResult.found) {
        const { cleaned } = sanitizeCustomGameStorage(ghResult.storage || {});
        if (Object.keys(cleaned).length > 0) {
          persistCustomGameSaveData(game.id, cleaned, ghResult.updatedAt);
        } else {
          clearCustomGameSaveData(game.id);
        }
        saveStoreRef.current = cleaned;
        hasUnsavedChangesRef.current = false;
        setHasSaveData(Object.keys(cleaned).length > 0);

        if (
          typeof ghResult.relaxedOnlineSandbox === 'boolean' &&
          ghResult.relaxedOnlineSandbox !== relaxedSandboxRef.current
        ) {
          setRelaxedSandbox(ghResult.relaxedOnlineSandbox);
          onUpdateGameMetaRef.current?.({
            relaxedOnlineSandbox: ghResult.relaxedOnlineSandbox,
          });
        }

        if (Object.keys(cleaned).length > 0) {
          showSyncNotice('info', `Loaded "${gameTitleRef.current}" saved settings from GitHub.`, 2800);
        }
      }

      if (game.sourceType !== 'online_url') {
        if (!htmlResult) {
          setLoadError(
            'Offline bundle was not found in this browser. Re-connect to sync from server or edit this game to re-upload its files.'
          );
          setBundleHtml(null);
        } else {
          setBundleHtml(htmlResult);
        }
      } else {
        setBundleHtml(null);
      }
    } catch (err) {
      setLoadError(err instanceof Error ? err.message : 'Failed to load custom game bundle.');
      setBundleHtml(null);
    } finally {
      setIsLoading(false);
    }
  }, [game.id, game.sourceType, showSyncNotice]);

  useEffect(() => {
    void loadBundleAndSync();
  }, [loadBundleAndSync]);

  // Validate online URL strictly on every render before binding to iframe src
  const validatedOnlineUrl = useMemo(() => {
    if (game.sourceType !== 'online_url' || !game.onlineUrl) return null;
    const parsed = parseAndValidateOnlineGameInput(game.onlineUrl);
    return parsed.valid && parsed.url ? parsed.url : null;
  }, [game.sourceType, game.onlineUrl]);

  // Never grant allow-same-origin if an online URL points back to the launcher's own origin
  const isCrossOriginOnlineUrl = useMemo(() => {
    if (!validatedOnlineUrl || typeof window === 'undefined') return false;
    try {
      return new URL(validatedOnlineUrl).origin !== window.location.origin;
    } catch {
      return false;
    }
  }, [validatedOnlineUrl]);

  // Build live Global Central Folder Library snapshot for this game
  const librarySnapshot = useMemo(
    () => buildWordFunLibrarySnapshot(folders, items, selectedFolderId),
    [folders, items, selectedFolderId]
  );
  const latestLibraryRef = useRef(librarySnapshot);
  latestLibraryRef.current = librarySnapshot;

  const foldersRef = useRef(folders);
  foldersRef.current = folders;

  const postToGameFrame = useCallback(
    (
      kind:
        | 'library_sync'
        | 'play_item'
        | 'fullscreen_sync'
        | 'storage_snapshot_request'
        | 'storage_hydrate'
        | 'database_save_result'
        | 'database_load_result',
      payload: unknown
    ) => {
      const win = iframeRef.current?.contentWindow;
      if (!win) return;
      let targetOrigin = '*';
      if (game.sourceType === 'online_url' && validatedOnlineUrl) {
        try {
          targetOrigin = new URL(validatedOnlineUrl).origin;
        } catch {
          return;
        }
      }
      try {
        win.postMessage({ source: 'WORDFUN_HOST', kind, payload }, targetOrigin);
      } catch {
        // Ignore cross-origin postMessage restrictions
      }
    },
    [game.sourceType, validatedOnlineUrl]
  );

  const requestIframeStorageSnapshot = useCallback((): Promise<void> => {
    if (game.sourceType === 'online_url' || !iframeRef.current?.contentWindow) {
      return Promise.resolve();
    }
    const requestId = `snap_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
    return new Promise(resolve => {
      const timer = window.setTimeout(() => {
        snapshotResolversRef.current.delete(requestId);
        resolve();
      }, 900);
      snapshotResolversRef.current.set(requestId, () => {
        window.clearTimeout(timer);
        resolve();
      });
      postToGameFrame('storage_snapshot_request', { requestId });
    });
  }, [game.sourceType, postToGameFrame]);

  // Track native Fullscreen state across standard & prefixed events and mirror root fullscreen into the game iframe
  useEffect(() => {
    const onFsChange = () => {
      const fsEl = getFullscreenElement();
      const anyFs = Boolean(fsEl);
      const rootFs = isRootFullscreen();
      setIsFullscreen(anyFs);

      if (!anyFs && gameFullscreenActiveRef.current) {
        gameFullscreenActiveRef.current = false;
        setIsBarHidden(barHiddenBeforeGameFsRef.current);
      }

      postToGameFrame('fullscreen_sync', { isFullscreen: rootFs });
    };
    document.addEventListener('fullscreenchange', onFsChange);
    document.addEventListener('webkitfullscreenchange', onFsChange);
    document.addEventListener('MSFullscreenChange', onFsChange);
    onFsChange();
    return () => {
      document.removeEventListener('fullscreenchange', onFsChange);
      document.removeEventListener('webkitfullscreenchange', onFsChange);
      document.removeEventListener('MSFullscreenChange', onFsChange);
    };
  }, [postToGameFrame]);

  // Open the Global Library modal safely even if the embedded game iframe entered native fullscreen
  const openLibrarySafely = useCallback(() => {
    const fsEl = getFullscreenElement();
    if (fsEl && !isRootFullscreen()) {
      void ensureRootFullscreenForModal()
        .then(({ promotedToRoot }) => {
          if (promotedToRoot) {
            if (!gameFullscreenActiveRef.current) {
              barHiddenBeforeGameFsRef.current = isBarHiddenRef.current;
              gameFullscreenActiveRef.current = true;
            }
            setIsBarHidden(true);
            postToGameFrame('fullscreen_sync', { isFullscreen: true, granted: true });
          } else {
            postToGameFrame('fullscreen_sync', { isFullscreen: false });
          }
        })
        .finally(() => {
          onOpenLibrary();
        });
      return;
    }
    onOpenLibrary();
  }, [onOpenLibrary, postToGameFrame]);

  // Reset subscriber & access tracking when switching games or reloading iframe
  useEffect(() => {
    hasLiveSubscriberRef.current = false;
    hasAccessedLibraryRef.current = false;
  }, [game.id, reloadNonce]);

  // Lightweight signature covering the selected folder plus ALL global folders & items
  // (since every global folder is merged and categorized alongside the game's default template).
  const fullLibrarySignature = useMemo(() => {
    const folderSig = librarySnapshot.folders
      .map(f => `${f.id}|${f.name}|${f.itemCount}`)
      .join(',');
    const itemSig = librarySnapshot.allItems
      .map(it => `${it.id}|${it.folderId}|${it.mode}|${it.text}|${it.category}|${it.hint || ''}|${it.imageUrl || ''}`)
      .join('~');
    return `${librarySnapshot.selectedFolderId}::${folderSig}::${itemSig}`;
  }, [librarySnapshot]);

  // Sync merged Global Library updates non-destructively (never wiping the game's saved settings):
  // - Live-subscribing games receive instant library_sync with zero reload when switching folders,
  //   adding folders/items, or updating hints/auto-loaded images.
  // - If a game uses an additive WordFun cache (e.g. Word Genius's word_genius_wordfun_cache_v1)
  //   and an existing folder/item is deleted, moved to another folder, or renamed, reload cleanly
  //   with the ephemeral cache stripped so moved/deleted items never linger in old folders.
  // - Boot-only offline games that read WordFunLibrary without subscribing reload with settings intact.
  // - Standalone games that never read the library are not interrupted mid-play.
  useEffect(() => {
    const nextFolderNames = new Map<string, string>();
    for (const f of librarySnapshot.folders) {
      nextFolderNames.set(f.id, f.name);
    }
    const nextItemPlacement = new Map<string, string>();
    for (const it of librarySnapshot.allItems) {
      nextItemPlacement.set(it.id, `${it.folderId}|${it.mode}|${it.text}`);
    }

    if (prevLibrarySignatureRef.current === null) {
      prevLibrarySignatureRef.current = fullLibrarySignature;
      prevFolderNamesRef.current = nextFolderNames;
      prevItemPlacementRef.current = nextItemPlacement;
      postToGameFrame('library_sync', librarySnapshot);
      return;
    }

    if (prevLibrarySignatureRef.current === fullLibrarySignature) {
      return;
    }

    let hasDestructiveOrMoveChange = false;
    for (const [fId, oldName] of prevFolderNamesRef.current.entries()) {
      const curName = nextFolderNames.get(fId);
      if (curName === undefined || curName !== oldName) {
        hasDestructiveOrMoveChange = true;
        break;
      }
    }
    if (!hasDestructiveOrMoveChange) {
      for (const [itId, oldPlacement] of prevItemPlacementRef.current.entries()) {
        if (nextItemPlacement.get(itId) !== oldPlacement) {
          hasDestructiveOrMoveChange = true;
          break;
        }
      }
    }

    prevLibrarySignatureRef.current = fullLibrarySignature;
    prevFolderNamesRef.current = nextFolderNames;
    prevItemPlacementRef.current = nextItemPlacement;

    postToGameFrame('library_sync', librarySnapshot);

    const needsCleanRefresh =
      game.sourceType !== 'online_url' &&
      Boolean(bundleHtml) &&
      ((hasAccessedLibraryRef.current && !hasLiveSubscriberRef.current) ||
        (usesAdditiveLibraryCacheRef.current && hasDestructiveOrMoveChange));

    if (needsCleanRefresh) {
      void requestIframeStorageSnapshot().then(() => {
        setReloadNonce(n => n + 1);
      });
    }
  }, [fullLibrarySignature, librarySnapshot, postToGameFrame, game.sourceType, bundleHtml, requestIframeStorageSnapshot]);

  // Forward "Play this item" clicks from the Library modal directly into the running game
  useEffect(() => {
    if (!playItemRequest) return;
    postToGameFrame('play_item', playItemRequest.item);
    onConsumePlayItemRequest?.();
  }, [playItemRequest, postToGameFrame, onConsumePlayItemRequest]);

  // Inject saved per-game localStorage AND initial Global Library snapshot (only after GitHub & bundle boot finish)
  const hydratedSrcDoc = useMemo(() => {
    if (!bundleHtml || isLoading) return null;
    return hydrateGameHtmlWithRuntime(
      bundleHtml,
      saveStoreRef.current,
      latestLibraryRef.current,
      { gameId: game.id, gameTitle: gameTitleRef.current }
    );
  }, [bundleHtml, isLoading, reloadNonce, game.id]);

  // Listen ONLY to postMessage events coming directly from our active game iframe
  useEffect(() => {
    const onMessage = (event: MessageEvent) => {
      if (!iframeRef.current || event.source !== iframeRef.current.contentWindow) {
        return;
      }
      const data = event.data;
      if (!data || typeof data !== 'object') {
        return;
      }

      // Direct postMessage save protocol used by Word Genius & compatible WordFun games
      if (data.source !== 'WORDFUN_CUSTOM_GAME') {
        if (data.type === 'WORDFUN_SAVE_GAME_DATA' && data.payload && typeof data.payload === 'object' && !Array.isArray(data.payload)) {
          const payloadObj = data.payload as Record<string, unknown>;
          const rawSlug = typeof data.gameId === 'string' ? data.gameId.trim().toLowerCase() : '';
          const isWg = rawSlug === 'word-genius' || rawSlug === 'word_genius' || rawSlug === 'wordgenius';
          const updates: Record<string, string> = {};
          try {
            if (isWg) {
              if (Array.isArray(payloadObj.folders)) {
                updates.word_genius_folders_v1 = JSON.stringify(payloadObj.folders);
              }
              if (payloadObj.settings && typeof payloadObj.settings === 'object' && !Array.isArray(payloadObj.settings)) {
                updates.word_genius_settings_v1 = JSON.stringify(payloadObj.settings);
              }
              if (Array.isArray(payloadObj.quickProfiles)) {
                updates.word_genius_profiles_v1 = JSON.stringify(payloadObj.quickProfiles);
              }
            } else {
              const saveSlug = rawSlug || game.id;
              updates[`__wf_game_data_v1__::${saveSlug}`] = JSON.stringify(payloadObj);
            }
          } catch {
            return;
          }
          let anyChanged = false;
          const nextStore = { ...saveStoreRef.current };
          for (const [uk, uv] of Object.entries(updates)) {
            if (uv.length <= MAX_VALUE_LENGTH && nextStore[uk] !== uv) {
              nextStore[uk] = uv;
              anyChanged = true;
            }
          }
          if (anyChanged) {
            mutationSeqRef.current += 1;
            saveStoreRef.current = nextStore;
            markCustomGameSaveDirty(game.id);
            persistCustomGameSaveData(game.id, nextStore);
            setHasSaveData(true);
            scheduleAutoSaveToGitHub();
          }
        }
        if (data.type === 'WORDFUN_GAME_READY') {
          hasLiveSubscriberRef.current = true;
          hasAccessedLibraryRef.current = true;
          if (game.sourceType === 'online_url' && validatedOnlineUrl && iframeRef.current?.contentWindow) {
            try {
              const targetOrigin = new URL(validatedOnlineUrl).origin;
              const snap = latestLibraryRef.current;
              const foldersPayload = snap.categories.map(cat => ({
                id: cat.folderId || cat.id,
                name: cat.name,
                description: cat.description || '',
                items: cat.allTexts.slice(),
                source: 'launcher',
                isActive: cat.isActive,
              }));
              iframeRef.current.contentWindow.postMessage(
                {
                  type: 'WORDFUN_SYNC_DATA',
                  source: 'wordfun-launcher',
                  payload: { folders: foldersPayload, selectedFolderId: snap.selectedFolderId },
                },
                targetOrigin
              );
            } catch {
              // Ignore cross-origin postMessage restrictions
            }
          }
          return;
        }
        if (data.type === 'WORDFUN_EXIT_TO_LAUNCHER') {
          handleExitLauncherRef.current();
          return;
        }
        return;
      }
      const kind = data.kind;
      const payload = data.payload;

      if (kind === 'ready' || kind === 'library_request') {
        postToGameFrame('library_sync', latestLibraryRef.current);
        postToGameFrame('fullscreen_sync', { isFullscreen: isRootFullscreen() });
      } else if (kind === 'game_ready') {
        hasLiveSubscriberRef.current = true;
        hasAccessedLibraryRef.current = true;
      } else if (kind === 'exit_to_launcher') {
        handleExitLauncherRef.current();
      } else if (kind === 'library_subscribed') {
        hasLiveSubscriberRef.current = true;
        hasAccessedLibraryRef.current = true;
      } else if (kind === 'library_accessed') {
        hasAccessedLibraryRef.current = true;
      } else if (kind === 'library_open') {
        openLibrarySafely();
      } else if (kind === 'fullscreen_request') {
        const wantEnter = Boolean(payload && typeof payload === 'object' && payload.enter);
        if (wantEnter) {
          const prevHidden = isBarHiddenRef.current;
          if (!gameFullscreenActiveRef.current) {
            barHiddenBeforeGameFsRef.current = prevHidden;
            gameFullscreenActiveRef.current = true;
          }
          setIsBarHidden(true);
          if (isRootFullscreen()) {
            postToGameFrame('fullscreen_sync', { isFullscreen: true, granted: true });
          } else {
            void enterFullscreenSafe().then(granted => {
              if (granted) {
                postToGameFrame('fullscreen_sync', { isFullscreen: true, granted: true });
              } else {
                gameFullscreenActiveRef.current = false;
                setIsBarHidden(prevHidden);
                postToGameFrame('fullscreen_sync', {
                  isFullscreen: false,
                  granted: false,
                  fallbackNative: true,
                });
              }
            });
          }
        } else {
          void exitFullscreenSafe().then(() => {
            if (gameFullscreenActiveRef.current) {
              gameFullscreenActiveRef.current = false;
              setIsBarHidden(barHiddenBeforeGameFsRef.current);
            }
            postToGameFrame('fullscreen_sync', { isFullscreen: false, granted: true });
          });
        }
      } else if (kind === 'library_select_folder' && payload && typeof payload.folderId === 'string') {
        const cleanFolderId = payload.folderId.trim();
        if (foldersRef.current.some(f => f.id === cleanFolderId)) {
          onSelectFolder(cleanFolderId);
        }
      } else if (kind === 'library_add_item' && payload && onAddLibraryItem) {
        if (addedItemsCountRef.current >= MAX_ITEMS_ADDED_PER_SESSION) return;
        const rawText = typeof payload.text === 'string' ? payload.text.trim().slice(0, 240) : '';
        if (!rawText) return;
        const mode: GameMode = payload.mode === 'sentence' ? 'sentence' : 'spelling';
        const category =
          typeof payload.category === 'string' && payload.category.trim()
            ? payload.category.trim().slice(0, 60)
            : 'Custom';
        const hint =
          typeof payload.hint === 'string' && payload.hint.trim()
            ? payload.hint.trim().slice(0, 200)
            : undefined;
        const requestedFolderId =
          typeof payload.folderId === 'string' ? payload.folderId.trim() : '';
        const targetFolderId = foldersRef.current.some(f => f.id === requestedFolderId)
          ? requestedFolderId
          : latestLibraryRef.current.selectedFolderId;
        if (!targetFolderId) return;
        addedItemsCountRef.current += 1;
        onAddLibraryItem({
          text: rawText,
          mode,
          category,
          ...(hint ? { hint } : {}),
          folderId: targetFolderId,
        });
      } else if (kind === 'error' && payload && typeof payload.message === 'string') {
        const cleanMsg = payload.message.slice(0, 400);
        setRuntimeErrors(prev => {
          if (prev[prev.length - 1] === cleanMsg) return prev;
          return [...prev.slice(-(MAX_ERRORS_SHOWN - 1)), cleanMsg];
        });
      } else if (kind === 'storage_set' && payload) {
        if (
          typeof payload.key === 'string' &&
          typeof payload.value === 'string' &&
          payload.key.length > 0 &&
          payload.key.length <= MAX_KEY_LENGTH &&
          !BLOCKED_STORAGE_KEYS.has(payload.key)
        ) {
          if (payload.value.length > MAX_VALUE_LENGTH) {
            showSyncNotice(
              'error',
              `"${payload.key}" exceeded the 4 MB save limit and could not be stored.`,
              5000
            );
            return;
          }
          if (isEphemeralWordFunCacheKey(payload.key)) {
            usesAdditiveLibraryCacheRef.current = true;
            return;
          }
          const stripped = stripAdditiveLauncherFolderCacheValue(payload.key, payload.value);
          if (stripped.hadLauncherEntries) {
            usesAdditiveLibraryCacheRef.current = true;
          }
          if (stripped.removeKey) {
            if (!Object.prototype.hasOwnProperty.call(saveStoreRef.current, payload.key)) {
              return;
            }
            const next = { ...saveStoreRef.current };
            delete next[payload.key];
            mutationSeqRef.current += 1;
            saveStoreRef.current = next;
            markCustomGameSaveDirty(game.id);
            if (Object.keys(next).length > 0) {
              persistCustomGameSaveData(game.id, next);
            } else {
              clearCustomGameSaveData(game.id);
            }
            setHasSaveData(Object.keys(next).length > 0);
            scheduleAutoSaveToGitHub(Object.keys(next).length === 0);
            return;
          }
          const cleanValue = stripped.value;
          if (
            Object.prototype.hasOwnProperty.call(saveStoreRef.current, payload.key) &&
            saveStoreRef.current[payload.key] === cleanValue
          ) {
            return;
          }
          mutationSeqRef.current += 1;
          saveStoreRef.current = { ...saveStoreRef.current, [payload.key]: cleanValue };
          markCustomGameSaveDirty(game.id);
          const persisted = persistCustomGameSaveData(game.id, saveStoreRef.current);
          if (!persisted) {
            showSyncNotice(
              'info',
              `Local browser storage is full; syncing "${gameTitleRef.current}" directly to GitHub...`,
              3500
            );
          }
          setHasSaveData(true);
          scheduleAutoSaveToGitHub();
        }
      } else if (kind === 'storage_remove' && payload && typeof payload.key === 'string') {
        if (
          BLOCKED_STORAGE_KEYS.has(payload.key) ||
          isEphemeralWordFunCacheKey(payload.key) ||
          !Object.prototype.hasOwnProperty.call(saveStoreRef.current, payload.key)
        ) {
          return;
        }
        const next = { ...saveStoreRef.current };
        delete next[payload.key];
        mutationSeqRef.current += 1;
        saveStoreRef.current = next;
        markCustomGameSaveDirty(game.id);
        if (Object.keys(next).length > 0) {
          persistCustomGameSaveData(game.id, next);
        } else {
          clearCustomGameSaveData(game.id);
        }
        setHasSaveData(Object.keys(next).length > 0);
        scheduleAutoSaveToGitHub(Object.keys(next).length === 0);
      } else if (kind === 'storage_clear') {
        if (Object.keys(saveStoreRef.current).length === 0) return;
        mutationSeqRef.current += 1;
        saveStoreRef.current = {};
        markCustomGameSaveDirty(game.id);
        clearCustomGameSaveData(game.id);
        setHasSaveData(false);
        scheduleAutoSaveToGitHub(true);
      } else if (
        (kind === 'storage_snapshot' || kind === 'storage_flush') &&
        payload &&
        typeof payload === 'object'
      ) {
        const rawStorage = (payload as { storage?: unknown }).storage;
        const replaceMissing = Boolean((payload as { replaceMissing?: unknown }).replaceMissing);
        if (rawStorage && typeof rawStorage === 'object' && !Array.isArray(rawStorage)) {
          const incoming: Record<string, string> = {};
          const removedFromSnapshot = new Set<string>();
          for (const [k, v] of Object.entries(rawStorage as Record<string, unknown>)) {
            if (
              typeof k === 'string' &&
              typeof v === 'string' &&
              k.length > 0 &&
              k.length <= MAX_KEY_LENGTH &&
              v.length <= MAX_VALUE_LENGTH &&
              !BLOCKED_STORAGE_KEYS.has(k)
            ) {
              if (isEphemeralWordFunCacheKey(k)) {
                usesAdditiveLibraryCacheRef.current = true;
                continue;
              }
              const stripped = stripAdditiveLauncherFolderCacheValue(k, v);
              if (stripped.hadLauncherEntries) {
                usesAdditiveLibraryCacheRef.current = true;
              }
              if (stripped.removeKey) {
                removedFromSnapshot.add(k);
                continue;
              }
              incoming[k] = stripped.value;
            }
          }
          const nextMap = replaceMissing ? incoming : { ...saveStoreRef.current, ...incoming };
          if (!replaceMissing && removedFromSnapshot.size > 0) {
            removedFromSnapshot.forEach(rk => {
              delete nextMap[rk];
            });
          }
          const prevKeys = Object.keys(saveStoreRef.current);
          const nextKeys = Object.keys(nextMap);
          let changed = prevKeys.length !== nextKeys.length;
          if (!changed) {
            for (const k of nextKeys) {
              if (saveStoreRef.current[k] !== nextMap[k]) {
                changed = true;
                break;
              }
            }
          }
          if (changed) {
            mutationSeqRef.current += 1;
            saveStoreRef.current = nextMap;
            markCustomGameSaveDirty(game.id);
            if (nextKeys.length > 0) {
              persistCustomGameSaveData(game.id, nextMap);
            } else {
              clearCustomGameSaveData(game.id);
            }
            setHasSaveData(nextKeys.length > 0);
            if (kind === 'storage_flush') {
              scheduleAutoSaveToGitHub(nextKeys.length === 0);
            }
          }
        }
        const reqId = (payload as { requestId?: unknown }).requestId;
        if (typeof reqId === 'string') {
          const resolveSnap = snapshotResolversRef.current.get(reqId);
          if (resolveSnap) {
            snapshotResolversRef.current.delete(reqId);
            resolveSnap();
          }
        }
      } else if (kind === 'database_save_request' && payload && typeof payload === 'object') {
        const reqId = (payload as { requestId?: unknown }).requestId;
        const rawStorage = (payload as { storage?: unknown }).storage;
        if (rawStorage && typeof rawStorage === 'object' && !Array.isArray(rawStorage)) {
          const nextMap: Record<string, string> = {};
          for (const [k, v] of Object.entries(rawStorage as Record<string, unknown>)) {
            if (
              typeof k === 'string' &&
              typeof v === 'string' &&
              k.length > 0 &&
              k.length <= MAX_KEY_LENGTH &&
              v.length <= MAX_VALUE_LENGTH &&
              !BLOCKED_STORAGE_KEYS.has(k) &&
              !isEphemeralWordFunCacheKey(k)
            ) {
              const stripped = stripAdditiveLauncherFolderCacheValue(k, v);
              if (stripped.hadLauncherEntries) {
                usesAdditiveLibraryCacheRef.current = true;
              }
              if (stripped.removeKey) {
                continue;
              }
              nextMap[k] = stripped.value;
            }
          }
          mutationSeqRef.current += 1;
          saveStoreRef.current = nextMap;
          markCustomGameSaveDirty(game.id);
          if (Object.keys(nextMap).length > 0) {
            persistCustomGameSaveData(game.id, nextMap);
          } else {
            clearCustomGameSaveData(game.id);
          }
          setHasSaveData(Object.keys(nextMap).length > 0);
        }
        if (autoSaveTimerRef.current) {
          window.clearTimeout(autoSaveTimerRef.current);
          autoSaveTimerRef.current = null;
        }
        void triggerGitHubSave({ isAuto: false, forceRemoveIfEmpty: Object.keys(saveStoreRef.current).length === 0 }).then(result => {
          if (typeof reqId === 'string') {
            postToGameFrame('database_save_result', { requestId: reqId, ...result });
          }
        });
      } else if (kind === 'database_load_request' && payload && typeof payload === 'object') {
        const reqId = (payload as { requestId?: unknown }).requestId;
        const forceOverwrite = (payload as { forceOverwrite?: unknown }).forceOverwrite !== false;
        const loader = onLoadGameSetupRef.current;
        if (!loader) {
          if (typeof reqId === 'string') {
            postToGameFrame('database_load_result', {
              requestId: reqId,
              success: false,
              found: false,
              message: 'GitHub loader unavailable.',
            });
          }
          return;
        }
        void loader(game.id, gameTitleRef.current, forceOverwrite).then(res => {
          if (res.success && res.found) {
            const { cleaned } = sanitizeCustomGameStorage(res.storage || {});
            mutationSeqRef.current += 1;
            if (Object.keys(cleaned).length > 0) {
              persistCustomGameSaveData(game.id, cleaned);
            } else {
              clearCustomGameSaveData(game.id);
            }
            saveStoreRef.current = cleaned;
            hasUnsavedChangesRef.current = false;
            forceRemoveOnAutoSaveRef.current = false;
            setHasSaveData(Object.keys(cleaned).length > 0);
            postToGameFrame('storage_hydrate', { storage: cleaned, replaceAll: true });
          }
          if (typeof reqId === 'string') {
            postToGameFrame('database_load_result', {
              requestId: reqId,
              success: res.success,
              found: Boolean(res.found),
              storage: res.storage || saveStoreRef.current,
              message: res.message,
            });
          }
        });
      }
    };

    window.addEventListener('message', onMessage);
    return () => window.removeEventListener('message', onMessage);
  }, [game.id, game.sourceType, validatedOnlineUrl, openLibrarySafely, onSelectFolder, onAddLibraryItem, postToGameFrame, scheduleAutoSaveToGitHub, triggerGitHubSave, showSyncNotice]);

  // Refocus the game iframe and send fresh library & fullscreen snapshot on mount/reload
  const handleFrameLoad = useCallback(() => {
    postToGameFrame('library_sync', latestLibraryRef.current);
    postToGameFrame('fullscreen_sync', { isFullscreen: isRootFullscreen() });
    window.setTimeout(() => {
      try {
        iframeRef.current?.focus();
      } catch {
        // Ignore focus restriction
      }
    }, 80);
  }, [postToGameFrame]);

  // Fullscreen the document root so the global Library modal stays visible on top in fullscreen
  const handleToggleFullscreen = async () => {
    try {
      if (getFullscreenElement()) {
        await exitFullscreenSafe();
      } else {
        const granted = await enterFullscreenSafe();
        if (!granted && stageRef.current?.requestFullscreen) {
          await stageRef.current.requestFullscreen();
        }
      }
    } catch {
      // Ignore fullscreen denial inside restricted iframes
    }
  };

  const handleRestart = () => {
    setRuntimeErrors([]);
    setShowConsole(false);
    setReloadNonce(n => n + 1);
  };

  const handleResetSave = () => {
    mutationSeqRef.current += 1;
    saveStoreRef.current = {};
    markCustomGameSaveDirty(game.id);
    clearCustomGameSaveData(game.id);
    setHasSaveData(false);
    setConfirmResetSave(false);
    scheduleAutoSaveToGitHub(true);
    handleRestart();
  };

  const handleManualSaveGame = async () => {
    if (isSavingToGitHub || isLoadingFromGitHub) return;
    if (autoSaveTimerRef.current) {
      window.clearTimeout(autoSaveTimerRef.current);
      autoSaveTimerRef.current = null;
    }
    await requestIframeStorageSnapshot();
    await triggerGitHubSave({
      isAuto: false,
      forceRemoveIfEmpty: Object.keys(saveStoreRef.current).length === 0,
    });
  };

  const handleManualLoadGame = async () => {
    const loader = onLoadGameSetupRef.current;
    if (!loader || isLoadingFromGitHub || isSavingToGitHub) return;
    if (autoSaveTimerRef.current) {
      window.clearTimeout(autoSaveTimerRef.current);
      autoSaveTimerRef.current = null;
    }
    setIsLoadingFromGitHub(true);
    try {
      const res = await loader(game.id, game.title, true);
      if (!res.success) {
        showSyncNotice('error', res.message || 'Could not load game settings from GitHub.', 6000);
        return;
      }
      if (!res.found) {
        showSyncNotice(
          'info',
          res.message || `No saved settings found in GitHub for "${game.title}" yet.`,
          4200
        );
        return;
      }
      const { cleaned } = sanitizeCustomGameStorage(res.storage || {});
      mutationSeqRef.current += 1;
      if (Object.keys(cleaned).length > 0) {
        persistCustomGameSaveData(game.id, cleaned, res.updatedAt);
      } else {
        clearCustomGameSaveData(game.id);
      }
      saveStoreRef.current = cleaned;
      hasUnsavedChangesRef.current = false;
      forceRemoveOnAutoSaveRef.current = false;
      setHasSaveData(Object.keys(cleaned).length > 0);
      if (
        typeof res.relaxedOnlineSandbox === 'boolean' &&
        res.relaxedOnlineSandbox !== relaxedSandbox
      ) {
        setRelaxedSandbox(res.relaxedOnlineSandbox);
        onUpdateGameMeta?.({ relaxedOnlineSandbox: res.relaxedOnlineSandbox });
      }
      setRuntimeErrors([]);
      setShowConsole(false);
      setReloadNonce(n => n + 1);
      showSyncNotice('success', `Loaded "${game.title}" settings & setups from GitHub!`);
    } catch (err) {
      showSyncNotice(
        'error',
        err instanceof Error ? err.message : 'Failed to load game settings from GitHub.',
        6000
      );
    } finally {
      setIsLoadingFromGitHub(false);
    }
  };

  const handleExitLauncherClick = async () => {
    await requestIframeStorageSnapshot();
    await flushPendingAutoSave();
    onExitToLauncher();
  };
  handleExitLauncherRef.current = () => {
    void handleExitLauncherClick();
  };

  const handleToggleRelaxedSandbox = () => {
    const next = !relaxedSandbox;
    setRelaxedSandbox(next);
    setReloadNonce(n => n + 1);
    onUpdateGameMeta?.({ relaxedOnlineSandbox: next });
    scheduleAutoSaveToGitHub();
  };

  const modeLabel =
    game.sourceType === 'vite_react_offline'
      ? game.availability === 'hybrid'
        ? 'React · Vite (Hybrid)'
        : 'Offline React · Vite'
      : game.sourceType === 'online_url'
        ? 'Online Web'
        : game.availability === 'hybrid'
          ? 'HTML (Hybrid)'
          : 'Offline HTML';

  const iframeSandbox =
    game.sourceType === 'online_url'
      ? relaxedSandbox && isCrossOriginOnlineUrl
        ? 'allow-scripts allow-same-origin allow-forms allow-pointer-lock allow-modals allow-popups allow-popups-to-escape-sandbox'
        : 'allow-scripts allow-forms allow-pointer-lock allow-modals allow-popups allow-popups-to-escape-sandbox'
      : 'allow-scripts allow-forms allow-pointer-lock allow-modals allow-downloads';

  return (
    <div
      ref={stageRef}
      className="relative w-full h-dvh flex flex-col bg-slate-950 text-slate-100 overflow-hidden select-none"
    >
      {/* Slim Non-Overlapping Top Bar (collapsible for full edge-to-edge gameplay) */}
      {!isBarHidden ? (
        <header className="h-11 px-2.5 sm:px-4 bg-slate-900/95 border-b border-slate-800 flex items-center justify-between gap-2 shrink-0 z-30">
          <div className="flex items-center gap-2.5 min-w-0">
            <button
              type="button"
              onClick={() => void handleExitLauncherClick()}
              className="inline-flex items-center gap-1.5 h-8 px-2.5 sm:px-3 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-100 text-xs font-bold transition-colors cursor-pointer whitespace-nowrap shrink-0"
              title="Back to Game Launcher"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Launcher</span>
            </button>

            <div className="flex items-center gap-2 min-w-0 text-xs sm:text-sm">
              <span className="font-display font-bold truncate text-white">
                {game.title}
              </span>
              <span className="text-slate-600 hidden lg:inline" aria-hidden="true">
                ·
              </span>
              <span className="text-xs font-medium text-slate-400 hidden lg:inline whitespace-nowrap">
                {modeLabel}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0 overflow-x-auto">
            {/* Global Central Folder Library Switcher & Globe Icon Button */}
            {librarySnapshot.folders.length > 0 && (
              <select
                value={librarySnapshot.selectedFolderId}
                onChange={e => onSelectFolder(e.target.value)}
                aria-label="Active Global Library Folder (Merged & Categorized)"
                title="Global folders merge into this game and appear categorized alongside its default template data"
                className="hidden md:block h-8 max-w-[180px] px-2 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 hover:border-amber-400/50 text-slate-100 text-xs font-bold truncate cursor-pointer focus:outline-none focus:ring-2 focus:ring-amber-400"
              >
                {librarySnapshot.folders.map(folder => (
                  <option key={folder.id} value={folder.id}>
                    {folder.name} ({folder.itemCount})
                  </option>
                ))}
              </select>
            )}

            <button
              type="button"
              onClick={openLibrarySafely}
              aria-label="Open Library"
              title={`Open Global Folder Library (${librarySnapshot.activeFolder?.name || 'All'}: ${librarySnapshot.words.length} words, ${librarySnapshot.sentences.length} sentences)`}
              className="inline-flex items-center gap-1.5 h-8 px-2.5 sm:px-3 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-extrabold transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <Globe className="w-3.5 h-3.5 shrink-0" />
              <span className="hidden sm:inline">Library</span>
            </button>

            {runtimeErrors.length > 0 && (
              <button
                type="button"
                onClick={() => setShowConsole(v => !v)}
                className="inline-flex items-center gap-1 h-8 px-2.5 rounded-lg bg-amber-500/20 hover:bg-amber-500/30 border border-amber-400/40 text-amber-200 text-xs font-bold cursor-pointer whitespace-nowrap tabular-nums shrink-0"
                title="View game runtime messages"
              >
                <AlertTriangle className="w-3.5 h-3.5 text-amber-400" />
                <span>{runtimeErrors.length}</span>
              </button>
            )}

            {game.sourceType === 'online_url' && isCrossOriginOnlineUrl && (
              <button
                type="button"
                onClick={handleToggleRelaxedSandbox}
                title={
                  relaxedSandbox
                    ? 'Compatible mode active (cookies/storage allowed). Click for strict sandbox.'
                    : 'Strict sandbox active. Click to enable compatible mode if game fails to load.'
                }
                className={`inline-flex items-center gap-1 h-8 px-2.5 rounded-lg text-xs font-bold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  relaxedSandbox
                    ? 'bg-sky-500/20 text-sky-200 border border-sky-400/40 hover:bg-sky-500/30'
                    : 'bg-slate-800 hover:bg-slate-700 text-slate-300'
                }`}
              >
                {relaxedSandbox ? (
                  <Shield className="w-3.5 h-3.5" />
                ) : (
                  <ShieldCheck className="w-3.5 h-3.5" />
                )}
                <span className="hidden md:inline">
                  {relaxedSandbox ? 'Compat' : 'Sandbox'}
                </span>
              </button>
            )}

            {hasSaveData && game.sourceType !== 'online_url' && (
              confirmResetSave ? (
                <div className="inline-flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    onClick={handleResetSave}
                    className="h-8 px-2.5 rounded-lg bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold cursor-pointer whitespace-nowrap"
                  >
                    Clear Save
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmResetSave(false)}
                    className="h-8 px-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-bold cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setConfirmResetSave(true)}
                  title="Reset saved progress for this game"
                  className="inline-flex items-center gap-1 h-8 px-2.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white text-xs font-bold transition-colors cursor-pointer whitespace-nowrap shrink-0"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span className="hidden xl:inline">Reset Save</span>
                </button>
              )
            )}

            <button
              type="button"
              onClick={() => void handleManualSaveGame()}
              disabled={isSavingToGitHub || isLoadingFromGitHub || !onSaveGameSetupToGitHub}
              title="Save this game's setups and settings to GitHub (auto-saves on every change)"
              aria-label="Save Game"
              className={`inline-flex items-center gap-1.5 h-8 px-2.5 sm:px-3 rounded-lg text-xs font-extrabold transition-colors cursor-pointer whitespace-nowrap shrink-0 disabled:opacity-60 disabled:cursor-not-allowed ${
                saveSuccessFlash
                  ? 'bg-emerald-400 text-slate-950'
                  : 'bg-emerald-500 hover:bg-emerald-400 text-slate-950'
              }`}
            >
              {isSavingToGitHub || isAutoSavingToGitHub ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin shrink-0" />
              ) : saveSuccessFlash ? (
                <Check className="w-3.5 h-3.5 shrink-0" />
              ) : (
                <CloudUpload className="w-3.5 h-3.5 shrink-0" />
              )}
              <span>
                {isSavingToGitHub || isAutoSavingToGitHub
                  ? 'Saving...'
                  : saveSuccessFlash
                    ? 'Saved'
                    : 'Save Game'}
              </span>
            </button>

            <button
              type="button"
              onClick={() => void handleManualLoadGame()}
              disabled={isLoadingFromGitHub || isSavingToGitHub || !onLoadGameSetupFromGitHub}
              title="Load saved setups and settings for this game from GitHub"
              aria-label="Load Game"
              className="inline-flex items-center gap-1.5 h-8 px-2.5 sm:px-3 rounded-lg bg-sky-500/20 hover:bg-sky-500/30 border border-sky-400/45 text-sky-100 text-xs font-extrabold transition-colors cursor-pointer whitespace-nowrap shrink-0 disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {isLoadingFromGitHub ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin shrink-0" />
              ) : (
                <CloudDownload className="w-3.5 h-3.5 shrink-0" />
              )}
              <span>{isLoadingFromGitHub ? 'Loading...' : 'Load Game'}</span>
            </button>

            <button
              type="button"
              onClick={handleRestart}
              title="Restart game"
              aria-label="Restart game"
              className="inline-flex items-center gap-1 h-8 px-2.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span className="hidden lg:inline">Restart</span>
            </button>

            {game.sourceType === 'online_url' && validatedOnlineUrl && (
              <a
                href={validatedOnlineUrl}
                target="_blank"
                rel="noopener noreferrer"
                title="Open game in a new browser tab (use if site blocks embedding)"
                aria-label="Open game in new tab"
                className="inline-flex items-center gap-1 h-8 px-2.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                <ExternalLink className="w-3.5 h-3.5" />
                <span className="hidden md:inline">New Tab</span>
              </a>
            )}

            <button
              type="button"
              onClick={() => void handleToggleFullscreen()}
              title={isFullscreen ? 'Exit Fullscreen' : 'Enter Fullscreen'}
              aria-label={isFullscreen ? 'Exit Fullscreen' : 'Enter Fullscreen'}
              className="inline-flex items-center justify-center w-8 h-8 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 transition-colors cursor-pointer shrink-0"
            >
              {isFullscreen ? (
                <Minimize2 className="w-3.5 h-3.5" />
              ) : (
                <Maximize2 className="w-3.5 h-3.5" />
              )}
            </button>

            <button
              type="button"
              onClick={() => setIsBarHidden(true)}
              title="Hide top bar for full-screen immersion"
              aria-label="Hide top bar"
              className="inline-flex items-center justify-center w-8 h-8 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 transition-colors cursor-pointer shrink-0"
            >
              <ChevronUp className="w-4 h-4" />
            </button>
          </div>
        </header>
      ) : (
        <div className="fixed top-2 left-1/2 -translate-x-1/2 z-40 inline-flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setIsBarHidden(false)}
            title="Show launcher bar"
            aria-label="Show launcher bar"
            className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-slate-900/70 hover:bg-slate-900/95 border border-white/15 text-white/85 hover:text-white text-[11px] font-bold backdrop-blur-sm transition-opacity opacity-70 hover:opacity-100 cursor-pointer"
          >
            <ChevronDown className="w-3.5 h-3.5" />
            <span>Menu</span>
          </button>
          <button
            type="button"
            onClick={openLibrarySafely}
            title="Open Global Folder Library"
            aria-label="Open Library"
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-amber-500/90 hover:bg-amber-400 border border-amber-200/50 text-slate-950 text-[11px] font-extrabold backdrop-blur-sm transition-opacity opacity-80 hover:opacity-100 cursor-pointer"
          >
            <Globe className="w-3.5 h-3.5" />
            <span>Library</span>
          </button>
        </div>
      )}

      {/* Non-blocking GitHub Save/Load feedback toast */}
      {syncNotice && (
        <div
          role="status"
          className={`fixed top-12 right-3 z-40 max-w-sm flex items-center gap-2 px-3 py-2 rounded-lg border text-xs font-bold shadow-lg backdrop-blur-md ${
            syncNotice.type === 'error'
              ? 'bg-rose-950/90 border-rose-500/50 text-rose-100'
              : syncNotice.type === 'success'
                ? 'bg-emerald-950/90 border-emerald-500/50 text-emerald-100'
                : 'bg-slate-900/95 border-sky-400/45 text-sky-100'
          }`}
        >
          <span className="flex-1 break-words">{syncNotice.text}</span>
          <button
            type="button"
            onClick={() => setSyncNotice(null)}
            aria-label="Dismiss notice"
            className="p-0.5 rounded hover:bg-white/10 cursor-pointer shrink-0"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Main Game Viewport */}
      <main className="relative flex-1 min-h-0 w-full bg-slate-950">
        {isLoading ? (
          <div className="w-full h-full flex flex-col items-center justify-center gap-3 p-6 text-center">
            <Loader2 className="w-8 h-8 animate-spin text-sky-400" />
            <p className="text-sm font-bold text-slate-200">Loading {game.title}...</p>
          </div>
        ) : game.sourceType === 'online_url' && !isOnline ? (
          <div className="w-full h-full flex flex-col items-center justify-center gap-4 p-6 text-center max-w-md mx-auto">
            <div className="w-14 h-14 rounded-2xl bg-slate-800 border border-slate-700 flex items-center justify-center">
              <WifiOff className="w-7 h-7 text-amber-400" />
            </div>
            <div className="space-y-1.5">
              <h2 className="font-display font-bold text-xl text-white">
                Internet Connection Required
              </h2>
              <p className="text-sm text-slate-400">
                &ldquo;{game.title}&rdquo; is an online web game. Reconnect to the internet to play it, or choose an offline game from the launcher.
              </p>
            </div>
            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={handleRestart}
                className="px-4 py-2 rounded-xl bg-sky-500 hover:bg-sky-400 text-slate-950 text-sm font-extrabold cursor-pointer"
              >
                Retry
              </button>
              <button
                type="button"
                onClick={() => void handleExitLauncherClick()}
                className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-100 text-sm font-bold cursor-pointer"
              >
                Back to Launcher
              </button>
            </div>
          </div>
        ) : loadError ? (
          <div className="w-full h-full flex flex-col items-center justify-center gap-4 p-6 text-center max-w-md mx-auto">
            <div className="w-14 h-14 rounded-2xl bg-rose-950/60 border border-rose-500/40 flex items-center justify-center">
              <AlertTriangle className="w-7 h-7 text-rose-400" />
            </div>
            <div className="space-y-1.5">
              <h2 className="font-display font-bold text-xl text-white">
                Unable to Start Game
              </h2>
              <p className="text-sm text-slate-300">{loadError}</p>
            </div>
            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={() => void loadBundleAndSync()}
                className="px-4 py-2 rounded-xl bg-sky-500 hover:bg-sky-400 text-slate-950 text-sm font-extrabold cursor-pointer"
              >
                Retry
              </button>
              <button
                type="button"
                onClick={handleExitLauncherClick}
                className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-100 text-sm font-bold cursor-pointer"
              >
                Back to Launcher
              </button>
            </div>
          </div>
        ) : game.sourceType === 'online_url' ? (
          validatedOnlineUrl ? (
            <iframe
              ref={iframeRef}
              key={`online-${game.id}-${reloadNonce}-${relaxedSandbox}`}
              src={validatedOnlineUrl}
              title={game.title}
              sandbox={iframeSandbox}
              allow="fullscreen; autoplay; gamepad; clipboard-read; clipboard-write"
              referrerPolicy="no-referrer"
              onLoad={handleFrameLoad}
              className="w-full h-full border-0 bg-white block"
            />
          ) : (
            <div className="w-full h-full flex flex-col items-center justify-center gap-3 p-6 text-center">
              <AlertTriangle className="w-8 h-8 text-rose-400" />
              <p className="text-sm font-bold text-slate-200">
                Invalid or blocked game URL. Edit this game in the launcher to fix the link.
              </p>
              <button
                type="button"
                onClick={onExitToLauncher}
                className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-white text-sm font-bold cursor-pointer"
              >
                Back to Launcher
              </button>
            </div>
          )
        ) : hydratedSrcDoc ? (
          <iframe
            ref={iframeRef}
            key={`offline-${game.id}-${reloadNonce}`}
            srcDoc={hydratedSrcDoc}
            title={game.title}
            sandbox={iframeSandbox}
            allow="fullscreen; autoplay; gamepad"
            onLoad={handleFrameLoad}
            className="w-full h-full border-0 bg-white block"
          />
        ) : null}
      </main>

      {/* Collapsible Runtime Diagnostics Tray (only opened if user clicks error counter) */}
      {showConsole && runtimeErrors.length > 0 && (
        <aside className="max-h-44 bg-slate-900 border-t border-amber-500/40 flex flex-col shrink-0 z-30">
          <div className="px-4 py-2 border-b border-slate-800 flex items-center justify-between gap-2 text-xs font-bold">
            <span className="text-amber-300 tabular-nums">
              Game Console Messages ({runtimeErrors.length})
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setRuntimeErrors([]);
                  setShowConsole(false);
                }}
                className="text-slate-400 hover:text-white cursor-pointer"
              >
                Clear
              </button>
              <button
                type="button"
                onClick={() => setShowConsole(false)}
                className="text-slate-400 hover:text-white cursor-pointer"
                aria-label="Close diagnostics"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>
          <div className="overflow-y-auto p-3 space-y-1.5 font-mono text-[11px] text-amber-100/90">
            {runtimeErrors.map((msg, i) => (
              <div key={i} className="break-words">
                {msg}
              </div>
            ))}
          </div>
        </aside>
      )}
    </div>
  );
};

export default CustomGamePlayer;
