import React, { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  AlertTriangle,
  ArrowUpDown,
  Check,
  Cloud,
  Copy,
  Download,
  Edit2,
  ExternalLink,
  FolderOpen,
  FolderPlus,
  Globe,
  Grid,
  Image as ImageIcon,
  LayoutGrid,
  Link2,
  List,
  Loader2,
  Play,
  Plus,
  RefreshCw,
  RotateCcw,
  Save,
  Search,
  SlidersHorizontal,
  Sparkles,
  Trash2,
  Upload,
  Wand2,
  Wrench,
  X,
} from 'lucide-react';
import {
  GameItem,
  GameMode,
  GameSettings,
  UiThemeId,
  VocabFolder,
} from '../types';
import {
  DEFAULT_GITHUB_SYNC,
  DEFAULT_SETTINGS,
  downloadTextFile,
  ensureFoldersForItems,
  exportDatabaseToNotepadTxt,
  normalizeGitHubRepoInput,
  parseDatabaseImport,
  saveNotepadCache,
} from '../utils/storage';
import { applyParsedCustomGameSaves } from '../utils/customGames';
import {
  DEFAULT_FOLDER_ID,
  DEFAULT_FOLDERS,
  DEFAULT_SENTENCE_ITEMS,
  DEFAULT_SPELLING_ITEMS,
} from '../utils/defaultData';
import {
  ILLUSTRATION_CATEGORIES,
  ILLUSTRATION_LIBRARY,
  autoCategorize,
  autoGenerateHint,
  findMatchingIllustration,
  searchIllustrations,
} from '../utils/illustrations';
import {
  AutoLoadedImageOption,
  autoLoadItemImage,
} from '../utils/autoImageLoader';
import { sound } from '../utils/audio';
import { launcherSound } from '../utils/launcherAudio';
import {
  GitHubDiagnosticCheck,
  GitHubRequirementsReport,
  GitHubServerStatus,
  buildAutoConnectUrl,
  disconnectGitHubOAuth,
  evaluateGitHubRequirements,
  fetchGitHubOAuthUrl,
  normalizeTxtFilePath,
  publishAutoConnectConfigToRepo,
  runGitHubConnectionDiagnostics,
} from '../utils/githubSync';
import { FullscreenButton } from './FullscreenButton';
import { FolderIconGraphic } from './FolderIconGraphic';
import { getActiveUiThemeSprites } from '../utils/assetDivision';

export type SettingsTab = 'library' | 'backup';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialTab?: SettingsTab;
  audioScope?: 'launcher' | 'connect_dots' | 'game';
  settings: GameSettings;
  onUpdateSettings: (newSettings: GameSettings) => void;
  folders: VocabFolder[];
  onUpdateFolders: (newFolders: VocabFolder[]) => void;
  items: GameItem[];
  onUpdateItems: (newItems: GameItem[]) => void;
  onSelectPlayItem: (item: GameItem) => void;
  githubStatus: GitHubServerStatus | null;
  isGitHubOnline: boolean;
  githubConnectionDetail: string;
  lastGitHubSyncError?: string | null;
  lastGitHubSyncedAt: string | null;
  autoSaveFixAttempted?: boolean;
  isSyncingOnline: boolean;
  onRefreshGitHubStatus: () => Promise<GitHubServerStatus | null>;
  onSaveOnlineToGitHub: () => Promise<{
    success: boolean;
    skipped?: boolean;
    message: string;
    commitUrl?: string | null;
  }>;
  onLoadOnlineFromGitHub: () => Promise<{
    success: boolean;
    applied?: boolean;
    message: string;
  }>;
  onFixAutoSaveConnection: () => Promise<{
    success: boolean;
    needsOAuth: boolean;
    message: string;
    requirements: GitHubRequirementsReport;
  }>;
}
type SortOption = 'latest' | 'oldest' | 'asc' | 'desc' | 'most_items' | 'fewest_items';
type ItemSortOption =
  | 'newest'
  | 'oldest'
  | 'asc'
  | 'desc'
  | 'words_first'
  | 'sentences_first'
  | 'category';
type LibraryViewMode = 'details' | 'tiles' | 'large_icons';

const FOLDER_SORT_OPTIONS: Array<{ value: SortOption; label: string }> = [
  { value: 'latest', label: 'Date: Latest' },
  { value: 'oldest', label: 'Date: Oldest' },
  { value: 'asc', label: 'Name: A–Z' },
  { value: 'desc', label: 'Name: Z–A' },
  { value: 'most_items', label: 'Items: Most First' },
  { value: 'fewest_items', label: 'Items: Fewest First' },
];

const ITEM_SORT_OPTIONS: Array<{ value: ItemSortOption; label: string }> = [
  { value: 'newest', label: 'Newest First' },
  { value: 'oldest', label: 'Oldest First' },
  { value: 'asc', label: 'Text: A–Z' },
  { value: 'desc', label: 'Text: Z–A' },
  { value: 'words_first', label: 'Words First' },
  { value: 'sentences_first', label: 'Sentences First' },
  { value: 'category', label: 'Category: A–Z' },
];

function isRasterImageUrl(url?: string | null): boolean {
  if (!url) return false;
  return /^data:image\/(jpeg|jpg|png|webp|gif);/i.test(url) || /^https?:\/\//i.test(url);
}

const LIBRARY_PREFS_STORAGE_KEY = 'wordfun_library_browser_prefs';

function loadLibraryBrowserPrefs(): {
  viewMode: LibraryViewMode;
  sortOption: SortOption;
  itemViewMode: LibraryViewMode;
  itemSortOption: ItemSortOption;
} {
  try {
    const raw = localStorage.getItem(LIBRARY_PREFS_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      const viewMode: LibraryViewMode =
        parsed?.viewMode === 'details' ||
        parsed?.viewMode === 'tiles' ||
        parsed?.viewMode === 'large_icons'
          ? parsed.viewMode
          : 'details';
      const sortOption: SortOption =
        parsed?.sortOption === 'latest' ||
        parsed?.sortOption === 'oldest' ||
        parsed?.sortOption === 'asc' ||
        parsed?.sortOption === 'desc' ||
        parsed?.sortOption === 'most_items' ||
        parsed?.sortOption === 'fewest_items'
          ? parsed.sortOption
          : 'latest';
      const itemViewMode: LibraryViewMode =
        parsed?.itemViewMode === 'details' ||
        parsed?.itemViewMode === 'tiles' ||
        parsed?.itemViewMode === 'large_icons'
          ? parsed.itemViewMode
          : 'tiles';
      const itemSortOption: ItemSortOption =
        parsed?.itemSortOption === 'newest' ||
        parsed?.itemSortOption === 'oldest' ||
        parsed?.itemSortOption === 'asc' ||
        parsed?.itemSortOption === 'desc' ||
        parsed?.itemSortOption === 'words_first' ||
        parsed?.itemSortOption === 'sentences_first' ||
        parsed?.itemSortOption === 'category'
          ? parsed.itemSortOption
          : 'newest';
      return { viewMode, sortOption, itemViewMode, itemSortOption };
    }
  } catch {
    // Ignore storage read errors
  }
  return {
    viewMode: 'details',
    sortOption: 'latest',
    itemViewMode: 'tiles',
    itemSortOption: 'newest',
  };
}

interface IconSortMenuProps<T extends string> {
  value: T;
  options: Array<{ value: T; label: string }>;
  onChange: (next: T) => void;
  ariaLabel: string;
  modalTheme: ModalThemeTokens;
  onPlayClick: () => void;
}

function IconSortMenu<T extends string>({
  value,
  options,
  onChange,
  ariaLabel,
  modalTheme,
  onPlayClick,
}: IconSortMenuProps<T>) {
  const [open, setOpen] = useState(false);
  const wrapRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const handleOutside = (e: MouseEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleKey);
    };
  }, [open]);

  const activeLabel = options.find(opt => opt.value === value)?.label || options[0]?.label || '';

  return (
    <div ref={wrapRef} className="relative shrink-0">
      <button
        type="button"
        onClick={() => {
          onPlayClick();
          setOpen(prev => !prev);
        }}
        aria-label={`${ariaLabel}: ${activeLabel}`}
        aria-haspopup="menu"
        aria-expanded={open}
        title={`${ariaLabel} (${activeLabel})`}
        className={`w-9 h-9 rounded-xl inline-flex items-center justify-center cursor-pointer transition-transform active:scale-95 focus-visible:outline-none focus-visible:ring-2 ${modalTheme.focusRing} ${
          open ? 'ui-sprite-btn-gold' : 'ui-sprite-btn-wood'
        }`}
      >
        <ArrowUpDown className={`w-4 h-4 ${open ? '' : modalTheme.sortText}`} />
      </button>

      {open && (
        <div
          role="menu"
          aria-label={ariaLabel}
          className={`absolute right-0 mt-1.5 w-48 rounded-xl border-2 py-1 z-40 shadow-lg ${modalTheme.diagBox}`}
        >
          {options.map(opt => {
            const selected = opt.value === value;
            return (
              <button
                key={opt.value}
                type="button"
                role="menuitemradio"
                aria-checked={selected}
                onClick={() => {
                  onPlayClick();
                  onChange(opt.value);
                  setOpen(false);
                }}
                className={`w-full px-3 py-2 text-left text-xs font-bold flex items-center justify-between gap-2 cursor-pointer transition-colors ${
                  selected ? modalTheme.rowSelected : modalTheme.rowHover
                } ${modalTheme.headingText}`}
              >
                <span className="truncate">{opt.label}</span>
                {selected && <Check className={`w-3.5 h-3.5 shrink-0 ${modalTheme.accentText}`} />}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

interface IconViewToggleProps {
  value: LibraryViewMode;
  onChange: (next: LibraryViewMode) => void;
  ariaLabel: string;
  modalTheme: ModalThemeTokens;
  onPlayClick: () => void;
}

const IconViewToggle: React.FC<IconViewToggleProps> = ({
  value,
  onChange,
  ariaLabel,
  modalTheme,
  onPlayClick,
}) => {
  const buttons: Array<{ mode: LibraryViewMode; label: string; icon: React.ReactNode }> = [
    { mode: 'details', label: 'Details view', icon: <List className="w-4 h-4" /> },
    { mode: 'tiles', label: 'Tiles view', icon: <Grid className="w-4 h-4" /> },
    { mode: 'large_icons', label: 'Large icons view', icon: <LayoutGrid className="w-4 h-4" /> },
  ];

  return (
    <div
      role="group"
      aria-label={ariaLabel}
      className="inline-flex items-center gap-1 shrink-0"
    >
      {buttons.map(btn => {
        const isActive = value === btn.mode;
        return (
          <button
            key={btn.mode}
            type="button"
            onClick={() => {
              onPlayClick();
              onChange(btn.mode);
            }}
            aria-label={btn.label}
            aria-pressed={isActive}
            title={btn.label}
            className={`w-9 h-9 rounded-xl inline-flex items-center justify-center cursor-pointer transition-transform active:scale-95 focus-visible:outline-none focus-visible:ring-2 ${modalTheme.focusRing} ${
              isActive ? 'ui-sprite-btn-gold' : 'ui-sprite-btn-wood opacity-90 hover:opacity-100'
            }`}
          >
            {btn.icon}
          </button>
        );
      })}
    </div>
  );
};

interface VocabEditorProps {
  folderId: string;
  folderName: string;
  folders: VocabFolder[];
  items: GameItem[];
  editingItem: GameItem | null;
  uiTheme?: UiThemeId;
  onSaveItem: (
    draft: Omit<GameItem, 'id'>,
    editingId?: string
  ) => void;
  onCancelEdit: () => void;
  onPlayClick: () => void;
  onPlaySuccess: () => void;
}

interface ModalThemeTokens {
  overlay: string;
  bodyBg: string;
  divider: string;
  dividerSoft: string;
  headingText: string;
  mutedText: string;
  subtleText: string;
  accentText: string;
  woodIcon: string;
  dangerIcon: string;
  dangerText: string;
  alertIcon: string;
  imageIcon: string;
  successText: string;
  monoHighlight: string;
  inputSurface: string;
  inputPlaceholder: string;
  optionSurface: string;
  checkboxAccent: string;
  focusRing: string;
  searchInput: string;
  searchIcon: string;
  searchClear: string;
  sortText: string;
  emptyBox: string;
  detailsWrap: string;
  rowSelected: string;
  rowHover: string;
  tileSelected: string;
  tileIdle: string;
  cardSelected: string;
  cardIdle: string;
  itemSelected: string;
  itemIdle: string;
  checkActive: string;
  checkIdle: string;
  checkIdleCard: string;
  thumbBox: string;
  dropActive: string;
  dropIdle: string;
  illusBase: string;
  illusSelected: string;
  illusIdle: string;
  previewPlaceholder: string;
  clearPictureBtn: string;
  clearSelectionBtn: string;
  diagBox: string;
  reqBox: string;
  reqItem: string;
  footerNote: string;
  subHeaderNote: string;
  editSubHeaderNote: string;
  headerDivider: string;
}

function getModalThemeTokens(uiTheme: UiThemeId): ModalThemeTokens {
  if (uiTheme === 'cute_pink') {
    return {
      overlay: 'bg-[#2A1422]/65',
      bodyBg: 'bg-gradient-to-b from-[#FCEFEF] via-[#FCE5ED] to-[#F3E8FA] dark:from-[#261622] dark:via-[#21131D] dark:to-[#190E16]',
      divider: 'border-[#E4B6C9] dark:border-[#9E637F]/60',
      dividerSoft: 'border-[#E4B6C9]/80 dark:border-[#9E637F]/55',
      headingText: 'text-[#4A313D] dark:text-[#FFF2F7]',
      mutedText: 'text-[#7A5B69] dark:text-[#DFC2D0]',
      subtleText: 'text-[#7A5B69]/85 dark:text-[#DFC2D0]/85',
      accentText: 'text-[#C84B6E] dark:text-[#F9A8D4]',
      woodIcon: 'text-[#B8436A] dark:text-[#F9A8D4]',
      dangerIcon: 'text-[#BE123C] dark:text-[#FDA4AF]',
      dangerText: 'text-[#BE123C] dark:text-[#FDA4AF]',
      alertIcon: 'text-[#E86387] dark:text-[#F9A8D4]',
      imageIcon: 'text-[#E86387] dark:text-[#F9A8D4]',
      successText: 'text-[#157E40] dark:text-[#86EFAC]',
      monoHighlight: 'text-[#4A313D] dark:text-[#FFF2F7]',
      inputSurface: 'border-[#E4B6C9] dark:border-[#9E637F] bg-[#FFFDFE]/95 dark:bg-[#2F1B2B]/90 text-[#4A313D] dark:text-[#FFF2F7] focus:border-[#E86387] dark:focus:border-[#F472B6]',
      inputPlaceholder: 'placeholder:text-[#9D7B8B]/70 dark:placeholder:text-[#C99DB4]/70',
      optionSurface: 'bg-[#FFFDFE] text-[#4A313D] dark:bg-[#281825] dark:text-[#FFF2F7]',
      checkboxAccent: 'accent-[#E86387]',
      focusRing: 'focus-visible:ring-[#E86387]',
      searchInput: 'text-[#4A313D] dark:text-[#FFF2F7] placeholder:text-[#7A5B69] dark:placeholder:text-[#DFC2D0]',
      searchIcon: 'text-[#7A5B69] dark:text-[#F9A8D4]',
      searchClear: 'text-[#7A5B69] hover:text-[#E86387] dark:text-[#DFC2D0] dark:hover:text-[#F9A8D4]',
      sortText: 'text-[#4A313D] dark:text-[#FCE7F3]',
      emptyBox: 'border-[#E4B6C9] dark:border-[#9E637F] text-[#7A5B69] dark:text-[#DFC2D0]',
      detailsWrap: 'border-[#E4B6C9] dark:border-[#7F4D66] divide-[#F4D9E6] dark:divide-[#7F4D66]/45 bg-[#FFFDFE]/95 dark:bg-[#2F1B2B]/70',
      rowSelected: 'bg-[#FCE5ED] dark:bg-[#4A2D44]/85',
      rowHover: 'hover:bg-[#FFF5F8] dark:hover:bg-[#3A2335]/70',
      tileSelected: 'border-[#E86387] dark:border-[#F472B6] bg-[#FCE5ED] dark:bg-[#4A2D44]/85 ring-2 ring-[#E86387]/25 dark:ring-[#F472B6]/30 shadow-sm',
      tileIdle: 'border-[#E4B6C9] dark:border-[#7F4D66] bg-[#FFFDFE]/95 dark:bg-[#2F1B2B]/70 hover:border-[#E86387] dark:hover:border-[#F472B6] hover:bg-[#FFF5F8] dark:hover:bg-[#3A2335]/80',
      cardSelected: 'border-[#E86387] dark:border-[#F472B6] bg-[#FCE5ED] dark:bg-[#4A2D44]/85 ring-2 ring-[#E86387]/25 dark:ring-[#F472B6]/30 shadow-sm -translate-y-0.5',
      cardIdle: 'border-[#E4B6C9] dark:border-[#7F4D66] bg-[#FFFDFE]/95 dark:bg-[#2F1B2B]/70 hover:border-[#E86387] dark:hover:border-[#F472B6] hover:bg-[#FFF5F8] dark:hover:bg-[#3A2335]/80 hover:-translate-y-0.5',
      itemSelected: 'border-[#E86387] dark:border-[#F472B6] bg-[#FCE5ED] dark:bg-[#4A2D44]/85 ring-2 ring-[#E86387]/25 dark:ring-[#F472B6]/30',
      itemIdle: 'border-[#E4B6C9]/80 dark:border-[#7F4D66] bg-[#FFFDFE]/95 dark:bg-[#2F1B2B]/70 hover:border-[#E86387] dark:hover:border-[#F472B6]',
      checkActive: 'bg-[#E86387] text-white',
      checkIdle: 'border-2 border-[#E4B6C9] dark:border-[#9E637F] text-transparent group-hover:border-[#E86387]',
      checkIdleCard: 'border-2 border-[#E4B6C9] dark:border-[#9E637F] bg-[#FFFDFE]/95 dark:bg-[#281825]/85 text-transparent group-hover:border-[#E86387]',
      thumbBox: 'border-[#E4B6C9] dark:border-[#9E637F] bg-[#FFF5F8] dark:bg-[#281825]/80',
      dropActive: 'focus:ring-2 focus:ring-[#F472B6] border-[#E86387] dark:border-[#F9A8D4] bg-[#FADBE6] dark:bg-[#4A2D44]',
      dropIdle: 'focus:ring-2 focus:ring-[#F472B6] border-[#E4B6C9] dark:border-[#9E637F] hover:border-[#E86387] dark:hover:border-[#F9A8D4] bg-[#FFF5F7]/90 dark:bg-[#2F1B2B]/65',
      illusBase: 'bg-[#FFFDFE]/95 dark:bg-[#2F1B2B]/80 hover:border-[#E86387] dark:hover:border-[#F9A8D4]',
      illusSelected: 'border-[#E86387] dark:border-[#F9A8D4] ring-2 ring-[#F27D9D]/35 dark:ring-[#F9A8D4]/35',
      illusIdle: 'border-[#E4B6C9]/80 dark:border-[#9E637F]',
      previewPlaceholder: 'text-[#9D7B8B] dark:text-[#C99DB4]',
      clearPictureBtn: 'text-[#7A5B69] dark:text-[#DFC2D0]',
      clearSelectionBtn: 'text-[#7A5B69] dark:text-[#DFC2D0] hover:text-[#E86387]',
      diagBox: 'bg-[#FFFDFE]/95 dark:bg-[#2F1B2B]/85 border-[#E4B6C9] dark:border-[#9E637F]',
      reqBox: 'bg-[#FFF1F5]/95 dark:bg-[#3A2335]/85 border-[#F2B7CB] dark:border-[#9E637F]',
      reqItem: 'bg-[#FFFDFE]/95 dark:bg-[#281825]/85 border-[#E4B6C9] dark:border-[#9E637F]',
      footerNote: 'text-[#533544] dark:text-[#F5C6D8]',
      subHeaderNote: 'text-[#533544] dark:text-[#F5C6D8]',
      editSubHeaderNote: 'text-[#533544] dark:text-[#F5C6D8]',
      headerDivider: 'border-[#E4B6C9] dark:border-[#9E637F]/60',
    };
  }

  if (uiTheme === 'water_color_blue') {
    return {
      overlay: 'bg-[#0D1A2D]/60 dark:bg-[#07101E]/75',
      bodyBg: 'bg-gradient-to-b from-[#F4F9FF] via-[#E8F3FE] to-[#DCECFD] dark:from-[#162944] dark:via-[#12223A] dark:to-[#0D1A2D]',
      divider: 'border-[#A7CEF4] dark:border-[#3D6CA8]/65',
      dividerSoft: 'border-[#A7CEF4]/75 dark:border-[#3D6CA8]/50',
      headingText: 'text-[#1B3554] dark:text-[#EEF6FF]',
      mutedText: 'text-[#4B6B91] dark:text-[#A9C9EC]',
      subtleText: 'text-[#4B6B91]/85 dark:text-[#A9C9EC]/85',
      accentText: 'text-[#2B66B8] dark:text-[#7ABAF2]',
      woodIcon: 'text-[#2B66B8] dark:text-[#7ABAF2]',
      dangerIcon: 'text-[#B83749] dark:text-[#FDA4AF]',
      dangerText: 'text-[#B83749] dark:text-[#FDA4AF]',
      alertIcon: 'text-[#3478C6] dark:text-[#7ABAF2]',
      imageIcon: 'text-[#3478C6] dark:text-[#7ABAF2]',
      successText: 'text-[#157E40] dark:text-[#86F2AD]',
      monoHighlight: 'text-[#163357] dark:text-[#9CD1FA]',
      inputSurface: 'border-[#7EB6ED] dark:border-[#4B86C8] bg-[#FCFEFF]/95 dark:bg-[#182C48]/90 text-[#1B3554] dark:text-[#EEF6FF] focus:border-[#4994E5] dark:focus:border-[#7ABAF2]',
      inputPlaceholder: 'placeholder:text-[#5C7CA3]/70 dark:placeholder:text-[#98B9DF]/70',
      optionSurface: 'bg-[#FCFEFF] text-[#1B3554] dark:bg-[#182C48] dark:text-[#EEF6FF]',
      checkboxAccent: 'accent-[#4994E5]',
      focusRing: 'focus-visible:ring-[#4994E5]',
      searchInput: 'text-[#1B3554] dark:text-[#EEF6FF] placeholder:text-[#5C7CA3] dark:placeholder:text-[#A9C9EC]',
      searchIcon: 'text-[#2B66B8] dark:text-[#7ABAF2]',
      searchClear: 'text-[#4B6B91] hover:text-[#2B66B8] dark:text-[#A9C9EC] dark:hover:text-[#7ABAF2]',
      sortText: 'text-[#2B466E] dark:text-[#E6F2FF]',
      emptyBox: 'border-[#A7CEF4] dark:border-[#4B86C8] text-[#4B6B91] dark:text-[#A9C9EC]',
      detailsWrap: 'border-[#A7CEF4] dark:border-[#3D6CA8] divide-[#D7E9FC] dark:divide-[#3D6CA8]/45 bg-[#FCFEFF]/95 dark:bg-[#182C48]/75',
      rowSelected: 'bg-[#E0F0FF] dark:bg-[#213E66]/90',
      rowHover: 'hover:bg-[#F0F7FF] dark:hover:bg-[#1E3557]/75',
      tileSelected: 'border-[#4994E5] dark:border-[#7ABAF2] bg-[#E0F0FF] dark:bg-[#213E66]/90 ring-2 ring-[#4994E5]/25 dark:ring-[#7ABAF2]/30 shadow-sm',
      tileIdle: 'border-[#A7CEF4] dark:border-[#3D6CA8] bg-[#FCFEFF]/95 dark:bg-[#182C48]/75 hover:border-[#4994E5] dark:hover:border-[#7ABAF2] hover:bg-[#F0F7FF] dark:hover:bg-[#1E3557]/85',
      cardSelected: 'border-[#4994E5] dark:border-[#7ABAF2] bg-[#E0F0FF] dark:bg-[#213E66]/90 ring-2 ring-[#4994E5]/25 dark:ring-[#7ABAF2]/30 shadow-sm -translate-y-0.5',
      cardIdle: 'border-[#A7CEF4] dark:border-[#3D6CA8] bg-[#FCFEFF]/95 dark:bg-[#182C48]/75 hover:border-[#4994E5] dark:hover:border-[#7ABAF2] hover:bg-[#F0F7FF] dark:hover:bg-[#1E3557]/85 hover:-translate-y-0.5',
      itemSelected: 'border-[#4994E5] dark:border-[#7ABAF2] bg-[#E0F0FF] dark:bg-[#213E66]/90 ring-2 ring-[#4994E5]/25 dark:ring-[#7ABAF2]/30',
      itemIdle: 'border-[#A7CEF4]/85 dark:border-[#3D6CA8] bg-[#FCFEFF]/95 dark:bg-[#182C48]/75 hover:border-[#4994E5] dark:hover:border-[#7ABAF2]',
      checkActive: 'bg-[#4994E5] text-white',
      checkIdle: 'border-2 border-[#A7CEF4] dark:border-[#4B86C8] text-transparent group-hover:border-[#4994E5]',
      checkIdleCard: 'border-2 border-[#A7CEF4] dark:border-[#4B86C8] bg-[#FCFEFF]/95 dark:bg-[#14253D]/85 text-transparent group-hover:border-[#4994E5]',
      thumbBox: 'border-[#A7CEF4] dark:border-[#4B86C8] bg-[#EFF7FF] dark:bg-[#14253D]/80',
      dropActive: 'focus:ring-2 focus:ring-[#4994E5] border-[#4994E5] dark:border-[#7ABAF2] bg-[#DCF0FF] dark:bg-[#213E66]',
      dropIdle: 'focus:ring-2 focus:ring-[#4994E5] border-[#A7CEF4] dark:border-[#4B86C8] hover:border-[#4994E5] dark:hover:border-[#7ABAF2] bg-[#F4F9FF]/90 dark:bg-[#182C48]/65',
      illusBase: 'bg-[#FCFEFF]/95 dark:bg-[#182C48]/80 hover:border-[#4994E5] dark:hover:border-[#7ABAF2]',
      illusSelected: 'border-[#4994E5] dark:border-[#7ABAF2] ring-2 ring-[#4994E5]/30 dark:ring-[#7ABAF2]/35',
      illusIdle: 'border-[#A7CEF4]/85 dark:border-[#4B86C8]',
      previewPlaceholder: 'text-[#5C7CA3] dark:text-[#98B9DF]',
      clearPictureBtn: 'text-[#4B6B91] dark:text-[#A9C9EC]',
      clearSelectionBtn: 'text-[#4B6B91] dark:text-[#A9C9EC] hover:text-[#2B66B8]',
      diagBox: 'bg-[#FCFEFF]/95 dark:bg-[#182C48]/85 border-[#A7CEF4] dark:border-[#4B86C8]',
      reqBox: 'bg-[#EFF7FF]/95 dark:bg-[#1B3354]/85 border-[#7EB6ED] dark:border-[#4B86C8]',
      reqItem: 'bg-[#FCFEFF]/95 dark:bg-[#14253D]/85 border-[#A7CEF4] dark:border-[#4B86C8]',
      footerNote: 'text-[#1B3554] dark:text-[#CFE5FA]',
      subHeaderNote: 'text-[#1B3554] dark:text-[#CFE5FA]',
      editSubHeaderNote: 'text-[#1B3554] dark:text-[#CFE5FA]',
      headerDivider: 'border-[#A7CEF4] dark:border-[#3D6CA8]/65',
    };
  }

  if (uiTheme === 'window_pixels') {
    return {
      overlay: 'bg-[#141633]/72 dark:bg-[#090A17]/80',
      bodyBg: 'bg-gradient-to-b from-[#FAF3E3] via-[#F2ECE2] to-[#E6E4FC] dark:from-[#222444] dark:via-[#1C1E3A] dark:to-[#141633]',
      divider: 'border-[#3A2C26]/30 dark:border-[#9694F0]/45',
      dividerSoft: 'border-[#3A2C26]/22 dark:border-[#7E7CE0]/40',
      headingText: 'text-[#3A2C26] dark:text-[#F4F2FF]',
      mutedText: 'text-[#6A5248] dark:text-[#C4C2F8]',
      subtleText: 'text-[#7C6358] dark:text-[#A9A7EB]',
      accentText: 'text-[#0E8FA3] dark:text-[#F5C758]',
      woodIcon: 'text-[#10A7BD] dark:text-[#F5C758]',
      dangerIcon: 'text-[#D63626] dark:text-[#FCA5A5]',
      dangerText: 'text-[#C82824] dark:text-[#FCA5A5]',
      alertIcon: 'text-[#D97706] dark:text-[#F5C758]',
      imageIcon: 'text-[#10A7BD] dark:text-[#26B9CE]',
      successText: 'text-[#157E40] dark:text-[#6EE7B7]',
      monoHighlight: 'text-[#3A2C26] dark:text-[#F5C758]',
      inputSurface: 'border-[#3A2C26] dark:border-[#9694F0] bg-[#FFFDF7] dark:bg-[#2B2E52] text-[#3A2C26] dark:text-[#F4F2FF] focus:border-[#10A7BD] dark:focus:border-[#F5C758]',
      inputPlaceholder: 'placeholder:text-[#8C7468]/75 dark:placeholder:text-[#9E9CE6]/75',
      optionSurface: 'bg-[#FAF3E3] text-[#3A2C26] dark:bg-[#252748] dark:text-[#F4F2FF]',
      checkboxAccent: 'accent-[#10A7BD]',
      focusRing: 'focus-visible:ring-[#10A7BD]',
      searchInput: 'text-[#3A2C26] dark:text-[#F4F2FF] placeholder:text-[#8C7468] dark:placeholder:text-[#9E9CE6]',
      searchIcon: 'text-[#10A7BD] dark:text-[#F5C758]',
      searchClear: 'text-[#6A5248] hover:text-[#F69B24] dark:text-[#C4C2F8] dark:hover:text-[#F5C758]',
      sortText: 'text-[#3A2C26] dark:text-[#F4F2FF]',
      emptyBox: 'border-[#3A2C26]/40 dark:border-[#9694F0] text-[#6A5248] dark:text-[#C4C2F8]',
      detailsWrap: 'border-[#3A2C26] dark:border-[#7E7CE0] divide-[#3A2C26]/15 dark:divide-[#7E7CE0]/35 bg-[#FFFDF7] dark:bg-[#2B2E52]/85',
      rowSelected: 'bg-[#F5C758]/35 dark:bg-[#383C6B]',
      rowHover: 'hover:bg-[#FAF3E3] dark:hover:bg-[#343866]',
      tileSelected: 'border-[#10A7BD] dark:border-[#F5C758] bg-[#E8FAFC] dark:bg-[#383C6B] ring-2 ring-[#10A7BD]/30 dark:ring-[#F5C758]/35 shadow-sm',
      tileIdle: 'border-[#3A2C26]/70 dark:border-[#7E7CE0] bg-[#FFFDF7] dark:bg-[#2B2E52]/85 hover:border-[#10A7BD] dark:hover:border-[#F5C758] hover:bg-[#FAF3E3] dark:hover:bg-[#343866]',
      cardSelected: 'border-[#10A7BD] dark:border-[#F5C758] bg-[#E8FAFC] dark:bg-[#383C6B] ring-2 ring-[#10A7BD]/30 dark:ring-[#F5C758]/35 shadow-sm -translate-y-0.5',
      cardIdle: 'border-[#3A2C26]/70 dark:border-[#7E7CE0] bg-[#FFFDF7] dark:bg-[#2B2E52]/85 hover:border-[#10A7BD] dark:hover:border-[#F5C758] hover:bg-[#FAF3E3] dark:hover:bg-[#343866] hover:-translate-y-0.5',
      itemSelected: 'border-[#10A7BD] dark:border-[#F5C758] bg-[#E8FAFC] dark:bg-[#383C6B] ring-2 ring-[#10A7BD]/30 dark:ring-[#F5C758]/35',
      itemIdle: 'border-[#3A2C26]/65 dark:border-[#7E7CE0] bg-[#FFFDF7] dark:bg-[#2B2E52]/85 hover:border-[#10A7BD] dark:hover:border-[#F5C758]',
      checkActive: 'bg-[#10A7BD] text-white',
      checkIdle: 'border-2 border-[#3A2C26]/55 dark:border-[#9694F0] text-transparent group-hover:border-[#10A7BD]',
      checkIdleCard: 'border-2 border-[#3A2C26]/55 dark:border-[#9694F0] bg-[#FFFDF7] dark:bg-[#222444] text-transparent group-hover:border-[#10A7BD]',
      thumbBox: 'border-[#3A2C26]/65 dark:border-[#7E7CE0] bg-[#FAF3E3] dark:bg-[#222444]',
      dropActive: 'focus:ring-2 focus:ring-[#10A7BD] border-[#10A7BD] dark:border-[#F5C758] bg-[#E8FAFC] dark:bg-[#383C6B]',
      dropIdle: 'focus:ring-2 focus:ring-[#10A7BD] border-[#3A2C26]/55 dark:border-[#9694F0] hover:border-[#10A7BD] dark:hover:border-[#F5C758] bg-[#FAF3E3]/80 dark:bg-[#2B2E52]/70',
      illusBase: 'bg-[#FFFDF7] dark:bg-[#2B2E52] hover:border-[#10A7BD] dark:hover:border-[#F5C758]',
      illusSelected: 'border-[#10A7BD] dark:border-[#F5C758] ring-2 ring-[#10A7BD]/35 dark:ring-[#F5C758]/35',
      illusIdle: 'border-[#3A2C26]/60 dark:border-[#7E7CE0]',
      previewPlaceholder: 'text-[#8C7468] dark:text-[#9E9CE6]',
      clearPictureBtn: 'text-[#6A5248] dark:text-[#C4C2F8]',
      clearSelectionBtn: 'text-[#6A5248] dark:text-[#C4C2F8] hover:text-[#F69B24]',
      diagBox: 'bg-[#FFFDF7] dark:bg-[#2B2E52] border-[#3A2C26]/70 dark:border-[#9694F0]',
      reqBox: 'bg-[#FAF3E3] dark:bg-[#2B2E52] border-[#3A2C26]/65 dark:border-[#9694F0]',
      reqItem: 'bg-[#FFFDF7] dark:bg-[#222444] border-[#3A2C26]/60 dark:border-[#7E7CE0]',
      footerNote: 'text-[#3A2C26] dark:text-[#C4C2F8]',
      subHeaderNote: 'text-[#3A2C26] dark:text-[#C4C2F8]',
      editSubHeaderNote: 'text-[#3A2C26] dark:text-[#C4C2F8]',
      headerDivider: 'border-[#3A2C26]/30 dark:border-[#9694F0]/45',
    };
  }

  return {
    overlay: 'bg-slate-950/65',
    bodyBg: 'bg-gradient-to-b from-[#F0F9FF] via-[#E0F2FE] to-[#BAE6FD] dark:from-[#1E293B] dark:via-[#1A2234] dark:to-[#0F172A]',
    divider: 'border-[#1C1C1C]/20 dark:border-[#CBD5E1]/25',
    dividerSoft: 'border-[#1C1C1C]/20 dark:border-[#CBD5E1]/25',
    headingText: 'text-[#1C1C1C] dark:text-[#F1F5F9]',
    mutedText: 'text-[#475569] dark:text-[#CBD5E1]',
    subtleText: 'text-[#64748B] dark:text-[#94A3B8]',
    accentText: 'text-[#0284C7] dark:text-[#38BDF8]',
    woodIcon: 'text-[#1C1C1C] dark:text-[#0F172A]',
    dangerIcon: 'text-[#DC2626] dark:text-[#991B1B]',
    dangerText: 'text-[#DC2626] dark:text-[#FCA5A5]',
    alertIcon: 'text-[#FF6B35] dark:text-[#FFC02A]',
    imageIcon: 'text-[#0284C7] dark:text-[#38BDF8]',
    successText: 'text-[#15803D] dark:text-[#4ADE80]',
    monoHighlight: 'text-[#1C1C1C] dark:text-[#38BDF8]',
    inputSurface: 'border-[#1C1C1C] dark:border-[#CBD5E1] bg-white dark:bg-[#1E293B] text-[#1C1C1C] dark:text-[#F1F5F9] focus:border-[#0284C7] dark:focus:border-[#38BDF8]',
    inputPlaceholder: 'placeholder:text-[#64748B]/75 dark:placeholder:text-[#94A3B8]/75',
    optionSurface: 'bg-white text-[#1C1C1C] dark:bg-[#1E293B] dark:text-[#F1F5F9]',
    checkboxAccent: 'accent-[#FF6B35]',
    focusRing: 'focus-visible:ring-[#1C1C1C]',
    searchInput: 'text-[#1C1C1C] dark:text-[#F1F5F9] placeholder:text-[#64748B] dark:placeholder:text-[#94A3B8]',
    searchIcon: 'text-[#1C1C1C] dark:text-[#E2E8F0]',
    searchClear: 'text-[#1C1C1C] hover:text-[#FF6B35] dark:text-[#CBD5E1] dark:hover:text-[#FF8A50]',
    sortText: 'text-[#1C1C1C]',
    emptyBox: 'border-[#1C1C1C]/35 dark:border-[#CBD5E1]/40 text-[#475569] dark:text-[#CBD5E1]',
    detailsWrap: 'border-[#1C1C1C] dark:border-[#CBD5E1] divide-[#1C1C1C]/15 dark:divide-[#CBD5E1]/20 bg-white dark:bg-[#243042] shadow-[2px_2px_0_#1C1C1C] dark:shadow-[2px_2px_0_#CBD5E1]',
    rowSelected: 'bg-[#E0F2FE] dark:bg-[#1E3A5F]',
    rowHover: 'hover:bg-[#F0F9FF] dark:hover:bg-[#334155]/70',
    tileSelected: 'border-[#1C1C1C] dark:border-[#FFC02A] bg-[#E0F2FE] dark:bg-[#1E3A5F] ring-2 ring-[#61C6FF] dark:ring-[#FFC02A]/45 shadow-[3px_3px_0_#1C1C1C] dark:shadow-[3px_3px_0_#FFC02A]',
    tileIdle: 'border-[#1C1C1C] dark:border-[#CBD5E1] bg-white dark:bg-[#243042] hover:border-[#1C1C1C] dark:hover:border-[#CBD5E1] hover:bg-[#F0F9FF] dark:hover:bg-[#2D3B50] shadow-[2px_2px_0_#1C1C1C] dark:shadow-[2px_2px_0_#CBD5E1]',
    cardSelected: 'border-[#1C1C1C] dark:border-[#FFC02A] bg-[#E0F2FE] dark:bg-[#1E3A5F] ring-2 ring-[#61C6FF] dark:ring-[#FFC02A]/45 shadow-[3px_3px_0_#1C1C1C] dark:shadow-[3px_3px_0_#FFC02A] -translate-y-0.5',
    cardIdle: 'border-[#1C1C1C] dark:border-[#CBD5E1] bg-white dark:bg-[#243042] hover:border-[#1C1C1C] dark:hover:border-[#CBD5E1] hover:bg-[#F0F9FF] dark:hover:bg-[#2D3B50] shadow-[2px_2px_0_#1C1C1C] dark:shadow-[2px_2px_0_#CBD5E1] hover:-translate-y-0.5',
    itemSelected: 'border-[#1C1C1C] dark:border-[#FFC02A] bg-[#E0F2FE] dark:bg-[#1E3A5F] ring-2 ring-[#61C6FF] dark:ring-[#FFC02A]/45 shadow-[2px_2px_0_#1C1C1C] dark:shadow-[2px_2px_0_#FFC02A]',
    itemIdle: 'border-[#1C1C1C]/75 dark:border-[#CBD5E1]/70 bg-white dark:bg-[#243042] hover:border-[#1C1C1C] dark:hover:border-[#CBD5E1] hover:bg-[#F0F9FF] dark:hover:bg-[#2C3B50]',
    checkActive: 'bg-[#FF6B35] text-white border border-[#1C1C1C] dark:border-[#CBD5E1]',
    checkIdle: 'border-2 border-[#1C1C1C]/45 dark:border-[#CBD5E1]/55 text-transparent group-hover:border-[#FF6B35]',
    checkIdleCard: 'border-2 border-[#1C1C1C]/45 dark:border-[#CBD5E1]/55 bg-white dark:bg-[#1E293B] text-transparent group-hover:border-[#FF6B35]',
    thumbBox: 'border-[#1C1C1C] dark:border-[#CBD5E1] bg-[#F8FAFC] dark:bg-[#1E293B]',
    dropActive: 'focus:ring-2 focus:ring-[#1C1C1C] border-[#0284C7] dark:border-[#38BDF8] bg-[#E0F2FE] dark:bg-[#1E3A5F]',
    dropIdle: 'focus:ring-2 focus:ring-[#1C1C1C] border-[#1C1C1C]/45 dark:border-[#CBD5E1]/55 hover:border-[#0284C7] dark:hover:border-[#38BDF8] bg-[#F8FAFC] dark:bg-[#1E293B]',
    illusBase: 'bg-white dark:bg-[#1E293B] hover:border-[#0284C7] dark:hover:border-[#38BDF8]',
    illusSelected: 'border-[#FF6B35] dark:border-[#FFC02A] ring-2 ring-[#FF6B35]/35 dark:ring-[#FFC02A]/35',
    illusIdle: 'border-[#1C1C1C]/40 dark:border-[#CBD5E1]/40',
    previewPlaceholder: 'text-[#64748B] dark:text-[#94A3B8]',
    clearPictureBtn: 'text-[#475569] dark:text-[#CBD5E1]',
    clearSelectionBtn: 'text-[#475569] dark:text-[#CBD5E1] hover:text-[#FF6B35]',
    diagBox: 'bg-white dark:bg-[#1E293B] border-[#1C1C1C] dark:border-[#CBD5E1]',
    reqBox: 'bg-[#FFFBEB] dark:bg-[#1E293B] border-[#1C1C1C] dark:border-[#CBD5E1]',
    reqItem: 'bg-white dark:bg-[#243042] border-[#1C1C1C]/65 dark:border-[#CBD5E1]/65',
    footerNote: 'text-[#1C1C1C] dark:text-[#F1F5F9]',
    subHeaderNote: 'text-[#1C1C1C] dark:text-[#F1F5F9]',
    editSubHeaderNote: 'text-[#1C1C1C] dark:text-[#F1F5F9]',
    headerDivider: 'border-[#1C1C1C]/25 dark:border-[#CBD5E1]/25',
  };
}

const VocabItemEditor: React.FC<VocabEditorProps> = ({
  folderId,
  folders,
  editingItem,
  uiTheme = 'simple_to',
  onSaveItem,
  onCancelEdit,
  onPlayClick,
  onPlaySuccess,
}) => {
  const modalTheme = getModalThemeTokens(uiTheme);
  const [targetFolderId, setTargetFolderId] = useState(editingItem?.folderId || folderId);
  const [text, setText] = useState(editingItem?.text || '');
  const [mode, setMode] = useState<GameMode>(editingItem?.mode || 'spelling');
  const [modeManuallyEdited, setModeManuallyEdited] = useState(Boolean(editingItem));
  const [category, setCategory] = useState(editingItem?.category || '');
  const [hint, setHint] = useState(editingItem?.hint || '');
  const [hintManuallyEdited, setHintManuallyEdited] = useState(Boolean(editingItem?.hint));
  const [categoryManuallyEdited, setCategoryManuallyEdited] = useState(Boolean(editingItem?.category));
  const [imageUrl, setImageUrl] = useState<string | null>(editingItem?.imageUrl || null);
  const [imageName, setImageName] = useState<string | null>(editingItem?.imageName || null);
  const [hasCustomImage, setHasCustomImage] = useState(Boolean(editingItem?.imageName || editingItem?.imageUrl));
  const [loadedImageOptions, setLoadedImageOptions] = useState<AutoLoadedImageOption[]>([]);
  const [isLoadingImages, setIsLoadingImages] = useState(false);
  const [lastLoadedQuery, setLastLoadedQuery] = useState<string | null>(null);
  const [imageLoadStatus, setImageLoadStatus] = useState<string | null>(null);
  const [hoveredPreview, setHoveredPreview] = useState<{
    imageUrl: string;
    label: string;
    sourceLabel: string;
    placeBottom: boolean;
  } | null>(null);
  const [isDraggingOver, setIsDraggingOver] = useState(false);
  const [showIllusSearch, setShowIllusSearch] = useState(false);
  const [illusQuery, setIllusQuery] = useState('');
  const [illusCategory, setIllusCategory] = useState('All');
  const [error, setError] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const activeLookupAbortRef = useRef<AbortController | null>(null);
  const lookupSeqRef = useRef(0);

  const inferModeFromText = (raw: string): GameMode => {
    const words = raw.trim().split(/\s+/).filter(Boolean);
    return words.length >= 2 ? 'sentence' : 'spelling';
  };

  useEffect(() => {
    const clearHover = () => setHoveredPreview(null);
    window.addEventListener('scroll', clearHover, true);
    return () => {
      window.removeEventListener('scroll', clearHover, true);
      activeLookupAbortRef.current?.abort();
    };
  }, []);

  useEffect(() => {
    activeLookupAbortRef.current?.abort();
    lookupSeqRef.current += 1;
    setIsLoadingImages(false);
    setLoadedImageOptions([]);
    setLastLoadedQuery(null);
    setImageLoadStatus(null);
    setHoveredPreview(null);
    if (editingItem) {
      setTargetFolderId(editingItem.folderId || folderId);
      setText(editingItem.text);
      setMode(editingItem.mode || inferModeFromText(editingItem.text));
      setModeManuallyEdited(true);
      setCategory(editingItem.category || '');
      setHint(editingItem.hint || '');
      setHintManuallyEdited(Boolean(editingItem.hint));
      setCategoryManuallyEdited(Boolean(editingItem.category));
      setImageUrl(editingItem.imageUrl || null);
      setImageName(editingItem.imageName || null);
      setHasCustomImage(Boolean(editingItem.imageUrl));
      setError(null);
    } else {
      setTargetFolderId(folderId);
      setText('');
      setMode('spelling');
      setModeManuallyEdited(false);
      setCategory('');
      setHint('');
      setHintManuallyEdited(false);
      setCategoryManuallyEdited(false);
      setImageUrl(null);
      setImageName(null);
      setHasCustomImage(false);
      setError(null);
    }
  }, [editingItem, folderId]);

  const showEnlargedPreview = (
    el: HTMLElement,
    url: string,
    label: string,
    sourceLabel: string
  ) => {
    const rect = el.getBoundingClientRect();
    const midY = rect.top + rect.height / 2;
    const placeBottom =
      typeof window !== 'undefined' ? midY <= window.innerHeight * 0.46 : false;
    setHoveredPreview({ imageUrl: url, label, sourceLabel, placeBottom });
  };

  const handleLoadImages = async () => {
    onPlayClick();
    const clean = (text.trim() || category.trim()).trim();
    if (clean.length < 2) {
      setError('Type a word or sentence first, then click Load Images.');
      return;
    }
    setError(null);
    const match = findMatchingIllustration(clean);
    if (!category.trim()) {
      setCategory(match.category);
    }

    const isRefresh = lastLoadedQuery === clean.toLowerCase();
    activeLookupAbortRef.current?.abort();
    const controller = new AbortController();
    activeLookupAbortRef.current = controller;
    const seq = ++lookupSeqRef.current;

    setIsLoadingImages(true);
    setHoveredPreview(null);
    setImageLoadStatus(`Loading images for "${clean}"...`);

    try {
      const result = await autoLoadItemImage(clean, {
        limit: 12,
        bypassCache: isRefresh,
        signal: controller.signal,
      });
      if (seq !== lookupSeqRef.current) return;

      setLoadedImageOptions(result.options);
      setLastLoadedQuery(clean.toLowerCase());

      if (result.fromNetwork) {
        setImageLoadStatus(
          `Loaded ${result.options.length} ${result.options.length === 1 ? 'image' : 'images'} for "${result.queryUsed}" — hover to enlarge, click to select`
        );
      } else {
        setImageLoadStatus(
          'No online photos found — showing built-in illustration match'
        );
      }
    } catch (err) {
      if (err instanceof DOMException && err.name === 'AbortError') return;
      if (seq !== lookupSeqRef.current) return;
      setImageLoadStatus('Could not load online images right now. Try again or pick a built-in illustration.');
    } finally {
      if (seq === lookupSeqRef.current) {
        setIsLoadingImages(false);
      }
    }
  };

  const handleTextChange = (val: string) => {
    setText(val);
    setError(null);
    const trimmed = val.trim();
    if (!trimmed) {
      if (!categoryManuallyEdited) setCategory('');
      if (!hintManuallyEdited) setHint('');
      if (!hasCustomImage) {
        setImageUrl(null);
        setImageName(null);
      }
      setLoadedImageOptions([]);
      setLastLoadedQuery(null);
      setImageLoadStatus(null);
      setHoveredPreview(null);
      return;
    }

    const inferredMode = inferModeFromText(trimmed);
    const activeMode = modeManuallyEdited ? mode : inferredMode;
    if (!modeManuallyEdited) {
      setMode(inferredMode);
    }
    const nextCat = categoryManuallyEdited && category.trim() ? category : autoCategorize(trimmed);
    if (!categoryManuallyEdited) {
      setCategory(nextCat);
    }
    if (!hintManuallyEdited) {
      setHint(autoGenerateHint(trimmed, activeMode, nextCat));
    }
    if (!hasCustomImage) {
      const matched = findMatchingIllustration(trimmed);
      setImageUrl(matched.preset ? matched.imageUrl : null);
      setImageName(matched.preset ? `Built-in: ${matched.preset.label}` : null);
    }
  };

  const handleAutoHint = () => {
    onPlayClick();
    if (!text.trim()) {
      setError('Type a word or sentence first so a hint can be generated.');
      return;
    }
    const nextHint = autoGenerateHint(text.trim(), mode, category);
    setHint(nextHint);
    setHintManuallyEdited(false);
  };

  const processImageFile = (file: File) => {
    const validTypes = ['image/png', 'image/jpeg', 'image/jpg', 'image/webp'];
    if (!validTypes.includes(file.type) && !/\.(png|jpe?g|webp)$/i.test(file.name)) {
      setError('Please choose a PNG, JPEG, JPG, or WEBP image file.');
      return;
    }
    if (file.size > 3 * 1024 * 1024) {
      setError('Image must be smaller than 3 MB.');
      return;
    }
    const reader = new FileReader();
    reader.onload = ev => {
      activeLookupAbortRef.current?.abort();
      setIsLoadingImages(false);
      setImageUrl(ev.target?.result as string);
      setImageName(file.name);
      setHasCustomImage(true);
      setError(null);
    };
    reader.onerror = () => setError('Could not read image file.');
    reader.readAsDataURL(file);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanText = text.trim();
    if (!cleanText) {
      setError('Please enter a word or sentence first.');
      return;
    }

    const words = cleanText.split(/\s+/).filter(Boolean);
    const resolvedMode: GameMode = modeManuallyEdited ? mode : words.length >= 2 ? 'sentence' : 'spelling';
    if (resolvedMode === 'spelling' && words.length === 1) {
      const letters = cleanText.replace(/[^A-Za-z0-9]/g, '');
      if (letters.length < 2) {
        setError('Single words must contain at least 2 letters.');
        return;
      }
    }

    const matched = findMatchingIllustration(cleanText);
    const resolvedCategory = category.trim() || matched.category || autoCategorize(cleanText);
    const resolvedHint = hint.trim() || autoGenerateHint(cleanText, resolvedMode, resolvedCategory);
    const resolvedImage = imageUrl || matched.imageUrl;

    onSaveItem(
      {
        folderId: targetFolderId || folderId,
        text: cleanText,
        mode: resolvedMode,
        category: resolvedCategory,
        hint: resolvedHint,
        imageUrl: resolvedImage,
        imageName:
          imageName ||
          (matched.preset ? `Built-in: ${matched.preset.label}` : 'Letter badge'),
        isCustom: true,
      },
      editingItem?.id
    );

    onPlaySuccess();

    if (!editingItem) {
      activeLookupAbortRef.current?.abort();
      lookupSeqRef.current += 1;
      setText('');
      setCategory('');
      setHint('');
      setHintManuallyEdited(false);
      setCategoryManuallyEdited(false);
      setImageUrl(null);
      setImageName(null);
      setHasCustomImage(false);
      setLoadedImageOptions([]);
      setLastLoadedQuery(null);
      setImageLoadStatus(null);
      setIsLoadingImages(false);
      setHoveredPreview(null);
      setError(null);
    }
  };

  const trimmed = text.trim();
  const wordParts = trimmed ? trimmed.split(/\s+/).filter(Boolean) : [];
  const isMultiWord = wordParts.length >= 2;
  const tokenCount = isMultiWord
    ? wordParts.length
    : trimmed.replace(/[^A-Za-z0-9]/g, '').length;

  const searchedIllustrations = useMemo(
    () => searchIllustrations(illusQuery, illusCategory),
    [illusQuery, illusCategory]
  );

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-4"
    >
      {/* Folder Selector */}
      <div>
        <label className={`block text-xs font-bold mb-1 ${modalTheme.headingText}`}>
          Folder
        </label>
        <select
          value={targetFolderId}
          onChange={e => setTargetFolderId(e.target.value)}
          className={`w-full px-3.5 py-2.5 rounded-xl border-2 text-xs sm:text-sm font-bold focus:outline-none cursor-pointer ${modalTheme.inputSurface}`}
        >
          {folders.map(f => (
            <option
              key={f.id}
              value={f.id}
              className={modalTheme.optionSurface}
            >
              {f.name}
            </option>
          ))}
        </select>
      </div>

      {/* Text Input */}
      <div>
        <div className="flex items-center justify-between mb-1">
          <label className={`text-xs font-bold ${modalTheme.headingText}`}>
            Word or Sentence (2+ letters for a word, or 2+ words for a sentence)
          </label>
          <span className={`text-xs font-bold tabular-nums ${modalTheme.mutedText}`}>
            {tokenCount} {isMultiWord ? 'words' : 'letters'}
          </span>
        </div>
        <input
          type="text"
          value={text}
          onChange={e => handleTextChange(e.target.value)}
          placeholder="e.g. BUTTERFLY or Happy puppies chase yellow balls"
          autoFocus
          className={`w-full px-3.5 py-2.5 rounded-xl border-2 font-bold text-sm focus:outline-none ${modalTheme.inputSurface} ${modalTheme.inputPlaceholder}`}
        />
      </div>

      {/* Auto Categorization & Auto Creating Hint */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        <div>
          <div className="flex items-center justify-between mb-1">
            <label className={`text-xs font-bold ${modalTheme.headingText}`}>
              Category (Auto-categorized)
            </label>
            <button
              type="button"
              onClick={() => {
                onPlayClick();
                if (!text.trim()) return;
                setCategory(autoCategorize(text.trim()));
                setCategoryManuallyEdited(false);
              }}
              className={`text-[11px] font-bold hover:underline cursor-pointer ${modalTheme.accentText}`}
            >
              Auto-Categorize
            </button>
          </div>
          <input
            type="text"
            value={category}
            onChange={e => {
              setCategory(e.target.value);
              setCategoryManuallyEdited(true);
            }}
            placeholder="Auto-filled as you type..."
            className={`w-full px-3 py-2 rounded-xl border-2 text-xs font-semibold focus:outline-none ${modalTheme.inputSurface} ${modalTheme.inputPlaceholder}`}
          />
        </div>

        <div>
          <div className="flex items-center justify-between mb-1">
            <label className={`text-xs font-bold ${modalTheme.headingText}`}>
              Clue / Hint (Auto-created)
            </label>
            <button
              type="button"
              onClick={handleAutoHint}
              className={`inline-flex items-center gap-1 text-[11px] font-bold hover:underline cursor-pointer ${modalTheme.accentText}`}
            >
              <Sparkles className="w-3 h-3" />
              <span>Auto-Create Hint</span>
            </button>
          </div>
          <input
            type="text"
            value={hint}
            onChange={e => {
              setHint(e.target.value);
              setHintManuallyEdited(true);
            }}
            placeholder="Auto-generated clue for kids..."
            className={`w-full px-3 py-2 rounded-xl border-2 text-xs font-semibold focus:outline-none ${modalTheme.inputSurface} ${modalTheme.inputPlaceholder}`}
          />
        </div>
      </div>

      {/* Picture Picker: On-Demand Load Images (10+ choices with hover zoom), Built-in Library, Drag & Drop */}
      <div className="ui-sprite-card p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2.5">
          <div className="min-w-0">
            <span className={`text-xs font-bold flex items-center gap-1.5 ${modalTheme.headingText}`}>
              <ImageIcon className={`w-4 h-4 shrink-0 ${modalTheme.imageIcon}`} />
              <span>Image</span>
            </span>
            <p className={`text-[11px] font-semibold mt-0.5 truncate ${modalTheme.mutedText}`}>
              {imageLoadStatus || 'Click Load Images to fetch matching pictures to choose from'}
            </p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => void handleLoadImages()}
              disabled={isLoadingImages}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl ui-sprite-btn-gold ui-sheet-font font-bold text-xs cursor-pointer whitespace-nowrap disabled:opacity-60"
            >
              {isLoadingImages ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <Wand2 className="w-3.5 h-3.5" />
              )}
              <span>{isLoadingImages ? 'Loading...' : 'Load Images'}</span>
            </button>
            <button
              type="button"
              onClick={() => {
                onPlayClick();
                setShowIllusSearch(prev => !prev);
              }}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl ui-sprite-btn-wood ui-sheet-font font-bold text-xs cursor-pointer whitespace-nowrap"
            >
              <Search className={`w-3.5 h-3.5 ${modalTheme.woodIcon}`} />
              <span>{showIllusSearch ? 'Hide Built-in' : `Built-in (${ILLUSTRATION_LIBRARY.length})`}</span>
            </button>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row items-center gap-4">
          <div
            onMouseEnter={e => {
              if (!imageUrl) return;
              showEnlargedPreview(
                e.currentTarget,
                imageUrl,
                imageName || text.trim() || 'Selected image',
                'Selected'
              );
            }}
            onMouseLeave={() => setHoveredPreview(null)}
            className={`relative w-24 h-24 rounded-2xl border-2 flex items-center justify-center shrink-0 overflow-hidden transition-transform duration-150 ${
              imageUrl ? 'cursor-zoom-in hover:scale-105' : ''
            } ${modalTheme.thumbBox}`}
          >
            {imageUrl ? (
              <img
                src={imageUrl}
                alt={text.trim() || 'Word illustration'}
                referrerPolicy="no-referrer"
                className={`w-full h-full ${isRasterImageUrl(imageUrl) ? 'object-cover' : 'object-contain p-2'}`}
              />
            ) : (
              <span className={`text-[11px] font-bold text-center px-2 ${modalTheme.previewPlaceholder}`}>
                No image
              </span>
            )}
            {isLoadingImages && (
              <div className="absolute inset-0 bg-slate-950/35 backdrop-blur-[1px] flex items-center justify-center">
                <Loader2 className="w-6 h-6 text-white animate-spin drop-shadow" />
              </div>
            )}
          </div>

          <div
            tabIndex={0}
            onDragOver={e => {
              e.preventDefault();
              setIsDraggingOver(true);
            }}
            onDragLeave={() => setIsDraggingOver(false)}
            onDrop={e => {
              e.preventDefault();
              setIsDraggingOver(false);
              if (e.dataTransfer.files?.[0]) processImageFile(e.dataTransfer.files[0]);
            }}
            onPaste={e => {
              const items = e.clipboardData?.items;
              if (!items) return;
              for (const item of items) {
                if (item.type.indexOf('image') !== -1) {
                  const file = item.getAsFile();
                  if (file) {
                    e.preventDefault();
                    processImageFile(file);
                    break;
                  }
                }
              }
            }}
            onClick={async () => {
              try {
                if (typeof navigator !== 'undefined' && navigator.clipboard?.read) {
                  const clipboardItems = await navigator.clipboard.read();
                  for (const clipboardItem of clipboardItems) {
                    const imageType = clipboardItem.types.find(t => t.startsWith('image/'));
                    if (imageType) {
                      const blob = await clipboardItem.getType(imageType);
                      const file = new File([blob], 'pasted-image.png', { type: imageType });
                      processImageFile(file);
                      return;
                    }
                  }
                }
              } catch {
                // Clipboard read permission might not be granted
              }
            }}
            onDoubleClick={() => fileInputRef.current?.click()}
            className={`flex-1 w-full rounded-2xl border-2 border-dashed p-4 text-center cursor-pointer transition-colors outline-none select-none ${
              isDraggingOver ? modalTheme.dropActive : modalTheme.dropIdle
            }`}
          >
            <input
              ref={fileInputRef}
              type="file"
              accept="image/png, image/jpeg, image/jpg, image/webp"
              className="hidden"
              onChange={e => {
                if (e.target.files?.[0]) processImageFile(e.target.files[0]);
                e.target.value = '';
              }}
            />
            <div className={`text-xs font-bold truncate ${modalTheme.headingText}`}>
              {imageName || 'Drop an image, double-click to browse, or click / Ctrl+V to paste'}
            </div>
            <div className={`text-[11px] font-semibold mt-1 ${modalTheme.mutedText}`}>
              Or click Load Images above to choose from 10+ pictures · PNG, JPG, WEBP up to 3 MB
            </div>
          </div>
        </div>

        {/* Loaded Images Selection Grid with Enlarged Hover Preview */}
        {isLoadingImages && loadedImageOptions.length === 0 && (
          <div className={`pt-3 border-t border-dashed space-y-2.5 ${modalTheme.dividerSoft}`}>
            <span className={`block text-[11px] font-bold ${modalTheme.mutedText}`}>
              Fetching images...
            </span>
            <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-2.5">
              {Array.from({ length: 12 }).map((_, i) => (
                <div
                  key={i}
                  className={`aspect-square rounded-xl border-2 animate-pulse opacity-60 ${modalTheme.thumbBox}`}
                />
              ))}
            </div>
          </div>
        )}

        {loadedImageOptions.length > 0 && (
          <div className={`pt-3 border-t border-dashed space-y-2.5 ${modalTheme.dividerSoft}`}>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className={`text-[11px] font-bold tabular-nums ${modalTheme.headingText}`}>
                {loadedImageOptions.length} loaded {loadedImageOptions.length === 1 ? 'image' : 'images'}
                <span className={`font-semibold ${modalTheme.mutedText}`}>
                  {' '}· Hover to enlarge · Click to select
                </span>
              </span>
            </div>
            <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-2.5">
              {loadedImageOptions.map((opt, idx) => {
                const isPicked = imageUrl === opt.imageUrl;
                const sourceLabel =
                  opt.source === 'wikipedia'
                    ? 'Wikipedia'
                    : opt.source === 'wikimedia'
                      ? 'Wikimedia'
                      : 'Built-in';
                return (
                  <button
                    key={`${opt.source}-${idx}`}
                    type="button"
                    onClick={() => {
                      onPlayClick();
                      setImageUrl(opt.imageUrl);
                      setImageName(
                        opt.source === 'builtin' ? opt.label : `Selected: ${opt.label}`
                      );
                      setHasCustomImage(true);
                      setHoveredPreview(null);
                    }}
                    onMouseEnter={e =>
                      showEnlargedPreview(e.currentTarget, opt.imageUrl, opt.label, sourceLabel)
                    }
                    onMouseLeave={() => setHoveredPreview(null)}
                    onFocus={e =>
                      showEnlargedPreview(e.currentTarget, opt.imageUrl, opt.label, sourceLabel)
                    }
                    onBlur={() => setHoveredPreview(null)}
                    aria-label={`Select image: ${opt.label}`}
                    className={`group relative aspect-square rounded-xl border-2 overflow-hidden cursor-pointer transition-all duration-150 hover:scale-110 hover:z-20 hover:shadow-xl focus:outline-none focus:scale-110 focus:z-20 ${modalTheme.illusBase} ${
                      isPicked ? modalTheme.illusSelected : modalTheme.illusIdle
                    }`}
                  >
                    <img
                      src={opt.imageUrl}
                      alt={opt.label}
                      referrerPolicy="no-referrer"
                      className={`w-full h-full transition-transform duration-200 group-hover:scale-105 ${
                        isRasterImageUrl(opt.imageUrl) ? 'object-cover' : 'object-contain p-2'
                      }`}
                    />
                    {isPicked && (
                      <span
                        className={`absolute top-1.5 right-1.5 w-5 h-5 rounded-full flex items-center justify-center shadow ${modalTheme.checkActive}`}
                        aria-hidden="true"
                      >
                        <Check className="w-3 h-3 stroke-[3]" />
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Viewport-safe Floating Enlarged Preview on Hover (portaled to body so overflow/transform never clips it) */}
        {hoveredPreview &&
          typeof document !== 'undefined' &&
          createPortal(
            <div
              aria-hidden="true"
              className={`fixed left-1/2 -translate-x-1/2 z-[200] w-72 sm:w-96 rounded-2xl border-2 shadow-2xl overflow-hidden pointer-events-none bg-white/95 dark:bg-slate-900/95 border-amber-500/80 dark:border-amber-400/75 backdrop-blur-md transition-opacity duration-150 ${
                hoveredPreview.placeBottom ? 'bottom-5 sm:bottom-7' : 'top-5 sm:top-7'
              }`}
            >
              <div className={`w-full h-56 sm:h-64 flex items-center justify-center p-2 ${modalTheme.thumbBox}`}>
                <img
                  src={hoveredPreview.imageUrl}
                  alt={hoveredPreview.label}
                  referrerPolicy="no-referrer"
                  className="max-w-full max-h-full w-full h-full object-contain rounded-lg"
                />
              </div>
              <div className="px-3.5 py-2 flex items-center justify-between gap-2 text-xs border-t border-slate-200/80 dark:border-slate-700/80">
                <span className="font-bold text-slate-900 dark:text-slate-100 truncate">
                  {hoveredPreview.label}
                </span>
                <span className="font-semibold text-slate-500 dark:text-slate-400 shrink-0 text-[11px]">
                  {hoveredPreview.sourceLabel}
                </span>
              </div>
            </div>,
            document.body
          )}

        {showIllusSearch && (
          <div className={`pt-2.5 border-t border-dashed space-y-2 ${modalTheme.dividerSoft}`}>
            <div className="flex flex-col sm:flex-row sm:items-center gap-2">
              <input
                type="text"
                value={illusQuery}
                onChange={e => setIllusQuery(e.target.value)}
                placeholder="Search built-in illustrations (e.g. puppy, apple, rocket)..."
                className={`flex-1 px-3 py-1.5 rounded-xl border-2 text-xs font-semibold focus:outline-none ${modalTheme.inputSurface} ${modalTheme.inputPlaceholder}`}
              />
              <span className={`text-[11px] font-bold tabular-nums whitespace-nowrap ${modalTheme.mutedText}`}>
                {searchedIllustrations.length} / {ILLUSTRATION_LIBRARY.length}
              </span>
            </div>

            <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
              {ILLUSTRATION_CATEGORIES.map(cat => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => {
                    onPlayClick();
                    setIllusCategory(cat);
                  }}
                  className={`px-3 py-1 rounded-xl ui-sheet-font text-[11px] font-bold whitespace-nowrap shrink-0 cursor-pointer ${
                    illusCategory === cat
                      ? 'ui-sprite-btn-gold'
                      : 'ui-sprite-btn-wood opacity-90'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-4 sm:grid-cols-6 md:grid-cols-8 gap-2 max-h-56 overflow-y-auto overscroll-contain p-1">
              {searchedIllustrations.length > 0 ? (
                searchedIllustrations.map(preset => (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => {
                      onPlayClick();
                      setImageUrl(preset.imageUrl);
                      setImageName(preset.label);
                      setHasCustomImage(true);
                      if (!category.trim()) setCategory(preset.category);
                    }}
                    className={`p-1.5 rounded-xl border-2 text-center transition-colors cursor-pointer ${modalTheme.illusBase} ${
                      imageUrl === preset.imageUrl ? modalTheme.illusSelected : modalTheme.illusIdle
                    }`}
                  >
                    <img
                      src={preset.imageUrl}
                      alt={preset.label}
                      loading="lazy"
                      decoding="async"
                      className="w-10 h-10 mx-auto object-contain"
                    />
                    <div className={`text-[10px] font-bold truncate mt-1 ${modalTheme.headingText}`}>
                      {preset.label}
                    </div>
                  </button>
                ))
              ) : (
                <div className={`col-span-full py-5 text-center text-xs font-semibold ${modalTheme.mutedText}`}>
                  No pictures matched "{illusQuery}".
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {error && (
        <div className="p-2.5 rounded-xl bg-[#FCE8E6] dark:bg-[#6E2A26]/85 border-2 border-[#F45E58] text-[#9E1C19] dark:text-[#FFD6D2] text-xs font-bold">
          {error}
        </div>
      )}

      <div className={`flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-dashed ${modalTheme.dividerSoft}`}>
        {imageUrl ? (
          <button
            type="button"
            onClick={() => {
              onPlayClick();
              setImageUrl(null);
              setImageName(null);
              setHasCustomImage(true);
            }}
            className={`text-xs font-bold hover:text-[#DF3D37] dark:hover:text-[#FF8580] cursor-pointer ${modalTheme.clearPictureBtn}`}
          >
            Clear Picture
          </button>
        ) : (
          <span />
        )}

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => {
              onPlayClick();
              onCancelEdit();
            }}
            className="px-4 py-2 rounded-xl ui-sprite-btn-wood ui-sheet-font font-bold text-sm cursor-pointer whitespace-nowrap"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="inline-flex items-center gap-2 px-5 py-2 rounded-xl ui-sprite-btn-gold ui-sheet-font font-extrabold text-sm cursor-pointer whitespace-nowrap"
          >
            {editingItem ? <Check className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
            <span>{editingItem ? 'Save Changes' : 'Add Item'}</span>
          </button>
        </div>
      </div>
    </form>
  );
};

export const SettingsModal: React.FC<SettingsModalProps> = ({
  isOpen,
  onClose,
  initialTab = 'library',
  audioScope = 'game',
  settings,
  onUpdateSettings,
  folders,
  onUpdateFolders,
  items,
  onUpdateItems,
  onSelectPlayItem,
  githubStatus,
  isGitHubOnline,
  githubConnectionDetail,
  lastGitHubSyncError,
  lastGitHubSyncedAt,
  autoSaveFixAttempted,
  isSyncingOnline,
  onRefreshGitHubStatus,
  onSaveOnlineToGitHub,
  onLoadOnlineFromGitHub,
  onFixAutoSaveConnection,
}) => {
  const effectiveUiTheme: UiThemeId = settings.uiTheme;
  const sprites = getActiveUiThemeSprites(effectiveUiTheme);
  const modalTheme = getModalThemeTokens(effectiveUiTheme);
  const playUiClick = () => {
    if (audioScope === 'launcher') {
      launcherSound.playTap();
    } else {
      sound.playClick();
    }
  };
  const playUiSuccess = () => {
    if (audioScope === 'launcher') {
      launcherSound.playThemeConfirm();
    } else {
      sound.playRewardChime();
    }
  };
  const [activeTab, setActiveTab] = useState<SettingsTab>(initialTab);

  useEffect(() => {
    if (isOpen) {
      setActiveTab(initialTab);
    }
  }, [isOpen, initialTab]);

  // Folder Library Tab State (independent search, sort & view controls for Folders and Items)
  const [initialLibraryPrefs] = useState(() => loadLibraryBrowserPrefs());
  const [searchQuery, setSearchQuery] = useState('');
  const [sortOption, setSortOption] = useState<SortOption>(initialLibraryPrefs.sortOption);
  const [viewMode, setViewMode] = useState<LibraryViewMode>(initialLibraryPrefs.viewMode);
  const [itemSearchQuery, setItemSearchQuery] = useState('');
  const [itemSortOption, setItemSortOption] = useState<ItemSortOption>(
    initialLibraryPrefs.itemSortOption
  );
  const [itemViewMode, setItemViewMode] = useState<LibraryViewMode>(
    initialLibraryPrefs.itemViewMode
  );
  const itemsRef = useRef(items);
  itemsRef.current = items;

  const [selectedLibraryFolderId, setSelectedLibraryFolderId] = useState<string>(
    settings.selectedFolderId || DEFAULT_FOLDER_ID
  );

  useEffect(() => {
    try {
      localStorage.setItem(
        LIBRARY_PREFS_STORAGE_KEY,
        JSON.stringify({ viewMode, sortOption, itemViewMode, itemSortOption })
      );
    } catch {
      // Ignore storage write errors
    }
  }, [viewMode, sortOption, itemViewMode, itemSortOption]);
  const [selectedLibraryItemId, setSelectedLibraryItemId] = useState<string | null>(null);
  const [itemModalState, setItemModalState] = useState<
    { mode: 'add' } | { mode: 'edit'; item: GameItem } | null
  >(null);
  const [isEditFolderModalOpen, setIsEditFolderModalOpen] = useState(false);
  const [editFolderName, setEditFolderName] = useState('');
  const [editFolderDesc, setEditFolderDesc] = useState('');
  const [editFolderError, setEditFolderError] = useState<string | null>(null);
  const [libraryNotice, setLibraryNotice] = useState<string | null>(null);
  const [itemPendingDelete, setItemPendingDelete] = useState<GameItem | null>(null);
  const [folderPendingDelete, setFolderPendingDelete] = useState<VocabFolder | null>(null);

  // Import & Export State
  const [importText, setImportText] = useState('');
  const [importStatus, setImportStatus] = useState<{ type: 'success' | 'error'; message: string } | null>(null);
  const [saveDataStatus, setSaveDataStatus] = useState<{ type: 'success' | 'info' | 'error'; message: string } | null>(null);
  const [copiedExport, setCopiedExport] = useState(false);
  const [copiedAutoLink, setCopiedAutoLink] = useState(false);
  const [copiedEnvTemplate, setCopiedEnvTemplate] = useState(false);
  const [copiedCallbackUrl, setCopiedCallbackUrl] = useState(false);
  const [showRequirementsPanel, setShowRequirementsPanel] = useState(false);
  const [showAdvancedGitHub, setShowAdvancedGitHub] = useState(false);
  const [isFixingAutoSave, setIsFixingAutoSave] = useState(false);
  const [diagnosticChecks, setDiagnosticChecks] = useState<GitHubDiagnosticCheck[] | null>(null);
  const [isRunningDiagnostics, setIsRunningDiagnostics] = useState(false);
  const txtFileInputRef = useRef<HTMLInputElement>(null);
  const autoFixTriggeredOnBackupRef = useRef(false);
  const wasOpenRef = useRef(false);

  useEffect(() => {
    if (isOpen && !wasOpenRef.current) {
      if (settings.selectedFolderId && folders.some(f => f.id === settings.selectedFolderId)) {
        setSelectedLibraryFolderId(settings.selectedFolderId);
      } else if (folders.length > 0 && !folders.some(f => f.id === selectedLibraryFolderId)) {
        setSelectedLibraryFolderId(folders[0].id);
      }
    } else if (isOpen && folders.length > 0 && !folders.some(f => f.id === selectedLibraryFolderId)) {
      setSelectedLibraryFolderId(
        folders.some(f => f.id === settings.selectedFolderId)
          ? settings.selectedFolderId
          : folders[0].id
      );
    }
    wasOpenRef.current = isOpen;
  }, [isOpen, folders, selectedLibraryFolderId, settings.selectedFolderId]);

  const selectedLibraryFolder =
    folders.find(f => f.id === selectedLibraryFolderId) || folders[0] || null;

  useEffect(() => {
    if (!isOpen || !selectedLibraryFolder) return;
    setEditFolderName(selectedLibraryFolder.name);
    setEditFolderDesc(selectedLibraryFolder.description);
    setEditFolderError(null);
    setSelectedLibraryItemId(null);
    setItemSearchQuery('');
    setItemModalState(null);
    setIsEditFolderModalOpen(false);
    setItemPendingDelete(null);
  }, [isOpen, selectedLibraryFolder?.id]);

  const liveRequirementsReport = useMemo(
    () =>
      evaluateGitHubRequirements(
        settings.githubSync || DEFAULT_GITHUB_SYNC,
        githubStatus,
        typeof navigator !== 'undefined' ? navigator.onLine : true,
        lastGitHubSyncError
      ),
    [settings.githubSync, githubStatus, lastGitHubSyncError]
  );

  // Auto-fix first when Import & Export is opened while auto-save is offline or failing
  useEffect(() => {
    if (!isOpen || activeTab !== 'backup') {
      autoFixTriggeredOnBackupRef.current = false;
      return;
    }
    if (autoFixTriggeredOnBackupRef.current) return;
    if (!isGitHubOnline || lastGitHubSyncError) {
      autoFixTriggeredOnBackupRef.current = true;
      void (async () => {
        const res = await onFixAutoSaveConnection();
        if (!res.success) {
          setShowRequirementsPanel(true);
        }
      })();
    }
  }, [isOpen, activeTab, isGitHubOnline, lastGitHubSyncError, onFixAutoSaveConnection]);

  const folderStats = useMemo(() => {
    const map = new Map<string, { total: number; previewUrl?: string }>();
    for (const f of folders) {
      map.set(f.id, { total: 0 });
    }
    for (const it of items) {
      const entry = map.get(it.folderId) || { total: 0 };
      entry.total += 1;
      if (!entry.previewUrl && it.imageUrl) {
        entry.previewUrl = it.imageUrl;
      }
      map.set(it.folderId, entry);
    }
    return map;
  }, [folders, items]);

  const sortedAndFilteredFolders = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const filtered = folders.filter(f => {
      if (!q) return true;
      if (f.name.toLowerCase().includes(q) || f.description.toLowerCase().includes(q)) {
        return true;
      }
      return items.some(
        it =>
          it.folderId === f.id &&
          (it.text.toLowerCase().includes(q) || it.category.toLowerCase().includes(q))
      );
    });

    return [...filtered].sort((a, b) => {
      if (sortOption === 'latest') {
        return Date.parse(b.updatedAt || b.createdAt) - Date.parse(a.updatedAt || a.createdAt);
      }
      if (sortOption === 'oldest') {
        return Date.parse(a.createdAt) - Date.parse(b.createdAt);
      }
      if (sortOption === 'most_items') {
        const countDiff = (folderStats.get(b.id)?.total ?? 0) - (folderStats.get(a.id)?.total ?? 0);
        return countDiff !== 0 ? countDiff : a.name.localeCompare(b.name);
      }
      if (sortOption === 'fewest_items') {
        const countDiff = (folderStats.get(a.id)?.total ?? 0) - (folderStats.get(b.id)?.total ?? 0);
        return countDiff !== 0 ? countDiff : a.name.localeCompare(b.name);
      }
      if (sortOption === 'asc') {
        return a.name.localeCompare(b.name);
      }
      return b.name.localeCompare(a.name);
    });
  }, [folders, items, searchQuery, sortOption, folderStats]);

  const selectedLibraryItems = useMemo(
    () =>
      selectedLibraryFolder
        ? items.filter(it => it.folderId === selectedLibraryFolder.id)
        : [],
    [items, selectedLibraryFolder]
  );

  const sortedAndFilteredItems = useMemo(() => {
    const q = itemSearchQuery.trim().toLowerCase();
    const indexed = selectedLibraryItems
      .map((item, idx) => ({ item, idx }))
      .filter(({ item }) => {
        if (!q) return true;
        const modeWord = item.mode === 'sentence' ? 'sentence' : 'word';
        return (
          item.text.toLowerCase().includes(q) ||
          (item.category || '').toLowerCase().includes(q) ||
          (item.hint || '').toLowerCase().includes(q) ||
          modeWord.includes(q)
        );
      });

    indexed.sort((a, b) => {
      if (itemSortOption === 'newest') return a.idx - b.idx;
      if (itemSortOption === 'oldest') return b.idx - a.idx;
      if (itemSortOption === 'asc') return a.item.text.localeCompare(b.item.text);
      if (itemSortOption === 'desc') return b.item.text.localeCompare(a.item.text);
      if (itemSortOption === 'words_first') {
        if (a.item.mode !== b.item.mode) return a.item.mode === 'spelling' ? -1 : 1;
        return a.item.text.localeCompare(b.item.text);
      }
      if (itemSortOption === 'sentences_first') {
        if (a.item.mode !== b.item.mode) return a.item.mode === 'sentence' ? -1 : 1;
        return a.item.text.localeCompare(b.item.text);
      }
      const catDiff = (a.item.category || '').localeCompare(b.item.category || '');
      return catDiff !== 0 ? catDiff : a.item.text.localeCompare(b.item.text);
    });

    return indexed.map(entry => entry.item);
  }, [selectedLibraryItems, itemSearchQuery, itemSortOption]);

  const selectedFolderCounts = useMemo(() => {
    let words = 0;
    let sentences = 0;
    for (const it of selectedLibraryItems) {
      if (it.mode === 'sentence') sentences += 1;
      else words += 1;
    }
    return { words, sentences };
  }, [selectedLibraryItems]);

  if (!isOpen) return null;

  const switchTab = (tab: SettingsTab) => {
    playUiClick();
    setActiveTab(tab);
    setLibraryNotice(null);
  };

  // Create a new folder directly in the Folder Library list
  const handleCreateNewFolder = () => {
    playUiClick();
    const now = new Date().toISOString();
    const existingNames = new Set(folders.map(f => f.name.trim().toLowerCase()));
    let folderName = 'New Folder';
    if (existingNames.has(folderName.toLowerCase())) {
      let n = 2;
      while (existingNames.has(`new folder ${n}`)) {
        n += 1;
      }
      folderName = `New Folder ${n}`;
    }

    const newFolder: VocabFolder = {
      id: `folder-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      name: folderName,
      description: '',
      createdAt: now,
      updatedAt: now,
    };

    onUpdateFolders([newFolder, ...folders]);
    setSearchQuery('');
    setSelectedLibraryFolderId(newFolder.id);
    setSelectedLibraryItemId(null);
    setEditFolderName(newFolder.name);
    setEditFolderDesc('');
    setEditFolderError(null);
    setItemModalState(null);
    setIsEditFolderModalOpen(false);
    setLibraryNotice(`Created "${newFolder.name}".`);
    setActiveTab('library');
  };

  const handleSelectLibraryFolder = (folder: VocabFolder) => {
    playUiClick();
    setSelectedLibraryFolderId(folder.id);
    if (settings.selectedFolderId !== folder.id) {
      onUpdateSettings({ ...settings, selectedFolderId: folder.id });
    }
    setSelectedLibraryItemId(null);
    setEditFolderName(folder.name);
    setEditFolderDesc(folder.description);
    setEditFolderError(null);
    setItemModalState(null);
    setIsEditFolderModalOpen(false);
    setItemPendingDelete(null);
    setLibraryNotice(`"${folder.name}" selected and merged across games.`);
  };

  const handleOpenEditFolderModal = () => {
    if (!selectedLibraryFolder) return;
    playUiClick();
    setEditFolderName(selectedLibraryFolder.name);
    setEditFolderDesc(selectedLibraryFolder.description);
    setEditFolderError(null);
    setIsEditFolderModalOpen(true);
  };

  const handleSaveEditedFolderMeta = (folderId: string) => {
    const cleanName = editFolderName.trim();
    if (!cleanName) {
      setEditFolderError('Folder name cannot be empty.');
      return;
    }
    playUiSuccess();
    const now = new Date().toISOString();
    onUpdateFolders(
      folders.map(f =>
        f.id === folderId
          ? { ...f, name: cleanName, description: editFolderDesc.trim(), updatedAt: now }
          : f
      )
    );
    setIsEditFolderModalOpen(false);
    setEditFolderError(null);
    setLibraryNotice(`Updated folder "${cleanName}".`);
  };

  const handleSaveLibraryItem = (
    draft: Omit<GameItem, 'id'>,
    editingId?: string
  ) => {
    const now = new Date().toISOString();
    onUpdateFolders(
      folders.map(f => (f.id === draft.folderId ? { ...f, updatedAt: now } : f))
    );
    if (editingId) {
      const nextItems = itemsRef.current.map(it =>
        it.id === editingId ? { ...it, ...draft, id: editingId } : it
      );
      itemsRef.current = nextItems;
      onUpdateItems(nextItems);
      setSelectedLibraryItemId(editingId);
      setLibraryNotice(`Updated "${draft.text}".`);
    } else {
      const newId = `custom-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      const newItem: GameItem = {
        ...draft,
        id: newId,
      };
      const nextItems = [newItem, ...itemsRef.current];
      itemsRef.current = nextItems;
      onUpdateItems(nextItems);
      setSelectedLibraryItemId(newId);
      setLibraryNotice(`Added "${draft.text}".`);
    }
    if (draft.folderId && draft.folderId !== selectedLibraryFolderId) {
      setSelectedLibraryFolderId(draft.folderId);
    }
    if (editingId) {
      setItemModalState(null);
    }
  };

  const handleConfirmDeleteItem = (item: GameItem) => {
    playUiClick();
    onUpdateItems(items.filter(it => it.id !== item.id));
    if (selectedLibraryItemId === item.id) {
      setSelectedLibraryItemId(null);
    }
    setItemPendingDelete(null);
    setLibraryNotice(`Deleted "${item.text}".`);
  };

  const handleDeleteFolder = (folderId: string) => {
    if (folders.length <= 1) {
      setLibraryNotice('Keep at least 1 folder in your library.');
      setFolderPendingDelete(null);
      return;
    }
    playUiClick();
    const deletedName = folders.find(f => f.id === folderId)?.name || 'Folder';
    const remainingFolders = folders.filter(f => f.id !== folderId);
    const remainingItems = items.filter(it => it.folderId !== folderId);
    onUpdateFolders(remainingFolders);
    onUpdateItems(remainingItems);

    if (settings.selectedFolderId === folderId && remainingFolders[0]) {
      onUpdateSettings({ ...settings, selectedFolderId: remainingFolders[0].id });
    }
    if (selectedLibraryFolderId === folderId && remainingFolders[0]) {
      setSelectedLibraryFolderId(remainingFolders[0].id);
      setEditFolderName(remainingFolders[0].name);
      setEditFolderDesc(remainingFolders[0].description);
    }
    setSelectedLibraryItemId(null);
    setFolderPendingDelete(null);
    setLibraryNotice(`Deleted folder "${deletedName}".`);
  };

  const handleSaveOfflineOnly = () => {
    playUiClick();
    const notepadTxt = exportDatabaseToNotepadTxt(items, settings, undefined, folders);
    saveNotepadCache(notepadTxt);

    const baseName =
      (settings.githubSync?.filePath || DEFAULT_GITHUB_SYNC.filePath)
        .split('/')
        .pop()
        ?.replace(/\.txt$/i, '') || 'wordfun-database';
    downloadTextFile(`${baseName}.txt`, notepadTxt);
    playUiSuccess();
    setSaveDataStatus({
      type: 'success',
      message: `Offline Save complete! Downloaded "${baseName}.txt" and updated local device storage.`,
    });
  };

  const handleSaveOnlineOnly = async () => {
    playUiClick();
    const notepadTxt = exportDatabaseToNotepadTxt(items, settings, undefined, folders);
    saveNotepadCache(notepadTxt);

    const onlineRes = await onSaveOnlineToGitHub();
    if (onlineRes.success) {
      playUiSuccess();
      setSaveDataStatus({
        type: 'success',
        message: `Online Save complete! ${onlineRes.message}`,
      });
      return;
    }

    // Friendly static-host fallback: copy .txt cleanly so the user can commit in 1 click
    try {
      await navigator.clipboard.writeText(notepadTxt);
    } catch {
      // Ignore clipboard permission denial
    }

    setShowAdvancedGitHub(true);
    setShowRequirementsPanel(true);
    setSaveDataStatus({
      type: onlineRes.skipped ? 'info' : 'error',
      message: liveRequirementsReport.isStaticHost
        ? 'Static GitHub Pages cannot push commits without a Node backend. Your latest wordfun-database.txt has been copied — click "Download .txt & Open GitHub Editor" below, or use your hosted App URL for 1-click Online Save.'
        : onlineRes.message,
    });
  };

  const handleConnectGitHub = async () => {
    playUiClick();
    try {
      const authUrl = await fetchGitHubOAuthUrl();
      const popup = window.open(authUrl, 'github_oauth_popup', 'width=600,height=720');
      if (!popup) {
        setSaveDataStatus({
          type: 'error',
          message: 'Please allow popups in your browser to connect your GitHub account.',
        });
      }
    } catch (err) {
      setSaveDataStatus({
        type: 'error',
        message: err instanceof Error ? err.message : 'Could not open GitHub sign-in.',
      });
    }
  };

  const handleDisconnectGitHub = async () => {
    playUiClick();
    await disconnectGitHubOAuth();
    await onRefreshGitHubStatus();
    setSaveDataStatus({
      type: 'info',
      message: 'Disconnected GitHub account session.',
    });
  };

  const handleFixAutoSaveButton = async () => {
    playUiClick();
    setIsFixingAutoSave(true);
    try {
      const fixRes = await onFixAutoSaveConnection();
      const diag = await runGitHubConnectionDiagnostics(
        settings.githubSync || DEFAULT_GITHUB_SYNC,
        fixRes.success ? null : fixRes.message
      );
      setDiagnosticChecks(diag.checks);

      if (fixRes.success) {
        playUiSuccess();
        setShowRequirementsPanel(false);
        setSaveDataStatus({
          type: 'success',
          message: fixRes.message,
        });
      } else {
        setShowRequirementsPanel(true);
        setSaveDataStatus({
          type: 'error',
          message: fixRes.needsOAuth
            ? 'Auto-fix prepared your settings! Connect your GitHub Account or review the requirements below to finish enabling auto-save.'
            : fixRes.message,
        });
      }
    } finally {
      setIsFixingAutoSave(false);
    }
  };

  const handleImportDatabase = (replaceAll: boolean) => {
    if (!importText.trim()) {
      setImportStatus({ type: 'error', message: 'Please paste Notepad (.txt) database text, or browse a .txt file first.' });
      return;
    }
    const res = parseDatabaseImport(importText);
    if (!res.success) {
      setImportStatus({ type: 'error', message: res.error || 'Import failed.' });
      return;
    }

    if (replaceAll) {
      const nextItems = res.items || [];
      const nextFolders = ensureFoldersForItems(res.folders || DEFAULT_FOLDERS, nextItems);
      onUpdateFolders(nextFolders);
      onUpdateItems(nextItems);
    } else {
      const existingTexts = new Set(items.map(i => `${i.folderId}:${i.mode}:${i.text.toLowerCase()}`));
      const additions = (res.items || []).filter(
        i => !existingTexts.has(`${i.folderId}:${i.mode}:${i.text.toLowerCase()}`)
      );
      const mergedItems = [...additions, ...items];
      const folderMap = new Map(folders.map(f => [f.id, f]));
      for (const f of res.folders || []) {
        if (!folderMap.has(f.id)) folderMap.set(f.id, f);
      }
      onUpdateFolders(ensureFoldersForItems(Array.from(folderMap.values()), mergedItems));
      onUpdateItems(mergedItems);
    }

    if (res.settings) {
      onUpdateSettings(res.settings);
    }

    const restoredGames = applyParsedCustomGameSaves(res.gameSaves);

    playUiSuccess();
    setImportStatus({
      type: 'success',
      message: `Loaded ${res.items?.length ?? 0} vocabulary items${res.folders ? ` across ${res.folders.length} folders` : ''}${restoredGames.length > 0 ? ` and ${restoredGames.length} game save${restoredGames.length === 1 ? '' : 's'}` : ''}!`,
    });
    setImportText('');
  };

  const selectedLibraryItem =
    selectedLibraryItems.find(it => it.id === selectedLibraryItemId) || null;

  return (
    <div
      data-ui-theme={effectiveUiTheme}
      className={`fixed inset-0 z-50 flex flex-col items-center p-1.5 sm:p-3 lg:p-4 backdrop-blur-sm overflow-y-auto touch-auto ${
        settings.theme === 'dark' ? 'dark' : ''
      } ${modalTheme.overlay}`}
    >
      <div
        className={`ui-sprite-wood-panel w-full max-w-[1640px] ${
          activeTab === 'library' ? 'h-[95dvh]' : 'max-h-[95dvh]'
        } flex flex-col animate-pop-in my-auto shrink-0 px-4 pt-9 pb-5 sm:px-7 sm:pt-10 sm:pb-6 lg:px-8`}
      >
        {/* Cutout Header Ribbon overlapping Top Frame Rail */}
        <div className="absolute -top-6 left-1/2 -translate-x-1/2 z-30 inline-flex items-center justify-center min-w-[260px] sm:min-w-[340px] h-12 sm:h-[54px] px-10 pointer-events-none">
          <img
            src={sprites.ribbonRedWide}
            alt=""
            aria-hidden="true"
            draggable={false}
            referrerPolicy="no-referrer"
            className="ui-sprite-accent absolute inset-0 w-full h-full object-fill drop-shadow-[0_4px_8px_rgba(32,10,6,0.45)]"
          />
          <span className="relative z-10 inline-flex items-center gap-2 ui-sheet-font ui-sheet-text-light font-bold text-sm sm:text-base -translate-y-0.5 whitespace-nowrap">
            <Globe className="w-4 h-4 shrink-0 text-white" />
            <span>LIBRARY</span>
          </span>
        </div>

        <div className="flex-1 min-h-0 flex flex-col overflow-hidden rounded-2xl">
          {/* Streamlined Single-Row Header Bar: Brand, Section Tabs, Utility Controls */}
          <div className={`px-3 sm:px-5 pb-3.5 border-b border-dashed flex flex-wrap items-center justify-between gap-4 shrink-0 ${modalTheme.headerDivider}`}>
            <div className="flex items-center gap-2.5 min-w-0 shrink-0">
              <img
                src={sprites.iconSpellbook}
                alt=""
                aria-hidden="true"
                draggable={false}
                referrerPolicy="no-referrer"
                className="w-8 h-8 sm:w-9 sm:h-9 object-contain shrink-0"
              />
              <span className={`text-sm sm:text-base ui-sheet-font font-bold whitespace-nowrap ${modalTheme.headingText}`}>
                Global Library
              </span>
            </div>

            <nav
              aria-label="Library Sections"
              className="flex items-center gap-2 overflow-x-auto shrink-0"
            >
              <button
                type="button"
                onClick={() => switchTab('library')}
                className={`flex items-center gap-2 px-4 sm:px-5 py-2 rounded-xl ui-sheet-font font-bold text-xs sm:text-sm cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 ${modalTheme.focusRing} ${
                  activeTab === 'library'
                    ? 'ui-sprite-btn-gold'
                    : 'ui-sprite-btn-wood opacity-95'
                }`}
              >
                <img
                  src={sprites.iconSpellbook}
                  alt=""
                  aria-hidden="true"
                  draggable={false}
                  referrerPolicy="no-referrer"
                  className="w-4 h-4 object-contain"
                />
                <span>Folder Library</span>
              </button>

              <button
                type="button"
                onClick={() => switchTab('backup')}
                className={`flex items-center gap-2 px-4 sm:px-5 py-2 rounded-xl ui-sheet-font font-bold text-xs sm:text-sm cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 ${modalTheme.focusRing} ${
                  activeTab === 'backup'
                    ? 'ui-sprite-btn-gold'
                    : 'ui-sprite-btn-wood opacity-95'
                }`}
              >
                <img
                  src={sprites.iconChest}
                  alt=""
                  aria-hidden="true"
                  draggable={false}
                  referrerPolicy="no-referrer"
                  className="w-4 h-4 object-contain"
                />
                <span>Import &amp; Export</span>
              </button>
            </nav>

            <div className="flex items-center gap-2 shrink-0">
              <FullscreenButton
                variant={audioScope === 'launcher' ? 'portalHeader' : 'modalCorner'}
                uiTheme={effectiveUiTheme}
                audioScope={audioScope}
              />
              <button
                type="button"
                onClick={() => {
                  playUiClick();
                  onClose();
                }}
                className={`w-10 h-10 sm:w-11 sm:h-11 ui-sprite-icon-btn cursor-pointer shrink-0 focus-visible:outline-none focus-visible:ring-2 rounded-full ${modalTheme.focusRing}`}
                aria-label="Close library"
                title="Close"
              >
                <img
                  src={sprites.btnCloseX}
                  alt=""
                  aria-hidden="true"
                  draggable={false}
                  referrerPolicy="no-referrer"
                  className="ui-sprite-accent w-full h-full object-contain drop-shadow-md"
                />
              </button>
            </div>
          </div>

          {/* Spacious Body Area */}
          <div
            className={`flex-1 min-h-0 mt-3 rounded-2xl ${modalTheme.bodyBg} ${
              activeTab === 'library'
                ? 'p-4 sm:p-6 lg:p-7 flex flex-col overflow-hidden'
                : 'p-5 sm:p-7 lg:p-8 overflow-y-auto space-y-6'
            }`}
          >
          {/* ================= TAB 1: FOLDER LIBRARY (Wide Dual-Pane Workspace) ================= */}
          {activeTab === 'library' && (
            <div className="flex-1 min-h-0 grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-7 overflow-y-auto lg:overflow-hidden overscroll-contain">
              {/* Left Column: Folders Browser (with integrated compact Search, icon-only Sort & icon-only View) */}
              <section
                aria-label="Folders"
                className="lg:col-span-4 flex flex-col min-h-0 min-w-0 lg:h-full max-h-[46dvh] lg:max-h-none ui-sprite-card overflow-hidden"
              >
                {/* Folder Section Header */}
                <div className={`shrink-0 px-4 sm:px-5 pt-4 pb-3 border-b border-dashed flex items-center justify-between gap-3 ${modalTheme.dividerSoft}`}>
                  <div className="flex items-baseline gap-2 min-w-0">
                    <h3 className={`ui-sheet-font font-bold text-sm sm:text-base whitespace-nowrap ${modalTheme.headingText}`}>
                      Folders
                    </h3>
                    <span className={`text-xs font-semibold tabular-nums whitespace-nowrap ${modalTheme.mutedText}`}>
                      {searchQuery.trim()
                        ? `${sortedAndFilteredFolders.length} / ${folders.length}`
                        : folders.length}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={handleCreateNewFolder}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl ui-sprite-btn-gold ui-sheet-font font-bold text-xs cursor-pointer whitespace-nowrap shrink-0"
                  >
                    <FolderPlus className="w-3.5 h-3.5" />
                    <span>New Folder</span>
                  </button>
                </div>

                {/* Compact Folder Toolbar: Search + Icon-only Sort + Icon-only View */}
                <div className={`shrink-0 px-4 sm:px-5 py-3 border-b flex items-center gap-2 ${modalTheme.dividerSoft}`}>
                  <div className="relative flex-1 min-w-0">
                    <Search className={`w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none ${modalTheme.searchIcon}`} />
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={e => setSearchQuery(e.target.value)}
                      placeholder="Search folders..."
                      aria-label="Search folders"
                      className={`w-full h-9 pl-8 pr-7 rounded-xl border-2 text-xs font-bold focus:outline-none ${modalTheme.inputSurface} ${modalTheme.inputPlaceholder}`}
                    />
                    {searchQuery && (
                      <button
                        type="button"
                        onClick={() => {
                          playUiClick();
                          setSearchQuery('');
                        }}
                        aria-label="Clear folder search"
                        className={`absolute right-1.5 top-1/2 -translate-y-1/2 w-6 h-6 rounded-full flex items-center justify-center cursor-pointer ${modalTheme.searchClear}`}
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>

                  <IconSortMenu
                    value={sortOption}
                    options={FOLDER_SORT_OPTIONS}
                    onChange={setSortOption}
                    ariaLabel="Sort folders"
                    modalTheme={modalTheme}
                    onPlayClick={playUiClick}
                  />

                  <IconViewToggle
                    value={viewMode}
                    onChange={setViewMode}
                    ariaLabel="Folder view mode"
                    modalTheme={modalTheme}
                    onPlayClick={playUiClick}
                  />
                </div>

                {/* Scrollable Folders List */}
                <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain p-4 sm:p-5">
                  {sortedAndFilteredFolders.length === 0 ? (
                    <div className={`p-8 rounded-2xl border-2 border-dashed text-center space-y-2.5 ${modalTheme.emptyBox}`}>
                      <p className="text-xs sm:text-sm font-semibold">
                        No folders matched &ldquo;{searchQuery}&rdquo;.
                      </p>
                      <button
                        type="button"
                        onClick={() => {
                          playUiClick();
                          setSearchQuery('');
                        }}
                        className={`text-xs font-bold underline cursor-pointer ${modalTheme.accentText}`}
                      >
                        Clear search
                      </button>
                    </div>
                  ) : viewMode === 'details' ? (
                    <div className={`rounded-2xl border-2 divide-y overflow-hidden ${modalTheme.detailsWrap}`}>
                      {sortedAndFilteredFolders.map(folder => {
                        const stats = folderStats.get(folder.id) || { total: 0 };
                        const isSelected = selectedLibraryFolder?.id === folder.id;
                        const isActiveInGames = settings.selectedFolderId === folder.id;
                        return (
                          <button
                            key={folder.id}
                            type="button"
                            onClick={() => handleSelectLibraryFolder(folder)}
                            className={`group w-full px-4 py-3.5 text-left flex items-center justify-between gap-3 cursor-pointer transition-colors ${
                              isSelected ? modalTheme.rowSelected : modalTheme.rowHover
                            }`}
                          >
                            <div className="flex items-center gap-3.5 min-w-0 flex-1">
                              <FolderIconGraphic
                                folderId={folder.id}
                                size="sm"
                                previewUrl={stats.previewUrl}
                                itemCount={stats.total}
                                isSelected={isSelected}
                                uiTheme={effectiveUiTheme}
                              />
                              <div className="min-w-0 space-y-0.5">
                                <div className={`font-bold text-sm truncate ${modalTheme.headingText}`}>
                                  {folder.name}
                                </div>
                                <div className={`text-xs font-semibold truncate tabular-nums ${modalTheme.mutedText}`}>
                                  {stats.total} {stats.total === 1 ? 'item' : 'items'}
                                  <span aria-hidden="true"> · </span>
                                  {new Date(folder.updatedAt || folder.createdAt).toLocaleDateString()}
                                  {isActiveInGames && (
                                    <>
                                      <span aria-hidden="true"> · </span>
                                      <span className={modalTheme.accentText}>Active</span>
                                    </>
                                  )}
                                </div>
                              </div>
                            </div>
                            <span
                              className={`w-5 h-5 rounded-full flex items-center justify-center shrink-0 transition-all ${
                                isSelected ? modalTheme.checkActive : modalTheme.checkIdle
                              }`}
                            >
                              <Check className="w-3 h-3 stroke-[3]" />
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  ) : viewMode === 'tiles' ? (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-3.5">
                      {sortedAndFilteredFolders.map(folder => {
                        const stats = folderStats.get(folder.id) || { total: 0 };
                        const isSelected = selectedLibraryFolder?.id === folder.id;
                        const isActiveInGames = settings.selectedFolderId === folder.id;
                        return (
                          <button
                            key={folder.id}
                            type="button"
                            onClick={() => handleSelectLibraryFolder(folder)}
                            className={`group w-full p-4 rounded-2xl border-2 text-left cursor-pointer transition-all flex items-center gap-4 ${
                              isSelected ? modalTheme.tileSelected : modalTheme.tileIdle
                            }`}
                          >
                            <FolderIconGraphic
                              folderId={folder.id}
                              size="md"
                              previewUrl={stats.previewUrl}
                              itemCount={stats.total}
                              isSelected={isSelected}
                              uiTheme={effectiveUiTheme}
                            />
                            <div className="flex-1 min-w-0 space-y-1">
                              <div className="flex items-start justify-between gap-2">
                                <div className={`font-bold text-sm sm:text-[15px] truncate ${modalTheme.headingText}`}>
                                  {folder.name}
                                </div>
                                <span
                                  className={`w-5 h-5 rounded-full flex items-center justify-center shrink-0 transition-all ${
                                    isSelected ? modalTheme.checkActive : modalTheme.checkIdle
                                  }`}
                                >
                                  <Check className="w-3 h-3 stroke-[3]" />
                                </span>
                              </div>
                              {folder.description && (
                                <p className={`text-xs font-medium line-clamp-1 ${modalTheme.mutedText}`}>
                                  {folder.description}
                                </p>
                              )}
                              <div className={`text-xs font-semibold tabular-nums truncate ${modalTheme.mutedText}`}>
                                {stats.total} {stats.total === 1 ? 'item' : 'items'}
                                <span aria-hidden="true"> · </span>
                                {new Date(folder.updatedAt || folder.createdAt).toLocaleDateString()}
                                {isActiveInGames && (
                                  <>
                                    <span aria-hidden="true"> · </span>
                                    <span className={modalTheme.accentText}>Active</span>
                                  </>
                                )}
                              </div>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  ) : (
                    <div className="grid grid-cols-2 gap-4">
                      {sortedAndFilteredFolders.map(folder => {
                        const stats = folderStats.get(folder.id) || { total: 0, previewUrl: undefined };
                        const isSelected = selectedLibraryFolder?.id === folder.id;
                        return (
                          <button
                            key={folder.id}
                            type="button"
                            onClick={() => handleSelectLibraryFolder(folder)}
                            className={`group relative p-4 rounded-2xl border-2 cursor-pointer transition-all flex flex-col items-center text-center gap-2.5 ${
                              isSelected ? modalTheme.cardSelected : modalTheme.cardIdle
                            }`}
                          >
                            <span
                              className={`absolute top-3 right-3 w-5 h-5 rounded-full flex items-center justify-center transition-all ${
                                isSelected ? modalTheme.checkActive : modalTheme.checkIdleCard
                              }`}
                            >
                              <Check className="w-3 h-3 stroke-[3]" />
                            </span>
                            <div className="pt-1">
                              <FolderIconGraphic
                                folderId={folder.id}
                                size="lg"
                                previewUrl={stats.previewUrl}
                                itemCount={stats.total}
                                isSelected={isSelected}
                                showCountStamp
                                uiTheme={effectiveUiTheme}
                              />
                            </div>
                            <div className="w-full min-w-0 space-y-0.5">
                              <div className={`font-bold text-xs sm:text-sm truncate ${modalTheme.headingText}`}>
                                {folder.name}
                              </div>
                              <div className={`text-[11px] font-semibold tabular-nums ${modalTheme.mutedText}`}>
                                {stats.total} {stats.total === 1 ? 'item' : 'items'}
                              </div>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              </section>

              {/* Right Column: Wide Selected Folder Workspace & Items Browser */}
              <section
                aria-label="Folder items"
                className="lg:col-span-8 lg:h-full min-h-0 min-w-0 flex flex-col"
              >
                {selectedLibraryFolder ? (
                  <div className="flex-1 min-h-0 flex flex-col ui-sprite-card overflow-hidden">
                    {/* Unified Airy Folder Header + Actions */}
                    <div className={`shrink-0 px-5 sm:px-7 py-4 sm:py-5 border-b border-dashed flex flex-col xl:flex-row xl:items-center justify-between gap-4 ${modalTheme.dividerSoft}`}>
                      <div className="flex items-start gap-4 min-w-0 flex-1">
                        <FolderIconGraphic
                          folderId={selectedLibraryFolder.id}
                          size="md"
                          previewUrl={folderStats.get(selectedLibraryFolder.id)?.previewUrl}
                          itemCount={selectedLibraryItems.length}
                          isSelected
                          uiTheme={effectiveUiTheme}
                        />
                        <div className="min-w-0 flex-1 space-y-1">
                          <div className="flex flex-wrap items-baseline gap-x-3 gap-y-0.5">
                            <h4 className={`ui-sheet-font font-bold text-lg sm:text-xl truncate ${modalTheme.headingText}`}>
                              {selectedLibraryFolder.name}
                            </h4>
                            {settings.selectedFolderId === selectedLibraryFolder.id && (
                              <span className={`inline-flex items-center gap-1 text-xs font-bold whitespace-nowrap ${modalTheme.accentText}`}>
                                <Check className="w-3.5 h-3.5" />
                                <span>Active in Games</span>
                              </span>
                            )}
                          </div>
                          {selectedLibraryFolder.description && (
                            <p className={`text-xs sm:text-sm font-medium line-clamp-1 ${modalTheme.mutedText}`}>
                              {selectedLibraryFolder.description}
                            </p>
                          )}
                          <div className={`flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs font-semibold tabular-nums ${modalTheme.mutedText}`}>
                            <span>{selectedLibraryItems.length} {selectedLibraryItems.length === 1 ? 'item' : 'items'}</span>
                            <span aria-hidden="true">·</span>
                            <span>{selectedFolderCounts.words} {selectedFolderCounts.words === 1 ? 'word' : 'words'}</span>
                            <span aria-hidden="true">·</span>
                            <span>{selectedFolderCounts.sentences} {selectedFolderCounts.sentences === 1 ? 'sentence' : 'sentences'}</span>
                            <span aria-hidden="true">·</span>
                            <span>Updated {new Date(selectedLibraryFolder.updatedAt).toLocaleDateString()}</span>
                          </div>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() => {
                            playUiClick();
                            setItemModalState({ mode: 'add' });
                          }}
                          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl ui-sprite-btn-gold ui-sheet-font font-bold text-xs cursor-pointer whitespace-nowrap shrink-0"
                        >
                          <Plus className="w-3.5 h-3.5" />
                          <span>Add Item</span>
                        </button>

                        <button
                          type="button"
                          onClick={handleOpenEditFolderModal}
                          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl ui-sprite-btn-wood ui-sheet-font font-bold text-xs cursor-pointer whitespace-nowrap shrink-0"
                        >
                          <Edit2 className={`w-3.5 h-3.5 ${modalTheme.woodIcon}`} />
                          <span>Edit Folder</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => {
                            playUiClick();
                            onUpdateSettings({ ...settings, selectedFolderId: selectedLibraryFolder.id });
                            setLibraryNotice(`"${selectedLibraryFolder.name}" selected and merged across games.`);
                          }}
                          className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl ui-sheet-font text-xs font-bold cursor-pointer whitespace-nowrap shrink-0 ${
                            settings.selectedFolderId === selectedLibraryFolder.id
                              ? 'ui-sprite-btn-gold'
                              : 'ui-sprite-btn-wood'
                          }`}
                        >
                          <Check className="w-3.5 h-3.5" />
                          <span>
                            {settings.selectedFolderId === selectedLibraryFolder.id
                              ? 'Active'
                              : 'Use in Games'}
                          </span>
                        </button>

                        <button
                          type="button"
                          disabled={!selectedLibraryItem && folders.length <= 1}
                          onClick={() => {
                            playUiClick();
                            if (selectedLibraryItem) {
                              setItemPendingDelete(selectedLibraryItem);
                            } else if (folders.length > 1) {
                              setFolderPendingDelete(selectedLibraryFolder);
                            }
                          }}
                          title={
                            selectedLibraryItem
                              ? `Delete selected item "${selectedLibraryItem.text}"`
                              : folders.length > 1
                                ? `Delete folder "${selectedLibraryFolder.name}"`
                                : 'Keep at least 1 folder in your library'
                          }
                          aria-label={selectedLibraryItem ? 'Delete selected item' : 'Delete folder'}
                          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl ui-sprite-btn-wood ui-sheet-font disabled:opacity-40 disabled:cursor-not-allowed font-bold text-xs cursor-pointer whitespace-nowrap shrink-0"
                        >
                          <Trash2 className={`w-3.5 h-3.5 ${modalTheme.dangerIcon}`} />
                          <span>{selectedLibraryItem ? 'Delete Item' : 'Delete'}</span>
                        </button>
                      </div>
                    </div>

                    {/* Items Toolbar: Count / Selection + Search Bar + Icon-only Sort + Icon-only View */}
                    <div className={`shrink-0 px-5 sm:px-7 py-3 border-b flex flex-wrap items-center justify-between gap-3 ${modalTheme.dividerSoft}`}>
                      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 min-w-0">
                        <span className={`text-xs sm:text-sm font-bold tabular-nums whitespace-nowrap ${modalTheme.headingText}`}>
                          Items{' '}
                          <span className={`font-semibold ${modalTheme.mutedText}`}>
                            {itemSearchQuery.trim()
                              ? `${sortedAndFilteredItems.length} / ${selectedLibraryItems.length}`
                              : selectedLibraryItems.length}
                          </span>
                        </span>
                        {selectedLibraryItem ? (
                          <div className="flex items-center gap-2 text-xs min-w-0">
                            <span aria-hidden="true" className={modalTheme.mutedText}>·</span>
                            <span className={`font-bold truncate max-w-[200px] ${modalTheme.accentText}`}>
                              {selectedLibraryItem.text}
                            </span>
                            <button
                              type="button"
                              onClick={() => {
                                playUiClick();
                                setSelectedLibraryItemId(null);
                              }}
                              className={`font-semibold underline cursor-pointer whitespace-nowrap ${modalTheme.clearSelectionBtn}`}
                            >
                              Clear
                            </button>
                          </div>
                        ) : libraryNotice ? (
                          <span className={`text-xs font-bold truncate max-w-[320px] ${modalTheme.successText}`}>
                            {libraryNotice}
                          </span>
                        ) : null}
                      </div>

                      <div className="flex items-center gap-2 w-full sm:w-auto sm:min-w-[320px] md:min-w-[380px] lg:max-w-lg">
                        <div className="relative flex-1 min-w-0">
                          <Search className={`w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none ${modalTheme.searchIcon}`} />
                          <input
                            type="text"
                            value={itemSearchQuery}
                            onChange={e => setItemSearchQuery(e.target.value)}
                            placeholder="Search items, category, or hint..."
                            aria-label="Search items in folder"
                            className={`w-full h-9 pl-8 pr-7 rounded-xl border-2 text-xs font-bold focus:outline-none ${modalTheme.inputSurface} ${modalTheme.inputPlaceholder}`}
                          />
                          {itemSearchQuery && (
                            <button
                              type="button"
                              onClick={() => {
                                playUiClick();
                                setItemSearchQuery('');
                              }}
                              aria-label="Clear item search"
                              className={`absolute right-1.5 top-1/2 -translate-y-1/2 w-6 h-6 rounded-full flex items-center justify-center cursor-pointer ${modalTheme.searchClear}`}
                            >
                              <X className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>

                        <IconSortMenu
                          value={itemSortOption}
                          options={ITEM_SORT_OPTIONS}
                          onChange={setItemSortOption}
                          ariaLabel="Sort items"
                          modalTheme={modalTheme}
                          onPlayClick={playUiClick}
                        />

                        <IconViewToggle
                          value={itemViewMode}
                          onChange={setItemViewMode}
                          ariaLabel="Item view mode"
                          modalTheme={modalTheme}
                          onPlayClick={playUiClick}
                        />
                      </div>
                    </div>

                    {/* Airy Scrollable Items Content (Details, Tiles, Large Icons) */}
                    <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain p-5 sm:p-7">
                      {selectedLibraryItems.length === 0 ? (
                        <div className={`h-full min-h-[240px] p-10 rounded-2xl border-2 border-dashed flex flex-col items-center justify-center text-center gap-4 ${modalTheme.emptyBox}`}>
                          <p className={`text-sm font-semibold max-w-md ${modalTheme.mutedText}`}>
                            This folder is empty. Add words or sentences and matching images will load automatically for every item.
                          </p>
                          <button
                            type="button"
                            onClick={() => {
                              playUiClick();
                              setItemModalState({ mode: 'add' });
                            }}
                            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl ui-sprite-btn-gold ui-sheet-font font-bold text-xs sm:text-sm cursor-pointer whitespace-nowrap"
                          >
                            <Plus className="w-4 h-4" />
                            <span>Add First Item</span>
                          </button>
                        </div>
                      ) : sortedAndFilteredItems.length === 0 ? (
                        <div className={`h-full min-h-[200px] p-10 rounded-2xl border-2 border-dashed flex flex-col items-center justify-center text-center gap-3 ${modalTheme.emptyBox}`}>
                          <p className={`text-sm font-semibold ${modalTheme.mutedText}`}>
                            No items matched &ldquo;{itemSearchQuery}&rdquo; in {selectedLibraryFolder.name}.
                          </p>
                          <button
                            type="button"
                            onClick={() => {
                              playUiClick();
                              setItemSearchQuery('');
                            }}
                            className={`text-xs font-bold underline cursor-pointer ${modalTheme.accentText}`}
                          >
                            Clear item search
                          </button>
                        </div>
                      ) : itemViewMode === 'details' ? (
                        <div className={`rounded-2xl border-2 divide-y overflow-hidden ${modalTheme.detailsWrap}`}>
                          {sortedAndFilteredItems.map(item => {
                            const isItemSelected = selectedLibraryItemId === item.id;
                            return (
                              <div
                                key={item.id}
                                className={`group flex items-center gap-4 px-4 sm:px-5 py-3.5 transition-colors ${
                                  isItemSelected ? modalTheme.rowSelected : modalTheme.rowHover
                                }`}
                              >
                                <button
                                  type="button"
                                  onClick={() => {
                                    playUiClick();
                                    setSelectedLibraryItemId(prev => (prev === item.id ? null : item.id));
                                  }}
                                  className="flex items-center gap-4 flex-1 min-w-0 text-left cursor-pointer"
                                >
                                  <div className={`relative w-14 h-14 rounded-xl border-2 flex items-center justify-center shrink-0 overflow-hidden ${modalTheme.thumbBox}`}>
                                    {item.imageUrl ? (
                                      <img
                                        src={item.imageUrl}
                                        alt={item.text}
                                        loading="lazy"
                                        decoding="async"
                                        referrerPolicy="no-referrer"
                                        className={`w-full h-full ${isRasterImageUrl(item.imageUrl) ? 'object-cover' : 'object-contain p-1.5'}`}
                                      />
                                    ) : (
                                      <ImageIcon className={`w-5 h-5 ${modalTheme.imageIcon}`} />
                                    )}
                                  </div>
                                  <div className="flex-1 min-w-0 space-y-0.5">
                                    <div className={`font-bold text-sm sm:text-[15px] truncate ${modalTheme.headingText}`}>
                                      {item.text}
                                    </div>
                                    <div className={`text-xs font-medium truncate ${modalTheme.mutedText}`}>
                                      {item.mode === 'sentence' ? 'Sentence' : 'Word'}
                                      {item.category ? ` · ${item.category}` : ''}
                                      {item.hint ? ` · ${item.hint}` : ''}
                                    </div>
                                  </div>
                                </button>

                                <div className="flex items-center gap-1.5 shrink-0">
                                  <button
                                    type="button"
                                    onClick={() => {
                                      playUiClick();
                                      setItemModalState({ mode: 'edit', item });
                                    }}
                                    className={`w-9 h-9 rounded-xl ui-sprite-btn-wood inline-flex items-center justify-center cursor-pointer transition-opacity ${
                                      isItemSelected ? 'opacity-100' : 'opacity-75 group-hover:opacity-100'
                                    }`}
                                    aria-label={`Edit ${item.text}`}
                                    title="Edit item"
                                  >
                                    <Edit2 className={`w-3.5 h-3.5 ${modalTheme.woodIcon}`} />
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => {
                                      playUiClick();
                                      onSelectPlayItem(item);
                                      onClose();
                                    }}
                                    className="w-9 h-9 rounded-xl ui-sprite-btn-gold inline-flex items-center justify-center cursor-pointer"
                                    aria-label={`Play ${item.text}`}
                                    title="Play this puzzle now"
                                  >
                                    <Play className="w-3.5 h-3.5 fill-current" />
                                  </button>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      ) : itemViewMode === 'tiles' ? (
                        <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
                          {sortedAndFilteredItems.map(item => {
                            const isItemSelected = selectedLibraryItemId === item.id;
                            return (
                              <div
                                key={item.id}
                                className={`group flex items-center gap-4 p-4 rounded-2xl border-2 transition-all ${
                                  isItemSelected ? modalTheme.itemSelected : modalTheme.itemIdle
                                }`}
                              >
                                <button
                                  type="button"
                                  onClick={() => {
                                    playUiClick();
                                    setSelectedLibraryItemId(prev => (prev === item.id ? null : item.id));
                                  }}
                                  className="flex items-center gap-4 flex-1 min-w-0 text-left cursor-pointer"
                                >
                                  <div className={`relative w-20 h-20 rounded-xl border-2 flex items-center justify-center shrink-0 overflow-hidden ${modalTheme.thumbBox}`}>
                                    {item.imageUrl ? (
                                      <img
                                        src={item.imageUrl}
                                        alt={item.text}
                                        loading="lazy"
                                        decoding="async"
                                        referrerPolicy="no-referrer"
                                        className={`w-full h-full ${isRasterImageUrl(item.imageUrl) ? 'object-cover' : 'object-contain p-2'}`}
                                      />
                                    ) : (
                                      <ImageIcon className={`w-6 h-6 ${modalTheme.imageIcon}`} />
                                    )}
                                  </div>
                                  <div className="flex-1 min-w-0 space-y-1">
                                    <div className={`font-bold text-sm sm:text-base leading-snug line-clamp-2 ${modalTheme.headingText}`}>
                                      {item.text}
                                    </div>
                                    <div className={`text-xs font-semibold truncate ${modalTheme.mutedText}`}>
                                      {item.mode === 'sentence' ? 'Sentence' : 'Word'}
                                      {item.category ? ` · ${item.category}` : ''}
                                    </div>
                                    {item.hint && (
                                      <p className={`text-[11px] font-medium line-clamp-1 ${modalTheme.subtleText}`}>
                                        {item.hint}
                                      </p>
                                    )}
                                  </div>
                                </button>

                                <div className="flex flex-col items-center gap-1.5 shrink-0">
                                  <button
                                    type="button"
                                    onClick={() => {
                                      playUiClick();
                                      onSelectPlayItem(item);
                                      onClose();
                                    }}
                                    className="w-9 h-9 rounded-xl ui-sprite-btn-gold inline-flex items-center justify-center cursor-pointer"
                                    aria-label={`Play ${item.text}`}
                                    title="Play this puzzle now"
                                  >
                                    <Play className="w-3.5 h-3.5 fill-current" />
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => {
                                      playUiClick();
                                      setItemModalState({ mode: 'edit', item });
                                    }}
                                    className="w-9 h-9 rounded-xl ui-sprite-btn-wood inline-flex items-center justify-center cursor-pointer opacity-80 group-hover:opacity-100"
                                    aria-label={`Edit ${item.text}`}
                                    title="Edit item"
                                  >
                                    <Edit2 className={`w-3.5 h-3.5 ${modalTheme.woodIcon}`} />
                                  </button>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      ) : (
                        <div className="grid grid-cols-2 sm:grid-cols-3 2xl:grid-cols-4 gap-4 sm:gap-5">
                          {sortedAndFilteredItems.map(item => {
                            const isItemSelected = selectedLibraryItemId === item.id;
                            return (
                              <div
                                key={item.id}
                                className={`group flex flex-col rounded-2xl border-2 overflow-hidden transition-all ${
                                  isItemSelected ? modalTheme.cardSelected : modalTheme.cardIdle
                                }`}
                              >
                                <button
                                  type="button"
                                  onClick={() => {
                                    playUiClick();
                                    setSelectedLibraryItemId(prev => (prev === item.id ? null : item.id));
                                  }}
                                  className="flex flex-col flex-1 text-left cursor-pointer min-w-0"
                                >
                                  <div className={`relative w-full aspect-[4/3] border-b flex items-center justify-center overflow-hidden ${modalTheme.thumbBox}`}>
                                    {item.imageUrl ? (
                                      <img
                                        src={item.imageUrl}
                                        alt={item.text}
                                        loading="lazy"
                                        decoding="async"
                                        referrerPolicy="no-referrer"
                                        className={`w-full h-full transition-transform duration-200 group-hover:scale-[1.03] ${
                                          isRasterImageUrl(item.imageUrl) ? 'object-cover' : 'object-contain p-4'
                                        }`}
                                      />
                                    ) : (
                                      <ImageIcon className={`w-8 h-8 ${modalTheme.imageIcon}`} />
                                    )}
                                    <span
                                      className={`absolute top-2.5 right-2.5 w-5 h-5 rounded-full flex items-center justify-center transition-all ${
                                        isItemSelected ? modalTheme.checkActive : modalTheme.checkIdleCard
                                      }`}
                                    >
                                      <Check className="w-3 h-3 stroke-[3]" />
                                    </span>
                                  </div>
                                  <div className="p-3.5 space-y-1 flex-1 min-w-0">
                                    <div className={`font-bold text-sm leading-snug line-clamp-2 ${modalTheme.headingText}`}>
                                      {item.text}
                                    </div>
                                    <div className={`text-[11px] font-semibold truncate ${modalTheme.mutedText}`}>
                                      {item.mode === 'sentence' ? 'Sentence' : 'Word'}
                                      {item.category ? ` · ${item.category}` : ''}
                                    </div>
                                  </div>
                                </button>

                                <div className={`px-3.5 pb-3 pt-2 border-t border-dashed flex items-center justify-end gap-1.5 ${modalTheme.dividerSoft}`}>
                                  <button
                                    type="button"
                                    onClick={() => {
                                      playUiClick();
                                      setItemModalState({ mode: 'edit', item });
                                    }}
                                    className="w-8 h-8 rounded-lg ui-sprite-btn-wood inline-flex items-center justify-center cursor-pointer"
                                    aria-label={`Edit ${item.text}`}
                                    title="Edit item"
                                  >
                                    <Edit2 className={`w-3.5 h-3.5 ${modalTheme.woodIcon}`} />
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => {
                                      playUiClick();
                                      onSelectPlayItem(item);
                                      onClose();
                                    }}
                                    className="inline-flex items-center gap-1 h-8 px-3 rounded-lg ui-sprite-btn-gold ui-sheet-font text-[11px] font-bold cursor-pointer whitespace-nowrap"
                                    title="Play this puzzle now"
                                  >
                                    <Play className="w-3 h-3 fill-current" />
                                    <span>Play</span>
                                  </button>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  </div>
                ) : (
                  <div className={`h-full p-10 rounded-2xl border-2 border-dashed flex items-center justify-center text-center text-sm font-semibold ${modalTheme.emptyBox}`}>
                    Select a folder on the left to view and manage its items.
                  </div>
                )}
              </section>
            </div>
          )}

          {/* ================= TAB 2: IMPORT & EXPORT ================= */}
          {activeTab === 'backup' && (
            <div className="space-y-6 max-w-5xl mx-auto">
              {/* 2D Cartoon-Style GitHub Indicator Light */}
              <section
                aria-label="GitHub Sync Status Indicator"
                className={`p-4 sm:p-5 rounded-2xl border-2 flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition-colors shadow-sm ${
                  isGitHubOnline
                    ? 'bg-[#EAF9EE] dark:bg-[#2F6140]/85 border-[#32C972] dark:border-[#6EE798]/70'
                    : 'bg-[#FDECE9] dark:bg-[#6E2C27]/85 border-[#F45E58] dark:border-[#F87171]/70'
                }`}
              >
                <div className="flex items-center gap-4 min-w-0">
                  {/* Custom 2D Cartoon Beacon Lamp SVG */}
                  <div className="relative shrink-0 w-16 h-16 flex items-center justify-center">
                    <svg
                      viewBox="0 0 80 80"
                      className="w-16 h-16 drop-shadow-sm"
                      aria-hidden="true"
                    >
                      {isGitHubOnline ? (
                        <g stroke="#1EA855" strokeWidth="3.2" strokeLinecap="round">
                          <line x1="40" y1="4" x2="40" y2="11" />
                          <line x1="15" y1="14" x2="20" y2="19" />
                          <line x1="65" y1="14" x2="60" y2="19" />
                          <line x1="7" y1="34" x2="14" y2="34" />
                          <line x1="73" y1="34" x2="66" y2="34" />
                        </g>
                      ) : (
                        <g stroke="#E0413B" strokeWidth="2.8" strokeLinecap="round" opacity="0.7">
                          <line x1="16" y1="15" x2="21" y2="20" />
                          <line x1="64" y1="15" x2="59" y2="20" />
                        </g>
                      )}

                      <circle
                        cx="40"
                        cy="36"
                        r="22"
                        fill={isGitHubOnline ? '#86EFAC' : '#FCA5A5'}
                        opacity="0.35"
                      />

                      <path
                        d="M22 47 C22 25, 29 17, 40 17 C51 17, 58 25, 58 47 Z"
                        fill={isGitHubOnline ? '#22C55E' : '#E0413B'}
                        stroke="#482512"
                        strokeWidth="3"
                        strokeLinejoin="round"
                      />

                      <path
                        d="M27 45 C27 29, 32 22, 40 22 C47 22, 52 29, 52 45 Z"
                        fill={isGitHubOnline ? '#4ADE80' : '#F87171'}
                      />

                      <path
                        d="M35 45 L35 35 C35 32, 45 32, 45 35 L45 45"
                        fill="none"
                        stroke={isGitHubOnline ? '#ECFDF5' : '#FEF2F2'}
                        strokeWidth="2.6"
                        strokeLinecap="round"
                      />

                      <path
                        d="M28 33 C29 26, 33 23, 37 22"
                        fill="none"
                        stroke="#FFFFFF"
                        strokeWidth="3"
                        strokeLinecap="round"
                        opacity="0.9"
                      />
                      <circle cx="27.5" cy="39" r="1.6" fill="#FFFFFF" opacity="0.9" />

                      <rect
                        x="18"
                        y="46"
                        width="44"
                        height="9"
                        rx="4"
                        fill="#FAE078"
                        stroke="#482512"
                        strokeWidth="3"
                      />
                      <rect x="23" y="48.5" width="16" height="2.5" rx="1.25" fill="#FFF8DF" />

                      <path
                        d="M14 55 L66 55 L69 65 C69 67.5, 67 69, 64 69 L16 69 C13 69, 11 67.5, 11 65 Z"
                        fill="#6F4226"
                        stroke="#482512"
                        strokeWidth="3"
                        strokeLinejoin="round"
                      />
                      <circle cx="21" cy="62" r="2" fill="#E6B54F" stroke="#482512" strokeWidth="1.5" />
                      <circle cx="59" cy="62" r="2" fill="#E6B54F" stroke="#482512" strokeWidth="1.5" />
                      <rect x="30" y="60.5" width="20" height="3" rx="1.5" fill="#482512" />
                    </svg>
                  </div>

                  {/* Status Title & Exact Reason */}
                  <div className="min-w-0 space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`inline-block px-2.5 py-0.5 rounded-lg text-[11px] font-black tracking-wide uppercase border ${
                          isGitHubOnline
                            ? 'bg-[#1EA855] text-white border-[#0C5328]'
                            : 'bg-[#DF3D37] text-white border-[#721714]'
                        }`}
                      >
                        {isGitHubOnline ? 'ONLINE IN GITHUB' : 'OFFLINE'}
                      </span>
                      {isSyncingOnline && (
                        <span className="text-xs font-bold text-[#157E40] dark:text-[#FCE07A] flex items-center gap-1">
                          <RefreshCw className="w-3 h-3 animate-spin" />
                          <span>Syncing...</span>
                        </span>
                      )}
                    </div>
                    <p
                      className={`text-xs sm:text-sm font-bold leading-snug ${
                        isGitHubOnline ? 'text-[#124B27] dark:text-[#DDFCE8]' : 'text-[#721714] dark:text-[#FFDAD6]'
                      }`}
                    >
                      {githubConnectionDetail}
                    </p>
                    {lastGitHubSyncedAt && (
                      <p className={`text-[11px] font-semibold ${modalTheme.mutedText}`}>
                        Last synced: {new Date(lastGitHubSyncedAt).toLocaleTimeString()}
                      </p>
                    )}
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2 self-start sm:self-center shrink-0">
                  {(!isGitHubOnline || Boolean(lastGitHubSyncError) || !settings.githubSync?.autoSaveOnline) && (
                    <button
                      type="button"
                      disabled={isFixingAutoSave || isSyncingOnline}
                      onClick={handleFixAutoSaveButton}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl ui-sprite-btn-gold ui-sheet-font disabled:opacity-60 font-bold text-xs cursor-pointer"
                      title="Attempt to repair GitHub auto-save and show missing connection requirements"
                    >
                      <Wrench className={`w-3.5 h-3.5 ${isFixingAutoSave ? 'animate-spin' : ''}`} />
                      <span>{isFixingAutoSave ? 'Fixing Auto-Save...' : 'Fix Auto-Save'}</span>
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => {
                      playUiClick();
                      onRefreshGitHubStatus();
                    }}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl ui-sprite-btn-wood ui-sheet-font font-bold text-xs cursor-pointer"
                    title="Check GitHub connection status"
                  >
                    <RefreshCw className={`w-3.5 h-3.5 ${modalTheme.woodIcon} ${isSyncingOnline ? 'animate-spin' : ''}`} />
                    <span>Check Status</span>
                  </button>
                </div>
              </section>

              {/* Two Simple Save Options: Offline Save & Online Save */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Option 1: Offline Save */}
                <section className="p-5 ui-sprite-card-ribbon flex flex-col justify-between gap-4">
                  <div className="space-y-2 pl-2">
                    <div className="flex items-center justify-between gap-2">
                      <h3 className={`ui-sheet-font font-bold text-base flex items-center gap-2 ${modalTheme.headingText}`}>
                        <img
                          src={sprites.iconCoinHud}
                          alt=""
                          aria-hidden="true"
                          draggable={false}
                          referrerPolicy="no-referrer"
                          className="w-5 h-5 object-contain shrink-0"
                        />
                        <span>Offline Save (.txt)</span>
                      </h3>
                      <span className={`text-[11px] font-bold tabular-nums ${modalTheme.mutedText}`}>
                        {folders.length} folders · {items.length} items
                      </span>
                    </div>
                    <p className={`text-xs font-medium leading-relaxed ${modalTheme.mutedText}`}>
                      Save all your folders, words, sentences, and settings directly to this device as a Notepad (<span className="font-mono font-bold">.txt</span>) file. Works anytime without internet.
                    </p>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={handleSaveOfflineOnly}
                      className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl ui-sprite-btn-gold ui-sheet-font font-bold text-xs cursor-pointer"
                    >
                      <Download className="w-4 h-4" />
                      <span>Offline Save (.txt)</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        navigator.clipboard.writeText(
                          exportDatabaseToNotepadTxt(items, settings, undefined, folders)
                        );
                        setCopiedExport(true);
                        setTimeout(() => setCopiedExport(false), 2500);
                      }}
                      className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl ui-sprite-btn-wood ui-sheet-font font-bold text-xs cursor-pointer"
                    >
                      {copiedExport ? <Check className="w-4 h-4 text-[#5BE08E]" /> : <Copy className={`w-4 h-4 ${modalTheme.woodIcon}`} />}
                      <span>{copiedExport ? 'Copied!' : 'Copy .txt'}</span>
                    </button>
                  </div>
                </section>

                {/* Option 2: Online Save (GitHub .txt) */}
                <section className="p-5 ui-sprite-card-ribbon flex flex-col justify-between gap-4">
                  <div className="space-y-2.5 pl-2">
                    <div className="flex items-center justify-between gap-2">
                      <h3 className={`ui-sheet-font font-bold text-base flex items-center gap-2 ${modalTheme.headingText}`}>
                        <img
                          src={sprites.iconGem}
                          alt=""
                          aria-hidden="true"
                          draggable={false}
                          referrerPolicy="no-referrer"
                          className="w-5 h-5 object-contain shrink-0"
                        />
                        <span>Online Save (GitHub .txt)</span>
                      </h3>
                      {githubStatus?.oauthConnected && (
                        <span className="text-[11px] font-bold text-[#157E40] dark:text-[#86F2AD]">
                          @{githubStatus.oauthLogin}
                        </span>
                      )}
                    </div>
                    <p className={`text-xs font-medium leading-relaxed ${modalTheme.mutedText}`}>
                      Save &amp; load <span className={`font-mono font-bold ${modalTheme.monoHighlight}`}>{liveRequirementsReport.resolvedPath}</span> in{' '}
                      <span className={`font-mono font-bold ${modalTheme.monoHighlight}`}>{liveRequirementsReport.resolvedRepo || 'your repo'}</span> so every device stays updated automatically.
                    </p>

                    <div className="flex flex-col gap-2 pt-0.5">
                      <label className={`flex items-center gap-2 text-xs font-bold cursor-pointer ${modalTheme.headingText}`}>
                        <input
                          type="checkbox"
                          checked={settings.githubSync?.autoLoadOnStart ?? true}
                          onChange={e =>
                            onUpdateSettings({
                              ...settings,
                              githubSync: {
                                ...(settings.githubSync || DEFAULT_GITHUB_SYNC),
                                autoLoadOnStart: e.target.checked,
                              },
                            })
                          }
                          className={`w-4 h-4 rounded cursor-pointer ${modalTheme.checkboxAccent}`}
                        />
                        <span>Auto-load .txt from GitHub when game starts</span>
                      </label>

                      <label className={`flex items-center gap-2 text-xs font-bold cursor-pointer ${modalTheme.headingText}`}>
                        <input
                          type="checkbox"
                          checked={settings.githubSync?.autoSaveOnline ?? true}
                          onChange={e =>
                            onUpdateSettings({
                              ...settings,
                              githubSync: {
                                ...(settings.githubSync || DEFAULT_GITHUB_SYNC),
                                autoSaveOnline: e.target.checked,
                              },
                            })
                          }
                          className={`w-4 h-4 rounded cursor-pointer ${modalTheme.checkboxAccent}`}
                        />
                        <span>Auto-save every edit online to GitHub</span>
                      </label>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      disabled={isSyncingOnline}
                      onClick={handleSaveOnlineOnly}
                      className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl ui-sprite-btn-gold ui-sheet-font disabled:opacity-60 font-bold text-xs cursor-pointer"
                    >
                      <Save className="w-4 h-4" />
                      <span>{isSyncingOnline ? 'Saving Online...' : 'Online Save (GitHub)'}</span>
                    </button>

                    <button
                      type="button"
                      disabled={isSyncingOnline}
                      onClick={async () => {
                        playUiClick();
                        const res = await onLoadOnlineFromGitHub();
                        setSaveDataStatus({
                          type: res.success ? 'success' : 'error',
                          message: res.message,
                        });
                        if (res.success) playUiSuccess();
                      }}
                      className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl ui-sprite-btn-wood ui-sheet-font disabled:opacity-60 font-bold text-xs cursor-pointer"
                    >
                      <RefreshCw className={`w-3.5 h-3.5 ${modalTheme.woodIcon} ${isSyncingOnline ? 'animate-spin' : ''}`} />
                      <span>Load from GitHub</span>
                    </button>
                  </div>
                </section>
              </div>

              {saveDataStatus && (
                <div
                  className={`p-3.5 rounded-xl text-xs font-bold border-2 ${
                    saveDataStatus.type === 'success'
                      ? 'bg-[#EAF9EE] dark:bg-[#2F6140]/85 text-[#157E40] dark:text-[#DDFCE8] border-[#32C972]'
                      : saveDataStatus.type === 'info'
                      ? 'bg-[#FFF8DC] dark:bg-[#624822]/85 text-[#7B4C14] dark:text-[#FFE484] border-[#E6B54F]'
                      : 'bg-[#FDECE9] dark:bg-[#6E2C27]/85 text-[#9E1C19] dark:text-[#FFD6D2] border-[#F45E58]'
                  }`}
                >
                  {saveDataStatus.message}
                </div>
              )}

              {/* Compact GitHub Target Summary & Collapsible Settings / Troubleshoot */}
              <section className="p-4 sm:p-5 ui-sprite-card space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="min-w-0">
                    <div className={`text-xs font-bold ${modalTheme.headingText}`}>
                      GitHub Database Target
                    </div>
                    <div className={`text-xs font-mono font-semibold truncate ${modalTheme.mutedText}`}>
                      {liveRequirementsReport.resolvedRepo || 'No repo set'} · branch: {liveRequirementsReport.resolvedBranch} · {liveRequirementsReport.resolvedPath}
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    {liveRequirementsReport.isStaticHost && liveRequirementsReport.githubEditUrl && (
                      <a
                        href={liveRequirementsReport.githubEditUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={() => {
                          const notepadTxt = exportDatabaseToNotepadTxt(items, settings, undefined, folders);
                          saveNotepadCache(notepadTxt);
                          downloadTextFile(
                            liveRequirementsReport.resolvedPath.split('/').pop() || 'wordfun-database.txt',
                            notepadTxt
                          );
                        }}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl ui-sprite-btn-gold ui-sheet-font font-bold text-xs cursor-pointer"
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                        <span>Download .txt &amp; Open GitHub Editor</span>
                      </a>
                    )}

                    <button
                      type="button"
                      onClick={() => {
                        playUiClick();
                        setShowAdvancedGitHub(prev => !prev);
                      }}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl ui-sprite-btn-wood ui-sheet-font font-bold text-xs cursor-pointer"
                    >
                      <SlidersHorizontal className={`w-3.5 h-3.5 ${modalTheme.woodIcon}`} />
                      <span>{showAdvancedGitHub ? 'Hide Target & Help' : 'Edit Target & Help'}</span>
                    </button>
                  </div>
                </div>

                {(showAdvancedGitHub || showRequirementsPanel) && (
                  <div className={`pt-3 border-t border-dashed space-y-4 ${modalTheme.dividerSoft}`}>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <div>
                        <label className={`block text-xs font-bold mb-1 ${modalTheme.headingText}`}>
                          Repository (<span className="font-mono">owner/repo</span>)
                        </label>
                        <input
                          type="text"
                          value={settings.githubSync?.repo || ''}
                          onChange={e =>
                            onUpdateSettings({
                              ...settings,
                              githubSync: {
                                ...(settings.githubSync || DEFAULT_GITHUB_SYNC),
                                repo: e.target.value,
                              },
                            })
                          }
                          onBlur={e => {
                            const normalized = normalizeGitHubRepoInput(e.target.value);
                            if (normalized !== e.target.value) {
                              onUpdateSettings({
                                ...settings,
                                githubSync: {
                                  ...(settings.githubSync || DEFAULT_GITHUB_SYNC),
                                  repo: normalized,
                                },
                              });
                            }
                          }}
                          placeholder="TeacherJelly/WorldFunV2"
                          className={`w-full px-3 py-2 rounded-xl border-2 text-xs font-mono font-bold focus:outline-none ${modalTheme.inputSurface}`}
                        />
                      </div>
                      <div>
                        <label className={`block text-xs font-bold mb-1 ${modalTheme.headingText}`}>
                          Branch
                        </label>
                        <input
                          type="text"
                          value={settings.githubSync?.branch || 'main'}
                          onChange={e =>
                            onUpdateSettings({
                              ...settings,
                              githubSync: {
                                ...(settings.githubSync || DEFAULT_GITHUB_SYNC),
                                branch: e.target.value,
                              },
                            })
                          }
                          placeholder="main"
                          className={`w-full px-3 py-2 rounded-xl border-2 text-xs font-mono font-bold focus:outline-none ${modalTheme.inputSurface}`}
                        />
                      </div>
                      <div>
                        <label className={`block text-xs font-bold mb-1 ${modalTheme.headingText}`}>
                          Database Path (<span className="font-mono">.txt</span>)
                        </label>
                        <input
                          type="text"
                          value={settings.githubSync?.filePath || 'wordfun-database.txt'}
                          onChange={e =>
                            onUpdateSettings({
                              ...settings,
                              githubSync: {
                                ...(settings.githubSync || DEFAULT_GITHUB_SYNC),
                                filePath: e.target.value,
                              },
                            })
                          }
                          onBlur={e => {
                            const normalized = normalizeTxtFilePath(e.target.value);
                            if (normalized !== e.target.value) {
                              onUpdateSettings({
                                ...settings,
                                githubSync: {
                                  ...(settings.githubSync || DEFAULT_GITHUB_SYNC),
                                  filePath: normalized,
                                },
                              });
                            }
                          }}
                          placeholder="wordfun-database.txt"
                          className={`w-full px-3 py-2 rounded-xl border-2 text-xs font-mono font-bold focus:outline-none ${modalTheme.inputSurface}`}
                        />
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        disabled={isRunningDiagnostics || isSyncingOnline}
                        onClick={async () => {
                          playUiClick();
                          setIsRunningDiagnostics(true);
                          try {
                            const diag = await runGitHubConnectionDiagnostics(
                              settings.githubSync || DEFAULT_GITHUB_SYNC,
                              lastGitHubSyncError
                            );
                            setDiagnosticChecks(diag.checks);
                            await onRefreshGitHubStatus();
                            if (diag.resolvedRepo && diag.resolvedRepo !== settings.githubSync?.repo) {
                              onUpdateSettings({
                                ...settings,
                                githubSync: {
                                  ...(settings.githubSync || DEFAULT_GITHUB_SYNC),
                                  repo: diag.resolvedRepo,
                                  branch: diag.resolvedBranch,
                                  filePath: diag.resolvedPath,
                                },
                              });
                            }
                            if (diag.txtReadable) {
                              const loadRes = await onLoadOnlineFromGitHub();
                              setSaveDataStatus({
                                type: loadRes.success ? 'success' : 'info',
                                message: loadRes.message,
                              });
                            } else if (!diag.requirements.canAutoSave) {
                              setShowRequirementsPanel(true);
                            }
                          } finally {
                            setIsRunningDiagnostics(false);
                          }
                        }}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl ui-sprite-btn-wood ui-sheet-font disabled:opacity-60 font-bold text-xs cursor-pointer"
                      >
                        <Sparkles className={`w-3.5 h-3.5 ${modalTheme.woodIcon}`} />
                        <span>{isRunningDiagnostics ? 'Testing...' : 'Test & Repair Connection'}</span>
                      </button>

                      {(!isGitHubOnline || autoSaveFixAttempted) && (
                        <button
                          type="button"
                          disabled={isFixingAutoSave || isSyncingOnline}
                          onClick={handleFixAutoSaveButton}
                          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl ui-sprite-btn-gold ui-sheet-font disabled:opacity-60 font-bold text-xs cursor-pointer"
                        >
                          <Wrench className={`w-3.5 h-3.5 ${isFixingAutoSave ? 'animate-spin' : ''}`} />
                          <span>{isFixingAutoSave ? 'Fixing...' : 'Fix Auto-Save'}</span>
                        </button>
                      )}

                      <button
                        type="button"
                        disabled={!(settings.githubSync?.repo || githubStatus?.defaultRepo)}
                        onClick={() => {
                          playUiClick();
                          const effectiveCfg = {
                            ...(settings.githubSync || DEFAULT_GITHUB_SYNC),
                            repo: settings.githubSync?.repo?.trim() || githubStatus?.defaultRepo || '',
                            branch: settings.githubSync?.branch?.trim() || githubStatus?.defaultBranch || 'main',
                            filePath: settings.githubSync?.filePath?.trim() || githubStatus?.defaultPath || 'wordfun-database.txt',
                          };
                          const link = buildAutoConnectUrl(effectiveCfg);
                          if (link) {
                            navigator.clipboard.writeText(link);
                            setCopiedAutoLink(true);
                            setTimeout(() => setCopiedAutoLink(false), 2500);
                          }
                        }}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl ui-sprite-btn-wood ui-sheet-font disabled:opacity-50 font-bold text-xs cursor-pointer"
                      >
                        {copiedAutoLink ? (
                          <Check className="w-3.5 h-3.5 text-[#5BE08E]" />
                        ) : (
                          <Link2 className={`w-3.5 h-3.5 ${modalTheme.woodIcon}`} />
                        )}
                        <span>{copiedAutoLink ? 'Copied Link!' : 'Copy Multi-Device Link'}</span>
                      </button>

                      {(githubStatus?.serverTokenConfigured || githubStatus?.oauthConnected) && (
                        <button
                          type="button"
                          disabled={isSyncingOnline || !(settings.githubSync?.repo || githubStatus?.defaultRepo)}
                          onClick={async () => {
                            playUiClick();
                            const effectiveCfg = {
                              ...(settings.githubSync || DEFAULT_GITHUB_SYNC),
                              repo: settings.githubSync?.repo?.trim() || githubStatus?.defaultRepo || '',
                              branch: settings.githubSync?.branch?.trim() || githubStatus?.defaultBranch || 'main',
                              filePath: settings.githubSync?.filePath?.trim() || githubStatus?.defaultPath || 'wordfun-database.txt',
                            };
                            const res = await publishAutoConnectConfigToRepo(effectiveCfg);
                            setSaveDataStatus({
                              type: res.success ? 'success' : 'error',
                              message: res.message,
                            });
                            if (res.success) playUiSuccess();
                          }}
                          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl ui-sprite-btn-gold ui-sheet-font disabled:opacity-50 font-bold text-xs cursor-pointer"
                        >
                          <Cloud className="w-3.5 h-3.5" />
                          <span>Save Auto-Connect Config to Repo</span>
                        </button>
                      )}

                      {githubStatus?.oauthEnabled && !githubStatus.oauthConnected && (
                        <button
                          type="button"
                          onClick={handleConnectGitHub}
                          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl ui-sprite-btn-gold ui-sheet-font font-bold text-xs cursor-pointer"
                        >
                          <Link2 className="w-3.5 h-3.5" />
                          <span>Connect GitHub Account</span>
                        </button>
                      )}

                      {githubStatus?.oauthConnected && (
                        <button
                          type="button"
                          onClick={handleDisconnectGitHub}
                          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl ui-sprite-btn-wood ui-sheet-font font-bold text-xs cursor-pointer"
                        >
                          <span>Disconnect GitHub</span>
                        </button>
                      )}
                    </div>

                    {diagnosticChecks && (
                      <div className={`p-3.5 rounded-xl border-2 space-y-2 ${modalTheme.diagBox}`}>
                        <div className={`text-xs font-bold ${modalTheme.headingText}`}>
                          Connection Diagnostics (.txt Database)
                        </div>
                        <div className="space-y-1.5">
                          {diagnosticChecks.map(chk => (
                            <div key={chk.id} className="flex items-start gap-2 text-xs">
                              <span
                                className={`mt-1 inline-block w-2 h-2 rounded-full shrink-0 ${
                                  chk.ok ? 'bg-[#1EA855]' : 'bg-[#E6B54F]'
                                }`}
                              />
                              <div className="min-w-0">
                                <span className={`font-bold ${modalTheme.headingText}`}>{chk.label}: </span>
                                <span className={`font-medium ${modalTheme.mutedText}`}>{chk.detail}</span>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {(!isGitHubOnline || showRequirementsPanel) && (
                      <div className={`p-4 rounded-xl border-2 space-y-3 ${modalTheme.reqBox}`}>
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div>
                            <h4 className={`text-xs sm:text-sm font-bold flex items-center gap-1.5 ${modalTheme.headingText}`}>
                              <AlertTriangle className={`w-4 h-4 shrink-0 ${modalTheme.alertIcon}`} />
                              <span>Connection Requirements</span>
                            </h4>
                            <p className={`text-[11px] font-semibold mt-0.5 leading-relaxed ${modalTheme.mutedText}`}>
                              {liveRequirementsReport.headline}
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() => {
                              navigator.clipboard.writeText(liveRequirementsReport.envTemplate);
                              setCopiedEnvTemplate(true);
                              setTimeout(() => setCopiedEnvTemplate(false), 2500);
                            }}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl ui-chip-cream font-bold text-xs cursor-pointer shrink-0"
                          >
                            {copiedEnvTemplate ? (
                              <Check className="w-3.5 h-3.5 text-[#157E40] dark:text-[#86F2AD]" />
                            ) : (
                              <Copy className={`w-3.5 h-3.5 ${modalTheme.woodIcon}`} />
                            )}
                            <span>{copiedEnvTemplate ? 'Copied .env Requirements!' : 'Copy .env Requirements'}</span>
                          </button>
                        </div>

                        <div className="space-y-1.5">
                          {liveRequirementsReport.items.map(req => (
                            <div
                              key={req.id}
                              className={`p-2.5 rounded-xl border flex items-start gap-2.5 text-xs ${modalTheme.reqItem}`}
                            >
                              <span
                                className={`mt-1 inline-block w-2.5 h-2.5 rounded-full shrink-0 ${
                                  req.status === 'met'
                                    ? 'bg-[#1EA855]'
                                    : req.status === 'action_needed'
                                    ? 'bg-[#E6B54F]'
                                    : 'bg-[#DF3D37]'
                                }`}
                              />
                              <div className="min-w-0 flex-1 space-y-0.5">
                                <div className="flex flex-wrap items-center justify-between gap-2">
                                  <span className={`font-bold ${modalTheme.headingText}`}>{req.name}</span>
                                  <span
                                    className={`text-[11px] font-bold px-2 py-0.5 rounded-md ${
                                      req.status === 'met'
                                        ? 'bg-[#DDF7E6] dark:bg-[#2F6140]/85 text-[#157E40] dark:text-[#DDFCE8]'
                                        : req.status === 'action_needed'
                                        ? 'bg-[#FCECC0] dark:bg-[#6D5020]/85 text-[#7B4C14] dark:text-[#FFE484]'
                                        : 'bg-[#FCE3DF] dark:bg-[#6E2C27]/85 text-[#9E1C19] dark:text-[#FFD6D2]'
                                    }`}
                                  >
                                    {req.status === 'met'
                                      ? 'Ready'
                                      : req.status === 'action_needed'
                                      ? 'Action Needed'
                                      : 'Missing'}
                                  </span>
                                </div>
                                <div className={`font-mono text-[11px] font-semibold break-all ${modalTheme.mutedText}`}>
                                  {req.valueSummary}
                                </div>
                                <div className={`text-[11px] font-medium leading-relaxed ${modalTheme.mutedText}`}>
                                  {req.instruction}
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>

                        <div className="flex flex-wrap items-center gap-2 pt-1">
                          <button
                            type="button"
                            onClick={() => {
                              navigator.clipboard.writeText(liveRequirementsReport.callbackUrl);
                              setCopiedCallbackUrl(true);
                              setTimeout(() => setCopiedCallbackUrl(false), 2500);
                            }}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl ui-chip-cream font-bold text-xs cursor-pointer"
                          >
                            {copiedCallbackUrl ? (
                              <Check className="w-3.5 h-3.5 text-[#157E40] dark:text-[#5BE08E]" />
                            ) : (
                              <Copy className={`w-3.5 h-3.5 ${modalTheme.woodIcon}`} />
                            )}
                            <span>{copiedCallbackUrl ? 'Copied OAuth Callback URL!' : 'Copy OAuth Callback URL'}</span>
                          </button>

                          {liveRequirementsReport.githubEditUrl && (
                            <a
                              href={liveRequirementsReport.githubEditUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              onClick={() => {
                                const notepadTxt = exportDatabaseToNotepadTxt(items, settings, undefined, folders);
                                saveNotepadCache(notepadTxt);
                                downloadTextFile(
                                  liveRequirementsReport.resolvedPath.split('/').pop() || 'wordfun-database.txt',
                                  notepadTxt
                                );
                              }}
                              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl ui-btn-gold font-bold text-xs cursor-pointer"
                            >
                              <ExternalLink className="w-3.5 h-3.5" />
                              <span>Download .txt &amp; Open GitHub Editor</span>
                            </a>
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </section>

              {/* Import Database File */}
              <section className="p-5 ui-sprite-card space-y-3">
                <h3 className={`ui-sheet-font font-bold text-base flex items-center gap-2 ${modalTheme.headingText}`}>
                  <Upload className={`w-4 h-4 ${modalTheme.alertIcon}`} />
                  <span>Import Folders, Words &amp; Settings</span>
                </h3>
                <p className={`text-xs font-medium ${modalTheme.mutedText}`}>
                  Browse a saved Notepad (<span className="font-mono font-bold">.txt</span>) database file to merge or restore your data.
                </p>

                <div className="flex items-center gap-3">
                  <input
                    ref={txtFileInputRef}
                    type="file"
                    accept=".txt,text/plain"
                    className="hidden"
                    onChange={e => {
                      const f = e.target.files?.[0];
                      if (!f) return;
                      const reader = new FileReader();
                      reader.onload = ev => {
                        setImportText(ev.target?.result as string);
                        setImportStatus({
                          type: 'success',
                          message: `Loaded "${f.name}". Choose Merge or Replace All below.`,
                        });
                      };
                      reader.readAsText(f);
                      e.target.value = '';
                    }}
                  />
                  <button
                    type="button"
                    onClick={() => txtFileInputRef.current?.click()}
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-xl ui-sprite-btn-wood ui-sheet-font font-bold text-xs cursor-pointer"
                  >
                    <FolderOpen className={`w-4 h-4 ${modalTheme.woodIcon}`} />
                    <span>Browse .txt File</span>
                  </button>
                </div>

                <textarea
                  rows={4}
                  value={importText}
                  onChange={e => setImportText(e.target.value)}
                  placeholder="Or paste Notepad (.txt) database text here..."
                  className={`w-full p-3 rounded-xl border-2 font-mono text-xs font-semibold focus:outline-none ${modalTheme.inputSurface} ${modalTheme.inputPlaceholder}`}
                />

                {importStatus && (
                  <div
                    className={`p-3 rounded-xl text-xs font-bold border-2 ${
                      importStatus.type === 'success'
                        ? 'bg-[#EAF9EE] dark:bg-[#2F6140]/85 text-[#157E40] dark:text-[#DDFCE8] border-[#32C972]'
                        : 'bg-[#FDECE9] dark:bg-[#6E2C27]/85 text-[#9E1C19] dark:text-[#FFD6D2] border-[#F45E58]'
                    }`}
                  >
                    {importStatus.message}
                  </div>
                )}

                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => handleImportDatabase(false)}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl ui-sprite-btn-gold ui-sheet-font font-bold text-xs cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Load &amp; Merge Data</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleImportDatabase(true)}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl ui-sprite-btn-wood ui-sheet-font font-bold text-xs cursor-pointer"
                  >
                    <Check className={`w-3.5 h-3.5 ${modalTheme.woodIcon}`} />
                    <span>Restore Full Backup (Replace All)</span>
                  </button>
                </div>
              </section>

              {/* Reset Data */}
              <section className="p-4 ui-sprite-card flex flex-wrap items-center justify-between gap-3">
                <div className={`text-xs font-bold ${modalTheme.headingText}`}>
                  Reset Folders, Vocabulary &amp; Settings
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      playUiClick();
                      onUpdateSettings(DEFAULT_SETTINGS);
                      setImportStatus({ type: 'success', message: 'Game settings restored to defaults.' });
                    }}
                    className="px-4 py-2 rounded-xl ui-sprite-btn-wood ui-sheet-font font-bold text-xs cursor-pointer"
                  >
                    Reset Settings Only
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      playUiClick();
                      onUpdateFolders(DEFAULT_FOLDERS);
                      onUpdateItems([...DEFAULT_SENTENCE_ITEMS, ...DEFAULT_SPELLING_ITEMS]);
                      onUpdateSettings(DEFAULT_SETTINGS);
                      setImportStatus({ type: 'success', message: 'All folders, words, and settings reset to defaults.' });
                    }}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl ui-sprite-btn-wood ui-sheet-font font-bold text-xs cursor-pointer"
                  >
                    <RotateCcw className={`w-3.5 h-3.5 ${modalTheme.dangerIcon}`} />
                    <span>Reset All</span>
                  </button>
                </div>
              </section>
            </div>
          )}
          </div>

          {/* Reference Wood Cutout Footer */}
          <div className="px-3 sm:px-5 pt-3 flex items-center justify-between gap-4 text-xs shrink-0">
            <span className={`ui-sheet-font font-bold ${modalTheme.footerNote}`}>
              Changes save automatically for all games
            </span>
            <button
              type="button"
              onClick={() => {
                playUiClick();
                onClose();
              }}
              className="px-7 py-2.5 rounded-xl ui-sprite-btn-gold ui-sheet-font font-extrabold text-sm cursor-pointer"
            >
              DONE
            </button>
          </div>
        </div>
      </div>

      {/* Centered Add / Edit Item Modal Window */}
      {itemModalState && selectedLibraryFolder && (
        <div
          className={`fixed inset-0 z-[60] flex items-center justify-center p-4 backdrop-blur-sm ${modalTheme.overlay}`}
          role="dialog"
          aria-modal="true"
          aria-labelledby="item-editor-modal-title"
          onClick={() => setItemModalState(null)}
        >
          <div
            className="ui-sprite-wood-panel max-w-4xl w-full max-h-[92dvh] flex flex-col animate-pop-in px-5 pt-9 pb-7 sm:px-7 sm:pt-10 sm:pb-8"
            onClick={e => e.stopPropagation()}
          >
            <div className="absolute -top-5 left-1/2 -translate-x-1/2 z-30 ui-sprite-plaque-wood px-8 py-1.5 pointer-events-none">
              <h3
                id="item-editor-modal-title"
                className="ui-sheet-font ui-sheet-text-light font-bold text-sm sm:text-base whitespace-nowrap"
              >
                {itemModalState.mode === 'edit' ? 'EDIT ITEM' : 'ADD ITEM'}
              </h3>
            </div>

            <div className="flex-1 min-h-0 flex flex-col overflow-hidden rounded-2xl">
              <div
                className={`px-2 sm:px-4 pb-3.5 border-b border-dashed flex items-center justify-between gap-3 shrink-0 ${modalTheme.dividerSoft}`}
              >
                <div className="min-w-0">
                  <p
                    className={`text-xs sm:text-sm ui-sheet-font font-bold truncate ${modalTheme.subHeaderNote}`}
                  >
                    {itemModalState.mode === 'edit'
                      ? `${itemModalState.item.text} — Customize word, folder & image`
                      : `Add a word or sentence to "${selectedLibraryFolder.name}"`}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    playUiClick();
                    setItemModalState(null);
                  }}
                  className="w-10 h-10 ui-sprite-icon-btn cursor-pointer shrink-0 rounded-full"
                  aria-label="Close item dialog"
                >
                  <img
                    src={sprites.btnCloseX}
                    alt=""
                    aria-hidden="true"
                    draggable={false}
                    referrerPolicy="no-referrer"
                    className="ui-sprite-accent w-full h-full object-contain drop-shadow-md"
                  />
                </button>
              </div>

              <div className="mt-3 p-5 sm:p-6 ui-sprite-card overflow-y-auto overscroll-contain flex-1 min-h-0">
                <VocabItemEditor
                  folderId={selectedLibraryFolder.id}
                  folderName={selectedLibraryFolder.name}
                  folders={folders}
                  items={items}
                  editingItem={itemModalState.mode === 'edit' ? itemModalState.item : null}
                  uiTheme={effectiveUiTheme}
                  onSaveItem={handleSaveLibraryItem}
                  onCancelEdit={() => setItemModalState(null)}
                  onPlayClick={playUiClick}
                  onPlaySuccess={playUiSuccess}
                />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Centered Edit / Rename Folder Modal Window */}
      {isEditFolderModalOpen && selectedLibraryFolder && (
        <div
          className={`fixed inset-0 z-[60] flex items-center justify-center p-4 backdrop-blur-sm ${modalTheme.overlay}`}
          role="dialog"
          aria-modal="true"
          aria-labelledby="edit-folder-modal-title"
          onClick={() => setIsEditFolderModalOpen(false)}
        >
          <form
            onSubmit={e => {
              e.preventDefault();
              handleSaveEditedFolderMeta(selectedLibraryFolder.id);
            }}
            className="ui-sprite-wood-panel max-w-md w-full animate-pop-in px-5 pt-9 pb-7 sm:px-6 sm:pt-10 sm:pb-8"
            onClick={e => e.stopPropagation()}
          >
            <div className="absolute -top-5 left-1/2 -translate-x-1/2 z-30 ui-sprite-plaque-wood px-8 py-1.5 pointer-events-none">
              <h3
                id="edit-folder-modal-title"
                className="ui-sheet-font ui-sheet-text-light font-bold text-sm sm:text-base whitespace-nowrap"
              >
                EDIT FOLDER
              </h3>
            </div>

            <div
              className={`flex items-center justify-between gap-3 pb-3 border-b border-dashed ${modalTheme.dividerSoft}`}
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <FolderIconGraphic
                  folderId={selectedLibraryFolder.id}
                  size="sm"
                  previewUrl={folderStats.get(selectedLibraryFolder.id)?.previewUrl}
                  itemCount={selectedLibraryItems.length}
                  isSelected
                  uiTheme={effectiveUiTheme}
                />
                <p
                  className={`text-xs font-bold truncate ${modalTheme.editSubHeaderNote}`}
                >
                  Rename this folder or update its description
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  playUiClick();
                  setIsEditFolderModalOpen(false);
                }}
                className="w-10 h-10 ui-sprite-icon-btn cursor-pointer shrink-0 rounded-full"
                aria-label="Close edit folder dialog"
              >
                <img
                  src={sprites.btnCloseX}
                  alt=""
                  aria-hidden="true"
                  draggable={false}
                  referrerPolicy="no-referrer"
                  className="ui-sprite-accent w-full h-full object-contain drop-shadow-md"
                />
              </button>
            </div>

            <div className="mt-3 p-5 ui-sprite-card space-y-4">
              <div className="space-y-3">
                <div>
                  <label
                    className={`block text-xs font-bold mb-1 ${modalTheme.headingText}`}
                  >
                    Folder Name
                  </label>
                  <input
                    type="text"
                    value={editFolderName}
                    onChange={e => {
                      setEditFolderName(e.target.value);
                      setEditFolderError(null);
                    }}
                    autoFocus
                    className={`w-full px-3.5 py-2.5 rounded-xl border-2 text-sm font-bold focus:outline-none ${modalTheme.inputSurface}`}
                  />
                </div>

                <div>
                  <label
                    className={`block text-xs font-bold mb-1 ${modalTheme.headingText}`}
                  >
                    Description
                  </label>
                  <textarea
                    rows={3}
                    value={editFolderDesc}
                    onChange={e => setEditFolderDesc(e.target.value)}
                    placeholder="Optional description..."
                    className={`w-full px-3.5 py-2.5 rounded-xl border-2 text-sm font-semibold focus:outline-none resize-none ${modalTheme.inputSurface} ${modalTheme.inputPlaceholder}`}
                  />
                </div>
              </div>

              {editFolderError && (
                <div className="p-2.5 rounded-xl bg-[#FDECE9] dark:bg-[#6E2C27]/85 border-2 border-[#F45E58] text-[#9E1C19] dark:text-[#FFD6D2] text-xs font-bold">
                  {editFolderError}
                </div>
              )}

              <div
                className={`flex items-center justify-end gap-2.5 pt-2 border-t border-dashed ${modalTheme.dividerSoft}`}
              >
                <button
                  type="button"
                  onClick={() => {
                    playUiClick();
                    setIsEditFolderModalOpen(false);
                  }}
                  className="px-4 py-2 rounded-xl ui-sprite-btn-wood ui-sheet-font font-bold text-sm cursor-pointer whitespace-nowrap"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl ui-sprite-btn-gold ui-sheet-font font-extrabold text-sm cursor-pointer whitespace-nowrap"
                >
                  <Save className="w-4 h-4" />
                  <span>Save Changes</span>
                </button>
              </div>
            </div>
          </form>
        </div>
      )}

      {/* Centered Delete Selected Item Confirmation Dialog */}
      {itemPendingDelete && (
        <div
          className={`fixed inset-0 z-[60] flex items-center justify-center p-4 backdrop-blur-sm ${modalTheme.overlay}`}
          role="dialog"
          aria-modal="true"
          aria-labelledby="delete-item-title"
          onClick={() => setItemPendingDelete(null)}
        >
          <div
            className="ui-sprite-wood-panel max-w-md w-full animate-pop-in px-5 pt-10 pb-8 sm:px-6 sm:pt-11 sm:pb-9"
            onClick={e => e.stopPropagation()}
          >
            <div className="absolute -top-6 left-1/2 -translate-x-1/2 z-30 inline-flex items-center justify-center min-w-[230px] h-12 px-8 pointer-events-none">
              <img
                src={sprites.ribbonRedWide}
                alt=""
                aria-hidden="true"
                draggable={false}
                referrerPolicy="no-referrer"
                className="ui-sprite-accent absolute inset-0 w-full h-full object-fill drop-shadow-[0_4px_8px_rgba(32,10,6,0.45)]"
              />
              <span
                id="delete-item-title"
                className="relative z-10 ui-sheet-font ui-sheet-text-light font-bold text-sm -translate-y-0.5 whitespace-nowrap"
              >
                DELETE ITEM?
              </span>
            </div>

            <div className="p-5 sm:p-6 ui-sprite-card space-y-4">
              <div className="flex items-start gap-3">
                <img
                  src={sprites.iconHeart}
                  alt=""
                  aria-hidden="true"
                  draggable={false}
                  referrerPolicy="no-referrer"
                  className="w-10 h-10 object-contain shrink-0"
                />
                <div className="min-w-0 flex-1 space-y-1">
                  <p
                    className={`text-sm font-medium leading-relaxed ${modalTheme.mutedText}`}
                  >
                    Are you sure you want to delete{' '}
                    <span
                      className={`font-bold ${modalTheme.headingText}`}
                    >
                      "{itemPendingDelete.text}"
                    </span>
                    {selectedLibraryFolder ? ` from "${selectedLibraryFolder.name}"` : ''}?
                  </p>
                </div>
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    playUiClick();
                    setItemPendingDelete(null);
                  }}
                  className="px-4 py-2 rounded-xl ui-sprite-btn-wood ui-sheet-font font-bold text-sm cursor-pointer whitespace-nowrap"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={() => handleConfirmDeleteItem(itemPendingDelete)}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl ui-sprite-btn-gold ui-sheet-font font-extrabold text-sm cursor-pointer whitespace-nowrap"
                >
                  <Trash2 className="w-4 h-4" />
                  <span>Yes, Delete Item</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Delete Folder Confirmation Dialog */}
      {folderPendingDelete && (
        <div
          className={`fixed inset-0 z-[60] flex items-center justify-center p-4 backdrop-blur-sm ${modalTheme.overlay}`}
          role="dialog"
          aria-modal="true"
          aria-labelledby="delete-folder-title"
          onClick={() => setFolderPendingDelete(null)}
        >
          <div
            className="ui-sprite-wood-panel max-w-md w-full animate-pop-in px-5 pt-10 pb-8 sm:px-6 sm:pt-11 sm:pb-9"
            onClick={e => e.stopPropagation()}
          >
            <div className="absolute -top-6 left-1/2 -translate-x-1/2 z-30 inline-flex items-center justify-center min-w-[230px] h-12 px-8 pointer-events-none">
              <img
                src={sprites.ribbonRedWide}
                alt=""
                aria-hidden="true"
                draggable={false}
                referrerPolicy="no-referrer"
                className="ui-sprite-accent absolute inset-0 w-full h-full object-fill drop-shadow-[0_4px_8px_rgba(32,10,6,0.45)]"
              />
              <span
                id="delete-folder-title"
                className="relative z-10 ui-sheet-font ui-sheet-text-light font-bold text-sm -translate-y-0.5 whitespace-nowrap"
              >
                DELETE FOLDER?
              </span>
            </div>

            <div className="p-5 sm:p-6 ui-sprite-card space-y-4">
              <div className="flex items-start gap-3">
                <img
                  src={sprites.iconHeart}
                  alt=""
                  aria-hidden="true"
                  draggable={false}
                  referrerPolicy="no-referrer"
                  className="w-10 h-10 object-contain shrink-0"
                />
                <div className="min-w-0 flex-1 space-y-1">
                  <p
                    className={`text-sm font-medium leading-relaxed ${modalTheme.mutedText}`}
                  >
                    Are you sure you want to delete{' '}
                    <span
                      className={`font-bold ${modalTheme.headingText}`}
                    >
                      "{folderPendingDelete.name}"
                    </span>?
                    {(folderStats.get(folderPendingDelete.id)?.total ?? 0) > 0 && (
                      <>
                        {' '}
                        This will permanently remove{' '}
                        <span
                          className={`font-bold ${modalTheme.dangerText}`}
                        >
                          {folderStats.get(folderPendingDelete.id)?.total}{' '}
                          {(folderStats.get(folderPendingDelete.id)?.total ?? 0) === 1 ? 'item' : 'items'}
                        </span>{' '}
                        inside this folder.
                      </>
                    )}
                  </p>
                </div>
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    playUiClick();
                    setFolderPendingDelete(null);
                  }}
                  className="px-4 py-2 rounded-xl ui-sprite-btn-wood ui-sheet-font font-bold text-sm cursor-pointer whitespace-nowrap"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={() => handleDeleteFolder(folderPendingDelete.id)}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl ui-sprite-btn-gold ui-sheet-font font-extrabold text-sm cursor-pointer whitespace-nowrap"
                >
                  <Trash2 className="w-4 h-4" />
                  <span>Yes, Delete Folder</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
