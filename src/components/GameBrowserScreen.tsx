import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowDown,
  ArrowDownAZ,
  ArrowUp,
  ArrowUpDown,
  Clock,
  Globe,
  KeyRound,
  LayoutGrid,
  LayoutList,
  Moon,
  Palette,
  Pencil,
  Play,
  Plus,
  Search,
  Settings as SettingsIcon,
  Sun,
  TableProperties,
  Tags,
  Trash2,
  X,
} from 'lucide-react';
import { CustomGameMeta, GameItem, GameSettings, VocabFolder } from '../types';
import { LAUNCHER_EXCLUSIVE_ASSETS, getActiveUiThemeSprites } from '../utils/assetDivision';
import { launcherSound } from '../utils/launcherAudio';
import { triggerLauncherBurst, triggerLauncherThemeTransition } from './LauncherBackdrop';
import { CustomGameCover } from './CustomGameCover';
import { FullscreenButton } from './FullscreenButton';

export type BuiltinPortalGameId = 'connect_dots';
export type PortalGameId = BuiltinPortalGameId | (string & {});

export const PROTECTED_PORTAL_GAME_IDS: ReadonlySet<PortalGameId> = new Set(['connect_dots']);

export function isProtectedPortalGame(gameId: PortalGameId): boolean {
  return PROTECTED_PORTAL_GAME_IDS.has(gameId);
}

type BrowserViewMode = 'large_icons' | 'tiles' | 'details';
type BrowserSortBy = 'default' | 'name' | 'category';
type BrowserSortDir = 'asc' | 'desc';

interface PortalGameEntry {
  id: PortalGameId;
  title: string;
  subtitle: string;
  category: string;
  playersLabel: string;
  description: string;
  coverImage: string;
  tags: string[];
  customMeta?: CustomGameMeta;
  sourceLabel?: string;
}

const GAME_CATALOG: PortalGameEntry[] = [
  {
    id: 'connect_dots',
    title: 'Connect The Dots Word Game',
    subtitle: 'Interactive Vocabulary & Sentence Builder',
    category: 'Word & Spelling',
    playersLabel: '1–2 Players',
    description:
      'Connect colorful letter and word dots in order to spell words and build sentences using your Folder Library.',
    coverImage: LAUNCHER_EXCLUSIVE_ASSETS.gameCoverCards.connect_dots,
    tags: ['words', 'sentences', 'spelling', 'single player', 'two players', 'dots'],
  },
];

const BROWSER_PREFS_STORAGE_KEY = 'wordfun_game_browser_prefs';

function loadGameBrowserPrefs(): {
  viewMode: BrowserViewMode;
  sortBy: BrowserSortBy;
  sortDir: BrowserSortDir;
} {
  try {
    const raw = localStorage.getItem(BROWSER_PREFS_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      const viewMode: BrowserViewMode =
        parsed?.viewMode === 'details' ||
        parsed?.viewMode === 'tiles' ||
        parsed?.viewMode === 'large_icons'
          ? parsed.viewMode
          : 'large_icons';
      const sortBy: BrowserSortBy =
        parsed?.sortBy === 'name' || parsed?.sortBy === 'category' || parsed?.sortBy === 'default'
          ? parsed.sortBy
          : 'default';
      const sortDir: BrowserSortDir = parsed?.sortDir === 'desc' ? 'desc' : 'asc';
      return { viewMode, sortBy, sortDir };
    }
  } catch {
    // Ignore storage read errors
  }
  return { viewMode: 'large_icons', sortBy: 'default', sortDir: 'asc' };
}

interface GameBrowserScreenProps {
  settings: GameSettings;
  onUpdateSettings: (newSettings: GameSettings) => void;
  folders: VocabFolder[];
  items: GameItem[];
  customGames: CustomGameMeta[];
  onOpenAddGame: () => void;
  onEditCustomGame: (game: CustomGameMeta) => void;
  onDeleteGame: (gameId: PortalGameId) => Promise<void> | void;
  onOpenConfiguration: () => void;
  onOpenLauncherSettings: () => void;
  onOpenUiTheme: () => void;
  onLaunchGame: (gameId: PortalGameId) => void;
  onLockScreen: () => void;
}

export const GameBrowserScreen: React.FC<GameBrowserScreenProps> = ({
  settings,
  onUpdateSettings,
  folders,
  items,
  customGames,
  onOpenAddGame,
  onEditCustomGame,
  onDeleteGame,
  onOpenConfiguration,
  onOpenLauncherSettings,
  onOpenUiTheme,
  onLaunchGame,
  onLockScreen,
}) => {
  // Strict Theme Asset Division: resolve ONLY the active UI theme's sprites
  const sprites = getActiveUiThemeSprites(settings.uiTheme);
  const isCutePink = settings.uiTheme === 'cute_pink';
  const isWaterColorBlue = settings.uiTheme === 'water_color_blue';
  const isWindowPixels = settings.uiTheme === 'window_pixels';
  const focusRingClass = isCutePink
    ? 'focus-visible:ring-[#F27D9D]'
    : isWaterColorBlue
      ? 'focus-visible:ring-[#4994E5]'
      : isWindowPixels
        ? 'focus-visible:ring-[#10A7BD]'
        : 'focus-visible:ring-[#1C1C1C]';
  const primaryTextClass = isCutePink
    ? 'text-[#4A313D] dark:text-[#FFF2F7]'
    : isWaterColorBlue
      ? 'text-[#1B3554] dark:text-[#EEF6FF]'
      : isWindowPixels
        ? 'text-[#3A2C26] dark:text-[#F4F2FF]'
        : 'text-[#1C1C1C] dark:text-[#F1F5F9]';
  const mutedTextClass = isCutePink
    ? 'text-[#7A5B69] dark:text-[#DFC2D0]'
    : isWaterColorBlue
      ? 'text-[#4A668A] dark:text-[#B4CBE8]'
      : isWindowPixels
        ? 'text-[#6A5248] dark:text-[#C4C2F8]'
        : 'text-[#475569] dark:text-[#CBD5E1]';
  const dashedBorderClass = isCutePink
    ? 'border-[#E4B6C9] dark:border-[#9E637F]/60'
    : isWaterColorBlue
      ? 'border-[#7EB6ED] dark:border-[#4B86C8]/60'
      : isWindowPixels
        ? 'border-[#3A2C26]/30 dark:border-[#9694F0]/45'
        : 'border-[#1C1C1C]/25 dark:border-[#CBD5E1]/25';
  const [initialPrefs] = useState(() => loadGameBrowserPrefs());
  const [searchQuery, setSearchQuery] = useState('');
  const [viewMode, setViewMode] = useState<BrowserViewMode>(initialPrefs.viewMode);
  const [sortBy, setSortBy] = useState<BrowserSortBy>(initialPrefs.sortBy);
  const [sortDir, setSortDir] = useState<BrowserSortDir>(initialPrefs.sortDir);
  const [shineCycle, setShineCycle] = useState(0);
  const [titleImgFailed, setTitleImgFailed] = useState(false);
  const [coverFailedMap, setCoverFailedMap] = useState<Record<string, boolean>>({});
  const [selectedGameId, setSelectedGameId] = useState<PortalGameId | null>(null);
  const [pendingDeleteGame, setPendingDeleteGame] = useState<PortalGameEntry | null>(null);
  const [isDeletingGame, setIsDeletingGame] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const [now, setNow] = useState<Date>(() => new Date());

  useEffect(() => {
    const timer = window.setInterval(() => {
      setNow(new Date());
    }, 1000);
    return () => window.clearInterval(timer);
  }, []);

  const formattedClockTime = useMemo(
    () =>
      now.toLocaleTimeString('en-US', {
        hour: 'numeric',
        minute: '2-digit',
        second: '2-digit',
        hour12: true,
      }),
    [now]
  );

  const formattedClockDate = useMemo(
    () =>
      now.toLocaleDateString('en-US', {
        weekday: 'short',
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      }),
    [now]
  );

  useEffect(() => {
    try {
      localStorage.setItem(
        BROWSER_PREFS_STORAGE_KEY,
        JSON.stringify({ viewMode, sortBy, sortDir })
      );
    } catch {
      // Ignore storage write errors
    }
  }, [viewMode, sortBy, sortDir]);

  const activeFolder = folders.find(f => f.id === settings.selectedFolderId) || folders[0];
  const activeFolderCount = useMemo(
    () => (activeFolder ? items.filter(it => it.folderId === activeFolder.id).length : 0),
    [items, activeFolder]
  );

  const allGames = useMemo<PortalGameEntry[]>(() => {
    const customEntries: PortalGameEntry[] = customGames.map(cg => {
      const sourceLabel =
        cg.sourceType === 'vite_react_offline'
          ? cg.availability === 'hybrid'
            ? 'React/Vite · Hybrid'
            : 'Offline React/Vite'
          : cg.sourceType === 'online_url'
            ? 'Online Web'
            : cg.availability === 'hybrid'
              ? 'HTML · Hybrid'
              : 'Offline HTML';
      return {
        id: cg.id,
        title: cg.title,
        subtitle: cg.subtitle || sourceLabel,
        category: cg.category || 'Custom Game',
        playersLabel: cg.playersLabel || '1 Player',
        description: cg.description || `Play ${cg.title} directly in the launcher.`,
        coverImage: cg.coverImage || '',
        tags: [
          'custom',
          cg.sourceType,
          cg.availability,
          sourceLabel.toLowerCase(),
          cg.sourceType === 'vite_react_offline' ? 'typescript react vite' : '',
          cg.sourceType === 'html_offline' ? 'html html5' : '',
          cg.sourceType === 'online_url' ? 'online url web' : '',
        ].filter(Boolean),
        customMeta: cg,
        sourceLabel,
      };
    });
    return [...GAME_CATALOG, ...customEntries];
  }, [customGames]);

  const selectedGame = useMemo(
    () => (selectedGameId ? allGames.find(g => g.id === selectedGameId) || null : null),
    [allGames, selectedGameId]
  );

  const canDeleteSelectedGame = Boolean(selectedGame && !isProtectedPortalGame(selectedGame.id));

  useEffect(() => {
    if (selectedGameId && !allGames.some(g => g.id === selectedGameId)) {
      setSelectedGameId(null);
    }
  }, [allGames, selectedGameId]);

  useEffect(() => {
    if (!pendingDeleteGame) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !isDeletingGame) {
        e.stopPropagation();
        setPendingDeleteGame(null);
        setDeleteError(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [pendingDeleteGame, isDeletingGame]);

  const handleRequestDeleteGame = (
    game: PortalGameEntry,
    e?: React.MouseEvent<HTMLElement>
  ) => {
    e?.stopPropagation();
    if (isProtectedPortalGame(game.id)) return;
    launcherSound.playTap();
    setDeleteError(null);
    setPendingDeleteGame(game);
  };

  const handleConfirmDeleteGame = async () => {
    if (!pendingDeleteGame || isDeletingGame) return;
    if (isProtectedPortalGame(pendingDeleteGame.id)) {
      setPendingDeleteGame(null);
      setDeleteError(null);
      return;
    }
    setIsDeletingGame(true);
    setDeleteError(null);
    try {
      await onDeleteGame(pendingDeleteGame.id);
      if (selectedGameId === pendingDeleteGame.id) {
        setSelectedGameId(null);
      }
      launcherSound.playTap();
      setPendingDeleteGame(null);
    } catch (err) {
      setDeleteError(err instanceof Error ? err.message : 'Failed to delete game.');
    } finally {
      setIsDeletingGame(false);
    }
  };

  const visibleGames = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const filtered = q
      ? allGames.filter(game => {
          const hay = `${game.title} ${game.subtitle} ${game.category} ${game.description} ${game.tags.join(' ')}`.toLowerCase();
          return hay.includes(q);
        })
      : [...allGames];

    if (sortBy === 'default') {
      return sortDir === 'desc' ? [...filtered].reverse() : filtered;
    }

    const dirMultiplier = sortDir === 'asc' ? 1 : -1;
    return [...filtered].sort((a, b) => {
      if (sortBy === 'name') {
        return a.title.localeCompare(b.title, undefined, { sensitivity: 'base' }) * dirMultiplier;
      }
      if (sortBy === 'category') {
        const cmp = a.category.localeCompare(b.category, undefined, { sensitivity: 'base' });
        if (cmp !== 0) return cmp * dirMultiplier;
        return a.title.localeCompare(b.title, undefined, { sensitivity: 'base' });
      }
      return 0;
    });
  }, [allGames, searchQuery, sortBy, sortDir]);

  const handleSelectTheme = (nextTheme: 'light' | 'dark', e: React.MouseEvent<HTMLButtonElement>) => {
    launcherSound.unlock();
    if (settings.theme === nextTheme) {
      launcherSound.playTap();
      return;
    }
    launcherSound.playThemeShift(nextTheme === 'dark');
    const rect = e.currentTarget.getBoundingClientRect();
    triggerLauncherThemeTransition(
      nextTheme,
      rect.left + rect.width / 2,
      rect.top + rect.height / 2,
      false,
      settings.uiTheme
    );
    onUpdateSettings({ ...settings, theme: nextTheme });
  };

  const handleCycleSortField = () => {
    launcherSound.playFilterSwitch();
    setSortBy(prev => (prev === 'default' ? 'name' : prev === 'name' ? 'category' : 'default'));
  };

  const handleSelectGameCard = (gameId: PortalGameId) => {
    launcherSound.playTap();
    setSelectedGameId(gameId);
  };

  const handleLaunchGameCard = (
    gameId: PortalGameId,
    e: React.MouseEvent<HTMLElement>
  ) => {
    e.stopPropagation();
    setSelectedGameId(gameId);
    const rect = e.currentTarget.getBoundingClientRect();
    triggerLauncherBurst(
      rect.left + rect.width / 2,
      rect.top + rect.height / 2,
      isCutePink
        ? '#F27D9D'
        : isWaterColorBlue
          ? '#4994E5'
          : isWindowPixels
            ? '#F69B24'
            : '#FF6B35',
      16
    );
    onLaunchGame(gameId);
  };

  const renderLauncherCardCover = (game: PortalGameEntry, compact = false) => {
    if (game.customMeta) {
      return (
        <CustomGameCover
          title={game.title}
          sourceType={game.customMeta.sourceType}
          coverImage={game.customMeta.coverImage}
          coverAccent={game.customMeta.coverAccent}
          compact={compact}
          className="transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-105"
        />
      );
    }

    if (coverFailedMap[game.id]) {
      return (
        <div
          className={`w-full h-full flex items-center justify-center p-4 ${
            isCutePink
              ? 'bg-gradient-to-br from-[#E8D5FA] via-[#F7D8EC] to-[#FADBE6] dark:from-[#3A2335] dark:via-[#281825] dark:to-[#1F131C]'
              : isWaterColorBlue
                ? 'bg-gradient-to-br from-[#9ED7FF] via-[#DCEEFF] to-[#FCEEA8]/55 dark:from-[#1E3B63] dark:via-[#162944] dark:to-[#0D1A2D]'
                : isWindowPixels
                  ? 'bg-gradient-to-br from-[#C6C4FC] via-[#FAF3E3] to-[#F5C758]/45 dark:from-[#222444] dark:via-[#2B2E52] dark:to-[#141633]'
                  : 'bg-gradient-to-br from-[#61C6FF] via-[#BAE6FD] to-[#FFC02A]/40 dark:from-[#1E3A5F] dark:via-[#243042] dark:to-[#0F172A]'
          }`}
        >
          <span className={`font-display font-bold text-lg text-center ${primaryTextClass}`}>
            {game.title}
          </span>
        </div>
      );
    }

    return (
      <img
        src={game.coverImage}
        alt={game.title}
        decoding="async"
        draggable={false}
        referrerPolicy="no-referrer"
        onError={() => setCoverFailedMap(prev => ({ ...prev, [game.id]: true }))}
        className="w-full h-full object-cover transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-105"
      />
    );
  };

  return (
    <div className="relative w-full min-h-dvh flex flex-col z-10 overflow-x-clip touch-auto select-none">
      {/* Sticky Launcher Header */}
      <header
        className={`w-full sticky top-0 z-30 backdrop-blur-md px-3 sm:px-6 py-2.5 ${
          isCutePink
            ? 'bg-gradient-to-r from-[#E8D5FA]/95 via-[#F7D8EC]/95 to-[#FADBE6]/95 dark:from-[#2C1A28]/95 dark:via-[#33202F]/95 dark:to-[#291725]/95 border-b-2 border-[#E4B6C9] dark:border-[#9E637F] shadow-[0_6px_18px_rgba(212,128,158,0.22)] dark:shadow-[0_6px_20px_rgba(10,4,9,0.5)]'
            : isWaterColorBlue
              ? 'bg-gradient-to-r from-[#EBF5FE]/95 via-[#F8FCFF]/95 to-[#DCEEFF]/95 dark:from-[#102036]/95 dark:via-[#162944]/95 dark:to-[#13243B]/95 border-b-2 border-[#4994E5] dark:border-[#4B86C8] shadow-[0_6px_18px_rgba(45,102,181,0.18)] dark:shadow-[0_6px_20px_rgba(4,10,20,0.55)]'
              : isWindowPixels
                ? 'bg-[#FAF3E3]/95 dark:bg-[#222444]/95 border-b-[3px] border-[#3A2C26] dark:border-[#9694F0] shadow-[0_5px_0_rgba(58,44,38,0.9)] dark:shadow-[0_5px_0_rgba(9,10,23,0.95)]'
                : 'bg-[#61C6FF]/95 dark:bg-[#1E3A5F]/95 border-b-[3px] border-[#1C1C1C] dark:border-[#CBD5E1] shadow-[0_6px_0_rgba(28,28,28,0.85)] dark:shadow-[0_6px_0_rgba(15,23,42,0.9)]'
        }`}
      >
        <div className="max-w-7xl mx-auto flex flex-col gap-2.5">
          {/* Top Row: Left Side Title "Word Fun!" + Right Top Corner Functions */}
          <div className="flex flex-wrap items-center justify-between gap-2.5">
            <div className="flex items-center gap-3 min-w-0">
              <div
                onMouseEnter={() => setShineCycle(prev => prev + 1)}
                className="relative inline-flex items-center justify-center w-[112px] sm:w-[136px] md:w-[152px] max-w-[36vw] aspect-[776/462] shrink-0 cursor-pointer"
                title="Word Fun! Game Launcher"
              >
                {!titleImgFailed ? (
                  <>
                    <img
                      src={LAUNCHER_EXCLUSIVE_ASSETS.brandTitleLogo}
                      alt="Word FUN!"
                      decoding="async"
                      draggable={false}
                      referrerPolicy="no-referrer"
                      onError={() => setTitleImgFailed(true)}
                      className="w-full h-full object-contain drop-shadow-[0_4px_10px_rgba(28,28,28,0.28)] dark:drop-shadow-[0_6px_14px_rgba(15,23,42,0.65)]"
                    />

                    {shineCycle > 0 && (
                      <div
                        key={shineCycle}
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-0 overflow-hidden"
                        style={{
                          WebkitMaskImage: `url(${LAUNCHER_EXCLUSIVE_ASSETS.brandTitleLogo})`,
                          maskImage: `url(${LAUNCHER_EXCLUSIVE_ASSETS.brandTitleLogo})`,
                          WebkitMaskSize: '100% 100%',
                          maskSize: '100% 100%',
                          WebkitMaskRepeat: 'no-repeat',
                          maskRepeat: 'no-repeat',
                          WebkitMaskPosition: 'center',
                          maskPosition: 'center',
                        }}
                      >
                        <div className="animate-title-shine absolute inset-y-0 left-0 w-[34%] flex items-stretch gap-2">
                          <div className="w-[70%] h-full bg-gradient-to-r from-transparent via-white/80 to-transparent" />
                          <div className="w-[22%] h-full bg-gradient-to-r from-transparent via-white/65 to-transparent" />
                        </div>
                      </div>
                    )}
                  </>
                ) : (
                  <span
                    style={{
                      WebkitTextStroke: '4px #FFFFFF',
                      paintOrder: 'stroke fill',
                      textShadow: '0 3px 0 #1C1C1C',
                    }}
                    className="font-display font-bold text-xl sm:text-2xl text-[#FF6B35] whitespace-nowrap"
                  >
                    WORD FUN!
                  </span>
                )}
              </div>

              <div className="ui-sprite-plaque-wood px-4 py-1.5 min-w-0 hidden md:block">
                <h1 className="ui-sheet-font ui-sheet-text-light font-bold text-sm sm:text-base tracking-wide truncate">
                  GAME LAUNCHER
                </h1>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-end gap-2 ml-auto">
              <button
                type="button"
                onClick={() => {
                  launcherSound.playTap();
                  onOpenConfiguration();
                }}
                aria-label="Open Library"
                title="Open Library"
                className={`flex items-center gap-2 h-10 sm:h-[44px] px-3.5 sm:px-4 rounded-xl ui-sprite-btn-gold ui-sheet-font font-bold text-xs sm:text-sm cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 ${focusRingClass}`}
              >
                <Globe
                  className={`w-4 h-4 shrink-0 ${
                    isCutePink
                      ? 'text-white'
                      : isWaterColorBlue
                        ? 'text-[#163357] dark:text-white'
                        : isWindowPixels
                          ? 'text-[#3A2C26] dark:text-[#241913]'
                          : 'text-[#1C1C1C]'
                  }`}
                />
                <span className="hidden sm:inline">Library</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  launcherSound.playTap();
                  onOpenLauncherSettings();
                }}
                aria-label="Open Launcher Settings"
                title="Launcher Settings (Audio & Sound Controls)"
                className={`flex items-center gap-2 h-10 sm:h-[44px] px-3.5 sm:px-4 rounded-xl ui-sprite-btn-wood ui-sheet-font font-bold text-xs sm:text-sm cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 ${focusRingClass}`}
              >
                <SettingsIcon
                  className={`w-4 h-4 shrink-0 ${
                    isCutePink
                      ? 'text-[#B8436A] dark:text-[#F9A8D4]'
                      : isWaterColorBlue
                        ? 'text-[#3678C9] dark:text-[#7ABAF2]'
                        : isWindowPixels
                          ? 'text-[#10A7BD] dark:text-[#F5C758]'
                          : 'text-[#1C1C1C] dark:text-[#0F172A]'
                  }`}
                />
                <span className="hidden sm:inline">Settings</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  launcherSound.playTap();
                  onOpenUiTheme();
                }}
                aria-label="Select User Interface Theme"
                title="Select User Interface Design Theme"
                className={`flex items-center gap-2 h-10 sm:h-[44px] px-3.5 sm:px-4 rounded-xl ui-sprite-btn-wood ui-sheet-font font-bold text-xs sm:text-sm cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 ${focusRingClass}`}
              >
                <Palette
                  className={`w-4 h-4 shrink-0 ${
                    isCutePink
                      ? 'text-[#B8436A] dark:text-[#F9A8D4]'
                      : isWaterColorBlue
                        ? 'text-[#3678C9] dark:text-[#7ABAF2]'
                        : isWindowPixels
                          ? 'text-[#10A7BD] dark:text-[#F5C758]'
                          : 'text-[#1C1C1C] dark:text-[#0F172A]'
                  }`}
                />
                <span className="hidden sm:inline">Theme</span>
              </button>

              {/* Light & Dark Toggle */}
              <div
                role="group"
                aria-label="Theme mode"
                className="inline-flex items-center gap-1.5 shrink-0"
              >
                <button
                  type="button"
                  onClick={e => handleSelectTheme('light', e)}
                  aria-pressed={settings.theme === 'light'}
                  title="Switch to Light Theme"
                  className={`group flex items-center gap-1.5 h-10 sm:h-[44px] px-3 sm:px-3.5 rounded-xl ui-sheet-font font-bold text-xs sm:text-sm cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 ${focusRingClass} ${
                    settings.theme === 'light'
                      ? 'ui-sprite-btn-gold'
                      : 'ui-sprite-btn-wood opacity-95'
                  }`}
                >
                  <Sun className="w-4 h-4 transition-transform duration-200 group-hover:rotate-45" />
                  <span className="hidden md:inline">Light</span>
                </button>

                <button
                  type="button"
                  onClick={e => handleSelectTheme('dark', e)}
                  aria-pressed={settings.theme === 'dark'}
                  title="Switch to Dark Theme"
                  className={`group flex items-center gap-1.5 h-10 sm:h-[44px] px-3 sm:px-3.5 rounded-xl ui-sheet-font font-bold text-xs sm:text-sm cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 ${focusRingClass} ${
                    settings.theme === 'dark'
                      ? 'ui-sprite-btn-gold'
                      : 'ui-sprite-btn-wood opacity-95'
                  }`}
                >
                  <Moon className="w-4 h-4 transition-transform duration-200 group-hover:-rotate-12" />
                  <span className="hidden md:inline">Dark</span>
                </button>
              </div>

              <FullscreenButton variant="portalHeader" uiTheme={settings.uiTheme} />

              {/* Key Icon for Locking Screen */}
              <button
                type="button"
                onClick={() => {
                  launcherSound.playLockEngage();
                  onLockScreen();
                }}
                aria-label="Lock Screen & Secure Privacy"
                title="Lock Screen & Restrict Access (Master Password)"
                className={`flex items-center justify-center h-10 sm:h-[44px] w-10 sm:w-[44px] rounded-xl ui-sprite-btn-gold cursor-pointer shrink-0 focus-visible:outline-none focus-visible:ring-2 ${focusRingClass}`}
              >
                <KeyRound
                  className={`w-5 h-5 ${
                    isCutePink
                      ? 'text-white'
                      : isWaterColorBlue
                        ? 'text-[#163357] dark:text-white'
                        : isWindowPixels
                          ? 'text-[#3A2C26] dark:text-[#241913]'
                          : 'text-[#1C1C1C]'
                  }`}
                />
              </button>
            </div>
          </div>

          {/* Searchbar, View & Sort Toolbar Row */}
          <div className={`flex flex-wrap items-center gap-2 pt-2.5 border-t border-dashed ${dashedBorderClass}`}>
            {/* Search Bar */}
            <div className="ui-sprite-search-bar relative w-48 sm:w-56 md:w-64 shrink-0 h-[42px] flex items-center">
              <input
                type="text"
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                placeholder="Search games..."
                aria-label="Search games"
                className={`w-full h-full pl-4 pr-14 bg-transparent text-xs sm:text-sm font-bold focus:outline-none ${
                  isCutePink
                    ? 'text-[#4A313D] dark:text-[#FFF2F7] placeholder:text-[#9F7B8B] dark:placeholder:text-[#C5A2B4]'
                    : isWaterColorBlue
                      ? 'text-[#1B3554] dark:text-[#EEF6FF] placeholder:text-[#6B87A8] dark:placeholder:text-[#8FB0D6]'
                      : isWindowPixels
                        ? 'text-[#3A2C26] dark:text-[#F4F2FF] placeholder:text-[#8C7468] dark:placeholder:text-[#9E9CE6]'
                        : 'text-[#1C1C1C] dark:text-[#F1F5F9] placeholder:text-[#64748B] dark:placeholder:text-[#94A3B8]'
                }`}
              />
              <Search
                className={`w-4 h-4 absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none ${
                  isCutePink
                    ? 'text-[#B8436A] dark:text-[#F9A8D4]'
                    : isWaterColorBlue
                      ? 'text-[#3678C9] dark:text-[#9CD1FA]'
                      : isWindowPixels
                        ? 'text-[#10A7BD] dark:text-[#F5C758]'
                        : 'text-[#1C1C1C] dark:text-[#E2E8F0]'
                }`}
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => {
                    launcherSound.playSearchClear();
                    setSearchQuery('');
                  }}
                  aria-label="Clear search"
                  className={`absolute right-11 top-1/2 -translate-y-1/2 p-1 rounded-full cursor-pointer transition-colors ${
                    isCutePink
                      ? 'text-[#7A5B69] hover:text-[#E86387] dark:text-[#DFC2D0] dark:hover:text-[#F9A8D4]'
                      : isWaterColorBlue
                        ? 'text-[#4A668A] hover:text-[#3678C9] dark:text-[#B4CBE8] dark:hover:text-[#9CD1FA]'
                        : isWindowPixels
                          ? 'text-[#6A5248] hover:text-[#F69B24] dark:text-[#C4C2F8] dark:hover:text-[#F5C758]'
                          : 'text-[#1C1C1C] hover:text-[#FF6B35] dark:text-[#CBD5E1] dark:hover:text-[#FF8A50]'
                  }`}
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            {/* View Switcher (Icons Only) */}
            <div
              role="group"
              aria-label="Game browser view"
              className="inline-flex items-center gap-1.5 shrink-0"
            >
              <button
                type="button"
                onClick={() => {
                  launcherSound.playFilterSwitch();
                  setViewMode('large_icons');
                }}
                aria-label="Icons View"
                aria-pressed={viewMode === 'large_icons'}
                title="Icons View"
                className={`flex items-center justify-center w-[40px] h-[40px] rounded-xl ui-sheet-font cursor-pointer shrink-0 focus-visible:outline-none focus-visible:ring-2 ${focusRingClass} ${
                  viewMode === 'large_icons' ? 'ui-sprite-btn-gold' : 'ui-sprite-btn-wood opacity-90'
                }`}
              >
                <LayoutGrid className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={() => {
                  launcherSound.playFilterSwitch();
                  setViewMode('tiles');
                }}
                aria-label="Tiles View"
                aria-pressed={viewMode === 'tiles'}
                title="Tiles View"
                className={`flex items-center justify-center w-[40px] h-[40px] rounded-xl ui-sheet-font cursor-pointer shrink-0 focus-visible:outline-none focus-visible:ring-2 ${focusRingClass} ${
                  viewMode === 'tiles' ? 'ui-sprite-btn-gold' : 'ui-sprite-btn-wood opacity-90'
                }`}
              >
                <LayoutList className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={() => {
                  launcherSound.playFilterSwitch();
                  setViewMode('details');
                }}
                aria-label="Details View"
                aria-pressed={viewMode === 'details'}
                title="Details View"
                className={`flex items-center justify-center w-[40px] h-[40px] rounded-xl ui-sheet-font cursor-pointer shrink-0 focus-visible:outline-none focus-visible:ring-2 ${focusRingClass} ${
                  viewMode === 'details' ? 'ui-sprite-btn-gold' : 'ui-sprite-btn-wood opacity-90'
                }`}
              >
                <TableProperties className="w-4 h-4" />
              </button>
            </div>

            {/* Sort Control (Icons Only) */}
            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={handleCycleSortField}
                aria-label={`Sort by ${sortBy} (click to switch)`}
                title={`Sort: ${
                  sortBy === 'default' ? 'Default' : sortBy === 'name' ? 'Name' : 'Category'
                } (click to switch)`}
                className={`flex items-center justify-center w-[40px] h-[40px] rounded-xl ui-sheet-font cursor-pointer shrink-0 focus-visible:outline-none focus-visible:ring-2 ${focusRingClass} ${
                  sortBy !== 'default' ? 'ui-sprite-btn-gold' : 'ui-sprite-btn-wood opacity-90'
                }`}
              >
                {sortBy === 'name' ? (
                  <ArrowDownAZ className="w-4 h-4" />
                ) : sortBy === 'category' ? (
                  <Tags className="w-4 h-4" />
                ) : (
                  <ArrowUpDown className="w-4 h-4" />
                )}
              </button>

              <button
                type="button"
                onClick={() => {
                  launcherSound.playFilterSwitch();
                  setSortDir(prev => (prev === 'asc' ? 'desc' : 'asc'));
                }}
                title={sortDir === 'asc' ? 'Ascending order' : 'Descending order'}
                aria-label={`Sort direction: ${sortDir === 'asc' ? 'Ascending' : 'Descending'}`}
                className={`w-[40px] h-[40px] flex items-center justify-center rounded-xl ui-sprite-btn-gold cursor-pointer shrink-0 focus-visible:outline-none focus-visible:ring-2 ${focusRingClass}`}
              >
                {sortDir === 'asc' ? (
                  <ArrowUp className="w-4 h-4" />
                ) : (
                  <ArrowDown className="w-4 h-4" />
                )}
              </button>
            </div>

            {/* Add Custom Game (HTML / React+Vite / Online URL) */}
            <button
              type="button"
              onClick={() => {
                launcherSound.playTap();
                onOpenAddGame();
              }}
              aria-label="Add Game"
              title="Add an HTML game, TypeScript/React/Vite project, or Online URL"
              className={`inline-flex items-center gap-1.5 h-[40px] px-3.5 rounded-xl ui-sprite-btn-gold ui-sheet-font font-extrabold text-xs sm:text-sm cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 ${focusRingClass}`}
            >
              <Plus className="w-4 h-4 stroke-[2.75] shrink-0" />
              <span>Add Game</span>
            </button>

            {/* Delete Selected Game */}
            <button
              type="button"
              disabled={!canDeleteSelectedGame}
              onClick={() => {
                if (selectedGame && canDeleteSelectedGame) {
                  handleRequestDeleteGame(selectedGame);
                }
              }}
              aria-label={
                selectedGame
                  ? canDeleteSelectedGame
                    ? `Delete ${selectedGame.title}`
                    : `${selectedGame.title} cannot be deleted`
                  : 'Delete selected game'
              }
              title={
                selectedGame
                  ? canDeleteSelectedGame
                    ? `Delete "${selectedGame.title}" from Game Launcher`
                    : `"${selectedGame.title}" is protected and cannot be deleted`
                  : 'Select a game first to delete'
              }
              className={`inline-flex items-center gap-1.5 h-[40px] px-3.5 rounded-xl ui-sheet-font font-extrabold text-xs sm:text-sm whitespace-nowrap shrink-0 transition-all focus-visible:outline-none focus-visible:ring-2 ${focusRingClass} ${
                canDeleteSelectedGame
                  ? isWindowPixels
                    ? 'bg-[#D63626] hover:bg-[#B91C1C] text-white border-2 border-[#3A2C26] dark:border-[#9694F0] shadow-[2.5px_2.5px_0_#3A2C26] dark:shadow-[2.5px_2.5px_0_#090A17] cursor-pointer active:translate-y-0.5'
                    : 'bg-rose-600 hover:bg-rose-700 text-white border border-rose-300/60 border-b-[3px] border-b-rose-900/70 shadow-sm cursor-pointer active:translate-y-0.5'
                  : 'ui-sprite-btn-wood opacity-50 cursor-not-allowed'
              }`}
            >
              <Trash2 className="w-4 h-4 shrink-0" />
              <span>Delete</span>
            </button>

            {/* Right-Corner Clock & Date (AM/PM, plain display without button) */}
            <div
              aria-label={`Current time ${formattedClockTime}, ${formattedClockDate}`}
              className="ml-auto flex items-center gap-2 text-right select-none shrink-0"
            >
              <Clock
                aria-hidden="true"
                className={`w-4 h-4 shrink-0 ${
                  isCutePink
                    ? 'text-[#B8436A] dark:text-[#F9A8D4]'
                    : isWaterColorBlue
                      ? 'text-[#3678C9] dark:text-[#7ABAF2]'
                      : isWindowPixels
                        ? 'text-[#10A7BD] dark:text-[#F5C758]'
                        : 'text-[#1C1C1C] dark:text-[#38BDF8]'
                }`}
              />
              <div className="flex flex-col items-end leading-none">
                <span className={`text-xs sm:text-sm font-extrabold tabular-nums tracking-tight ${primaryTextClass}`}>
                  {formattedClockTime}
                </span>
                <span
                  className={`text-[10px] sm:text-[11px] font-bold tracking-tight mt-0.5 ${
                    isCutePink
                      ? 'text-[#7A5B69] dark:text-[#DFC2D0]'
                      : isWaterColorBlue
                        ? 'text-[#4A668A] dark:text-[#B4CBE8]'
                        : isWindowPixels
                          ? 'text-[#6A5248] dark:text-[#C4C2F8]'
                          : 'text-[#1C1C1C]/85 dark:text-[#CBD5E1]'
                  }`}
                >
                  {formattedClockDate}
                </span>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Main Responsive Browser Canvas */}
      <main className="flex-1 w-full max-w-7xl mx-auto p-4 sm:p-6 lg:p-8 flex flex-col gap-6">
        {/* Active Folder & Launcher Soundtrack Strip */}
        <div className="ui-sprite-card flex flex-wrap items-center justify-between gap-3 px-5 py-3.5 animate-launcher-card-in">
          <div className={`flex items-center gap-2.5 text-xs sm:text-sm font-bold ${primaryTextClass}`}>
            <img
              src={sprites.iconSpellbook}
              alt=""
              aria-hidden="true"
              draggable={false}
              referrerPolicy="no-referrer"
              className="w-6 h-6 object-contain shrink-0"
            />
            <span>Select a game to highlight it, then click Launch or Play</span>
          </div>
          <div className={`flex flex-wrap items-center gap-3 text-xs font-bold tabular-nums ${mutedTextClass}`}>
            <span>
              Active Folder:{' '}
              <strong
                className={
                  isCutePink
                    ? 'text-[#D65079] dark:text-[#F9A8D4]'
                    : isWaterColorBlue
                      ? 'text-[#2D66B5] dark:text-[#9CD1FA]'
                      : isWindowPixels
                        ? 'text-[#0E8FA3] dark:text-[#F5C758]'
                        : 'text-[#FF6B35] dark:text-[#FF8A50]'
                }
              >
                {activeFolder?.name || 'None'}
              </strong>{' '}
              ({activeFolderCount} {activeFolderCount === 1 ? 'item' : 'items'})
            </span>
            <span
              className={
                isCutePink
                  ? 'text-[#C89AB0]'
                  : isWaterColorBlue
                    ? 'text-[#7EB6ED]'
                    : isWindowPixels
                      ? 'text-[#9694F0]'
                      : 'text-[#94A3B8]'
              }
              aria-hidden="true"
            >
              ·
            </span>
            <span
              className={
                isCutePink
                  ? 'text-[#8B5CF6] dark:text-[#DDD6FE]'
                  : isWaterColorBlue
                    ? 'text-[#3678C9] dark:text-[#7ABAF2]'
                    : isWindowPixels
                      ? 'text-[#D97706] dark:text-[#26B9CE]'
                      : 'text-[#0284C7] dark:text-[#38BDF8]'
              }
            >
              {visibleGames.length} {visibleGames.length === 1 ? 'game' : 'games'}
            </span>
          </div>
        </div>

        {/* Game Catalog Grid / Tiles / Details */}
        {visibleGames.length === 0 ? (
          <div className="flex-1 flex items-center justify-center py-8 animate-launcher-card-in">
            <div className="ui-sprite-wood-panel px-6 pt-10 pb-8 max-w-md w-full">
              <div className="absolute -top-6 left-1/2 -translate-x-1/2 z-30 inline-flex items-center justify-center min-w-[240px] h-12 px-10 pointer-events-none">
                <img
                  src={sprites.ribbonRedWide}
                  alt=""
                  aria-hidden="true"
                  draggable={false}
                  referrerPolicy="no-referrer"
                  className="ui-sprite-accent absolute inset-0 w-full h-full object-fill drop-shadow-[0_4px_8px_rgba(15,23,42,0.3)]"
                />
                <span className="relative z-10 ui-sheet-font ui-sheet-text-light font-bold text-sm -translate-y-0.5 whitespace-nowrap">
                  NO GAMES FOUND
                </span>
              </div>

              <div className="ui-sprite-card p-6 text-center space-y-4">
                <img
                  src={sprites.iconHeart}
                  alt=""
                  aria-hidden="true"
                  draggable={false}
                  referrerPolicy="no-referrer"
                  className="w-12 h-12 mx-auto object-contain"
                />
                {searchQuery.trim() ? (
                  <>
                    <p className={`text-sm font-semibold ${mutedTextClass}`}>
                      No games match &ldquo;{searchQuery}&rdquo;.
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        launcherSound.playSearchClear();
                        setSearchQuery('');
                      }}
                      className="min-h-[44px] px-6 py-2.5 ui-sprite-btn-gold ui-sheet-font font-extrabold text-sm cursor-pointer whitespace-nowrap"
                    >
                      CLEAR SEARCH
                    </button>
                  </>
                ) : (
                  <>
                    <p className={`text-sm font-semibold ${mutedTextClass}`}>
                      Your Game Launcher library is empty. Add a game to get started.
                    </p>
                    <div className="flex flex-wrap items-center justify-center gap-2.5">
                      <button
                        type="button"
                        onClick={() => {
                          launcherSound.playTap();
                          onOpenAddGame();
                        }}
                        className="inline-flex items-center gap-1.5 min-h-[44px] px-5 py-2.5 ui-sprite-btn-gold ui-sheet-font font-extrabold text-sm cursor-pointer whitespace-nowrap"
                      >
                        <Plus className="w-4 h-4 stroke-[2.75]" />
                        <span>ADD GAME</span>
                      </button>
                    </div>
                  </>
                )}
              </div>
            </div>
          </div>
        ) : viewMode === 'large_icons' ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {visibleGames.map((game, idx) => {
              const isSelected = selectedGameId === game.id;
              const selectedRingClass = isSelected
                ? isCutePink
                  ? 'ring-4 ring-[#F27D9D] dark:ring-[#F9A8D4] -translate-y-1'
                  : isWaterColorBlue
                    ? 'ring-4 ring-[#4994E5] dark:ring-[#7ABAF2] -translate-y-1'
                    : isWindowPixels
                      ? 'ring-4 ring-[#F69B24] dark:ring-[#F5C758] -translate-y-1'
                      : 'ring-4 ring-[#FF6B35] dark:ring-[#38BDF8] -translate-y-1'
                : '';

              return (
                <div
                  key={game.id}
                  role="button"
                  tabIndex={0}
                  aria-pressed={isSelected}
                  onMouseEnter={() => launcherSound.playCardHover()}
                  onClick={() => handleSelectGameCard(game.id)}
                  onKeyDown={e => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      handleSelectGameCard(game.id);
                    }
                  }}
                  style={{ animationDelay: `${idx * 65}ms` }}
                  className={`group ui-sprite-wood-panel text-left px-4 pt-5 pb-7 hover:-translate-y-1.5 transition-all duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] cursor-pointer flex flex-col gap-3 animate-launcher-card-in focus-visible:outline-none focus-visible:ring-2 ${focusRingClass} ${selectedRingClass}`}
                >
                  {/* Launcher-Owned Cover Thumbnail Stage */}
                  <div className="ui-sprite-card-ribbon relative aspect-[16/10] w-full overflow-hidden">
                    {renderLauncherCardCover(game)}

                    <div
                      className={`absolute inset-0 bg-gradient-to-t via-transparent to-transparent pointer-events-none ${
                        isCutePink
                          ? 'from-[#4A313D]/30'
                          : isWaterColorBlue
                            ? 'from-[#1B3554]/30'
                            : isWindowPixels
                              ? 'from-[#3A2C26]/30'
                              : 'from-[#1C1C1C]/35'
                      }`}
                    />

                    {(game.customMeta || !isProtectedPortalGame(game.id)) && (
                      <div className="absolute top-2.5 right-2.5 z-10 inline-flex items-center gap-1.5 opacity-85 group-hover:opacity-100 transition-opacity">
                        {game.customMeta && (
                          <button
                            type="button"
                            onClick={e => {
                              e.stopPropagation();
                              launcherSound.playTap();
                              onEditCustomGame(game.customMeta!);
                            }}
                            aria-label={`Edit ${game.title}`}
                            title="Edit or export game"
                            className="flex items-center justify-center w-8 h-8 rounded-lg bg-slate-900/72 hover:bg-slate-900/95 text-white border border-white/25 backdrop-blur-xs cursor-pointer transition-colors"
                          >
                            <Pencil className="w-3.5 h-3.5" />
                          </button>
                        )}
                        {!isProtectedPortalGame(game.id) && (
                          <button
                            type="button"
                            onClick={e => handleRequestDeleteGame(game, e)}
                            aria-label={`Delete ${game.title}`}
                            title={`Delete ${game.title}`}
                            className="flex items-center justify-center w-8 h-8 rounded-lg bg-slate-900/72 hover:bg-rose-600 text-white border border-white/25 backdrop-blur-xs cursor-pointer transition-colors"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    )}

                    <button
                      type="button"
                      onClick={e => handleLaunchGameCard(game.id, e)}
                      aria-label={`Launch ${game.title}`}
                      className="absolute bottom-3 right-3 z-10 inline-flex items-center gap-1.5 px-4 py-1.5 ui-sprite-btn-gold ui-sheet-font font-extrabold text-xs cursor-pointer active:scale-95 transition-transform"
                    >
                      <Play className="w-3.5 h-3.5 fill-current" />
                      <span>LAUNCH</span>
                    </button>
                  </div>

                  {/* Card Details */}
                  <div className="ui-sprite-card p-4 flex-1 flex flex-col justify-between gap-2">
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`text-xs font-extrabold tracking-wide truncate ${
                          isCutePink
                            ? 'text-[#D65079] dark:text-[#F9A8D4]'
                            : isWaterColorBlue
                              ? 'text-[#2D66B5] dark:text-[#7ABAF2]'
                              : isWindowPixels
                                ? 'text-[#0E8FA3] dark:text-[#F5C758]'
                                : 'text-[#FF6B35] dark:text-[#FF8A50]'
                        }`}
                      >
                        {game.category} · {game.sourceLabel || game.playersLabel}
                      </span>
                      <img
                        src={sprites.pillStars5}
                        alt=""
                        aria-hidden="true"
                        draggable={false}
                        referrerPolicy="no-referrer"
                        className="ui-sprite-accent h-4 w-auto object-contain"
                      />
                    </div>
                    <h2 className={`ui-sheet-font font-bold text-lg sm:text-xl leading-snug ${primaryTextClass}`}>
                      {game.title}
                    </h2>
                    <p className={`text-xs sm:text-sm font-medium line-clamp-2 ${mutedTextClass}`}>
                      {game.description}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        ) : viewMode === 'tiles' ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {visibleGames.map((game, idx) => {
              const isSelected = selectedGameId === game.id;
              const selectedRingClass = isSelected
                ? isCutePink
                  ? 'ring-4 ring-[#F27D9D] dark:ring-[#F9A8D4] -translate-y-1'
                  : isWaterColorBlue
                    ? 'ring-4 ring-[#4994E5] dark:ring-[#7ABAF2] -translate-y-1'
                    : isWindowPixels
                      ? 'ring-4 ring-[#F69B24] dark:ring-[#F5C758] -translate-y-1'
                      : 'ring-4 ring-[#FF6B35] dark:ring-[#38BDF8] -translate-y-1'
                : '';

              return (
                <div
                  key={game.id}
                  role="button"
                  tabIndex={0}
                  aria-pressed={isSelected}
                  onMouseEnter={() => launcherSound.playCardHover()}
                  onClick={() => handleSelectGameCard(game.id)}
                  onKeyDown={e => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      handleSelectGameCard(game.id);
                    }
                  }}
                  style={{ animationDelay: `${idx * 65}ms` }}
                  className={`group ui-sprite-wood-panel text-left px-4 pt-5 pb-7 hover:-translate-y-1 transition-all duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] cursor-pointer flex items-stretch animate-launcher-card-in focus-visible:outline-none focus-visible:ring-2 ${focusRingClass} ${selectedRingClass}`}
                >
                  <div className="flex-1 flex flex-col sm:flex-row items-stretch gap-3 min-w-0">
                    <div className="ui-sprite-card-ribbon sm:w-44 shrink-0 overflow-hidden min-h-[115px]">
                      {renderLauncherCardCover(game)}
                    </div>

                    <div className="ui-sprite-card flex-1 p-4 flex flex-col justify-between gap-3 min-w-0">
                      <div>
                        <div
                          className={`text-xs font-extrabold tracking-wide ${
                            isCutePink
                              ? 'text-[#D65079] dark:text-[#F9A8D4]'
                              : isWaterColorBlue
                                ? 'text-[#2D66B5] dark:text-[#7ABAF2]'
                                : isWindowPixels
                                  ? 'text-[#0E8FA3] dark:text-[#F5C758]'
                                  : 'text-[#FF6B35] dark:text-[#FF8A50]'
                          }`}
                        >
                          {game.category} · {game.sourceLabel || game.playersLabel}
                        </div>
                        <h2 className={`ui-sheet-font font-bold text-base sm:text-lg truncate mt-0.5 ${primaryTextClass}`}>
                          {game.title}
                        </h2>
                        <p className={`text-xs font-medium mt-1 line-clamp-2 ${mutedTextClass}`}>
                          {game.description}
                        </p>
                      </div>

                      <div className="flex items-center justify-between gap-2">
                        <img
                          src={sprites.pillStars5}
                          alt=""
                          aria-hidden="true"
                          draggable={false}
                          referrerPolicy="no-referrer"
                          className="ui-sprite-accent h-4 w-auto object-contain"
                        />
                        <div className="inline-flex items-center gap-1.5">
                          {game.customMeta && (
                            <button
                              type="button"
                              onClick={e => {
                                e.stopPropagation();
                                launcherSound.playTap();
                                onEditCustomGame(game.customMeta!);
                              }}
                              aria-label={`Edit ${game.title}`}
                              title="Edit or export game"
                              className="inline-flex items-center justify-center w-8 h-8 rounded-lg ui-sprite-btn-wood cursor-pointer"
                            >
                              <Pencil className="w-3.5 h-3.5" />
                            </button>
                          )}
                          {!isProtectedPortalGame(game.id) && (
                            <button
                              type="button"
                              onClick={e => handleRequestDeleteGame(game, e)}
                              aria-label={`Delete ${game.title}`}
                              title={`Delete ${game.title}`}
                              className="inline-flex items-center justify-center w-8 h-8 rounded-lg ui-sprite-btn-wood hover:bg-rose-600 hover:text-white text-rose-600 dark:text-rose-400 cursor-pointer transition-colors"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={e => handleLaunchGameCard(game.id, e)}
                            aria-label={`Play ${game.title}`}
                            className="inline-flex items-center gap-1.5 px-5 py-1.5 ui-sprite-btn-gold ui-sheet-font font-extrabold text-xs cursor-pointer active:scale-95 transition-transform"
                          >
                            <Play className="w-3.5 h-3.5 fill-current" />
                            <span>PLAY</span>
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="ui-sprite-wood-panel px-4 pt-5 pb-7 animate-launcher-card-in">
            <div className="ui-sprite-card overflow-x-auto p-1">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr
                    className={`border-b-2 text-xs font-extrabold tracking-wide ${
                      isCutePink
                        ? 'border-[#E4B6C9] dark:border-[#9E637F]/50 text-[#4A313D] dark:text-[#FFF2F7]'
                        : isWaterColorBlue
                          ? 'border-[#A7CEF4] dark:border-[#4B86C8]/50 text-[#1B3554] dark:text-[#EEF6FF]'
                          : isWindowPixels
                            ? 'border-[#3A2C26]/25 dark:border-[#9694F0]/35 text-[#3A2C26] dark:text-[#F4F2FF]'
                            : 'border-[#1C1C1C]/20 dark:border-[#CBD5E1]/25 text-[#1C1C1C] dark:text-[#F1F5F9]'
                    }`}
                  >
                    <th className="py-3 px-4">Game</th>
                    <th className="py-3 px-4 hidden sm:table-cell">Category</th>
                    <th className="py-3 px-4 hidden md:table-cell">Players</th>
                    <th className="py-3 px-4 text-right">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {visibleGames.map(game => {
                    const isSelected = selectedGameId === game.id;
                    const selectedRowClass = isSelected
                      ? isCutePink
                        ? 'bg-[#FCE5ED] dark:bg-[#4A2D44]/85 ring-2 ring-inset ring-[#F27D9D] dark:ring-[#F9A8D4]'
                        : isWaterColorBlue
                          ? 'bg-[#DCEEFF] dark:bg-[#1E3B63]/85 ring-2 ring-inset ring-[#4994E5] dark:ring-[#7ABAF2]'
                          : isWindowPixels
                            ? 'bg-[#F5E7C4] dark:bg-[#3A3E73] ring-2 ring-inset ring-[#F69B24] dark:ring-[#F5C758]'
                            : 'bg-[#E0F2FE] dark:bg-[#1E3A5F] ring-2 ring-inset ring-[#FF6B35] dark:ring-[#38BDF8]'
                      : isCutePink
                        ? 'hover:bg-[#FCE5ED]/75 dark:hover:bg-[#3A2335]/70'
                        : isWaterColorBlue
                          ? 'hover:bg-[#EBF5FE]/85 dark:hover:bg-[#1E3B63]/60'
                          : isWindowPixels
                            ? 'hover:bg-[#FAF3E3] dark:hover:bg-[#343866]'
                            : 'hover:bg-[#F0F9FF] dark:hover:bg-[#334155]/60';

                    return (
                      <tr
                        key={game.id}
                        aria-selected={isSelected}
                        onMouseEnter={() => launcherSound.playCardHover()}
                        onClick={() => handleSelectGameCard(game.id)}
                        className={`border-b last:border-b-0 cursor-pointer transition-colors ${
                          isCutePink
                            ? 'border-[#F0C6D6]/70 dark:border-[#7F4D66]/40'
                            : isWaterColorBlue
                              ? 'border-[#CFE5FA]/80 dark:border-[#3D6CA8]/40'
                              : isWindowPixels
                                ? 'border-[#3A2C26]/15 dark:border-[#7E7CE0]/30'
                                : 'border-[#1C1C1C]/15 dark:border-[#CBD5E1]/15'
                        } ${selectedRowClass}`}
                      >
                        <td className="py-3 px-4">
                          <div className="flex items-center gap-3">
                            <div
                              className={`w-16 h-10 overflow-hidden shrink-0 ${
                                isCutePink
                                  ? 'rounded-xl bg-[#FFFDFE] dark:bg-[#281825] border-2 border-[#E4B6C9] dark:border-[#9E637F]'
                                  : isWaterColorBlue
                                    ? 'rounded-xl bg-[#FCFEFF] dark:bg-[#182C48] border-2 border-[#7EB6ED] dark:border-[#4B86C8]'
                                    : isWindowPixels
                                      ? 'rounded-md bg-[#FAF3E3] dark:bg-[#222444] border-2 border-[#3A2C26] dark:border-[#9694F0]'
                                      : 'rounded-xl bg-white dark:bg-[#1E293B] border-2 border-[#1C1C1C] dark:border-[#CBD5E1]'
                              }`}
                            >
                              {renderLauncherCardCover(game, true)}
                            </div>
                            <div className="min-w-0">
                              <div className={`ui-sheet-font font-bold text-sm sm:text-base truncate ${primaryTextClass}`}>
                                {game.title}
                              </div>
                              <div className={`text-xs font-medium truncate ${mutedTextClass}`}>
                                {game.sourceLabel ? `${game.subtitle} · ${game.sourceLabel}` : game.subtitle}
                              </div>
                            </div>
                          </div>
                        </td>
                        <td className={`py-3 px-4 text-xs font-bold hidden sm:table-cell whitespace-nowrap ${mutedTextClass}`}>
                          {game.category}
                        </td>
                        <td className={`py-3 px-4 text-xs font-bold hidden md:table-cell whitespace-nowrap tabular-nums ${mutedTextClass}`}>
                          {game.playersLabel}
                        </td>
                        <td className="py-3 px-4 text-right">
                          <div className="inline-flex items-center gap-1.5 justify-end">
                            {game.customMeta && (
                              <button
                                type="button"
                                onClick={e => {
                                  e.stopPropagation();
                                  launcherSound.playTap();
                                  onEditCustomGame(game.customMeta!);
                                }}
                                aria-label={`Edit ${game.title}`}
                                title="Edit or export game"
                                className="inline-flex items-center justify-center w-8 h-8 rounded-lg ui-sprite-btn-wood cursor-pointer"
                              >
                                <Pencil className="w-3.5 h-3.5" />
                              </button>
                            )}
                            {!isProtectedPortalGame(game.id) && (
                              <button
                                type="button"
                                onClick={e => handleRequestDeleteGame(game, e)}
                                aria-label={`Delete ${game.title}`}
                                title={`Delete ${game.title}`}
                                className="inline-flex items-center justify-center w-8 h-8 rounded-lg ui-sprite-btn-wood hover:bg-rose-600 hover:text-white text-rose-600 dark:text-rose-400 cursor-pointer transition-colors"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={e => handleLaunchGameCard(game.id, e)}
                              aria-label={`Launch ${game.title}`}
                              className="inline-flex items-center gap-1.5 px-4 py-1.5 ui-sprite-btn-gold ui-sheet-font font-extrabold text-xs cursor-pointer active:scale-95 transition-transform"
                            >
                              <Play className="w-3.5 h-3.5 fill-current" />
                              <span>LAUNCH</span>
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </main>

      {/* Delete Game Confirmation Dialog */}
      {pendingDeleteGame && !isProtectedPortalGame(pendingDeleteGame.id) && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="delete-game-dialog-title"
          onClick={() => {
            if (!isDeletingGame) {
              setPendingDeleteGame(null);
              setDeleteError(null);
            }
          }}
          className={`fixed inset-0 z-50 flex items-center justify-center p-4 backdrop-blur-sm animate-dialog-backdrop ${
            isCutePink
              ? 'bg-[#2A1422]/65'
              : isWaterColorBlue
                ? 'bg-[#0E1E36]/65'
                : isWindowPixels
                  ? 'bg-[#141633]/72'
                  : 'bg-slate-950/65'
          }`}
        >
          <div
            onClick={e => e.stopPropagation()}
            className="relative ui-sprite-wood-panel w-full max-w-md px-5 pt-10 pb-6 animate-launcher-card-in"
          >
            <div className="absolute -top-6 left-1/2 -translate-x-1/2 z-30 inline-flex items-center justify-center min-w-[230px] h-12 px-10 pointer-events-none">
              <img
                src={sprites.ribbonRedWide}
                alt=""
                aria-hidden="true"
                draggable={false}
                referrerPolicy="no-referrer"
                className="ui-sprite-accent absolute inset-0 w-full h-full object-fill drop-shadow-[0_4px_8px_rgba(15,23,42,0.3)]"
              />
              <span
                id="delete-game-dialog-title"
                className="relative z-10 ui-sheet-font ui-sheet-text-light font-bold text-sm -translate-y-0.5 whitespace-nowrap"
              >
                DELETE GAME
              </span>
            </div>

            <div className="ui-sprite-card p-5 space-y-4">
              <div className="flex items-center gap-3.5">
                <div className="w-20 h-12 rounded-xl overflow-hidden shrink-0 border border-black/15 dark:border-white/15">
                  {renderLauncherCardCover(pendingDeleteGame, true)}
                </div>
                <div className="min-w-0">
                  <div className={`ui-sheet-font font-bold text-base truncate ${primaryTextClass}`}>
                    {pendingDeleteGame.title}
                  </div>
                  <div className={`text-xs font-bold truncate ${mutedTextClass}`}>
                    {pendingDeleteGame.category} ·{' '}
                    {pendingDeleteGame.sourceLabel || pendingDeleteGame.playersLabel}
                  </div>
                </div>
              </div>

              <p className={`text-xs sm:text-sm font-medium leading-relaxed ${mutedTextClass}`}>
                {pendingDeleteGame.customMeta
                  ? 'Are you sure you want to permanently delete this game and its saved progress from your Game Launcher?'
                  : 'Are you sure you want to remove this game from your Game Launcher library?'}
              </p>

              {deleteError && (
                <p className="text-xs font-bold text-rose-600 dark:text-rose-400">
                  {deleteError}
                </p>
              )}

              <div className="flex items-center justify-end gap-2.5 pt-1">
                <button
                  type="button"
                  disabled={isDeletingGame}
                  onClick={() => {
                    launcherSound.playTap();
                    setPendingDeleteGame(null);
                    setDeleteError(null);
                  }}
                  className="min-h-[40px] px-4 py-2 rounded-xl ui-sprite-btn-wood ui-sheet-font font-bold text-xs sm:text-sm cursor-pointer disabled:opacity-50"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  disabled={isDeletingGame}
                  onClick={() => void handleConfirmDeleteGame()}
                  className={`inline-flex items-center gap-1.5 min-h-[40px] px-4 py-2 rounded-xl ui-sheet-font font-extrabold text-xs sm:text-sm text-white cursor-pointer disabled:opacity-60 transition-colors ${
                    isWindowPixels
                      ? 'bg-[#D63626] hover:bg-[#B91C1C] border-2 border-[#3A2C26] dark:border-[#9694F0] shadow-[2px_2px_0_#3A2C26]'
                      : 'bg-rose-600 hover:bg-rose-700 border border-rose-300/50 border-b-[3px] border-b-rose-900/70'
                  }`}
                >
                  <Trash2 className="w-4 h-4 shrink-0" />
                  <span>{isDeletingGame ? 'Deleting...' : 'Delete Game'}</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
