/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { Suspense, lazy, useState, useEffect, useMemo, useCallback, useRef } from 'react';
import { KeyRound } from 'lucide-react';
import {
  CustomGameMeta,
  CustomGameRecord,
  CustomGameSavedSetup,
  GameItem,
  GameSettings,
  VocabFolder,
} from './types';
import {
  applyParsedCustomGameSaves,
  clearCustomGameSaveData,
  deleteCustomGameLocal,
  deleteCustomGameOnServer,
  findMatchingGameSaveSetup,
  loadAllCustomGameSaves,
  loadCustomGameSaveData,
  loadCustomGamesMetaLocal,
  persistCustomGameSaveData,
  pushCustomGameToServer,
  saveCustomGameLocal,
  syncCustomGamesFromServer,
} from './utils/customGames';
import { sanitizeCustomGameStorage } from './utils/gameRuntimeShim';
import {
  clearCustomGameSaveDirty,
  ensureFoldersForItems,
  exportDatabaseToNotepadTxt,
  getCustomGameSaveDirtyAt,
  getCustomGameSaveUpdatedAt,
  getLastContentUpdatedAt,
  getLastGitHubSavedAt,
  loadFolders,
  loadItems,
  loadSettings,
  markCustomGameSaveDirty,
  parseDatabaseImport,
  saveFolders,
  saveItems,
  saveNotepadCache,
  saveSettings,
  setLastContentUpdatedAt,
  setLastGitHubSavedAt,
  setLastLocalUpdatedAt,
} from './utils/storage';
import {
  GitHubRequirementsReport,
  GitHubServerStatus,
  evaluateGitHubRequirements,
  fetchGitHubStatus,
  inferGitHubRepoFromLocation,
  loadDatabaseFromGitHub,
  normalizeRepoSlug,
  normalizeTxtFilePath,
  saveDatabaseToGitHub,
  setStoredOAuthSessionId,
} from './utils/githubSync';
import { launcherSound } from './utils/launcherAudio';
import { LAUNCHER_EXCLUSIVE_ASSETS } from './utils/assetDivision';
import {
  LauncherBackdrop,
  LauncherThemeTransitionOverlay,
  triggerLauncherThemeTransition,
} from './components/LauncherBackdrop';
import { GameLaunchTransition, LaunchTransitionPhase } from './components/GameLaunchTransition';
import {
  GameBrowserScreen,
  PortalGameId,
} from './components/GameBrowserScreen';
import { LauncherSettingsModal } from './components/LauncherSettingsModal';
import { SettingsModal, SettingsTab } from './components/SettingsModal';
import { UiThemeModal } from './components/UiThemeModal';
import { AddGameModal } from './components/AddGameModal';
import { CustomGameCover } from './components/CustomGameCover';
import type { PlayItemRequest } from './components/ConnectDotsGame';
import type {
  CustomGameGitHubLoadResult,
  CustomGameGitHubSavePayload,
} from './components/CustomGamePlayer';
import { ensureRootFullscreenForModal } from './hooks/useFullscreen';
import { findMatchingIllustration } from './utils/illustrations';
import { autoLoadItemImage } from './utils/autoImageLoader';

const ConnectDotsGame = lazy(() => import('./components/ConnectDotsGame'));
const CustomGamePlayer = lazy(() => import('./components/CustomGamePlayer'));

type PortalScreen = 'game_browser' | 'connect_dots' | 'custom_game';

export default function App() {
  const [items, setItems] = useState<GameItem[]>(() => loadItems());
  const [folders, setFolders] = useState<VocabFolder[]>(() => loadFolders(items));
  const [settings, setSettings] = useState<GameSettings>(() => loadSettings());

  const [portalScreen, setPortalScreen] = useState<PortalScreen>('game_browser');
  const [launchingGameId, setLaunchingGameId] = useState<PortalGameId>('connect_dots');
  const [isLocked, setIsLocked] = useState(true);
  const [masterPasswordInput, setMasterPasswordInput] = useState('');
  const [lockError, setLockError] = useState<string | null>(null);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [settingsInitialTab, setSettingsInitialTab] = useState<SettingsTab>('library');
  const [isLauncherSettingsOpen, setIsLauncherSettingsOpen] = useState(false);
  const [isUiThemeOpen, setIsUiThemeOpen] = useState(false);
  const [isAddGameOpen, setIsAddGameOpen] = useState(false);
  const [editingCustomGame, setEditingCustomGame] = useState<CustomGameMeta | null>(null);
  const [customGames, setCustomGames] = useState<CustomGameMeta[]>([]);
  const [activeCustomGameId, setActiveCustomGameId] = useState<string | null>(null);
  const [launchPhase, setLaunchPhase] = useState<LaunchTransitionPhase>('idle');
  const [gameSessionKey, setGameSessionKey] = useState(0);
  const [launcherEntryKey, setLauncherEntryKey] = useState(0);
  const [pendingPlayRequest, setPendingPlayRequest] = useState<PlayItemRequest | null>(null);

  const isCutePink = settings.uiTheme === 'cute_pink';
  const isWaterColorBlue = settings.uiTheme === 'water_color_blue';
  const isWindowPixels = settings.uiTheme === 'window_pixels';

  const [githubStatus, setGithubStatus] = useState<GitHubServerStatus | null>(null);
  const [isSyncingOnline, setIsSyncingOnline] = useState(false);
  const [isBrowserOnline, setIsBrowserOnline] = useState<boolean>(() =>
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );
  const [lastGitHubSyncError, setLastGitHubSyncError] = useState<string | null>(null);
  const [lastGitHubSyncedAt, setLastGitHubSyncedAt] = useState<string | null>(null);
  const [autoSaveFixAttempted, setAutoSaveFixAttempted] = useState(false);

  const itemsRef = useRef(items);
  itemsRef.current = items;
  const foldersRef = useRef(folders);
  foldersRef.current = folders;
  const settingsRef = useRef(settings);
  settingsRef.current = settings;
  const customGamesRef = useRef(customGames);
  customGamesRef.current = customGames;
  const portalScreenRef = useRef(portalScreen);
  portalScreenRef.current = portalScreen;
  const githubStatusRef = useRef<GitHubServerStatus | null>(null);
  githubStatusRef.current = githubStatus;
  const autoSaveTimerRef = useRef<number | null>(null);
  const pushInFlightRef = useRef(false);
  const queuedPushRef = useRef(false);
  const queuedCommitMessageRef = useRef<string | undefined>(undefined);
  const queuedPushWaitersRef = useRef<
    Array<(res: { success: boolean; skipped?: boolean; message: string; commitUrl?: string | null }) => void>
  >([]);
  const startupSyncedRef = useRef(false);
  const remoteGameSavesRef = useRef<Record<string, CustomGameSavedSetup>>({});
  const deletedGameSavesRef = useRef<Set<string>>(new Set());
  const hasSyncedRemoteGameSavesRef = useRef(false);

  const launchTimersRef = useRef<number[]>([]);

  const collectCustomGameSavesSnapshot = useCallback(
    () =>
      loadAllCustomGameSaves(
        customGamesRef.current,
        remoteGameSavesRef.current,
        deletedGameSavesRef.current
      ),
    []
  );

  // Strictly sync Launcher Audio ONLY when in Game Launcher scope (never runs or reads game audio)
  useEffect(() => {
    const isLauncherActive = !isLocked && portalScreen === 'game_browser' && launchPhase === 'idle';

    launcherSound.syncSettings({
      sfxEnabled: settings.launcherAudio.sfxEnabled,
      sfxVolume: settings.launcherAudio.sfxVolume,
      soundEventsEnabled: settings.launcherAudio.soundEventsEnabled,
      soundEventsVolume: settings.launcherAudio.soundEventsVolume,
      musicEnabled: settings.launcherAudio.musicEnabled,
      musicVolume: settings.launcherAudio.musicVolume,
      theme: settings.theme,
      shouldPlayMusic: isLauncherActive,
    });
  }, [
    settings.launcherAudio.sfxEnabled,
    settings.launcherAudio.sfxVolume,
    settings.launcherAudio.soundEventsEnabled,
    settings.launcherAudio.soundEventsVolume,
    settings.launcherAudio.musicEnabled,
    settings.launcherAudio.musicVolume,
    settings.theme,
    isLocked,
    portalScreen,
    launchPhase,
  ]);

  const prevLauncherThemeRef = useRef(settings.theme);

  // Sync light / dark theme class on document root strictly per active scope
  useEffect(() => {
    if (typeof document === 'undefined') return;
    const isLauncherScope = isLocked || portalScreen === 'game_browser';
    const isDark = isLauncherScope
      ? settings.theme === 'dark'
      : portalScreen === 'connect_dots'
      ? settings.connectDotsTheme === 'dark'
      : false;

    const root = document.documentElement;
    const didLauncherThemeChange = prevLauncherThemeRef.current !== settings.theme;
    prevLauncherThemeRef.current = settings.theme;

    let cleanupTimer: number | null = null;
    if (didLauncherThemeChange && isLauncherScope) {
      root.classList.add('theme-transitioning');
      if (!isLocked && portalScreen === 'game_browser') {
        triggerLauncherThemeTransition(settings.theme, undefined, undefined, true, settingsRef.current.uiTheme);
      }
      cleanupTimer = window.setTimeout(() => {
        root.classList.remove('theme-transitioning');
      }, 650);
    }

    root.classList.toggle('dark', isDark);
    root.style.colorScheme = isDark ? 'dark' : 'light';
    root.dataset.uiTheme = isLauncherScope ? settings.uiTheme : 'simple_to';

    return () => {
      if (cleanupTimer) window.clearTimeout(cleanupTimer);
    };
  }, [settings.theme, settings.connectDotsTheme, settings.uiTheme, portalScreen, isLocked]);

  // Load offline-first custom games from IndexedDB and merge any synced server games
  useEffect(() => {
    let active = true;
    loadCustomGamesMetaLocal()
      .then(local => {
        if (active) setCustomGames(local);
        return syncCustomGamesFromServer();
      })
      .then(merged => {
        if (active) setCustomGames(merged);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  // Stop launcher music & timers cleanly on unmount
  useEffect(() => {
    return () => {
      launcherSound.stopMusic();
      if (autoSaveTimerRef.current) {
        window.clearTimeout(autoSaveTimerRef.current);
      }
      launchTimersRef.current.forEach(id => window.clearTimeout(id));
    };
  }, []);

  const refreshGitHubStatus = useCallback(async () => {
    try {
      const status = await fetchGitHubStatus();
      setGithubStatus(status);
      return status;
    } catch {
      return null;
    }
  }, []);

  const resolveEffectiveGitHubConfig = useCallback(
    (s: GameSettings, status: GitHubServerStatus | null) => ({
      repo: normalizeRepoSlug(s.githubSync.repo) || status?.defaultRepo || '',
      branch: s.githubSync.branch.trim() || status?.defaultBranch || 'main',
      filePath: normalizeTxtFilePath(s.githubSync.filePath || status?.defaultPath || 'wordfun-database.txt'),
      autoLoadOnStart: s.githubSync.autoLoadOnStart,
      autoSaveOnline: s.githubSync.autoSaveOnline,
    }),
    []
  );

  const autoRepairSyncConfig = useCallback(
    async (
      targetSettings: GameSettings,
      overrideStatus?: GitHubServerStatus | null,
      forceEnableAutoSave = false
    ): Promise<{ repairedSettings: GameSettings; status: GitHubServerStatus | null }> => {
      let status = overrideStatus ?? githubStatusRef.current;
      if (!status || !status.backendAvailable || (!status.serverTokenConfigured && !status.oauthConnected)) {
        const fresh = await refreshGitHubStatus();
        if (fresh) status = fresh;
      }

      const loc = inferGitHubRepoFromLocation();
      const normalizedRepo =
        normalizeRepoSlug(targetSettings.githubSync.repo) ||
        status?.defaultRepo ||
        loc?.repo ||
        '';
      const normalizedBranch =
        targetSettings.githubSync.branch.trim() ||
        status?.defaultBranch ||
        loc?.branch ||
        'main';
      const normalizedPath = normalizeTxtFilePath(
        targetSettings.githubSync.filePath ||
          status?.defaultPath ||
          loc?.filePath ||
          'wordfun-database.txt'
      );

      const needsSettingsPatch =
        normalizedRepo !== targetSettings.githubSync.repo ||
        normalizedBranch !== targetSettings.githubSync.branch ||
        normalizedPath !== targetSettings.githubSync.filePath ||
        (forceEnableAutoSave && !targetSettings.githubSync.autoSaveOnline);

      if (!needsSettingsPatch) {
        return { repairedSettings: targetSettings, status };
      }

      const repairedSettings: GameSettings = {
        ...targetSettings,
        githubSync: {
          ...targetSettings.githubSync,
          repo: normalizedRepo,
          branch: normalizedBranch,
          filePath: normalizedPath,
          autoSaveOnline: forceEnableAutoSave ? true : targetSettings.githubSync.autoSaveOnline,
        },
      };
      settingsRef.current = repairedSettings;
      setSettings(repairedSettings);
      saveSettings(repairedSettings);
      return { repairedSettings, status };
    },
    [refreshGitHubStatus]
  );

  const pushDatabaseToGitHub = useCallback(
    async (
      targetItems: GameItem[],
      targetSettings: GameSettings,
      overrideStatus?: GitHubServerStatus | null,
      targetFolders?: VocabFolder[],
      commitMessageOverride?: string
    ): Promise<{ success: boolean; skipped?: boolean; message: string; commitUrl?: string | null }> => {
      if (typeof navigator !== 'undefined' && !navigator.onLine) {
        return {
          success: false,
          skipped: true,
          message: 'Device is offline. Data is saved locally on this device.',
        };
      }

      // Auto-fix step 1: ensure live server status & valid .txt target config are resolved before saving
      const { repairedSettings, status } = await autoRepairSyncConfig(
        targetSettings,
        overrideStatus,
        false
      );
      const cfg = resolveEffectiveGitHubConfig(repairedSettings, status);

      if (!cfg.repo || !/^[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+$/.test(cfg.repo)) {
        const msg = 'No valid GitHub repository (owner/repo) configured yet.';
        setLastGitHubSyncError(msg);
        setAutoSaveFixAttempted(true);
        return {
          success: false,
          skipped: true,
          message: msg,
        };
      }
      const canWrite = Boolean(status?.serverTokenConfigured || status?.oauthConnected);
      if (!canWrite) {
        const msg = status && !status.backendAvailable
          ? 'Static/browser-only host detected: direct GitHub auto-saving requires running the Node server (node server.ts) with GITHUB_TOKEN or OAuth.'
          : 'GitHub write access is not connected yet (set GITHUB_TOKEN in server environment or connect GitHub Account).';
        setLastGitHubSyncError(msg);
        setAutoSaveFixAttempted(true);
        return {
          success: false,
          skipped: true,
          message: msg,
        };
      }

      if (pushInFlightRef.current) {
        queuedPushRef.current = true;
        if (commitMessageOverride) {
          queuedCommitMessageRef.current = commitMessageOverride;
        }
        return new Promise(resolve => {
          queuedPushWaitersRef.current.push(resolve);
        });
      }

      pushInFlightRef.current = true;
      setIsSyncingOnline(true);
      try {
        const nowIso = setLastLocalUpdatedAt();
        const activeFolders = targetFolders ?? foldersRef.current;
        const gameSavesSnapshot = collectCustomGameSavesSnapshot();
        const notepadTxt = exportDatabaseToNotepadTxt(
          targetItems,
          repairedSettings,
          nowIso,
          activeFolders,
          gameSavesSnapshot
        );
        saveNotepadCache(notepadTxt);

        const commitMessage =
          commitMessageOverride ||
          `Save Word Fun! Notepad database (${targetItems.length} items)`;

        try {
          const res = await saveDatabaseToGitHub(
            notepadTxt,
            cfg,
            commitMessage
          );
          setLastGitHubSavedAt(nowIso);
          setLastGitHubSyncError(null);
          setAutoSaveFixAttempted(false);
          setLastGitHubSyncedAt(new Date().toISOString());
          return {
            success: true,
            message: `Synced to GitHub (${res.repo}/${res.filePath}).`,
            commitUrl: res.commitUrl,
          };
        } catch (firstErr) {
          // Auto-fix step 2: re-sync status & retry once automatically if a transient error occurred
          const freshStatus = await refreshGitHubStatus();
          const retryCfg = resolveEffectiveGitHubConfig(repairedSettings, freshStatus);
          if (freshStatus && (freshStatus.serverTokenConfigured || freshStatus.oauthConnected)) {
            try {
              const retryRes = await saveDatabaseToGitHub(
                notepadTxt,
                retryCfg,
                commitMessage
              );
              setLastGitHubSavedAt(nowIso);
              setLastGitHubSyncError(null);
              setAutoSaveFixAttempted(false);
              setLastGitHubSyncedAt(new Date().toISOString());
              return {
                success: true,
                message: `Auto-fixed and synced to GitHub (${retryRes.repo}/${retryRes.filePath}).`,
                commitUrl: retryRes.commitUrl,
              };
            } catch (retryErr) {
              throw retryErr;
            }
          }
          throw firstErr;
        }
      } catch (err) {
        const msg = err instanceof Error ? err.message : 'GitHub online save failed.';
        setLastGitHubSyncError(msg);
        setAutoSaveFixAttempted(true);
        return { success: false, message: msg };
      } finally {
        pushInFlightRef.current = false;
        setIsSyncingOnline(false);
        if (queuedPushRef.current) {
          queuedPushRef.current = false;
          const nextCommitMsg = queuedCommitMessageRef.current;
          queuedCommitMessageRef.current = undefined;
          const waiters = queuedPushWaitersRef.current.splice(0);
          window.setTimeout(() => {
            void pushDatabaseToGitHub(
              itemsRef.current,
              settingsRef.current,
              githubStatusRef.current,
              foldersRef.current,
              nextCommitMsg
            ).then(followUpResult => {
              waiters.forEach(resolveWaiter => resolveWaiter(followUpResult));
            });
          }, 80);
        }
      }
    },
    [autoRepairSyncConfig, collectCustomGameSavesSnapshot, refreshGitHubStatus, resolveEffectiveGitHubConfig]
  );

  const loadFromGitHubNow = useCallback(
    async (
      forceApply = true,
      overrideStatus?: GitHubServerStatus | null,
      overrideConfig?: { repo?: string; branch?: string; filePath?: string }
    ): Promise<{ success: boolean; applied?: boolean; message: string }> => {
      const currentSettings = settingsRef.current;
      const status = overrideStatus ?? githubStatusRef.current;
      const baseCfg = resolveEffectiveGitHubConfig(currentSettings, status);
      const cfg = {
        ...baseCfg,
        repo: overrideConfig?.repo?.trim() || baseCfg.repo,
        branch: overrideConfig?.branch?.trim() || baseCfg.branch,
        filePath: overrideConfig?.filePath?.trim() || baseCfg.filePath,
      };

      setIsSyncingOnline(true);
      try {
        const remote = await loadDatabaseFromGitHub(cfg, forceApply);
        setLastGitHubSyncError(null);
        if (!remote.exists || !remote.content) {
          if (!cfg.repo) {
            return {
              success: false,
              message: 'Please enter a GitHub repository (owner/repo) or open via an Auto-Connect link first.',
            };
          }
          return {
            success: false,
            message: `No .txt database file (${normalizeTxtFilePath(remote.filePath || cfg.filePath)}) found in ${remote.repo || cfg.repo} on branch "${remote.branch}".`,
          };
        }

        const parsed = parseDatabaseImport(remote.content);
        if (!parsed.success || !parsed.items) {
          return {
            success: false,
            message: parsed.error || 'Could not parse remote .txt database file.',
          };
        }

        hasSyncedRemoteGameSavesRef.current = true;
        if (parsed.gameSaves) {
          remoteGameSavesRef.current = {
            ...remoteGameSavesRef.current,
            ...parsed.gameSaves,
          };
          applyParsedCustomGameSaves(parsed.gameSaves, undefined, forceApply);
        }

        const contentUpdatedAt = getLastContentUpdatedAt();
        const lastGhSavedAt = getLastGitHubSavedAt();
        const remoteMs = parsed.savedAt ? Date.parse(parsed.savedAt) : NaN;
        const contentMs = contentUpdatedAt ? Date.parse(contentUpdatedAt) : NaN;
        const lastGhMs = lastGhSavedAt ? Date.parse(lastGhSavedAt) : NaN;

        const hasNewerRemoteSinceLastSync =
          Number.isFinite(remoteMs) && (!Number.isFinite(lastGhMs) || remoteMs > lastGhMs);

        if (
          !forceApply &&
          contentUpdatedAt &&
          Number.isFinite(remoteMs) &&
          Number.isFinite(contentMs) &&
          remoteMs <= contentMs &&
          !hasNewerRemoteSinceLastSync
        ) {
          setLastGitHubSyncedAt(new Date().toISOString());
          return {
            success: true,
            applied: false,
            message: 'Local saved data is already up to date with GitHub.',
          };
        }

        const stamp = parsed.savedAt || new Date().toISOString();
        const nextFolders = ensureFoldersForItems(
          parsed.folders && parsed.folders.length > 0 ? parsed.folders : foldersRef.current,
          parsed.items
        );
        const resolvedRepo = remote.repo || cfg.repo;
        const resolvedBranch = remote.branch || cfg.branch;
        const primaryTxtPath = normalizeTxtFilePath(remote.filePath || cfg.filePath);

        const baseSettings: GameSettings = parsed.settings
          ? {
              ...parsed.settings,
              githubSync: {
                ...parsed.settings.githubSync,
                repo: resolvedRepo || parsed.settings.githubSync.repo,
                branch: resolvedBranch || parsed.settings.githubSync.branch,
                filePath: normalizeTxtFilePath(parsed.settings.githubSync.filePath || primaryTxtPath),
              },
            }
          : {
              ...currentSettings,
              githubSync: {
                ...currentSettings.githubSync,
                repo: resolvedRepo || currentSettings.githubSync.repo,
                branch: resolvedBranch || currentSettings.githubSync.branch,
                filePath: normalizeTxtFilePath(currentSettings.githubSync.filePath || primaryTxtPath),
              },
            };

        const validFolderExists = nextFolders.some(f => f.id === baseSettings.selectedFolderId);
        const mergedSettings: GameSettings = validFolderExists
          ? baseSettings
          : {
              ...baseSettings,
              selectedFolderId: nextFolders[0]?.id || currentSettings.selectedFolderId,
            };

        foldersRef.current = nextFolders;
        itemsRef.current = parsed.items;
        settingsRef.current = mergedSettings;
        setFolders(nextFolders);
        setItems(parsed.items);
        setSettings(mergedSettings);
        saveFolders(nextFolders, stamp);
        saveItems(parsed.items, stamp);
        saveSettings(mergedSettings, stamp);
        setLastGitHubSavedAt(stamp);
        saveNotepadCache(remote.content);
        setLastGitHubSyncedAt(new Date().toISOString());

        return {
          success: true,
          applied: true,
          message: `Loaded ${parsed.items.length} items from ${remote.repo || 'static'}/${primaryTxtPath} (.txt)!`,
        };
      } catch (err) {
        const msg = err instanceof Error ? err.message : 'Could not reach GitHub database.';
        setLastGitHubSyncError(msg);
        return { success: false, message: msg };
      } finally {
        setIsSyncingOnline(false);
      }
    },
    [resolveEffectiveGitHubConfig]
  );

  const handleLoadSingleGameSetupFromGitHub = useCallback(
    async (
      gameId: string,
      gameTitle: string,
      forceOverwrite = false
    ): Promise<CustomGameGitHubLoadResult> => {
      if (typeof navigator !== 'undefined' && !navigator.onLine) {
        return {
          success: false,
          found: false,
          message: 'Device is offline. Using saved settings stored on this device.',
        };
      }

      let status = githubStatusRef.current;
      if (!status) {
        status = await refreshGitHubStatus();
      }
      const cfg = resolveEffectiveGitHubConfig(settingsRef.current, status);
      if (!cfg.repo && status?.backendAvailable) {
        return {
          success: false,
          found: false,
          message: 'GitHub repository (owner/repo) is not configured yet in Library → GitHub Sync.',
        };
      }

      setIsSyncingOnline(true);
      try {
        const remote = await loadDatabaseFromGitHub(cfg, true);
        hasSyncedRemoteGameSavesRef.current = true;
        if (!remote.exists || !remote.content) {
          return {
            success: true,
            found: false,
            message: `No saved database file found in ${remote.repo || cfg.repo || 'GitHub'} yet.`,
          };
        }

        const parsed = parseDatabaseImport(remote.content);
        if (!parsed.success) {
          return {
            success: false,
            found: false,
            message: parsed.error || 'Could not parse remote .txt database file.',
          };
        }

        if (parsed.gameSaves) {
          remoteGameSavesRef.current = {
            ...remoteGameSavesRef.current,
            ...parsed.gameSaves,
          };
        }

        const match = findMatchingGameSaveSetup(parsed.gameSaves, gameId, gameTitle);
        if (!match) {
          return {
            success: true,
            found: false,
            message: `No saved settings found in GitHub for "${gameTitle || gameId}" yet.`,
          };
        }

        if (!forceOverwrite) {
          const dirtyAt = getCustomGameSaveDirtyAt(gameId);
          const localSavedAt = getCustomGameSaveUpdatedAt(gameId);
          const localHasData = Object.keys(loadCustomGameSaveData(gameId)).length > 0;
          const remoteMs = match.updatedAt ? Date.parse(match.updatedAt) : NaN;
          if (dirtyAt) {
            const dirtyMs = Date.parse(dirtyAt);
            if (!Number.isFinite(remoteMs) || (Number.isFinite(dirtyMs) && dirtyMs >= remoteMs)) {
              return {
                success: true,
                found: false,
                message: `Keeping newer unsynced local settings for "${gameTitle || gameId}".`,
              };
            }
          }
          if (localHasData && localSavedAt) {
            const localMs = Date.parse(localSavedAt);
            if (!Number.isFinite(remoteMs) || (Number.isFinite(localMs) && localMs > remoteMs)) {
              return {
                success: true,
                found: false,
                message: `Keeping newer local settings for "${gameTitle || gameId}".`,
              };
            }
          }
        }

        const { cleaned } = sanitizeCustomGameStorage(match.storage || {});
        if (Object.keys(cleaned).length > 0) {
          persistCustomGameSaveData(gameId, cleaned, match.updatedAt);
        } else {
          clearCustomGameSaveData(gameId);
        }
        clearCustomGameSaveDirty(gameId);
        deletedGameSavesRef.current.delete(gameId);
        remoteGameSavesRef.current = {
          ...remoteGameSavesRef.current,
          [gameId]: {
            ...match,
            gameId,
            gameTitle: gameTitle || match.gameTitle,
            storage: cleaned,
          },
        };
        setLastGitHubSyncError(null);
        setLastGitHubSyncedAt(new Date().toISOString());

        return {
          success: true,
          found: true,
          storage: cleaned,
          updatedAt: match.updatedAt,
          relaxedOnlineSandbox: match.relaxedOnlineSandbox,
          message: `Loaded "${gameTitle || gameId}" saved settings & setups from GitHub.`,
        };
      } catch (err) {
        const msg = err instanceof Error ? err.message : 'Could not reach GitHub database.';
        return { success: false, found: false, message: msg };
      } finally {
        setIsSyncingOnline(false);
      }
    },
    [refreshGitHubStatus, resolveEffectiveGitHubConfig]
  );

  const handleSaveSingleGameSetupToGitHub = useCallback(
    async (
      payload: CustomGameGitHubSavePayload
    ): Promise<{ success: boolean; skipped?: boolean; message: string }> => {
      const saveStamp = new Date().toISOString();
      const { cleaned } = sanitizeCustomGameStorage(payload.storage || {});
      if (Object.keys(cleaned).length > 0) {
        persistCustomGameSaveData(payload.gameId, cleaned, saveStamp);
      } else {
        clearCustomGameSaveData(payload.gameId);
      }
      markCustomGameSaveDirty(payload.gameId, saveStamp);

      if (
        !hasSyncedRemoteGameSavesRef.current &&
        (typeof navigator === 'undefined' || navigator.onLine)
      ) {
        try {
          const status = githubStatusRef.current || (await refreshGitHubStatus());
          const cfg = resolveEffectiveGitHubConfig(settingsRef.current, status);
          if (cfg.repo) {
            const timeoutPromise = new Promise<null>(resolve =>
              window.setTimeout(() => resolve(null), 3000)
            );
            const remote = await Promise.race([
              loadDatabaseFromGitHub(cfg, true),
              timeoutPromise,
            ]);
            hasSyncedRemoteGameSavesRef.current = true;
            if (remote && remote.exists && remote.content) {
              const parsed = parseDatabaseImport(remote.content);
              if (parsed.success && parsed.gameSaves) {
                remoteGameSavesRef.current = {
                  ...parsed.gameSaves,
                  ...remoteGameSavesRef.current,
                };
              }
            }
          }
        } catch {
          // Proceed with local snapshot if pre-merge fetch fails
        }
      }

      if (
        payload.forceRemoveIfEmpty &&
        Object.keys(cleaned).length === 0 &&
        !payload.relaxedOnlineSandbox
      ) {
        deletedGameSavesRef.current.add(payload.gameId);
        const nextRemote = { ...remoteGameSavesRef.current };
        delete nextRemote[payload.gameId];
        remoteGameSavesRef.current = nextRemote;
      } else {
        deletedGameSavesRef.current.delete(payload.gameId);
        remoteGameSavesRef.current = {
          ...remoteGameSavesRef.current,
          [payload.gameId]: {
            gameId: payload.gameId,
            gameTitle: payload.gameTitle,
            updatedAt: saveStamp,
            ...(typeof payload.relaxedOnlineSandbox === 'boolean'
              ? { relaxedOnlineSandbox: payload.relaxedOnlineSandbox }
              : {}),
            storage: cleaned,
          },
        };
      }

      const nowIso = setLastLocalUpdatedAt();
      saveNotepadCache(
        exportDatabaseToNotepadTxt(
          itemsRef.current,
          settingsRef.current,
          nowIso,
          foldersRef.current,
          collectCustomGameSavesSnapshot()
        )
      );

      const pushRes = await pushDatabaseToGitHub(
        itemsRef.current,
        settingsRef.current,
        githubStatusRef.current,
        foldersRef.current,
        `Save ${payload.gameTitle} setups & settings`
      );
      if (pushRes.success && !pushRes.skipped) {
        const latestDirty = getCustomGameSaveDirtyAt(payload.gameId);
        if (!latestDirty || latestDirty === saveStamp) {
          clearCustomGameSaveDirty(payload.gameId);
        }
      }
      return pushRes;
    },
    [
      collectCustomGameSavesSnapshot,
      pushDatabaseToGitHub,
      refreshGitHubStatus,
      resolveEffectiveGitHubConfig,
    ]
  );

  // Startup: auto-discover GitHub repo (Env / URL Param / public manifest / GitHub Pages) & auto-load .txt database
  useEffect(() => {
    if (startupSyncedRef.current) return;
    startupSyncedRef.current = true;

    (async () => {
      const locationHint = inferGitHubRepoFromLocation();
      const hasUrlParamOverride = locationHint?.source === 'url-param' && Boolean(locationHint.repo);

      const status = await refreshGitHubStatus();
      const current = settingsRef.current;

      const discoveredRepo = hasUrlParamOverride
        ? locationHint!.repo
        : current.githubSync.repo.trim() || status?.defaultRepo || locationHint?.repo || '';
      const discoveredBranch = hasUrlParamOverride
        ? locationHint?.branch || 'main'
        : current.githubSync.branch.trim() || status?.defaultBranch || 'main';
      const discoveredPath = hasUrlParamOverride
        ? locationHint?.filePath || 'wordfun-database.txt'
        : current.githubSync.filePath.trim() || status?.defaultPath || 'wordfun-database.txt';

      if (
        discoveredRepo &&
        (hasUrlParamOverride || !current.githubSync.repo.trim())
      ) {
        const seeded: GameSettings = {
          ...current,
          githubSync: {
            ...current.githubSync,
            repo: discoveredRepo,
            branch: discoveredBranch,
            filePath: discoveredPath,
          },
        };
        settingsRef.current = seeded;
        setSettings(seeded);
        saveSettings(seeded);
      }

      const effective = resolveEffectiveGitHubConfig(settingsRef.current, status);
      if (effective.autoLoadOnStart && (effective.repo || !status?.backendAvailable)) {
        await loadFromGitHubNow(hasUrlParamOverride, status);
      }
    })();
  }, [refreshGitHubStatus, resolveEffectiveGitHubConfig, loadFromGitHubNow]);

  // Refresh GitHub status whenever Options opens
  useEffect(() => {
    if (isSettingsOpen) {
      refreshGitHubStatus();
    }
  }, [isSettingsOpen, refreshGitHubStatus]);

  // Listen for GitHub 3P OAuth popup completion
  useEffect(() => {
    const handleMessage = (event: MessageEvent) => {
      const origin = event.origin || '';
      if (
        origin !== window.location.origin &&
        !origin.endsWith('.run.app') &&
        !origin.includes('localhost')
      ) {
        return;
      }
      if (event.data?.type === 'GITHUB_OAUTH_SUCCESS') {
        if (typeof event.data.sessionId === 'string' && event.data.sessionId) {
          setStoredOAuthSessionId(event.data.sessionId);
        }
        setLastGitHubSyncError(null);
        refreshGitHubStatus();
      }
    };
    window.addEventListener('message', handleMessage);
    return () => window.removeEventListener('message', handleMessage);
  }, [refreshGitHubStatus]);

  // Track live browser online/offline state & auto-sync on reconnect
  useEffect(() => {
    const handleOnline = () => {
      setIsBrowserOnline(true);
      setLastGitHubSyncError(null);
      syncCustomGamesFromServer()
        .then(merged => setCustomGames(merged))
        .catch(() => {});
      refreshGitHubStatus().then(status => {
        const cfg = resolveEffectiveGitHubConfig(settingsRef.current, status);
        const canWrite = Boolean(status?.serverTokenConfigured || status?.oauthConnected);
        if (cfg.autoSaveOnline && cfg.repo && canWrite) {
          pushDatabaseToGitHub(itemsRef.current, settingsRef.current, status, foldersRef.current);
        }
      });
    };
    const handleOffline = () => {
      setIsBrowserOnline(false);
    };
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, [refreshGitHubStatus, resolveEffectiveGitHubConfig, pushDatabaseToGitHub]);

  const scheduleAutoSaveOnline = useCallback(
    (_nextItems: GameItem[], nextSettings: GameSettings, _nextFolders?: VocabFolder[]) => {
      if (!nextSettings.githubSync.autoSaveOnline) return;

      if (autoSaveTimerRef.current) {
        window.clearTimeout(autoSaveTimerRef.current);
      }
      autoSaveTimerRef.current = window.setTimeout(() => {
        autoSaveTimerRef.current = null;
        void pushDatabaseToGitHub(
          itemsRef.current,
          settingsRef.current,
          githubStatusRef.current,
          foldersRef.current
        );
      }, 1500);
    },
    [pushDatabaseToGitHub]
  );

  const handleFixAutoSaveConnection = useCallback(async (): Promise<{
    success: boolean;
    needsOAuth: boolean;
    message: string;
    requirements: GitHubRequirementsReport;
  }> => {
    setAutoSaveFixAttempted(true);
    setLastGitHubSyncError(null);

    const { repairedSettings, status } = await autoRepairSyncConfig(
      settingsRef.current,
      null,
      true
    );

    const online = typeof navigator === 'undefined' ? true : navigator.onLine;
    const canWrite = Boolean(status?.serverTokenConfigured || status?.oauthConnected);

    if (online && canWrite) {
      const saveRes = await pushDatabaseToGitHub(
        itemsRef.current,
        repairedSettings,
        status,
        foldersRef.current
      );
      const reqs = evaluateGitHubRequirements(
        repairedSettings.githubSync,
        status,
        online,
        saveRes.success ? null : saveRes.message
      );
      return {
        success: saveRes.success,
        needsOAuth: false,
        message: saveRes.success
          ? `Auto-Save repaired! ${saveRes.message}`
          : saveRes.message,
        requirements: reqs,
      };
    }

    const reqs = evaluateGitHubRequirements(
      repairedSettings.githubSync,
      status,
      online,
      lastGitHubSyncError
    );
    const needsOAuth = Boolean(status?.backendAvailable && status?.oauthEnabled && !canWrite);
    setLastGitHubSyncError(reqs.headline);

    return {
      success: false,
      needsOAuth,
      message: reqs.headline,
      requirements: reqs,
    };
  }, [autoRepairSyncConfig, lastGitHubSyncError, pushDatabaseToGitHub]);

  const effectiveGitHubRepo = useMemo(() => {
    return settings.githubSync.repo.trim() || githubStatus?.defaultRepo || '';
  }, [settings.githubSync.repo, githubStatus?.defaultRepo]);

  const hasValidGitHubRepo = /^[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+$/.test(effectiveGitHubRepo);
  const canWriteGitHub = Boolean(githubStatus?.serverTokenConfigured || githubStatus?.oauthConnected);
  const isGitHubOnline =
    isBrowserOnline && hasValidGitHubRepo && canWriteGitHub && !lastGitHubSyncError;

  const githubConnectionDetail = useMemo(() => {
    if (!isBrowserOnline) {
      return 'Offline — No internet connection (all edits saved locally on this device).';
    }
    if (!hasValidGitHubRepo) {
      return 'Offline — No valid GitHub repository (owner/repo) configured yet. Click Fix Auto-Save or enter owner/repo below.';
    }
    if (!canWriteGitHub) {
      if (githubStatus && !githubStatus.backendAvailable) {
        return `Static / Read-Only Mode — Auto-loading from ${effectiveGitHubRepo} (.txt) works on all devices, while online auto-saving requires running the Node server with GITHUB_TOKEN or OAuth.`;
      }
      return `Read-Only Mode — Auto-loading from ${effectiveGitHubRepo} (.txt) is ready; set GITHUB_TOKEN in Secrets or connect GitHub Account to enable automatic saving.`;
    }
    if (lastGitHubSyncError) {
      return `Offline — ${lastGitHubSyncError}`;
    }
    if (!settings.githubSync.autoSaveOnline) {
      return `Online in GitHub — Connected to ${effectiveGitHubRepo} (auto-save paused; manual Save enabled).`;
    }
    return `Online in GitHub — Connected to ${effectiveGitHubRepo} (automatic .txt saving & loading active).`;
  }, [
    isBrowserOnline,
    hasValidGitHubRepo,
    canWriteGitHub,
    githubStatus,
    lastGitHubSyncError,
    effectiveGitHubRepo,
    settings.githubSync.autoSaveOnline,
  ]);

  const handleUpdateSettings = useCallback(
    (newSettings: GameSettings) => {
      const prevSync = settingsRef.current.githubSync;
      if (
        prevSync.repo !== newSettings.githubSync.repo ||
        prevSync.branch !== newSettings.githubSync.branch ||
        prevSync.filePath !== newSettings.githubSync.filePath ||
        prevSync.autoSaveOnline !== newSettings.githubSync.autoSaveOnline
      ) {
        setLastGitHubSyncError(null);
      }

      const nowIso = setLastLocalUpdatedAt();
      settingsRef.current = newSettings;
      setSettings(newSettings);
      saveSettings(newSettings, nowIso);
      saveNotepadCache(
        exportDatabaseToNotepadTxt(
          itemsRef.current,
          newSettings,
          nowIso,
          foldersRef.current,
          collectCustomGameSavesSnapshot()
        )
      );
      scheduleAutoSaveOnline(itemsRef.current, newSettings, foldersRef.current);
    },
    [collectCustomGameSavesSnapshot, scheduleAutoSaveOnline]
  );

  const handleUpdateItems = useCallback(
    (newItems: GameItem[]) => {
      const nowIso = setLastLocalUpdatedAt();
      itemsRef.current = newItems;
      setItems(newItems);
      saveItems(newItems, nowIso);
      saveNotepadCache(
        exportDatabaseToNotepadTxt(
          newItems,
          settingsRef.current,
          nowIso,
          foldersRef.current,
          collectCustomGameSavesSnapshot()
        )
      );
      scheduleAutoSaveOnline(newItems, settingsRef.current, foldersRef.current);
    },
    [collectCustomGameSavesSnapshot, scheduleAutoSaveOnline]
  );

  const handleUpdateFolders = useCallback(
    (newFolders: VocabFolder[]) => {
      const nowIso = setLastLocalUpdatedAt();
      foldersRef.current = newFolders;
      setFolders(newFolders);
      saveFolders(newFolders, nowIso);
      saveNotepadCache(
        exportDatabaseToNotepadTxt(
          itemsRef.current,
          settingsRef.current,
          nowIso,
          newFolders,
          collectCustomGameSavesSnapshot()
        )
      );
      scheduleAutoSaveOnline(itemsRef.current, settingsRef.current, newFolders);
    },
    [collectCustomGameSavesSnapshot, scheduleAutoSaveOnline]
  );

  const openSettingsModal = useCallback((tab: SettingsTab = 'library') => {
    void ensureRootFullscreenForModal();
    setSettingsInitialTab(tab);
    setIsSettingsOpen(true);
  }, []);

  const handleSaveCustomGame = useCallback(async (record: CustomGameRecord) => {
    await saveCustomGameLocal(record);
    const { bundleHtml: _omit, ...meta } = record;
    setCustomGames(prev => {
      const idx = prev.findIndex(g => g.id === meta.id);
      if (idx === -1) return [meta, ...prev];
      const next = [...prev];
      next[idx] = meta;
      return next;
    });

    // Background sync to backend server when online
    void pushCustomGameToServer(record).then(synced => {
      if (!synced) return;
      setCustomGames(prev =>
        prev.map(g => (g.id === meta.id ? { ...g, syncedToServer: true } : g))
      );
      void saveCustomGameLocal({ ...meta, syncedToServer: true }).catch(() => {});
    });
  }, []);

  const handleDeleteCustomGame = useCallback(async (gameId: string) => {
    if (gameId === 'connect_dots') return;
    await deleteCustomGameLocal(gameId);
    deletedGameSavesRef.current.add(gameId);
    if (remoteGameSavesRef.current[gameId]) {
      const nextRemote = { ...remoteGameSavesRef.current };
      delete nextRemote[gameId];
      remoteGameSavesRef.current = nextRemote;
      scheduleAutoSaveOnline(itemsRef.current, settingsRef.current, foldersRef.current);
    }
    setCustomGames(prev => prev.filter(g => g.id !== gameId));
    setActiveCustomGameId(prev => (prev === gameId ? null : prev));
    setEditingCustomGame(prev => (prev?.id === gameId ? null : prev));
    void deleteCustomGameOnServer(gameId);
  }, [scheduleAutoSaveOnline]);

  const handleDeleteGameFromLauncher = useCallback(
    async (gameId: PortalGameId) => {
      // Connect The Dots Word Game is permanently immune to deletion
      if (gameId === 'connect_dots') return;
      await handleDeleteCustomGame(gameId);
    },
    [handleDeleteCustomGame]
  );

  const handleSelectGlobalFolder = useCallback(
    (folderId: string) => {
      if (!foldersRef.current.some(f => f.id === folderId)) return;
      if (settingsRef.current.selectedFolderId === folderId) return;
      handleUpdateSettings({
        ...settingsRef.current,
        selectedFolderId: folderId,
      });
    },
    [handleUpdateSettings]
  );

  const handleAddItemFromCustomGame = useCallback(
    (incoming: {
      text: string;
      mode: 'spelling' | 'sentence';
      category: string;
      hint?: string;
      folderId: string;
    }) => {
      const cleanText = incoming.text.trim().slice(0, 240);
      if (!cleanText) return;
      const targetFolderId = foldersRef.current.some(f => f.id === incoming.folderId)
        ? incoming.folderId
        : settingsRef.current.selectedFolderId || foldersRef.current[0]?.id;
      if (!targetFolderId) return;

      const matched = findMatchingIllustration(cleanText);
      const itemId = `cg_item_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
      const placeholderUrl = matched.imageUrl;
      const newItem: GameItem = {
        id: itemId,
        folderId: targetFolderId,
        text: cleanText,
        mode: incoming.mode === 'sentence' ? 'sentence' : 'spelling',
        category: incoming.category.trim().slice(0, 60) || matched.category || 'Custom',
        ...(incoming.hint ? { hint: incoming.hint.trim().slice(0, 200) } : {}),
        imageUrl: placeholderUrl,
        imageName: matched.preset ? `Auto-matched: ${matched.preset.label}` : 'Auto-generated illustration',
        isCustom: true,
      };
      handleUpdateItems([newItem, ...itemsRef.current]);

      void autoLoadItemImage(cleanText, { limit: 3 })
        .then(result => {
          if (!result.fromNetwork) return;
          const latest = itemsRef.current;
          const existing = latest.find(it => it.id === itemId);
          if (!existing || existing.imageUrl !== placeholderUrl) return;
          handleUpdateItems(
            latest.map(it =>
              it.id === itemId
                ? {
                    ...it,
                    imageUrl: result.primary.imageUrl,
                    imageName: `Auto-loaded: ${result.primary.label}`,
                  }
                : it
            )
          );
        })
        .catch(() => {});
    },
    [handleUpdateItems]
  );

  const handlePatchCustomGameMeta = useCallback(
    (gameId: string, patch: Partial<CustomGameMeta>) => {
      setCustomGames(prev => {
        const existing = prev.find(g => g.id === gameId);
        if (!existing) return prev;
        const updated: CustomGameMeta = {
          ...existing,
          ...patch,
          updatedAt: new Date().toISOString(),
        };
        void saveCustomGameLocal(updated).catch(() => {});
        void pushCustomGameToServer(updated).catch(() => {});
        return prev.map(g => (g.id === gameId ? updated : g));
      });
    },
    []
  );

  const handleLaunchGameFromLauncher = useCallback(
    (gameId: PortalGameId) => {
      if (launchPhase !== 'idle') return;
      launchTimersRef.current.forEach(id => window.clearTimeout(id));
      launchTimersRef.current = [];

      launcherSound.stopMusic();
      launcherSound.playLaunchSequence();
      setLaunchingGameId(gameId);

      const builtinTarget = gameId === 'connect_dots' ? ('connect_dots' as const) : null;

      const applyTargetScreen = () => {
        setPendingPlayRequest(null);
        setGameSessionKey(k => k + 1);
        if (builtinTarget) {
          setActiveCustomGameId(null);
          setPortalScreen(builtinTarget);
        } else {
          setActiveCustomGameId(gameId);
          setPortalScreen('custom_game');
        }
      };

      const prefersReducedMotion =
        typeof window !== 'undefined' &&
        window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

      if (prefersReducedMotion) {
        applyTargetScreen();
        return;
      }

      setLaunchPhase('launching');
      const swapTimer = window.setTimeout(() => {
        applyTargetScreen();
        setLaunchPhase('revealing');
      }, 480);

      const endTimer = window.setTimeout(() => {
        setLaunchPhase('idle');
      }, 820);

      launchTimersRef.current.push(swapTimer, endTimer);
    },
    [launchPhase]
  );

  const handleExitGameToLauncher = useCallback(() => {
    launchTimersRef.current.forEach(id => window.clearTimeout(id));
    launchTimersRef.current = [];
    setLaunchPhase('idle');
    setPendingPlayRequest(null);
    setActiveCustomGameId(null);
    setPortalScreen('game_browser');
    setLauncherEntryKey(k => k + 1);
    launcherSound.playReturnToLauncher();
  }, []);

  const handleConsumePlayItemRequest = useCallback(() => {
    setPendingPlayRequest(null);
  }, []);

  const handleSelectPlayItem = useCallback(
    (item: GameItem) => {
      const nextSettings: GameSettings = {
        ...settingsRef.current,
        selectedFolderId: item.folderId,
      };
      handleUpdateSettings(nextSettings);

      const req: PlayItemRequest = { item, nonce: Date.now() };
      setIsSettingsOpen(false);
      setPendingPlayRequest(req);

      if (portalScreenRef.current === 'game_browser') {
        launcherSound.stopMusic();
        setGameSessionKey(k => k + 1);
        setPortalScreen('connect_dots');
      }
    },
    [handleUpdateSettings]
  );

  // Close launcher modals with Escape when not inside active game
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const targetTag = (e.target as HTMLElement | null)?.tagName;
      if (targetTag === 'INPUT' || targetTag === 'TEXTAREA' || targetTag === 'SELECT') {
        return;
      }

      if (e.key === 'Escape') {
        if (isSettingsOpen) {
          setIsSettingsOpen(false);
          return;
        }
        if (isAddGameOpen) {
          setIsAddGameOpen(false);
          setEditingCustomGame(null);
          return;
        }
        if (isLauncherSettingsOpen) {
          setIsLauncherSettingsOpen(false);
          return;
        }
        if (isUiThemeOpen) {
          setIsUiThemeOpen(false);
          return;
        }
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isAddGameOpen, isLauncherSettingsOpen, isUiThemeOpen, isSettingsOpen]);

  const launchingCustomGame = useMemo(
    () => customGames.find(g => g.id === launchingGameId) || null,
    [customGames, launchingGameId]
  );

  const activeCustomGame = useMemo(
    () => (activeCustomGameId ? customGames.find(g => g.id === activeCustomGameId) || null : null),
    [customGames, activeCustomGameId]
  );

  return (
    <div className="min-h-dvh w-full relative select-none">
      {portalScreen === 'game_browser' && <LauncherThemeTransitionOverlay />}

      <GameLaunchTransition
        phase={launchPhase}
        gameTitle={
          launchingCustomGame
            ? launchingCustomGame.title
            : 'Connect The Dots Word Game'
        }
        coverImage={
          launchingCustomGame?.coverImage
            ? launchingCustomGame.coverImage
            : LAUNCHER_EXCLUSIVE_ASSETS.gameCoverCards.connect_dots
        }
        customCoverNode={
          launchingCustomGame && !launchingCustomGame.coverImage ? (
            <CustomGameCover
              title={launchingCustomGame.title}
              sourceType={launchingCustomGame.sourceType}
              coverAccent={launchingCustomGame.coverAccent}
            />
          ) : undefined
        }
        uiTheme={settings.uiTheme}
      />

      {/* Default Locked State on First Load & Security Lock Screen */}
      {isLocked && (
        <div
          className={`fixed inset-0 z-[100] flex items-center justify-center backdrop-blur-xl p-4 animate-fade-in select-none ${
            isCutePink
              ? 'bg-[#2A1422]/75'
              : isWaterColorBlue
                ? 'bg-[#0B1628]/75'
                : isWindowPixels
                  ? 'bg-[#141633]/80'
                  : 'bg-slate-950/85'
          }`}
        >
          <div className="relative ui-sprite-wood-panel p-6 sm:p-8 max-w-md w-full shadow-2xl text-center space-y-6 animate-pop-in">
            <div className="flex flex-col items-center gap-3 pt-2">
              <div
                className={`w-16 h-16 border-[3px] flex items-center justify-center ${
                  isCutePink
                    ? 'rounded-full bg-[#FFFDFE] dark:bg-[#3A2335] border-[#E4B6C9] dark:border-[#9E637F] shadow-[0_4px_0_#D59DB6] dark:shadow-[0_4px_0_#5B364C]'
                    : isWaterColorBlue
                      ? 'rounded-full bg-[#FCFEFF] dark:bg-[#182C48] border-[#4994E5] dark:border-[#7ABAF2] shadow-[0_4px_0_#A7CEF4] dark:shadow-[0_4px_0_#0D1A2D]'
                      : isWindowPixels
                        ? 'rounded-lg bg-[#FAF3E3] dark:bg-[#2B2E52] border-[#3A2C26] dark:border-[#9694F0] shadow-[3px_3px_0_#3A2C26] dark:shadow-[3px_3px_0_#090A17]'
                        : 'rounded-full bg-white dark:bg-[#243042] border-[#1C1C1C] dark:border-[#CBD5E1] shadow-[2px_2px_0_#1C1C1C] dark:shadow-[2px_2px_0_#CBD5E1]'
                }`}
              >
                <KeyRound
                  className={`w-8 h-8 ${
                    isCutePink
                      ? 'text-[#E86387] dark:text-[#F472B6]'
                      : isWaterColorBlue
                        ? 'text-[#3678C9] dark:text-[#7ABAF2]'
                        : isWindowPixels
                          ? 'text-[#F69B24] dark:text-[#F5C758]'
                          : 'text-[#FF6B35]'
                  }`}
                />
              </div>
              <h2
                className={`font-display font-bold text-2xl sm:text-3xl ${
                  isCutePink
                    ? 'text-[#4A313D] dark:text-[#FFF2F7]'
                    : isWaterColorBlue
                      ? 'text-[#1B3554] dark:text-[#EEF6FF]'
                      : isWindowPixels
                        ? 'text-[#3A2C26] dark:text-[#F4F2FF]'
                        : 'text-[#1C1C1C] dark:text-[#F1F5F9]'
                }`}
              >
                Secure Game Launcher
              </h2>
              <p
                className={`text-xs sm:text-sm font-semibold ${
                  isCutePink
                    ? 'text-[#7A5B69] dark:text-[#DFC2D0]'
                    : isWaterColorBlue
                      ? 'text-[#4A668A] dark:text-[#B4CBE8]'
                      : isWindowPixels
                        ? 'text-[#6A5248] dark:text-[#C4C2F8]'
                        : 'text-[#1C1C1C]/85 dark:text-[#CBD5E1]'
                }`}
              >
                Enter master password to access your games and protect user privacy.
              </p>
            </div>

            <form
              onSubmit={e => {
                e.preventDefault();
                launcherSound.unlock();
                if (masterPasswordInput.trim().toLowerCase() === 'wordfun') {
                  setLockError(null);
                  setMasterPasswordInput('');
                  setIsLocked(false);
                } else {
                  launcherSound.playLockDenied();
                  setLockError('Incorrect master password.');
                }
              }}
              className="space-y-4"
            >
              <div className="ui-sprite-card p-3">
                <input
                  type="password"
                  autoFocus
                  value={masterPasswordInput}
                  onChange={e => {
                    setMasterPasswordInput(e.target.value);
                    if (lockError) setLockError(null);
                  }}
                  placeholder="Enter password..."
                  className={`w-full px-4 py-3 bg-transparent text-center font-bold text-lg focus:outline-none ${
                    isCutePink
                      ? 'text-[#4A313D] dark:text-[#FFF2F7] placeholder:text-[#9D7B8B] dark:placeholder:text-[#C99DB4]'
                      : isWaterColorBlue
                        ? 'text-[#1B3554] dark:text-[#EEF6FF] placeholder:text-[#6B87A8] dark:placeholder:text-[#8FB0D6]'
                        : isWindowPixels
                          ? 'text-[#3A2C26] dark:text-[#F4F2FF] placeholder:text-[#8C7468] dark:placeholder:text-[#9E9CE6]'
                          : 'text-[#1C1C1C] dark:text-[#F1F5F9] placeholder:text-[#64748B] dark:placeholder:text-[#94A3B8]'
                  }`}
                />
              </div>

              {lockError && (
                <p
                  className={`text-xs font-bold animate-shake ${
                    isCutePink
                      ? 'text-[#BE123C] dark:text-[#FDA4AF]'
                      : isWaterColorBlue
                        ? 'text-[#DC2626] dark:text-[#FCA5A5]'
                        : isWindowPixels
                          ? 'text-[#D63626] dark:text-[#FCA5A5]'
                          : 'text-red-400'
                  }`}
                >
                  {lockError}
                </p>
              )}

              <button
                type="submit"
                className="w-full min-h-[48px] py-3.5 ui-sprite-btn-gold ui-sheet-font font-extrabold text-base cursor-pointer shadow-lg active:scale-95 transition-transform"
              >
                UNLOCK LAUNCHER
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Active Screen Layer: Strict Isolation Between Launcher & Lazy-Loaded Games */}
      <div className="relative z-10 w-full min-h-dvh">
        {portalScreen === 'connect_dots' ? (
          <Suspense fallback={null}>
            <ConnectDotsGame
              key={`connect-dots-${gameSessionKey}`}
              settings={settings}
              folders={folders}
              items={items}
              isOverlayModalOpen={isSettingsOpen || isUiThemeOpen}
              isAudioActive={!isLocked && launchPhase === 'idle'}
              playItemRequest={pendingPlayRequest}
              onConsumePlayItemRequest={handleConsumePlayItemRequest}
              onUpdateSettings={handleUpdateSettings}
              onOpenSettings={openSettingsModal}
              onExitToLauncher={handleExitGameToLauncher}
            />
          </Suspense>
        ) : portalScreen === 'custom_game' && activeCustomGame ? (
          <Suspense fallback={null}>
            <CustomGamePlayer
              key={`custom-game-${activeCustomGame.id}-${gameSessionKey}`}
              game={activeCustomGame}
              folders={folders}
              items={items}
              selectedFolderId={settings.selectedFolderId}
              playItemRequest={pendingPlayRequest}
              onConsumePlayItemRequest={handleConsumePlayItemRequest}
              onSelectFolder={handleSelectGlobalFolder}
              onAddLibraryItem={handleAddItemFromCustomGame}
              onOpenLibrary={() => openSettingsModal('library')}
              onExitToLauncher={handleExitGameToLauncher}
              onUpdateGameMeta={patch => handlePatchCustomGameMeta(activeCustomGame.id, patch)}
              onSaveGameSetupToGitHub={handleSaveSingleGameSetupToGitHub}
              onLoadGameSetupFromGitHub={handleLoadSingleGameSetupFromGitHub}
            />
          </Suspense>
        ) : (
          <div
            key={`launcher-view-${launcherEntryKey}`}
            className={launcherEntryKey > 0 ? 'animate-fade-in' : undefined}
          >
            <LauncherBackdrop
              theme={settings.theme}
              uiTheme={settings.uiTheme}
              focusedMenu
            />
            <GameBrowserScreen
              settings={settings}
              onUpdateSettings={handleUpdateSettings}
              folders={folders}
              items={items}
              customGames={customGames}
              onOpenAddGame={() => {
                setEditingCustomGame(null);
                setIsAddGameOpen(true);
              }}
              onEditCustomGame={game => {
                setEditingCustomGame(game);
                setIsAddGameOpen(true);
              }}
              onDeleteGame={handleDeleteGameFromLauncher}
              onOpenConfiguration={() => openSettingsModal('library')}
              onOpenLauncherSettings={() => setIsLauncherSettingsOpen(true)}
              onOpenUiTheme={() => setIsUiThemeOpen(true)}
              onLockScreen={() => {
                setIsLauncherSettingsOpen(false);
                setIsAddGameOpen(false);
                setEditingCustomGame(null);
                setActiveCustomGameId(null);
                setPortalScreen('game_browser');
                setIsLocked(true);
              }}
              onLaunchGame={handleLaunchGameFromLauncher}
            />
          </div>
        )}
      </div>

      {/* Launcher-Only Settings Modal */}
      <LauncherSettingsModal
        isOpen={isLauncherSettingsOpen}
        onClose={() => setIsLauncherSettingsOpen(false)}
        settings={settings}
        onUpdateSettings={handleUpdateSettings}
      />

      {/* UI Design Theme Selector Modal */}
      <UiThemeModal
        isOpen={isUiThemeOpen}
        onClose={() => setIsUiThemeOpen(false)}
        settings={settings}
        onUpdateSettings={handleUpdateSettings}
      />

      {/* Add / Edit Custom Game Modal (HTML, TypeScript+React+Vite Offline, Online URL) */}
      <AddGameModal
        isOpen={isAddGameOpen}
        editingGame={editingCustomGame}
        settings={settings}
        folders={folders}
        items={items}
        onOpenLibrary={() => openSettingsModal('library')}
        onClose={() => {
          setIsAddGameOpen(false);
          setEditingCustomGame(null);
        }}
        onSaveGame={handleSaveCustomGame}
        onDeleteGame={handleDeleteCustomGame}
      />

      {/* Global Central Folder Library / Options Modal (rendered last so it layers above Add Game & all games) */}
      <SettingsModal
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
        initialTab={settingsInitialTab}
        audioScope={
          portalScreen === 'game_browser' || portalScreen === 'custom_game'
            ? 'launcher'
            : 'connect_dots'
        }
        settings={settings}
        onUpdateSettings={handleUpdateSettings}
        folders={folders}
        onUpdateFolders={handleUpdateFolders}
        items={items}
        onUpdateItems={handleUpdateItems}
        onSelectPlayItem={handleSelectPlayItem}
        githubStatus={githubStatus}
        isGitHubOnline={isGitHubOnline}
        githubConnectionDetail={githubConnectionDetail}
        lastGitHubSyncError={lastGitHubSyncError}
        lastGitHubSyncedAt={lastGitHubSyncedAt}
        autoSaveFixAttempted={autoSaveFixAttempted}
        isSyncingOnline={isSyncingOnline}
        onRefreshGitHubStatus={refreshGitHubStatus}
        onSaveOnlineToGitHub={() => pushDatabaseToGitHub(itemsRef.current, settingsRef.current, undefined, foldersRef.current)}
        onLoadOnlineFromGitHub={() => loadFromGitHubNow(true)}
        onFixAutoSaveConnection={handleFixAutoSaveConnection}
      />
    </div>
  );
}
