import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Play,
  ArrowLeft,
  FolderOpen,
  User,
  Users,
  Flag,
  Check,
  Shuffle,
  Layers,
  Search,
  X,
  ArrowUpDown,
  ArrowUp,
  ArrowDown,
  LayoutGrid,
  LayoutList,
  LogOut,
  TableProperties,
  Sun,
  Moon,
  Globe,
  Settings as SettingsIcon,
} from 'lucide-react';
import {
  GameItem,
  GameSettings,
  TwoPlayerVocabMode,
  VocabFolder,
} from '../types';
import { sound } from '../utils/audio';
import { triggerBackdropBurst, triggerThemeTransition } from './DynamicBackdrop';
import { MascotLogo } from './MascotLogo';
import { GameTitleLogo } from './GameTitleLogo';
import { FullscreenButton } from './FullscreenButton';
import { FolderIconGraphic } from './FolderIconGraphic';

export type TitleMenuStep = 'home' | 'mode_select' | 'single_folder' | 'two_folder';
type FolderViewMode = 'large_icons' | 'tiles' | 'details';
type FolderSortBy = 'default' | 'name' | 'items' | 'updated' | 'created';
type FolderSortDir = 'asc' | 'desc';

const FOLDER_PREFS_STORAGE_KEY = 'wordfun_folder_browser_prefs';

function loadFolderBrowserPrefs(): {
  viewMode: FolderViewMode;
  sortBy: FolderSortBy;
  sortDir: FolderSortDir;
} {
  try {
    const raw = localStorage.getItem(FOLDER_PREFS_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      const viewMode: FolderViewMode =
        parsed?.viewMode === 'details' || parsed?.viewMode === 'tiles' || parsed?.viewMode === 'large_icons'
          ? parsed.viewMode
          : 'large_icons';
      const sortBy: FolderSortBy =
        parsed?.sortBy === 'name' ||
        parsed?.sortBy === 'items' ||
        parsed?.sortBy === 'updated' ||
        parsed?.sortBy === 'created' ||
        parsed?.sortBy === 'default'
          ? parsed.sortBy
          : 'default';
      const sortDir: FolderSortDir = parsed?.sortDir === 'desc' ? 'desc' : 'asc';
      return { viewMode, sortBy, sortDir };
    }
  } catch {
    // Ignore storage read errors
  }
  return { viewMode: 'large_icons', sortBy: 'default', sortDir: 'asc' };
}

function formatShortDate(iso: string): string {
  const ts = Date.parse(iso);
  if (!Number.isFinite(ts)) return '—';
  return new Date(ts).toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

interface TitleScreenProps {
  onStartGame: () => void;
  onOpenSettings: () => void;
  onOpenGameSettings: () => void;
  onOpenAbout?: () => void;
  onBackToGameBrowser?: () => void;
  menuStep: TitleMenuStep;
  onChangeMenuStep: (step: TitleMenuStep) => void;
  settings: GameSettings;
  onUpdateSettings: (newSettings: GameSettings) => void;
  folders: VocabFolder[];
  items: GameItem[];
}

export const TitleScreen: React.FC<TitleScreenProps> = ({
  onStartGame,
  onOpenSettings,
  onOpenGameSettings,
  onBackToGameBrowser,
  menuStep,
  onChangeMenuStep,
  settings,
  onUpdateSettings,
  folders,
  items,
}) => {
  const mascotGreetingLangRef = useRef<'en' | 'zh'>('en');
  const [initialPrefs] = useState(() => loadFolderBrowserPrefs());
  const [folderSearch, setFolderSearch] = useState('');
  const [folderViewMode, setFolderViewMode] = useState<FolderViewMode>(initialPrefs.viewMode);
  const [folderSortBy, setFolderSortBy] = useState<FolderSortBy>(initialPrefs.sortBy);
  const [folderSortDir, setFolderSortDir] = useState<FolderSortDir>(initialPrefs.sortDir);
  const [lastFolderTwoPlayers, setLastFolderTwoPlayers] = useState(
    () => menuStep === 'two_folder'
  );

  const isFolderModalOpen =
    menuStep === 'single_folder' || menuStep === 'two_folder';

  useEffect(() => {
    if (menuStep === 'two_folder') {
      setLastFolderTwoPlayers(true);
    } else if (menuStep === 'single_folder') {
      setLastFolderTwoPlayers(false);
    }
  }, [menuStep]);

  const navigateMenuStep = (nextStep: TitleMenuStep, _direction?: 'forward' | 'back') => {
    onChangeMenuStep(nextStep);
  };

  useEffect(() => {
    try {
      localStorage.setItem(
        FOLDER_PREFS_STORAGE_KEY,
        JSON.stringify({
          viewMode: folderViewMode,
          sortBy: folderSortBy,
          sortDir: folderSortDir,
        })
      );
    } catch {
      // Ignore storage write errors
    }
  }, [folderViewMode, folderSortBy, folderSortDir]);

  useEffect(() => {
    sound.preloadMascotVoice('en').catch(() => {});
    sound.preloadMascotVoice('zh').catch(() => {});
  }, []);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const targetTag = (e.target as HTMLElement | null)?.tagName;
      if (targetTag === 'INPUT' || targetTag === 'TEXTAREA' || targetTag === 'SELECT') {
        return;
      }
      if (e.code === 'Escape') {
        if (menuStep === 'single_folder' || menuStep === 'two_folder') {
          navigateMenuStep('mode_select', 'back');
        } else if (menuStep === 'mode_select') {
          navigateMenuStep('home', 'back');
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [menuStep, onChangeMenuStep]);

  const folderMeta = useMemo(() => {
    const map = new Map<string, { count: number; previewUrl?: string }>();
    for (const f of folders) {
      map.set(f.id, { count: 0 });
    }
    for (const it of items) {
      const entry = map.get(it.folderId) || { count: 0 };
      entry.count += 1;
      if (!entry.previewUrl && it.imageUrl) {
        entry.previewUrl = it.imageUrl;
      }
      map.set(it.folderId, entry);
    }
    return map;
  }, [folders, items]);

  const visibleFolders = useMemo(() => {
    const q = folderSearch.trim().toLowerCase();
    const filtered = q
      ? folders.filter(f => {
          const hay = `${f.name} ${f.description || ''}`.toLowerCase();
          return hay.includes(q);
        })
      : [...folders];

    if (folderSortBy === 'default') {
      return folderSortDir === 'desc' ? [...filtered].reverse() : filtered;
    }

    const dirMultiplier = folderSortDir === 'asc' ? 1 : -1;
    return [...filtered].sort((a, b) => {
      if (folderSortBy === 'name') {
        return a.name.localeCompare(b.name, undefined, { sensitivity: 'base' }) * dirMultiplier;
      }
      if (folderSortBy === 'items') {
        const countA = folderMeta.get(a.id)?.count ?? 0;
        const countB = folderMeta.get(b.id)?.count ?? 0;
        if (countA !== countB) return (countA - countB) * dirMultiplier;
        return a.name.localeCompare(b.name, undefined, { sensitivity: 'base' });
      }
      if (folderSortBy === 'updated') {
        const tsA = Date.parse(a.updatedAt) || 0;
        const tsB = Date.parse(b.updatedAt) || 0;
        if (tsA !== tsB) return (tsA - tsB) * dirMultiplier;
        return a.name.localeCompare(b.name, undefined, { sensitivity: 'base' });
      }
      if (folderSortBy === 'created') {
        const tsA = Date.parse(a.createdAt) || 0;
        const tsB = Date.parse(b.createdAt) || 0;
        if (tsA !== tsB) return (tsA - tsB) * dirMultiplier;
        return a.name.localeCompare(b.name, undefined, { sensitivity: 'base' });
      }
      return 0;
    });
  }, [folders, folderSearch, folderSortBy, folderSortDir, folderMeta]);

  const handleSortFieldChange = (nextSort: FolderSortBy) => {
    sound.playClick();
    if (nextSort === folderSortBy) {
      setFolderSortDir(prev => (prev === 'asc' ? 'desc' : 'asc'));
      return;
    }
    setFolderSortBy(nextSort);
    if (nextSort === 'items' || nextSort === 'updated' || nextSort === 'created') {
      setFolderSortDir('desc');
    } else {
      setFolderSortDir('asc');
    }
  };

  const activeFolder =
    folders.find(f => f.id === settings.selectedFolderId) || folders[0];
  const activeFolderItemCount = activeFolder
    ? (folderMeta.get(activeFolder.id)?.count ?? 0)
    : 0;

  const triggerSmallBurst = (e: React.MouseEvent<HTMLElement>, color: string, count = 8) => {
    const rect = e.currentTarget.getBoundingClientRect();
    triggerBackdropBurst(rect.left + rect.width / 2, rect.top + rect.height / 2, color, count);
  };

  const handleMascotClick = () => {
    sound.unlock();
    const lang = mascotGreetingLangRef.current;
    mascotGreetingLangRef.current = lang === 'en' ? 'zh' : 'en';
    sound.playMascotVoice(lang);
  };

  const handleSelectFolder = (folderId: string, e: React.MouseEvent<HTMLButtonElement>) => {
    sound.unlock();
    sound.playClick();
    triggerSmallBurst(e, '#38BDF8', 8);
    onUpdateSettings({
      ...settings,
      selectedFolderId: folderId,
    });
  };

  const handleSelectVocabMode = (vocabMode: TwoPlayerVocabMode, e: React.MouseEvent<HTMLButtonElement>) => {
    sound.unlock();
    sound.playClick();
    triggerSmallBurst(e, '#10B981', 8);
    onUpdateSettings({
      ...settings,
      twoPlayerConfig: { ...settings.twoPlayerConfig, vocabMode },
    });
  };

  const updateTargetScore = (nextScore: number) => {
    const clamped = Math.max(1, Math.min(30, Math.round(nextScore) || 1));
    onUpdateSettings({
      ...settings,
      twoPlayerConfig: { ...settings.twoPlayerConfig, targetScore: clamped },
    });
  };

  const handleSelectTheme = (nextTheme: 'light' | 'dark', e: React.MouseEvent<HTMLButtonElement>) => {
    sound.unlock();
    sound.playClick();
    if (settings.connectDotsTheme === nextTheme) return;
    const rect = e.currentTarget.getBoundingClientRect();
    triggerThemeTransition(nextTheme, rect.left + rect.width / 2, rect.top + rect.height / 2, false);
    onUpdateSettings({ ...settings, connectDotsTheme: nextTheme });
  };

  const renderFolderPanel = (isTwoPlayers: boolean, isOpen: boolean) => (
    <div
      className={`w-full max-w-4xl lg:max-w-5xl max-h-[90dvh] my-auto shrink-0 rounded-[2rem] shadow-2xl border-2 flex flex-col overflow-hidden transition-all duration-300 ease-in-out ${
        isOpen
          ? 'opacity-100 scale-100 translate-y-0'
          : 'opacity-0 scale-95 translate-y-3'
      } ${
        isTwoPlayers
          ? 'bg-white/98 dark:bg-slate-900/98 border-orange-200 dark:border-orange-400/55'
          : 'bg-white/98 dark:bg-slate-900/98 border-sky-200 dark:border-cyan-400/55'
      }`}
    >
      {/* Top Modal Header */}
      <div
        className={`px-5 sm:px-7 py-4 sm:py-5 border-b flex flex-wrap items-center justify-between gap-3 ${
          isTwoPlayers
            ? 'bg-gradient-to-r from-orange-50 via-amber-50/70 to-rose-50 dark:from-slate-900 dark:via-orange-950/45 dark:to-rose-950/40 border-orange-100 dark:border-orange-500/30'
            : 'bg-gradient-to-r from-sky-50 via-cyan-50/70 to-indigo-50 dark:from-slate-900 dark:via-sky-950/55 dark:to-indigo-950/55 border-sky-100 dark:border-cyan-500/30'
        }`}
      >
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={() => {
              sound.playClick();
              navigateMenuStep('mode_select', 'back');
            }}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl font-bold text-sm border shadow-xs transition-colors cursor-pointer whitespace-nowrap shrink-0 bg-white dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-100 border-slate-200 dark:border-slate-700"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back</span>
          </button>

          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span
                className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-lg text-xs font-extrabold whitespace-nowrap ${
                  isTwoPlayers
                    ? 'bg-orange-500 text-white'
                    : 'bg-sky-600 dark:bg-cyan-500 text-white dark:text-slate-950'
                }`}
              >
                {isTwoPlayers ? <Users className="w-3.5 h-3.5" /> : <User className="w-3.5 h-3.5" />}
                <span>{isTwoPlayers ? 'Two Players' : 'Single Player'}</span>
              </span>
              <h2 className="font-display font-bold text-lg sm:text-2xl truncate text-slate-900 dark:text-slate-50">
                Select a Folder
              </h2>
            </div>
            <p className="text-xs sm:text-sm truncate mt-0.5 text-slate-600 dark:text-slate-300">
              Pick a vocabulary folder to start {isTwoPlayers ? 'your Tug of War match' : 'playing'}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => {
              sound.playClick();
              onOpenSettings();
            }}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-2xl border text-xs sm:text-sm font-bold shadow-xs transition-colors cursor-pointer whitespace-nowrap bg-white dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-100 border-slate-200 dark:border-slate-700"
          >
            <FolderOpen className="w-4 h-4 text-sky-600 dark:text-cyan-400" />
            <span>Manage Folders</span>
          </button>
          <FullscreenButton variant="panel" />
        </div>
      </div>

      {/* Spacious Scrollable Body */}
      <div className="p-5 sm:p-7 overflow-y-auto flex-1 space-y-4 bg-white dark:bg-slate-900">
        {/* Folder Explorer Toolbar: Header + Search + Sort + View Mode Switcher */}
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between px-0.5 gap-2">
            <span className="text-xs sm:text-sm font-extrabold uppercase tracking-wider flex items-center gap-2 text-slate-700 dark:text-slate-200">
              <FolderOpen
                className={`w-4 h-4 ${
                  isTwoPlayers
                    ? 'text-orange-500 dark:text-orange-400'
                    : 'text-sky-600 dark:text-cyan-400'
                }`}
              />
              <span>
                Folders ({visibleFolders.length}
                {folderSearch.trim() ? ` of ${folders.length}` : ''})
              </span>
            </span>
            {activeFolder && (
              <span className="text-xs sm:text-sm font-semibold truncate text-slate-500 dark:text-slate-400">
                Selected:{' '}
                <strong className="text-slate-900 dark:text-slate-50">
                  {activeFolder.name}
                </strong>
              </span>
            )}
          </div>

          {/* Search, Sort & View Bar */}
          <div className="flex flex-col lg:flex-row items-stretch lg:items-center gap-2.5 p-2.5 rounded-2xl border bg-slate-50/90 dark:bg-slate-800/75 border-slate-200/90 dark:border-slate-700">
            {/* Search Input */}
            <div className="relative flex-1 min-w-0">
              <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400 dark:text-slate-400" />
              <input
                type="text"
                value={folderSearch}
                onChange={e => setFolderSearch(e.target.value)}
                onKeyDown={e => {
                  if (e.key === 'Escape' && folderSearch) {
                    e.stopPropagation();
                    setFolderSearch('');
                  }
                }}
                placeholder="Search folders by name or topic..."
                aria-label="Search folders"
                className="w-full pl-9 pr-9 py-2 rounded-xl border text-sm font-semibold focus:outline-none focus:ring-2 bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:ring-sky-400/50 dark:focus:ring-cyan-400/50 focus:border-sky-400 dark:focus:border-cyan-400"
              />
              {folderSearch && (
                <button
                  type="button"
                  onClick={() => {
                    sound.playClick();
                    setFolderSearch('');
                  }}
                  aria-label="Clear search"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 w-6 h-6 rounded-lg flex items-center justify-center transition-colors cursor-pointer text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            {/* Sort + View Controls */}
            <div className="flex flex-wrap items-center justify-between sm:justify-end gap-2 shrink-0">
              {/* Sort Selector + Direction Button */}
              <div className="flex items-center gap-1 border rounded-xl p-1 bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700">
                <span
                  className="pl-2 flex items-center text-slate-400 dark:text-slate-400"
                  title="Sort folders"
                >
                  <ArrowUpDown className="w-3.5 h-3.5" />
                </span>
                <select
                  value={folderSortBy}
                  onChange={e => handleSortFieldChange(e.target.value as FolderSortBy)}
                  aria-label="Sort folders by"
                  className="bg-transparent text-xs sm:text-sm font-bold pr-2 py-1 focus:outline-none cursor-pointer text-slate-700 dark:text-slate-100"
                >
                  <option value="default" className="bg-white dark:bg-slate-900">Default Order</option>
                  <option value="name" className="bg-white dark:bg-slate-900">Name</option>
                  <option value="items" className="bg-white dark:bg-slate-900">Item Count</option>
                  <option value="updated" className="bg-white dark:bg-slate-900">Date Updated</option>
                  <option value="created" className="bg-white dark:bg-slate-900">Date Created</option>
                </select>
                <button
                  type="button"
                  onClick={() => {
                    sound.playClick();
                    setFolderSortDir(prev => (prev === 'asc' ? 'desc' : 'asc'));
                  }}
                  title={folderSortDir === 'asc' ? 'Ascending order (click to flip)' : 'Descending order (click to flip)'}
                  aria-label={folderSortDir === 'asc' ? 'Ascending order' : 'Descending order'}
                  className="inline-flex items-center gap-1 px-2 py-1 rounded-lg text-xs font-extrabold transition-colors cursor-pointer bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200"
                >
                  {folderSortDir === 'asc' ? (
                    <ArrowUp className="w-3.5 h-3.5" />
                  ) : (
                    <ArrowDown className="w-3.5 h-3.5" />
                  )}
                  <span className="hidden sm:inline">{folderSortDir === 'asc' ? 'Asc' : 'Desc'}</span>
                </button>
              </div>

              {/* View Mode Switcher: Large Icons | Tiles | Details */}
              <div
                role="group"
                aria-label="Folder view mode"
                className="flex items-center gap-1 border rounded-xl p-1 bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700"
              >
                <button
                  type="button"
                  onClick={() => {
                    sound.playClick();
                    setFolderViewMode('large_icons');
                  }}
                  title="Large Icons view"
                  aria-pressed={folderViewMode === 'large_icons'}
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-extrabold transition-colors cursor-pointer ${
                    folderViewMode === 'large_icons'
                      ? isTwoPlayers
                        ? 'bg-orange-500 text-white shadow-xs'
                        : 'bg-sky-600 dark:bg-cyan-500 text-white dark:text-slate-950 shadow-xs'
                      : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                  }`}
                >
                  <LayoutGrid className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Large Icons</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    sound.playClick();
                    setFolderViewMode('tiles');
                  }}
                  title="Tiles view"
                  aria-pressed={folderViewMode === 'tiles'}
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-extrabold transition-colors cursor-pointer ${
                    folderViewMode === 'tiles'
                      ? isTwoPlayers
                        ? 'bg-orange-500 text-white shadow-xs'
                        : 'bg-sky-600 dark:bg-cyan-500 text-white dark:text-slate-950 shadow-xs'
                      : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                  }`}
                >
                  <LayoutList className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Tiles</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    sound.playClick();
                    setFolderViewMode('details');
                  }}
                  title="Details view"
                  aria-pressed={folderViewMode === 'details'}
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-extrabold transition-colors cursor-pointer ${
                    folderViewMode === 'details'
                      ? isTwoPlayers
                        ? 'bg-orange-500 text-white shadow-xs'
                        : 'bg-sky-600 dark:bg-cyan-500 text-white dark:text-slate-950 shadow-xs'
                      : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                  }`}
                >
                  <TableProperties className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Details</span>
                </button>
              </div>
            </div>
          </div>

          {/* Folder List / Grid Viewport */}
          {visibleFolders.length === 0 ? (
            <div className="py-10 px-4 rounded-2xl border-2 border-dashed text-center space-y-2.5 border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-800/40">
              <div className="text-base font-display font-bold text-slate-800 dark:text-slate-100">
                No folders match &ldquo;{folderSearch.trim()}&rdquo;
              </div>
              <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
                Try another search word or clear the filter to view all folders.
              </p>
              <button
                type="button"
                onClick={() => {
                  sound.playClick();
                  setFolderSearch('');
                }}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs sm:text-sm font-bold shadow-xs cursor-pointer bg-sky-600 dark:bg-cyan-500 hover:bg-sky-500 dark:hover:bg-cyan-400 text-white dark:text-slate-950"
              >
                <X className="w-3.5 h-3.5" />
                <span>Clear Search</span>
              </button>
            </div>
          ) : folderViewMode === 'large_icons' ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3.5 sm:gap-4 max-h-[43dvh] overflow-y-auto p-1 pr-1.5">
              {visibleFolders.map(folder => {
                const meta = folderMeta.get(folder.id) || { count: 0 };
                const isSelected = activeFolder?.id === folder.id;
                return (
                  <button
                    key={folder.id}
                    type="button"
                    onClick={e => handleSelectFolder(folder.id, e)}
                    onDoubleClick={e => {
                      if (meta.count > 0) {
                        handleSelectFolder(folder.id, e);
                        onStartGame();
                      }
                    }}
                    title={folder.description || folder.name}
                      className={`group relative px-3.5 pt-4 pb-3.5 rounded-2xl text-center transition-all duration-150 cursor-pointer flex flex-col items-center justify-between gap-2.5 border-2 ${
                      isSelected
                        ? isTwoPlayers
                          ? 'bg-orange-50/90 dark:bg-orange-950/55 border-orange-500 dark:border-orange-400 ring-2 ring-orange-200 dark:ring-orange-400/30 shadow-md -translate-y-0.5'
                          : 'bg-sky-50/90 dark:bg-sky-950/60 border-sky-500 dark:border-cyan-400 ring-2 ring-sky-200 dark:ring-cyan-400/30 shadow-md -translate-y-0.5'
                        : 'bg-white dark:bg-slate-800/75 border-slate-200/90 dark:border-slate-700 hover:border-sky-300 dark:hover:border-cyan-400/60 hover:bg-slate-50/80 dark:hover:bg-slate-800 hover:-translate-y-0.5 hover:shadow-sm'
                    }`}
                  >
                    {/* Selection badge corner */}
                    <div
                      className={`absolute top-2.5 right-2.5 w-6 h-6 rounded-full flex items-center justify-center transition-all ${
                        isSelected
                          ? isTwoPlayers
                            ? 'bg-orange-500 text-white shadow-xs scale-105'
                            : 'bg-sky-600 dark:bg-cyan-500 text-white dark:text-slate-950 shadow-xs scale-105'
                          : 'border-2 border-slate-200 dark:border-slate-600 bg-white/90 dark:bg-slate-900 text-transparent group-hover:border-slate-300 dark:group-hover:border-slate-500'
                      }`}
                    >
                      <Check className="w-3.5 h-3.5 stroke-[3]" />
                    </div>

                    {/* Large Layered Physical Folder Graphic */}
                    <div className="pt-1">
                      <FolderIconGraphic
                        folderId={folder.id}
                        size="lg"
                        previewUrl={meta.previewUrl}
                        itemCount={meta.count}
                        isSelected={isSelected}
                        showCountStamp
                      />
                    </div>

                    <div className="w-full space-y-1 min-w-0">
                      <div className="font-display font-bold text-sm sm:text-base leading-tight line-clamp-2 text-slate-900 dark:text-slate-50">
                        {folder.name}
                      </div>
                      <div className="flex items-center justify-center gap-1.5 text-[11px] sm:text-xs font-bold">
                        <span
                          className={`tabular-nums ${
                            meta.count > 0
                              ? 'text-slate-600 dark:text-slate-300'
                              : 'text-amber-600 dark:text-amber-400'
                          }`}
                        >
                          {meta.count} {meta.count === 1 ? 'item' : 'items'}
                        </span>
                        <span className="text-slate-300 dark:text-slate-600">•</span>
                        <span
                          className={
                            isSelected
                              ? isTwoPlayers
                                ? 'text-orange-600 dark:text-orange-300'
                                : 'text-sky-700 dark:text-cyan-300'
                              : meta.count > 0
                                ? 'text-emerald-600 dark:text-emerald-400'
                                : 'text-amber-600 dark:text-amber-400'
                          }
                        >
                          {isSelected ? 'Selected' : meta.count > 0 ? 'Ready' : 'Empty'}
                        </span>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          ) : folderViewMode === 'tiles' ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-3.5 max-h-[43dvh] overflow-y-auto p-1 pr-1.5">
              {visibleFolders.map(folder => {
                const meta = folderMeta.get(folder.id) || { count: 0 };
                const isSelected = activeFolder?.id === folder.id;
                return (
                  <button
                    key={folder.id}
                    type="button"
                    onClick={e => handleSelectFolder(folder.id, e)}
                    onDoubleClick={e => {
                      if (meta.count > 0) {
                        handleSelectFolder(folder.id, e);
                        onStartGame();
                      }
                    }}
                    className={`group relative p-3.5 sm:p-4 rounded-2xl text-left transition-all duration-150 cursor-pointer flex items-center gap-3.5 sm:gap-4 border-2 ${
                      isSelected
                        ? isTwoPlayers
                          ? 'bg-orange-50/85 dark:bg-orange-950/55 border-orange-500 dark:border-orange-400 ring-2 ring-orange-200 dark:ring-orange-400/30 shadow-md -translate-y-0.5'
                          : 'bg-sky-50/85 dark:bg-sky-950/60 border-sky-500 dark:border-cyan-400 ring-2 ring-sky-200 dark:ring-cyan-400/30 shadow-md -translate-y-0.5'
                        : 'bg-white dark:bg-slate-800/80 border-slate-200 dark:border-slate-700 hover:border-sky-300 dark:hover:border-cyan-400/60 hover:bg-slate-50/75 dark:hover:bg-slate-800 hover:-translate-y-0.5 hover:shadow-sm'
                    }`}
                  >
                    <FolderIconGraphic
                      folderId={folder.id}
                      size="md"
                      previewUrl={meta.previewUrl}
                      itemCount={meta.count}
                      isSelected={isSelected}
                    />

                    <div className="flex-1 min-w-0 space-y-1">
                      <div className="flex items-start justify-between gap-2">
                        <div className="font-display font-bold text-base sm:text-lg leading-snug truncate text-slate-900 dark:text-slate-50">
                          {folder.name}
                        </div>
                        <div
                          className={`w-6 h-6 rounded-full flex items-center justify-center shrink-0 transition-all ${
                            isSelected
                              ? isTwoPlayers
                                ? 'bg-orange-500 text-white shadow-xs scale-105'
                                : 'bg-sky-600 dark:bg-cyan-500 text-white dark:text-slate-950 shadow-xs scale-105'
                              : 'border-2 border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-900 text-transparent group-hover:border-slate-300 dark:group-hover:border-slate-500'
                          }`}
                        >
                          <Check className="w-3.5 h-3.5 stroke-[3]" />
                        </div>
                      </div>

                      {folder.description && (
                        <p className="text-xs line-clamp-1 text-slate-500 dark:text-slate-300">
                          {folder.description}
                        </p>
                      )}

                      <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 pt-0.5 text-xs font-bold">
                        <span
                          className={`tabular-nums ${
                            meta.count > 0
                              ? 'text-slate-700 dark:text-slate-200'
                              : 'text-amber-600 dark:text-amber-400'
                          }`}
                        >
                          {meta.count} {meta.count === 1 ? 'item' : 'items'}
                        </span>
                        <span className="text-slate-300 dark:text-slate-600">•</span>
                        <span className="font-semibold text-slate-400 dark:text-slate-400">
                          Updated {formatShortDate(folder.updatedAt)}
                        </span>
                        <span className="text-slate-300 dark:text-slate-600">•</span>
                        <span
                          className={
                            isSelected
                              ? isTwoPlayers
                                ? 'text-orange-600 dark:text-orange-300'
                                : 'text-sky-700 dark:text-cyan-300'
                              : meta.count > 0
                                ? 'text-emerald-600 dark:text-emerald-400'
                                : 'text-amber-600 dark:text-amber-400'
                          }
                        >
                          {isSelected ? 'Selected' : meta.count > 0 ? 'Ready' : 'Empty'}
                        </span>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          ) : (
            /* Details Explorer Table View */
            <div className="rounded-2xl border overflow-hidden border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900/90">
              {/* Clickable Column Headers */}
              <div className="grid grid-cols-12 items-center gap-2 px-3.5 sm:px-4 py-2.5 border-b text-[11px] sm:text-xs font-extrabold uppercase tracking-wider bg-slate-100/90 dark:bg-slate-800/95 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300">
                <button
                  type="button"
                  onClick={() => handleSortFieldChange('name')}
                  className="col-span-6 sm:col-span-5 flex items-center gap-1 text-left cursor-pointer hover:text-slate-900 dark:hover:text-white"
                >
                  <span>Folder Name</span>
                  {folderSortBy === 'name' &&
                    (folderSortDir === 'asc' ? <ArrowUp className="w-3 h-3" /> : <ArrowDown className="w-3 h-3" />)}
                </button>
                <button
                  type="button"
                  onClick={() => handleSortFieldChange('items')}
                  className="col-span-3 sm:col-span-2 flex items-center justify-end sm:justify-start gap-1 cursor-pointer hover:text-slate-900 dark:hover:text-white"
                >
                  <span>Items</span>
                  {folderSortBy === 'items' &&
                    (folderSortDir === 'asc' ? <ArrowUp className="w-3 h-3" /> : <ArrowDown className="w-3 h-3" />)}
                </button>
                <button
                  type="button"
                  onClick={() => handleSortFieldChange('updated')}
                  className="hidden sm:flex sm:col-span-3 items-center gap-1 text-left cursor-pointer hover:text-slate-900 dark:hover:text-white"
                >
                  <span>Date Updated</span>
                  {folderSortBy === 'updated' &&
                    (folderSortDir === 'asc' ? <ArrowUp className="w-3 h-3" /> : <ArrowDown className="w-3 h-3" />)}
                </button>
                <div className="col-span-3 sm:col-span-2 text-right">Status</div>
              </div>

              {/* Scrollable Detail Rows */}
              <div className="max-h-[38dvh] overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800">
                {visibleFolders.map(folder => {
                  const meta = folderMeta.get(folder.id) || { count: 0 };
                  const isSelected = activeFolder?.id === folder.id;
                  return (
                    <button
                      key={folder.id}
                      type="button"
                      onClick={e => handleSelectFolder(folder.id, e)}
                      onDoubleClick={e => {
                        if (meta.count > 0) {
                          handleSelectFolder(folder.id, e);
                          onStartGame();
                        }
                      }}
                      className={`group w-full grid grid-cols-12 items-center gap-2 px-3.5 sm:px-4 py-2.5 text-left transition-colors cursor-pointer ${
                        isSelected
                          ? isTwoPlayers
                            ? 'bg-orange-50/90 dark:bg-orange-950/50'
                            : 'bg-sky-50/90 dark:bg-sky-950/55'
                          : 'hover:bg-slate-50 dark:hover:bg-slate-800/75'
                      }`}
                    >
                      {/* Folder Icon + Name + Description */}
                      <div className="col-span-6 sm:col-span-5 flex items-center gap-3 min-w-0">
                        <FolderIconGraphic
                          folderId={folder.id}
                          size="sm"
                          previewUrl={meta.previewUrl}
                          itemCount={meta.count}
                          isSelected={isSelected}
                        />
                        <div className="min-w-0">
                          <div className="font-display font-bold text-sm sm:text-base truncate text-slate-900 dark:text-slate-50">
                            {folder.name}
                          </div>
                          {folder.description && (
                            <div className="text-[11px] sm:text-xs truncate text-slate-500 dark:text-slate-400">
                              {folder.description}
                            </div>
                          )}
                        </div>
                      </div>

                      {/* Item Count */}
                      <div className="col-span-3 sm:col-span-2 text-right sm:text-left">
                        <span
                          className={`inline-flex items-center px-2 py-0.5 rounded-lg text-xs font-bold tabular-nums ${
                            meta.count > 0
                              ? 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200'
                              : 'bg-amber-50 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300'
                          }`}
                        >
                          {meta.count} {meta.count === 1 ? 'item' : 'items'}
                        </span>
                      </div>

                      {/* Updated Date */}
                      <div className="hidden sm:block sm:col-span-3 text-xs font-semibold truncate text-slate-500 dark:text-slate-400">
                        {formatShortDate(folder.updatedAt)}
                      </div>

                      {/* Status + Check */}
                      <div className="col-span-3 sm:col-span-2 flex items-center justify-end gap-2">
                        <span
                          className={`text-xs font-bold ${
                            isSelected
                              ? isTwoPlayers
                                ? 'text-orange-600 dark:text-orange-300'
                                : 'text-sky-700 dark:text-cyan-300'
                              : meta.count > 0
                                ? 'text-emerald-600 dark:text-emerald-400'
                                : 'text-amber-600 dark:text-amber-400'
                          }`}
                        >
                          {isSelected ? 'Selected' : meta.count > 0 ? 'Ready' : 'Empty'}
                        </span>
                        <span
                          className={`w-5 h-5 rounded-full flex items-center justify-center shrink-0 transition-all ${
                            isSelected
                              ? isTwoPlayers
                                ? 'bg-orange-500 text-white'
                                : 'bg-sky-600 dark:bg-cyan-500 text-white dark:text-slate-950'
                              : 'border-2 border-slate-200 dark:border-slate-600 text-transparent group-hover:border-slate-300'
                          }`}
                        >
                          <Check className="w-3 h-3 stroke-[3]" />
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* Spacious Two-Player Rules (Same/Random + Target Score) */}
        {isTwoPlayers && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 pt-2 border-t border-slate-100 dark:border-slate-800">
            <div className="flex items-center gap-2 border p-2 rounded-2xl bg-slate-50 dark:bg-slate-800/85 border-slate-200 dark:border-slate-700">
              <button
                type="button"
                onClick={e => handleSelectVocabMode('same', e)}
                className={`flex-1 inline-flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl font-bold text-xs sm:text-sm transition-colors cursor-pointer ${
                  settings.twoPlayerConfig.vocabMode === 'same'
                    ? 'bg-sky-500 text-white shadow-sm'
                    : 'text-slate-600 dark:text-slate-300 hover:bg-white dark:hover:bg-slate-700'
                }`}
              >
                <Layers className="w-4 h-4" />
                <span>Same Words</span>
              </button>
              <button
                type="button"
                onClick={e => handleSelectVocabMode('random', e)}
                className={`flex-1 inline-flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl font-bold text-xs sm:text-sm transition-colors cursor-pointer ${
                  settings.twoPlayerConfig.vocabMode === 'random'
                    ? 'bg-violet-500 text-white shadow-sm'
                    : 'text-slate-600 dark:text-slate-300 hover:bg-white dark:hover:bg-slate-700'
                }`}
              >
                <Shuffle className="w-4 h-4" />
                <span>Random Words</span>
              </button>
            </div>

            <div className="flex items-center justify-between gap-3 border px-4 py-2 rounded-2xl bg-amber-50 dark:bg-amber-950/45 border-amber-200 dark:border-amber-500/40">
              <label
                htmlFor="title-target-score"
                className="text-xs sm:text-sm font-extrabold flex items-center gap-2 whitespace-nowrap text-amber-950 dark:text-amber-200"
              >
                <Flag className="w-4 h-4 text-amber-600 dark:text-amber-400" />
                <span>Target Score to Win:</span>
              </label>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  disabled={settings.twoPlayerConfig.targetScore <= 1}
                  onClick={() => {
                    sound.playClick();
                    updateTargetScore(settings.twoPlayerConfig.targetScore - 1);
                  }}
                  className="w-9 h-9 rounded-xl font-black text-base border disabled:opacity-40 cursor-pointer bg-white dark:bg-slate-800 hover:bg-amber-100 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-100 border-amber-200 dark:border-amber-500/40"
                  aria-label="Decrease target score"
                >
                  -
                </button>
                <input
                  id="title-target-score"
                  type="number"
                  min={1}
                  max={30}
                  value={settings.twoPlayerConfig.targetScore}
                  onChange={e => updateTargetScore(Number(e.target.value))}
                  className="w-14 text-center py-1.5 rounded-xl border font-display font-bold text-base tabular-nums focus:outline-none bg-white dark:bg-slate-900 border-amber-300 dark:border-amber-500/50 text-slate-900 dark:text-slate-50 focus:border-amber-500"
                />
                <button
                  type="button"
                  disabled={settings.twoPlayerConfig.targetScore >= 30}
                  onClick={() => {
                    sound.playClick();
                    updateTargetScore(settings.twoPlayerConfig.targetScore + 1);
                  }}
                  className="w-9 h-9 rounded-xl font-black text-base border disabled:opacity-40 cursor-pointer bg-white dark:bg-slate-800 hover:bg-amber-100 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-100 border-amber-200 dark:border-amber-500/40"
                  aria-label="Increase target score"
                >
                  +
                </button>
              </div>
            </div>
          </div>
        )}

        {activeFolderItemCount === 0 && (
          <div className="p-3.5 rounded-2xl border text-xs sm:text-sm font-semibold text-center bg-amber-50 dark:bg-amber-950/50 border-amber-200 dark:border-amber-500/40 text-amber-900 dark:text-amber-200">
            "{activeFolder?.name}" has no items yet. Pick another folder above or click Manage Folders to add words and sentences.
          </div>
        )}
      </div>

      {/* Footer Action Bar */}
      <div className="px-5 sm:px-7 py-4 border-t flex flex-col sm:flex-row items-center justify-between gap-3 border-slate-200 dark:border-slate-800 bg-slate-50/90 dark:bg-slate-950/75">
        <div className="text-center sm:text-left min-w-0">
          <div className="text-xs font-bold uppercase tracking-wide text-slate-500 dark:text-slate-400">
            Active Selection
          </div>
          <div className="text-sm sm:text-base font-display font-bold truncate text-slate-900 dark:text-slate-50">
            {activeFolder ? `${activeFolder.name} (${activeFolderItemCount} ${activeFolderItemCount === 1 ? 'item' : 'items'})` : 'No folder selected'}
          </div>
        </div>

        <button
          type="button"
          disabled={activeFolderItemCount === 0}
          onClick={(e) => {
            sound.unlock();
            sound.playClick();
            triggerSmallBurst(e, '#34D399', 14);
            onStartGame();
          }}
          className="group relative overflow-hidden w-full sm:w-auto flex items-center justify-center gap-3 px-12 sm:px-14 py-3.5 rounded-3xl disabled:opacity-50 disabled:cursor-not-allowed text-white font-display font-bold text-2xl shadow-xl border-2 border-b-[6px] hover:-translate-y-1 hover:shadow-2xl active:translate-y-1 active:border-b-2 transition-all duration-200 cursor-pointer whitespace-nowrap bg-gradient-to-r from-emerald-500 via-teal-500 to-emerald-600 hover:from-emerald-400 hover:to-teal-500 border-emerald-300/60 border-b-emerald-700"
        >
          <Play className="w-7 h-7 fill-white transition-transform duration-200 group-hover:scale-110" />
          <span>PLAY!</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="relative w-full min-h-dvh flex flex-col justify-between p-4 sm:p-6 lg:px-10 lg:py-6 overflow-x-clip touch-auto select-none z-10">
      {/* Top Bar: Exit Icon (Top-Left Corner) & Audio + Theme + Fullscreen Quick Controls (Top-Right Corner) */}
      <header className="w-full max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-2 z-20">
        {/* Top-Left Corner: Exit to Game Browser Icon */}
        <div className="flex flex-wrap items-center gap-2">
          {onBackToGameBrowser && (
            <button
              type="button"
              onClick={() => {
                onBackToGameBrowser();
              }}
              aria-label="Exit to Game Browser"
              title="Exit to Game Browser"
              className="group p-2.5 rounded-2xl border border-b-[3px] shadow-sm backdrop-blur-sm transition-all duration-150 cursor-pointer shrink-0 bg-white/95 dark:bg-slate-900/90 hover:bg-rose-50 dark:hover:bg-rose-950/60 text-slate-700 dark:text-slate-200 hover:text-rose-600 dark:hover:text-rose-400 border-white/80 dark:border-cyan-400/35 border-b-slate-200 dark:border-b-slate-700 hover:border-rose-200 dark:hover:border-rose-500/50"
            >
              <LogOut className="w-4 h-4 rotate-180 transition-transform duration-150 group-hover:-translate-x-0.5" />
            </button>
          )}
        </div>

        {/* Top-Right Corner: Settings, Library, Theme Toggle & Fullscreen Quick Controls */}
        <div className="flex flex-wrap items-center justify-end gap-2">
          <button
            type="button"
            onClick={(e) => {
              sound.unlock();
              sound.playClick();
              triggerSmallBurst(e, '#38BDF8', 8);
              onOpenGameSettings();
            }}
            aria-label="Settings"
            title="Game Settings"
            className="group flex items-center gap-1.5 px-3.5 py-2 rounded-2xl border border-b-[3px] font-bold text-xs sm:text-sm shadow-sm backdrop-blur-sm transition-all duration-150 cursor-pointer hover:-translate-y-0.5 hover:shadow-md active:translate-y-0.5 whitespace-nowrap bg-white/95 dark:bg-slate-900/90 hover:bg-sky-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-100 border-white/80 dark:border-cyan-400/35 border-b-slate-200 dark:border-b-slate-700 hover:border-sky-200 dark:hover:border-cyan-400/60"
          >
            <SettingsIcon className="w-4 h-4 text-sky-600 dark:text-cyan-400 transition-transform duration-300 group-hover:rotate-90" />
            <span>Settings</span>
          </button>

          <button
            type="button"
            onClick={(e) => {
              sound.unlock();
              sound.playClick();
              triggerSmallBurst(e, '#F59E0B', 10);
              onOpenSettings();
            }}
            aria-label="Library"
            title="Library"
            className="group flex items-center gap-1.5 px-3.5 py-2 rounded-2xl border border-b-[3px] font-bold text-xs sm:text-sm shadow-sm backdrop-blur-sm transition-all duration-150 cursor-pointer hover:-translate-y-0.5 hover:shadow-md active:translate-y-0.5 whitespace-nowrap shrink-0 bg-white/95 dark:bg-slate-900/90 hover:bg-amber-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-100 border-white/80 dark:border-cyan-400/35 border-b-slate-200 dark:border-b-slate-700 hover:border-amber-200 dark:hover:border-amber-400/60"
          >
            <Globe className="w-4 h-4 text-amber-600 dark:text-amber-400 transition-transform duration-200 group-hover:scale-110" />
            <span>Library</span>
          </button>

          <div
            role="group"
            aria-label="Theme mode"
            className="inline-flex items-center gap-1 p-1 rounded-2xl border border-b-[3px] shadow-sm backdrop-blur-sm shrink-0 bg-white/95 dark:bg-slate-900/90 border-white/80 dark:border-cyan-400/35 border-b-slate-200 dark:border-b-slate-700"
          >
            <button
              type="button"
              onClick={e => handleSelectTheme('light', e)}
              aria-pressed={settings.connectDotsTheme === 'light'}
              title="Switch to Light Theme"
              className={`group flex items-center gap-1.5 px-3 py-1.5 rounded-xl font-bold text-xs sm:text-sm transition-all duration-150 cursor-pointer whitespace-nowrap ${
                settings.connectDotsTheme === 'light'
                  ? 'bg-gradient-to-r from-amber-400 to-orange-400 text-slate-950 shadow-sm'
                  : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              <Sun
                className={`w-4 h-4 transition-transform duration-200 ${
                  settings.connectDotsTheme === 'light'
                    ? 'text-slate-950 rotate-12 scale-105'
                    : 'text-amber-500 group-hover:rotate-45'
                }`}
              />
              <span>Light</span>
            </button>

            <button
              type="button"
              onClick={e => handleSelectTheme('dark', e)}
              aria-pressed={settings.connectDotsTheme === 'dark'}
              title="Switch to Dark Theme"
              className={`group flex items-center gap-1.5 px-3 py-1.5 rounded-xl font-bold text-xs sm:text-sm transition-all duration-150 cursor-pointer whitespace-nowrap ${
                settings.connectDotsTheme === 'dark'
                  ? 'bg-gradient-to-r from-indigo-500 to-cyan-500 text-white shadow-sm'
                  : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              <Moon
                className={`w-4 h-4 transition-transform duration-200 ${
                  settings.connectDotsTheme === 'dark'
                    ? 'text-amber-200 -rotate-12 scale-105'
                    : 'text-indigo-500 group-hover:-rotate-12'
                }`}
              />
              <span>Dark</span>
            </button>
          </div>

          <FullscreenButton variant="titleHeader" />
        </div>
      </header>

      {/* Main Stage: Centered Inside the Left Half of the Screen */}
      <main className="relative z-20 flex-1 w-full max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-center md:justify-start gap-4 sm:gap-6 py-2 md:pb-12">
        {/* Title & Menu Column (Centered vertically and horizontally inside the left half on Tablet+) */}
        <div
          className="relative order-2 md:order-1 w-full md:w-1/2 flex flex-col items-center justify-center text-center gap-4 sm:gap-5 z-20 md:pointer-events-none"
        >
          <div className="flex flex-col items-center text-center md:pointer-events-auto">
            {/* Main Game Title: Connect the Dots Word Game */}
            <h1 className="leading-none">
              <GameTitleLogo className="w-[260px] sm:w-[340px] md:w-[365px] lg:w-[400px] xl:w-[430px] 2xl:w-[465px] max-w-full" />
            </h1>
          </div>

          {/* Home Menu (Play) & Mode Select Menu (Single Player -> Two Players -> Back) Cross-Fade */}
          {(() => {
            const isModeSelectVisible =
              menuStep === 'mode_select' ||
              menuStep === 'single_folder' ||
              menuStep === 'two_folder';
            return (
              <div className="w-full max-w-[300px] sm:max-w-[320px] grid grid-cols-1 grid-rows-1 items-start md:pointer-events-auto">
                <div
                  aria-hidden={isModeSelectVisible}
                  className={`[grid-area:1/1] w-full flex flex-col gap-2.5 sm:gap-3 transition-all duration-300 ease-in-out ${
                    isModeSelectVisible
                      ? 'opacity-0 scale-[0.97] pointer-events-none'
                      : 'opacity-100 scale-100 pointer-events-auto'
                  }`}
                >
                  <button
                    type="button"
                    tabIndex={isModeSelectVisible ? -1 : 0}
                    onClick={(e) => {
                      sound.unlock();
                      sound.playClick();
                      triggerSmallBurst(e, '#10B981', 14);
                      navigateMenuStep('mode_select', 'forward');
                    }}
                    className="group relative overflow-hidden flex items-center justify-center gap-3.5 px-6 py-4 rounded-3xl text-white font-display font-bold text-2xl shadow-xl border-2 border-b-[6px] hover:-translate-y-0.5 hover:shadow-2xl active:translate-y-0.5 transition-all duration-200 cursor-pointer whitespace-nowrap bg-gradient-to-r from-emerald-500 via-teal-500 to-sky-500 hover:from-emerald-400 hover:via-teal-400 hover:to-sky-400 border-emerald-300/60 border-b-emerald-800"
                  >
                    <Play className="w-7 h-7 fill-white shrink-0 transition-transform duration-200 group-hover:scale-110" />
                    <span>Play</span>
                  </button>
                </div>

                <div
                  aria-hidden={!isModeSelectVisible}
                  className={`[grid-area:1/1] w-full flex flex-col gap-2.5 sm:gap-3 transition-all duration-300 ease-in-out ${
                    isModeSelectVisible
                      ? 'opacity-100 scale-100 pointer-events-auto'
                      : 'opacity-0 scale-[0.97] pointer-events-none'
                  }`}
                >
                  <button
                    type="button"
                    tabIndex={isModeSelectVisible ? 0 : -1}
                    onClick={(e) => {
                      sound.unlock();
                      sound.playClick();
                      triggerSmallBurst(e, '#0EA5E9', 12);
                      onUpdateSettings({ ...settings, playerMode: 'single' });
                      navigateMenuStep('single_folder', 'forward');
                    }}
                    className="group relative overflow-hidden flex items-center justify-start gap-3.5 px-6 py-3.5 rounded-3xl text-white font-display font-bold text-xl sm:text-2xl shadow-xl border-2 border-b-[6px] hover:-translate-y-0.5 hover:shadow-2xl active:translate-y-0.5 transition-all duration-200 cursor-pointer whitespace-nowrap bg-gradient-to-r from-sky-500 to-blue-600 hover:from-sky-400 hover:to-blue-500 border-sky-300/60 border-b-blue-800"
                  >
                    <User className="w-6 h-6 sm:w-7 sm:h-7 shrink-0 transition-transform duration-200 group-hover:scale-110" />
                    <span>Single Player</span>
                  </button>

                  <button
                    type="button"
                    tabIndex={isModeSelectVisible ? 0 : -1}
                    onClick={(e) => {
                      sound.unlock();
                      sound.playClick();
                      triggerSmallBurst(e, '#F97316', 12);
                      onUpdateSettings({ ...settings, playerMode: 'two' });
                      navigateMenuStep('two_folder', 'forward');
                    }}
                    className="group relative overflow-hidden flex items-center justify-start gap-3.5 px-6 py-3.5 rounded-3xl text-white font-display font-bold text-xl sm:text-2xl shadow-xl border-2 border-b-[6px] hover:-translate-y-0.5 hover:shadow-2xl active:translate-y-0.5 transition-all duration-200 cursor-pointer whitespace-nowrap bg-gradient-to-r from-orange-500 to-rose-500 hover:from-orange-400 hover:to-rose-400 border-orange-300/60 border-b-rose-800"
                  >
                    <Users className="w-6 h-6 sm:w-7 sm:h-7 shrink-0 transition-transform duration-200 group-hover:scale-110" />
                    <span>Two Players</span>
                  </button>

                  <button
                    type="button"
                    tabIndex={isModeSelectVisible ? 0 : -1}
                    onClick={() => {
                      sound.unlock();
                      sound.playClick();
                      navigateMenuStep('home', 'back');
                    }}
                    className="group flex items-center justify-start gap-3.5 px-6 py-3 rounded-3xl font-display font-bold text-lg sm:text-xl shadow-lg border-2 border-b-[5px] hover:-translate-y-0.5 hover:shadow-xl active:translate-y-0.5 transition-all duration-200 cursor-pointer whitespace-nowrap bg-white/95 dark:bg-slate-900/90 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-800 dark:text-slate-100 border-slate-200 dark:border-slate-700 border-b-slate-300 dark:border-b-slate-800"
                  >
                    <ArrowLeft className="w-6 h-6 shrink-0 transition-transform duration-200 group-hover:-translate-x-1 text-slate-600 dark:text-slate-300" />
                    <span>Back</span>
                  </button>
                </div>
              </div>
            );
          })()}
        </div>

        {/* Mascot Logo (Flows inside stage on mobile/short horizontal views; Ground-pinned near treehouse on tall tablet & PC) */}
        <div className="order-1 md:order-2 w-full md:w-auto mascot-ground-pin flex items-center justify-center self-center md:z-20">
          <MascotLogo
            variant={settings.connectDotsTheme === 'dark' ? 'night' : 'day'}
            onClick={handleMascotClick}
            className="w-32 h-32 sm:w-40 sm:h-40 md:w-[220px] md:h-[220px] lg:w-[245px] lg:h-[245px] xl:w-[250px] xl:h-[250px] 2xl:w-[290px] 2xl:h-[290px] max-h-[48dvh] md:max-h-[42dvh] lg:max-h-[34dvh] xl:max-h-[32dvh] max-w-full aspect-square shrink-0"
          />
        </div>
      </main>

      {/* Centered Wide Folder Selection Screen for Single Player & Two Players (Cross-Fade Open & Close) */}
      <div
        role="dialog"
        aria-modal={isFolderModalOpen}
        aria-hidden={!isFolderModalOpen}
        aria-label={
          lastFolderTwoPlayers
            ? 'Two Players Folder Selection'
            : 'Single Player Folder Selection'
        }
        onClick={e => {
          if (isFolderModalOpen && e.target === e.currentTarget) {
            sound.playClick();
            navigateMenuStep('mode_select', 'back');
          }
        }}
        className={`fixed inset-0 z-40 flex flex-col items-center p-3 sm:p-6 lg:p-8 backdrop-blur-[2px] overflow-y-auto touch-auto transition-all duration-300 ease-in-out bg-slate-900/45 dark:bg-slate-950/75 ${
          isFolderModalOpen
            ? 'opacity-100 visible pointer-events-auto'
            : 'opacity-0 invisible pointer-events-none'
        }`}
      >
        {renderFolderPanel(
          menuStep === 'two_folder'
            ? true
            : menuStep === 'single_folder'
              ? false
              : lastFolderTwoPlayers,
          isFolderModalOpen
        )}
      </div>
    </div>
  );
};
