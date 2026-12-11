import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Code2,
  Copy,
  Download,
  ExternalLink,
  Eye,
  FileArchive,
  FileCode2,
  FolderOpen,
  Globe,
  ImagePlus,
  Layers,
  Loader2,
  Play,
  Plus,
  RefreshCw,
  Trash2,
  Upload,
  Wifi,
  WifiOff,
} from 'lucide-react';
import {
  CustomGameMeta,
  CustomGameRecord,
  CustomGameSourceType,
  GameItem,
  GameSettings,
  UploadedGameFile,
  VocabFolder,
} from '../types';
import { getActiveUiThemeSprites } from '../utils/assetDivision';
import { launcherSound } from '../utils/launcherAudio';
import {
  PackagedGameResult,
  buildGameBundle,
  createCustomGameId,
  downloadStandaloneHtmlGame,
  formatBytes,
  ingestSelectedFiles,
  loadCustomGameBundleLocal,
  parseAndValidateOnlineGameInput,
  rasterizeCoverImageFile,
} from '../utils/customGames';
import {
  buildWordFunLibrarySnapshot,
  hydrateGameHtmlWithRuntime,
} from '../utils/gameRuntimeShim';
import { COVER_ACCENT_PRESETS, CustomGameCover } from './CustomGameCover';
import { FullscreenButton } from './FullscreenButton';

interface AddGameModalProps {
  isOpen: boolean;
  editingGame?: CustomGameMeta | null;
  settings: GameSettings;
  folders: VocabFolder[];
  items: GameItem[];
  onOpenLibrary?: () => void;
  onClose: () => void;
  onSaveGame: (record: CustomGameRecord) => Promise<void>;
  onDeleteGame?: (gameId: string) => Promise<void>;
}

const LIBRARY_INTEGRATION_SNIPPET = `// Global Central Folder Library (non-destructive merge + folder categorization)
const lib = window.WordFunLibrary;

// Merge global folders as categories alongside your game's default template:
// Works with arrays of category objects OR { CategoryName: ['word', ...] } maps!
const categories = lib.mergeCategories(defaultCategories);
const allWords = lib.mergeItems(defaultWords, { mode: 'spelling' });
const allSentences = lib.mergeItems(defaultSentences, { mode: 'sentence' });

// Or read categorized global folders directly:
const folderCategories = lib.getCategories(); // [{ name, items, words, sentences, ... }]
const activeItems = lib.getItems();           // Active folder items (with folderName)
const everyItem = lib.getAllItems();          // Every folder's items

// React live when folders or items change (your game settings stay untouched):
const unsubscribe = lib.subscribe((snapshot) => {
  const updated = lib.mergeCategories(defaultCategories);
  console.log(snapshot.activeFolder?.name, updated);
});

// lib.openLibrary() opens the central Globe Library modal.
// Also available via fetch('/wordfun/categories.json') or fetch('/wordfun/library.json').`;

const CATEGORY_SUGGESTIONS = [
  'Arcade',
  'Word & Spelling',
  'Puzzle',
  'Memory & Vocabulary',
  'Math & Logic',
  'Quiz & Trivia',
  'Adventure',
  'Board & Card',
  'Action',
  'Creative',
];

const PLAYER_SUGGESTIONS = [
  '1 Player',
  '1–2 Players',
  '2 Players',
  'Multiplayer',
];

export const AddGameModal: React.FC<AddGameModalProps> = ({
  isOpen,
  editingGame,
  settings,
  folders,
  items,
  onOpenLibrary,
  onClose,
  onSaveGame,
  onDeleteGame,
}) => {
  const sprites = getActiveUiThemeSprites(settings.uiTheme);
  const isCutePink = settings.uiTheme === 'cute_pink';
  const isWaterColorBlue = settings.uiTheme === 'water_color_blue';
  const isWindowPixels = settings.uiTheme === 'window_pixels';

  const isEditing = Boolean(editingGame);

  const [sourceType, setSourceType] = useState<CustomGameSourceType>('html_offline');
  const [inputMode, setInputMode] = useState<'upload' | 'paste'>('upload');
  const [title, setTitle] = useState('');
  const [subtitle, setSubtitle] = useState('');
  const [category, setCategory] = useState('Arcade');
  const [playersLabel, setPlayersLabel] = useState('1 Player');
  const [description, setDescription] = useState('');
  const [coverImage, setCoverImage] = useState<string | undefined>(undefined);
  const [coverAccent, setCoverAccent] =
    useState<NonNullable<CustomGameMeta['coverAccent']>>('ocean');

  // Offline file ingestion & paste states
  const [uploadedFiles, setUploadedFiles] = useState<UploadedGameFile[]>([]);
  const [skippedFilesCount, setSkippedFilesCount] = useState(0);
  const [hasDistFolder, setHasDistFolder] = useState(false);
  const [hasViteSource, setHasViteSource] = useState(false);
  const [preferPrebuiltDist, setPreferPrebuiltDist] = useState(false);
  const [pastedCode, setPastedCode] = useState('');
  const [showFileList, setShowFileList] = useState(false);
  const [isDragging, setIsDragging] = useState(false);

  // Online URL state
  const [onlineInput, setOnlineInput] = useState('');
  const [relaxedOnlineSandbox, setRelaxedOnlineSandbox] = useState(false);

  // Build / Compile & Preview states
  const previewIframeRef = useRef<HTMLIFrameElement | null>(null);
  const [showLibraryGuide, setShowLibraryGuide] = useState(false);
  const [copiedSnippet, setCopiedSnippet] = useState(false);
  const [isIngesting, setIsIngesting] = useState(false);
  const [isCompiling, setIsCompiling] = useState(false);

  const librarySnapshot = useMemo(
    () => buildWordFunLibrarySnapshot(folders, items, settings.selectedFolderId),
    [folders, items, settings.selectedFolderId]
  );

  // Sync live Global Library updates to the preview iframe when Test Run Preview is open
  const pushLibraryToPreview = useCallback(() => {
    const win = previewIframeRef.current?.contentWindow;
    if (!win) return;
    try {
      win.postMessage(
        { source: 'WORDFUN_HOST', kind: 'library_sync', payload: librarySnapshot },
        '*'
      );
    } catch {
      // Ignore cross-origin restrictions
    }
  }, [librarySnapshot]);

  useEffect(() => {
    if (!isOpen) return;
    pushLibraryToPreview();
  }, [isOpen, pushLibraryToPreview]);

  useEffect(() => {
    if (!isOpen) return;
    const onMessage = (ev: MessageEvent) => {
      if (!previewIframeRef.current || ev.source !== previewIframeRef.current.contentWindow) return;
      const d = ev.data;
      if (!d || typeof d !== 'object' || d.source !== 'WORDFUN_CUSTOM_GAME') return;
      if (d.kind === 'ready' || d.kind === 'library_request') {
        pushLibraryToPreview();
      } else if (d.kind === 'library_open') {
        onOpenLibrary?.();
      }
    };
    window.addEventListener('message', onMessage);
    return () => window.removeEventListener('message', onMessage);
  }, [isOpen, pushLibraryToPreview, onOpenLibrary]);
  const [isSaving, setIsSaving] = useState(false);
  const [compiledResult, setCompiledResult] = useState<PackagedGameResult | null>(null);
  const [existingBundleHtml, setExistingBundleHtml] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [showPreview, setShowPreview] = useState(false);
  const [previewNonce, setPreviewNonce] = useState(0);
  const [confirmDelete, setConfirmDelete] = useState(false);

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const folderInputRef = useRef<HTMLInputElement | null>(null);
  const zipInputRef = useRef<HTMLInputElement | null>(null);
  const coverInputRef = useRef<HTMLInputElement | null>(null);

  // Enable webkitdirectory cleanly on folder input without TS JSX complaint
  useEffect(() => {
    if (folderInputRef.current) {
      folderInputRef.current.setAttribute('webkitdirectory', '');
      folderInputRef.current.setAttribute('directory', '');
    }
  }, [isOpen, sourceType, inputMode]);

  // Reset / populate form when modal opens
  useEffect(() => {
    if (!isOpen) return;
    setErrorMessage(null);
    setShowPreview(false);
    setShowFileList(false);
    setConfirmDelete(false);
    setCompiledResult(null);
    setUploadedFiles([]);
    setSkippedFilesCount(0);
    setHasDistFolder(false);
    setHasViteSource(false);
    setPreferPrebuiltDist(false);
    setPastedCode('');
    setInputMode('upload');

    if (editingGame) {
      setSourceType(editingGame.sourceType);
      setTitle(editingGame.title);
      setSubtitle(editingGame.subtitle || '');
      setCategory(editingGame.category || 'Custom Game');
      setPlayersLabel(editingGame.playersLabel || '1 Player');
      setDescription(editingGame.description || '');
      setCoverImage(editingGame.coverImage);
      setCoverAccent(editingGame.coverAccent || 'ocean');
      setOnlineInput(editingGame.onlineUrl || '');
      setRelaxedOnlineSandbox(Boolean(editingGame.relaxedOnlineSandbox));
      if (editingGame.sourceType !== 'online_url') {
        loadCustomGameBundleLocal(editingGame.id)
          .then(html => setExistingBundleHtml(html))
          .catch(() => setExistingBundleHtml(null));
      } else {
        setExistingBundleHtml(null);
      }
    } else {
      setSourceType('html_offline');
      setTitle('');
      setSubtitle('');
      setCategory('Arcade');
      setPlayersLabel('1 Player');
      setDescription('');
      setCoverImage(undefined);
      setCoverAccent('ocean');
      setOnlineInput('');
      setRelaxedOnlineSandbox(false);
      setExistingBundleHtml(null);
    }
  }, [isOpen, editingGame]);

  const parsedOnline = useMemo(
    () => (onlineInput.trim() ? parseAndValidateOnlineGameInput(onlineInput) : null),
    [onlineInput]
  );

  const totalUploadedBytes = useMemo(
    () => uploadedFiles.reduce((sum, f) => sum + f.size, 0),
    [uploadedFiles]
  );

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
        : 'text-[#475569] dark:text-[#94A3B8]';

  const dividerClass = isCutePink
    ? 'border-[#E4B6C9] dark:border-[#9E637F]/60'
    : isWaterColorBlue
      ? 'border-[#7EB6ED] dark:border-[#4B86C8]/60'
      : isWindowPixels
        ? 'border-[#3A2C26]/30 dark:border-[#9694F0]/45'
        : 'border-[#1C1C1C]/25 dark:border-[#CBD5E1]/25';

  const inputClass = isCutePink
    ? 'bg-[#FFFDFE] dark:bg-[#281825] border-2 border-[#E4B6C9] dark:border-[#9E637F]/70 text-[#4A313D] dark:text-[#FFF2F7] placeholder:text-[#9F7B8B] dark:placeholder:text-[#C5A2B4] focus:border-[#E86387] dark:focus:border-[#F9A8D4]'
    : isWaterColorBlue
      ? 'bg-[#FCFEFF] dark:bg-[#14253D] border-2 border-[#A7CEF4] dark:border-[#4B86C8]/70 text-[#1B3554] dark:text-[#EEF6FF] placeholder:text-[#6B87A8] dark:placeholder:text-[#8FB0D6] focus:border-[#3678C9] dark:focus:border-[#7ABAF2]'
      : isWindowPixels
        ? 'bg-[#FAF3E3] dark:bg-[#1E2040] border-2 border-[#3A2C26] dark:border-[#9694F0] text-[#3A2C26] dark:text-[#F4F2FF] placeholder:text-[#8C7468] dark:placeholder:text-[#9E9CE6] focus:border-[#10A7BD] dark:focus:border-[#F5C758]'
        : 'bg-white dark:bg-slate-900 border-2 border-slate-300 dark:border-slate-600 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:border-[#0284C7] dark:focus:border-sky-400';

  const dropzoneClass = isDragging
    ? isCutePink
      ? 'border-[#E86387] bg-[#FCE5ED]/90 dark:bg-[#4A2D44]/80'
      : isWaterColorBlue
        ? 'border-[#3678C9] bg-[#DCEEFF]/90 dark:bg-[#1E3B63]/80'
        : isWindowPixels
          ? 'border-[#F69B24] bg-[#F5E7C4]/90 dark:bg-[#343866]/80'
          : 'border-[#FF6B35] bg-orange-50/90 dark:bg-slate-800'
    : isCutePink
      ? 'border-[#E4B6C9] dark:border-[#9E637F] bg-[#FFF8FB] dark:bg-[#281825]/70'
      : isWaterColorBlue
        ? 'border-[#7EB6ED] dark:border-[#4B86C8] bg-[#F3F9FF] dark:bg-[#13243B]/70'
        : isWindowPixels
          ? 'border-[#3A2C26]/55 dark:border-[#9694F0]/70 bg-[#F7EEDB] dark:bg-[#1D1F3C]/80'
          : 'border-slate-300 dark:border-slate-600 bg-slate-50/90 dark:bg-slate-900/60';

  const runCompileNow = useCallback(
    async (
      targetSource: 'html_offline' | 'vite_react_offline',
      filesToBuild: UploadedGameFile[],
      useDist: boolean,
      currentTitle: string
    ): Promise<PackagedGameResult | null> => {
      if (filesToBuild.length === 0) return null;
      setIsCompiling(true);
      setErrorMessage(null);
      try {
        const res = await buildGameBundle({
          sourceType: targetSource,
          files: filesToBuild,
          preferPrebuiltDist: useDist,
          fallbackTitle: currentTitle.trim() || undefined,
        });
        setCompiledResult(res);
        if (!currentTitle.trim() && res.detectedTitle) {
          setTitle(res.detectedTitle);
        }
        return res;
      } catch (err) {
        const msg = err instanceof Error ? err.message : 'Failed to compile game files.';
        setCompiledResult(null);
        setErrorMessage(msg);
        return null;
      } finally {
        setIsCompiling(false);
      }
    },
    []
  );

  const handleFilesSelected = useCallback(
    async (fileList: FileList | File[]) => {
      if (!fileList || fileList.length === 0) return;
      setIsIngesting(true);
      setErrorMessage(null);
      setCompiledResult(null);
      try {
        const ingested = await ingestSelectedFiles(fileList);
        setUploadedFiles(ingested.files);
        setSkippedFilesCount(ingested.skippedCount);
        setHasDistFolder(ingested.hasDistFolder);
        setHasViteSource(ingested.hasViteSource);

        // Auto-switch tab when the user drops a Vite/TSX project into HTML tab or vice versa
        let effectiveSource: 'html_offline' | 'vite_react_offline' =
          sourceType === 'online_url' ? 'html_offline' : sourceType;
        if (ingested.hasViteSource && effectiveSource === 'html_offline') {
          effectiveSource = 'vite_react_offline';
          setSourceType('vite_react_offline');
        } else if (!ingested.hasViteSource && ingested.hasHtmlEntry && !ingested.hasDistFolder && effectiveSource === 'vite_react_offline') {
          // Could be a pre-built dist/ folder uploaded directly — keep React/Vite tab selected, compiler packages it cleanly!
        }

        const useDist = ingested.hasDistFolder && !ingested.hasViteSource;
        setPreferPrebuiltDist(useDist);

        const nextTitle = title.trim() ? title : ingested.suggestedTitle || '';
        if (!title.trim() && ingested.suggestedTitle) {
          setTitle(ingested.suggestedTitle);
        }
        if (!description.trim() && ingested.suggestedDescription) {
          setDescription(ingested.suggestedDescription);
        }
        if (!subtitle.trim()) {
          setSubtitle(
            effectiveSource === 'vite_react_offline'
              ? 'Offline TypeScript · React · Vite Game'
              : 'Offline HTML5 Game'
          );
        }

        setIsIngesting(false);
        // Immediately compile & verify so the user gets instant feedback!
        await runCompileNow(effectiveSource, ingested.files, useDist, nextTitle);
      } catch (err) {
        setIsIngesting(false);
        setErrorMessage(err instanceof Error ? err.message : 'Could not read selected files.');
      }
    },
    [sourceType, title, description, subtitle, runCompileNow]
  );

  // Recursively traverse dropped folders via FileSystemEntry API so dragging a folder works too!
  const handleDrop = async (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);

    const items = e.dataTransfer?.items;
    if (items && items.length > 0 && typeof items[0].webkitGetAsEntry === 'function') {
      const collected: File[] = [];
      const readEntry = async (entry: FileSystemEntry, prefix: string): Promise<void> => {
        if (entry.isFile) {
          const fileEntry = entry as FileSystemFileEntry;
          const file = await new Promise<File>((resolve, reject) =>
            fileEntry.file(resolve, reject)
          );
          const relPath = prefix ? `${prefix}/${file.name}` : file.name;
          Object.defineProperty(file, 'webkitRelativePath', {
            value: relPath,
            configurable: true,
          });
          collected.push(file);
        } else if (entry.isDirectory) {
          const lower = entry.name.toLowerCase();
          if (
            lower === 'node_modules' ||
            lower === '.git' ||
            lower === '__macosx' ||
            lower === '.vite'
          ) {
            return;
          }
          const dirEntry = entry as FileSystemDirectoryEntry;
          const reader = dirEntry.createReader();
          const entries: FileSystemEntry[] = [];
          while (true) {
            const batch = await new Promise<FileSystemEntry[]>((resolve, reject) =>
              reader.readEntries(resolve, reject)
            );
            if (!batch || batch.length === 0) break;
            entries.push(...batch);
          }
          const nextPrefix = prefix ? `${prefix}/${entry.name}` : entry.name;
          for (const child of entries) {
            await readEntry(child, nextPrefix);
          }
        }
      };

      const roots: FileSystemEntry[] = [];
      for (let i = 0; i < items.length; i++) {
        const entry = items[i].webkitGetAsEntry();
        if (entry) roots.push(entry);
      }
      if (roots.length > 0) {
        setIsIngesting(true);
        try {
          for (const r of roots) {
            await readEntry(r, '');
          }
          await handleFilesSelected(collected);
          return;
        } catch {
          setIsIngesting(false);
        }
      }
    }

    if (e.dataTransfer?.files && e.dataTransfer.files.length > 0) {
      await handleFilesSelected(e.dataTransfer.files);
    }
  };

  const handleCompilePasted = async (): Promise<PackagedGameResult | null> => {
    const code = pastedCode.trim();
    if (!code) {
      setErrorMessage(
        sourceType === 'vite_react_offline'
          ? 'Paste your React/TypeScript (.tsx) game code first.'
          : 'Paste your HTML game code first.'
      );
      return null;
    }
    const isVite = sourceType === 'vite_react_offline';
    const syntheticFile: UploadedGameFile = {
      path: isVite ? 'src/App.tsx' : 'index.html',
      content: code,
      encoding: 'utf8',
      mimeType: isVite ? 'text/plain; charset=utf-8' : 'text/html; charset=utf-8',
      size: new TextEncoder().encode(code).byteLength,
    };
    return await runCompileNow(
      isVite ? 'vite_react_offline' : 'html_offline',
      [syntheticFile],
      false,
      title
    );
  };

  const handleTogglePrebuiltDist = async (nextUseDist: boolean) => {
    launcherSound.playFilterSwitch();
    setPreferPrebuiltDist(nextUseDist);
    if (uploadedFiles.length > 0 && sourceType !== 'online_url') {
      await runCompileNow(sourceType, uploadedFiles, nextUseDist, title);
    }
  };

  const handleCoverUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try {
      const dataUrl = await rasterizeCoverImageFile(file);
      setCoverImage(dataUrl);
      setErrorMessage(null);
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Could not load cover image.');
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    const cleanTitle = title.trim();
    if (!cleanTitle) {
      setErrorMessage('Please enter a title for your game.');
      return;
    }

    const nowIso = new Date().toISOString();
    const gameId = editingGame?.id || createCustomGameId();

    if (sourceType === 'online_url') {
      const parsed = parseAndValidateOnlineGameInput(onlineInput);
      if (!parsed.valid || !parsed.url) {
        setErrorMessage(parsed.error || 'Please enter a valid online game URL.');
        return;
      }

      setIsSaving(true);
      try {
        const record: CustomGameRecord = {
          id: gameId,
          title: cleanTitle.slice(0, 100),
          subtitle:
            subtitle.trim().slice(0, 120) ||
            (parsed.detectedPlatform ? `Hosted on ${parsed.detectedPlatform}` : 'Online Web Game'),
          category: category.trim().slice(0, 50) || 'Arcade',
          playersLabel: playersLabel.trim().slice(0, 30) || '1 Player',
          description:
            description.trim().slice(0, 320) ||
            `Play ${cleanTitle} directly inside the launcher.`,
          sourceType: 'online_url',
          availability: 'online',
          onlineUrl: parsed.url,
          coverImage,
          coverAccent,
          fileCount: 1,
          bundleSizeBytes: 0,
          externalDependencies: [],
          buildWarnings: parsed.transformedNote ? [parsed.transformedNote] : [],
          compilerEngine: 'url',
          relaxedOnlineSandbox,
          createdAt: editingGame?.createdAt || nowIso,
          updatedAt: nowIso,
        };
        await onSaveGame(record);
        launcherSound.playTap();
        onClose();
      } catch (err) {
        setErrorMessage(err instanceof Error ? err.message : 'Failed to save online game.');
      } finally {
        setIsSaving(false);
      }
      return;
    }

    // Offline HTML or TypeScript/React/Vite game
    let built = compiledResult;
    if (!built) {
      if (inputMode === 'paste' && pastedCode.trim()) {
        built = await handleCompilePasted();
        if (!built) return;
      } else if (uploadedFiles.length > 0) {
        built = await runCompileNow(sourceType, uploadedFiles, preferPrebuiltDist, cleanTitle);
        if (!built) return;
      } else if (isEditing && existingBundleHtml && editingGame) {
        // Metadata-only update for an existing offline game
        setIsSaving(true);
        try {
          const record: CustomGameRecord = {
            ...editingGame,
            title: cleanTitle.slice(0, 100),
            subtitle: subtitle.trim().slice(0, 120) || editingGame.subtitle,
            category: category.trim().slice(0, 50) || 'Custom Game',
            playersLabel: playersLabel.trim().slice(0, 30) || '1 Player',
            description: description.trim().slice(0, 320) || editingGame.description,
            coverImage,
            coverAccent,
            updatedAt: nowIso,
            bundleHtml: existingBundleHtml,
          };
          await onSaveGame(record);
          launcherSound.playTap();
          onClose();
        } catch (err) {
          setErrorMessage(err instanceof Error ? err.message : 'Failed to update game.');
        } finally {
          setIsSaving(false);
        }
        return;
      } else {
        setErrorMessage(
          sourceType === 'vite_react_offline'
            ? 'Upload a React/Vite project folder, .zip, or .tsx file (or switch to Paste Code).'
            : 'Upload an HTML game file, folder, or .zip (or switch to Paste Code).'
        );
        return;
      }
    }

    setIsSaving(true);
    try {
      const record: CustomGameRecord = {
        id: gameId,
        title: cleanTitle.slice(0, 100),
        subtitle:
          subtitle.trim().slice(0, 120) ||
          (sourceType === 'vite_react_offline'
            ? 'Offline TypeScript · React · Vite Game'
            : 'Offline HTML5 Game'),
        category: category.trim().slice(0, 50) || 'Arcade',
        playersLabel: playersLabel.trim().slice(0, 30) || '1 Player',
        description:
          description.trim().slice(0, 320) ||
          (sourceType === 'vite_react_offline'
            ? 'Compiled offline TypeScript, React & Vite game package.'
            : 'Self-contained offline HTML5 game package.'),
        sourceType,
        availability: built.availability,
        coverImage,
        coverAccent,
        fileCount: built.fileCount,
        bundleSizeBytes: built.bundleSizeBytes,
        externalDependencies: built.externalDependencies,
        buildWarnings: built.warnings,
        compilerEngine: built.compilerEngine,
        createdAt: editingGame?.createdAt || nowIso,
        updatedAt: nowIso,
        bundleHtml: built.bundleHtml,
      };
      await onSaveGame(record);
      launcherSound.playTap();
      onClose();
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Failed to save game.');
    } finally {
      setIsSaving(false);
    }
  };

  if (!isOpen) return null;

  const previewHtml = compiledResult?.bundleHtml || existingBundleHtml;
  const hydratedPreviewHtml = previewHtml
    ? hydrateGameHtmlWithRuntime(previewHtml, {}, librarySnapshot)
    : null;
  const canPreview =
    (sourceType === 'online_url' && Boolean(parsedOnline?.valid && parsedOnline.url)) ||
    (sourceType !== 'online_url' && Boolean(previewHtml));

  const switchSourceTab = (next: CustomGameSourceType) => {
    if (next === sourceType) return;
    launcherSound.playFilterSwitch();
    setSourceType(next);
    setErrorMessage(null);
    setShowPreview(false);
    setCompiledResult(null);
    if (next === 'online_url') {
      setInputMode('upload');
    } else if (uploadedFiles.length > 0) {
      // Re-compile existing uploaded files under the newly selected mode
      void runCompileNow(next, uploadedFiles, preferPrebuiltDist, title);
    }
  };

  const isCrossOriginPreviewUrl = (() => {
    if (sourceType !== 'online_url' || !parsedOnline?.url) return false;
    try {
      const target = new URL(parsedOnline.url);
      return typeof window !== 'undefined' ? target.origin !== window.location.origin : true;
    } catch {
      return false;
    }
  })();

  const activeSandboxAttr =
    sourceType === 'online_url'
      ? relaxedOnlineSandbox && isCrossOriginPreviewUrl
        ? 'allow-scripts allow-same-origin allow-forms allow-pointer-lock allow-modals allow-popups allow-popups-to-escape-sandbox'
        : 'allow-scripts allow-forms allow-pointer-lock allow-modals allow-popups allow-popups-to-escape-sandbox'
      : 'allow-scripts allow-forms allow-pointer-lock allow-modals allow-downloads';

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="add-game-modal-title"
      onClick={onClose}
      className={`fixed inset-0 z-50 flex flex-col items-center p-2 sm:p-4 lg:p-6 backdrop-blur-sm overflow-y-auto touch-auto animate-dialog-backdrop ${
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
        className="ui-sprite-wood-panel w-full max-w-5xl max-h-[94dvh] flex flex-col animate-dialog-panel my-auto shrink-0 px-4 pt-9 pb-6 sm:px-6 sm:pt-10 sm:pb-7"
      >
        {/* Top Ribbon */}
        <div className="absolute -top-6 left-1/2 -translate-x-1/2 z-30 inline-flex items-center justify-center min-w-[220px] sm:min-w-[270px] h-12 sm:h-[54px] px-10 pointer-events-none">
          <img
            src={sprites.ribbonRedWide}
            alt=""
            aria-hidden="true"
            draggable={false}
            referrerPolicy="no-referrer"
            className="ui-sprite-accent absolute inset-0 w-full h-full object-fill drop-shadow-[0_4px_8px_rgba(15,23,42,0.28)]"
          />
          <span
            id="add-game-modal-title"
            className="relative z-10 inline-flex items-center gap-2 ui-sheet-font ui-sheet-text-light font-bold text-sm sm:text-base -translate-y-0.5 whitespace-nowrap"
          >
            <Plus className="w-4 h-4 text-white shrink-0 stroke-[3]" />
            <span>{isEditing ? 'EDIT GAME' : 'ADD GAME'}</span>
          </span>
        </div>

        <form
          onSubmit={handleSave}
          className="flex-1 min-h-0 flex flex-col overflow-hidden rounded-2xl"
        >
          {/* Header Row */}
          <div
            className={`px-2 sm:px-3 pb-3 border-b border-dashed flex flex-wrap items-center justify-between gap-3 shrink-0 ${dividerClass}`}
          >
            {/* Segmented Source Type Tabs */}
            <div
              role="tablist"
              aria-label="Game source type"
              className="flex flex-wrap items-center gap-1.5"
            >
              <button
                type="button"
                role="tab"
                aria-selected={sourceType === 'html_offline'}
                onClick={() => switchSourceTab('html_offline')}
                className={`inline-flex items-center gap-1.5 h-10 px-3.5 rounded-xl ui-sheet-font font-bold text-xs sm:text-sm cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 ${focusRingClass} ${
                  sourceType === 'html_offline'
                    ? 'ui-sprite-btn-gold'
                    : 'ui-sprite-btn-wood opacity-90'
                }`}
              >
                <FileCode2 className="w-4 h-4 shrink-0" />
                <span>HTML File</span>
              </button>

              <button
                type="button"
                role="tab"
                aria-selected={sourceType === 'vite_react_offline'}
                onClick={() => switchSourceTab('vite_react_offline')}
                className={`inline-flex items-center gap-1.5 h-10 px-3.5 rounded-xl ui-sheet-font font-bold text-xs sm:text-sm cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 ${focusRingClass} ${
                  sourceType === 'vite_react_offline'
                    ? 'ui-sprite-btn-gold'
                    : 'ui-sprite-btn-wood opacity-90'
                }`}
              >
                <Layers className="w-4 h-4 shrink-0" />
                <span>React / Vite</span>
              </button>

              <button
                type="button"
                role="tab"
                aria-selected={sourceType === 'online_url'}
                onClick={() => switchSourceTab('online_url')}
                className={`inline-flex items-center gap-1.5 h-10 px-3.5 rounded-xl ui-sheet-font font-bold text-xs sm:text-sm cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 ${focusRingClass} ${
                  sourceType === 'online_url'
                    ? 'ui-sprite-btn-gold'
                    : 'ui-sprite-btn-wood opacity-90'
                }`}
              >
                <Globe className="w-4 h-4 shrink-0" />
                <span>Online URL</span>
              </button>
            </div>

            <div className="flex items-center gap-2 shrink-0 ml-auto">
              <FullscreenButton variant="portalHeader" uiTheme={settings.uiTheme} />
              <button
                type="button"
                onClick={() => {
                  launcherSound.playTap();
                  onClose();
                }}
                className={`w-10 h-10 ui-sprite-icon-btn cursor-pointer shrink-0 focus-visible:outline-none focus-visible:ring-2 rounded-full ${focusRingClass}`}
                aria-label="Close add game modal"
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

          {/* Scrollable Body */}
          <div className="flex-1 min-h-0 overflow-y-auto mt-3 pr-1 space-y-4">
            {/* Inline Error Banner */}
            {errorMessage && (
              <div
                role="alert"
                className="rounded-xl border-2 border-rose-400/80 bg-rose-50 dark:bg-rose-950/60 text-rose-800 dark:text-rose-200 px-4 py-3 flex items-start gap-2.5 text-xs sm:text-sm font-semibold"
              >
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-600 dark:text-rose-400" />
                <div className="min-w-0 break-words whitespace-pre-wrap">{errorMessage}</div>
              </div>
            )}

            {/* Interactive Live Test Preview Stage */}
            {showPreview && canPreview && (
              <div className="ui-sprite-card p-3 space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className={`text-xs sm:text-sm font-extrabold ${primaryTextClass}`}>
                    Live Test Preview · {title.trim() || 'Untitled Game'}
                  </span>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setPreviewNonce(n => n + 1)}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg ui-sprite-btn-wood text-xs font-bold cursor-pointer whitespace-nowrap"
                    >
                      <RefreshCw className="w-3.5 h-3.5" />
                      <span>Reload</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowPreview(false)}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg ui-sprite-btn-gold text-xs font-bold cursor-pointer whitespace-nowrap"
                    >
                      <span>Close Preview</span>
                    </button>
                  </div>
                </div>
                <div className="w-full h-[360px] sm:h-[420px] rounded-xl overflow-hidden border border-black/15 dark:border-white/15 bg-slate-950">
                  {sourceType === 'online_url' && parsedOnline?.url ? (
                    <iframe
                      ref={previewIframeRef}
                      key={`prev-url-${previewNonce}-${relaxedOnlineSandbox}`}
                      src={parsedOnline.url}
                      title={`Preview: ${title || 'Online Game'}`}
                      sandbox={activeSandboxAttr}
                      allow="fullscreen; autoplay; gamepad"
                      referrerPolicy="no-referrer"
                      onLoad={pushLibraryToPreview}
                      className="w-full h-full border-0 bg-white"
                    />
                  ) : hydratedPreviewHtml ? (
                    <iframe
                      ref={previewIframeRef}
                      key={`prev-html-${previewNonce}`}
                      srcDoc={hydratedPreviewHtml}
                      title={`Preview: ${title || 'Offline Game'}`}
                      sandbox={activeSandboxAttr}
                      allow="fullscreen; autoplay; gamepad"
                      onLoad={pushLibraryToPreview}
                      className="w-full h-full border-0 bg-white"
                    />
                  ) : null}
                </div>
              </div>
            )}

            {/* Two-Column Balanced Workspace */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
              {/* Left Column: Game Source Package / URL (7 cols) */}
              <div className="lg:col-span-7 space-y-4">
                <section className="ui-sprite-card p-4 sm:p-5 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="min-w-0">
                      <h3 className={`ui-sheet-font font-bold text-base ${primaryTextClass}`}>
                        {sourceType === 'html_offline'
                          ? 'HTML Game Source (Offline)'
                          : sourceType === 'vite_react_offline'
                            ? 'TypeScript · React · Vite Project (Offline)'
                            : 'Online Game Link or Embed'}
                      </h3>
                      <p className={`text-xs font-semibold mt-0.5 ${mutedTextClass}`}>
                        {sourceType === 'html_offline'
                          ? 'Single .html file, multi-file folder with assets, or .zip archive'
                          : sourceType === 'vite_react_offline'
                            ? 'Full Vite folder, .zip, built dist/ bundle, or standalone .tsx file'
                            : 'Direct https:// URL or pasted <iframe> embed snippet'}
                      </p>
                    </div>

                    {sourceType !== 'online_url' && (
                      <div className="inline-flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={() => {
                            launcherSound.playFilterSwitch();
                            setInputMode('upload');
                            setErrorMessage(null);
                          }}
                          className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-bold cursor-pointer whitespace-nowrap ${
                            inputMode === 'upload'
                              ? 'ui-sprite-btn-gold'
                              : 'ui-sprite-btn-wood opacity-85'
                          }`}
                        >
                          <Upload className="w-3.5 h-3.5" />
                          <span>Files</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            launcherSound.playFilterSwitch();
                            setInputMode('paste');
                            setErrorMessage(null);
                          }}
                          className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-bold cursor-pointer whitespace-nowrap ${
                            inputMode === 'paste'
                              ? 'ui-sprite-btn-gold'
                              : 'ui-sprite-btn-wood opacity-85'
                          }`}
                        >
                          <Code2 className="w-3.5 h-3.5" />
                          <span>Paste Code</span>
                        </button>
                      </div>
                    )}
                  </div>

                  {/* SOURCE TYPE: ONLINE URL */}
                  {sourceType === 'online_url' ? (
                    <div className="space-y-3.5">
                      <div className="space-y-1.5">
                        <label
                          htmlFor="custom-game-url"
                          className={`block text-xs font-extrabold ${primaryTextClass}`}
                        >
                          Game URL or Embed Code
                        </label>
                        <textarea
                          id="custom-game-url"
                          rows={3}
                          value={onlineInput}
                          onChange={e => {
                            setOnlineInput(e.target.value);
                            setErrorMessage(null);
                          }}
                          placeholder={'https://username.github.io/my-game/\nor paste <iframe src="https://..."></iframe>'}
                          className={`w-full rounded-xl px-3.5 py-2.5 text-xs sm:text-sm font-mono focus:outline-none transition-colors resize-none ${inputClass}`}
                        />
                      </div>

                      {parsedOnline && (
                        <div
                          className={`rounded-xl border px-3.5 py-2.5 text-xs font-semibold space-y-1 ${
                            parsedOnline.valid
                              ? 'border-emerald-400/60 bg-emerald-50/80 dark:bg-emerald-950/40 text-emerald-900 dark:text-emerald-200'
                              : 'border-rose-400/60 bg-rose-50/80 dark:bg-rose-950/40 text-rose-800 dark:text-rose-200'
                          }`}
                        >
                          {parsedOnline.valid ? (
                            <>
                              <div className="flex items-center gap-1.5 font-extrabold">
                                <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
                                <span>
                                  Valid {parsedOnline.detectedPlatform || 'Web'} Link
                                </span>
                              </div>
                              <div className="font-mono text-[11px] break-all opacity-90">
                                {parsedOnline.url}
                              </div>
                              {parsedOnline.transformedNote && (
                                <p className="text-[11px] opacity-90 pt-0.5">
                                  {parsedOnline.transformedNote}
                                </p>
                              )}
                              {parsedOnline.mixedContentWarning && (
                                <p className="text-[11px] text-amber-700 dark:text-amber-300 pt-0.5">
                                  Note: This is an http:// link while the launcher uses https://. Some browsers block non-HTTPS embeds — use https:// if available.
                                </p>
                              )}
                            </>
                          ) : (
                            <div className="flex items-center gap-1.5">
                              <AlertCircle className="w-4 h-4 shrink-0" />
                              <span>{parsedOnline.error}</span>
                            </div>
                          )}
                        </div>
                      )}

                      <label className={`flex items-start gap-2.5 text-xs font-semibold cursor-pointer ${primaryTextClass}`}>
                        <input
                          type="checkbox"
                          checked={relaxedOnlineSandbox}
                          onChange={e => setRelaxedOnlineSandbox(e.target.checked)}
                          className="mt-0.5 w-4 h-4 rounded accent-sky-600 cursor-pointer"
                        />
                        <span>
                          <strong>Compatible mode</strong> — enable site cookies &amp; saved progress for hosted games that require storage (e.g. itch.io, Scratch, Wordwall, Vercel).
                        </span>
                      </label>

                      <p className={`text-[11px] font-semibold ${mutedTextClass}`}>
                        Supports GitHub Pages, Vercel, Netlify, itch.io, Scratch, CodePen, Wordwall, Cloud Run, and local Vite servers. Sites that block embedding can still be opened directly in a new tab from the player bar.
                      </p>
                    </div>
                  ) : inputMode === 'paste' ? (
                    /* PASTE CODE MODE (HTML or TSX) */
                    <div className="space-y-3">
                      <textarea
                        rows={11}
                        value={pastedCode}
                        onChange={e => {
                          setPastedCode(e.target.value);
                          setCompiledResult(null);
                          setErrorMessage(null);
                        }}
                        spellCheck={false}
                        placeholder={
                          sourceType === 'vite_react_offline'
                            ? "import React, { useState } from 'react';\n\nexport default function MyGame() {\n  const [score, setScore] = useState(0);\n  return (\n    <div className=\"min-h-screen flex flex-col items-center justify-center bg-slate-900 text-white\">\n      <h1 className=\"text-3xl font-bold\">Tap Counter: {score}</h1>\n      <button onClick={() => setScore(s => s + 1)} className=\"mt-4 px-6 py-3 bg-emerald-500 rounded-xl font-bold\">\n        Tap!\n      </button>\n    </div>\n  );\n}"
                            : '<!doctype html>\n<html>\n<head>\n  <meta charset="UTF-8" />\n  <title>My HTML Game</title>\n</head>\n<body>\n  <canvas id="game"></canvas>\n  <script>/* your game code */</script>\n</body>\n</html>'
                        }
                        className={`w-full rounded-xl p-3 text-xs font-mono leading-relaxed focus:outline-none ${inputClass}`}
                      />
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className={`text-xs font-semibold tabular-nums ${mutedTextClass}`}>
                          {pastedCode.trim()
                            ? `${formatBytes(new TextEncoder().encode(pastedCode).byteLength)} pasted`
                            : 'Paste code, then click Compile & Verify'}
                        </span>
                        <button
                          type="button"
                          disabled={isCompiling || !pastedCode.trim()}
                          onClick={() => void handleCompilePasted()}
                          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl ui-sprite-btn-gold ui-sheet-font font-bold text-xs cursor-pointer disabled:opacity-50 whitespace-nowrap"
                        >
                          {isCompiling ? (
                            <Loader2 className="w-3.5 h-3.5 animate-spin" />
                          ) : (
                            <CheckCircle2 className="w-3.5 h-3.5" />
                          )}
                          <span>{isCompiling ? 'Compiling...' : 'Compile & Verify'}</span>
                        </button>
                      </div>
                    </div>
                  ) : (
                    /* FILE / FOLDER / ZIP UPLOAD MODE */
                    <div className="space-y-3.5">
                      <div
                        onDragOver={e => {
                          e.preventDefault();
                          e.stopPropagation();
                          setIsDragging(true);
                        }}
                        onDragLeave={e => {
                          e.preventDefault();
                          e.stopPropagation();
                          setIsDragging(false);
                        }}
                        onDrop={e => void handleDrop(e)}
                        className={`rounded-2xl border-2 border-dashed p-5 sm:p-6 text-center transition-colors space-y-3.5 ${dropzoneClass}`}
                      >
                        <div className="flex flex-col items-center gap-1.5">
                          {isIngesting || isCompiling ? (
                            <Loader2 className={`w-8 h-8 animate-spin ${primaryTextClass}`} />
                          ) : sourceType === 'vite_react_offline' ? (
                            <Layers className={`w-8 h-8 ${primaryTextClass}`} />
                          ) : (
                            <FileCode2 className={`w-8 h-8 ${primaryTextClass}`} />
                          )}
                          <p className={`text-sm font-extrabold ${primaryTextClass}`}>
                            {isIngesting
                              ? 'Reading files & filtering node_modules...'
                              : isCompiling
                                ? 'Compiling standalone offline bundle...'
                                : sourceType === 'vite_react_offline'
                                  ? 'Drop your React / Vite folder, .zip, or .tsx file here'
                                  : 'Drop your .html file, game folder, or .zip here'}
                          </p>
                          <p className={`text-xs font-semibold ${mutedTextClass}`}>
                            {sourceType === 'vite_react_offline'
                              ? 'Auto-bundles TypeScript, React 19, Tailwind CSS, Lucide icons, Framer Motion, audio, images & public/ assets'
                              : 'Auto-inlines CSS, scripts, images, sounds, fonts, JSON & WASM for 100% offline play'}
                          </p>
                        </div>

                        <div className="flex flex-wrap items-center justify-center gap-2">
                          <button
                            type="button"
                            disabled={isIngesting || isCompiling}
                            onClick={() => fileInputRef.current?.click()}
                            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl ui-sprite-btn-gold ui-sheet-font font-bold text-xs cursor-pointer whitespace-nowrap disabled:opacity-50"
                          >
                            <FileCode2 className="w-3.5 h-3.5" />
                            <span>
                              {sourceType === 'vite_react_offline' ? 'Pick Files (.tsx/.ts)' : 'Pick .html File'}
                            </span>
                          </button>

                          <button
                            type="button"
                            disabled={isIngesting || isCompiling}
                            onClick={() => folderInputRef.current?.click()}
                            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl ui-sprite-btn-wood ui-sheet-font font-bold text-xs cursor-pointer whitespace-nowrap disabled:opacity-50"
                          >
                            <FolderOpen className="w-3.5 h-3.5" />
                            <span>Pick Folder</span>
                          </button>

                          <button
                            type="button"
                            disabled={isIngesting || isCompiling}
                            onClick={() => zipInputRef.current?.click()}
                            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl ui-sprite-btn-wood ui-sheet-font font-bold text-xs cursor-pointer whitespace-nowrap disabled:opacity-50"
                          >
                            <FileArchive className="w-3.5 h-3.5" />
                            <span>Pick .zip</span>
                          </button>
                        </div>

                        {/* Hidden native pickers */}
                        <input
                          ref={fileInputRef}
                          type="file"
                          multiple
                          accept={
                            sourceType === 'vite_react_offline'
                              ? '.tsx,.ts,.jsx,.js,.css,.html,.htm,.json,.zip,.png,.jpg,.jpeg,.webp,.svg,.gif,.mp3,.wav,.ogg'
                              : '.html,.htm,.zip,.js,.css,.png,.jpg,.jpeg,.webp,.svg,.gif,.mp3,.wav,.ogg,.json'
                          }
                          className="hidden"
                          onChange={e => {
                            if (e.target.files) void handleFilesSelected(e.target.files);
                            e.target.value = '';
                          }}
                        />
                        <input
                          ref={folderInputRef}
                          type="file"
                          multiple
                          className="hidden"
                          onChange={e => {
                            if (e.target.files) void handleFilesSelected(e.target.files);
                            e.target.value = '';
                          }}
                        />
                        <input
                          ref={zipInputRef}
                          type="file"
                          accept=".zip,application/zip"
                          className="hidden"
                          onChange={e => {
                            if (e.target.files) void handleFilesSelected(e.target.files);
                            e.target.value = '';
                          }}
                        />
                      </div>

                      {/* Keep existing bundle notice when editing */}
                      {isEditing && uploadedFiles.length === 0 && existingBundleHtml && (
                        <div className="flex flex-wrap items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl border border-emerald-400/55 bg-emerald-50/75 dark:bg-emerald-950/35 text-xs font-semibold text-emerald-900 dark:text-emerald-200">
                          <span className="inline-flex items-center gap-1.5">
                            <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
                            <span>
                              Existing offline bundle ready ({formatBytes(editingGame?.bundleSizeBytes || existingBundleHtml.length)} · {editingGame?.fileCount || 1} files). Upload new files above only if replacing the game.
                            </span>
                          </span>
                        </div>
                      )}

                      {/* Build mode toggle when both src/ and dist/ are present */}
                      {hasViteSource && hasDistFolder && uploadedFiles.length > 0 && (
                        <div className="flex flex-wrap items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl border border-amber-400/60 bg-amber-50/75 dark:bg-amber-950/30 text-xs font-semibold">
                          <span className={primaryTextClass}>
                            Both <code className="font-mono">src/</code> and pre-built <code className="font-mono">dist/</code> detected:
                          </span>
                          <div className="inline-flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => void handleTogglePrebuiltDist(false)}
                              className={`px-2.5 py-1 rounded-lg text-xs font-bold cursor-pointer ${
                                !preferPrebuiltDist ? 'ui-sprite-btn-gold' : 'ui-sprite-btn-wood opacity-80'
                              }`}
                            >
                              Compile src/
                            </button>
                            <button
                              type="button"
                              onClick={() => void handleTogglePrebuiltDist(true)}
                              className={`px-2.5 py-1 rounded-lg text-xs font-bold cursor-pointer ${
                                preferPrebuiltDist ? 'ui-sprite-btn-gold' : 'ui-sprite-btn-wood opacity-80'
                              }`}
                            >
                              Use dist/
                            </button>
                          </div>
                        </div>
                      )}

                      {/* Uploaded Files Collapsible Summary */}
                      {uploadedFiles.length > 0 && (
                        <div className={`rounded-xl border px-3.5 py-2.5 space-y-2 ${dividerClass}`}>
                          <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-bold">
                            <button
                              type="button"
                              onClick={() => setShowFileList(v => !v)}
                              className={`inline-flex items-center gap-1.5 cursor-pointer ${primaryTextClass}`}
                            >
                              {showFileList ? (
                                <ChevronUp className="w-4 h-4" />
                              ) : (
                                <ChevronDown className="w-4 h-4" />
                              )}
                              <span className="tabular-nums">
                                {uploadedFiles.length} {uploadedFiles.length === 1 ? 'file' : 'files'} · {formatBytes(totalUploadedBytes)}
                                {skippedFilesCount > 0 ? ` (${skippedFilesCount} system/node_modules skipped)` : ''}
                              </span>
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setUploadedFiles([]);
                                setCompiledResult(null);
                                setSkippedFilesCount(0);
                                setShowPreview(false);
                              }}
                              className="text-rose-600 dark:text-rose-400 hover:underline cursor-pointer"
                            >
                              Clear files
                            </button>
                          </div>

                          {showFileList && (
                            <div className="max-h-36 overflow-y-auto pt-1.5 border-t border-dashed border-black/10 dark:border-white/10 space-y-1 font-mono text-[11px]">
                              {uploadedFiles.slice(0, 120).map(f => (
                                <div
                                  key={f.path}
                                  className={`flex items-center justify-between gap-3 ${mutedTextClass}`}
                                >
                                  <span className="truncate">{f.path}</span>
                                  <span className="shrink-0 tabular-nums">{formatBytes(f.size)}</span>
                                </div>
                              ))}
                              {uploadedFiles.length > 120 && (
                                <div className={mutedTextClass}>
                                  ...and {uploadedFiles.length - 120} more files
                                </div>
                              )}
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  )}

                  {/* Compilation Success & Readiness Summary */}
                  {sourceType !== 'online_url' && compiledResult && (
                    <div className="rounded-xl border-2 border-emerald-500/60 bg-emerald-50/85 dark:bg-emerald-950/45 px-4 py-3 space-y-1.5 text-xs">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="inline-flex items-center gap-1.5 font-extrabold text-emerald-800 dark:text-emerald-200">
                          <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
                          <span>
                            {compiledResult.availability === 'offline'
                              ? 'Compiled · 100% Offline Ready'
                              : 'Compiled · Hybrid (Uses Online CDN Packages)'}
                          </span>
                        </div>
                        <span className="inline-flex items-center gap-1 font-bold tabular-nums text-emerald-700 dark:text-emerald-300">
                          {compiledResult.availability === 'offline' ? (
                            <WifiOff className="w-3.5 h-3.5" />
                          ) : (
                            <Wifi className="w-3.5 h-3.5" />
                          )}
                          <span>{formatBytes(compiledResult.bundleSizeBytes)}</span>
                        </span>
                      </div>
                      <div className="text-[11px] font-semibold text-emerald-900/80 dark:text-emerald-100/80 tabular-nums">
                        Entry: <code className="font-mono">{compiledResult.entryUsed}</code> · {compiledResult.fileCount} {compiledResult.fileCount === 1 ? 'file' : 'files'} packaged
                      </div>
                      {compiledResult.warnings.length > 0 && (
                        <ul className="pt-1 space-y-0.5 text-[11px] font-semibold text-amber-800 dark:text-amber-200">
                          {compiledResult.warnings.map((w, i) => (
                            <li key={i}>• {w}</li>
                          ))}
                        </ul>
                      )}
                    </div>
                  )}

                  {/* Quick Test / Export Actions */}
                  {canPreview && (
                    <div className="flex flex-wrap items-center gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => {
                          launcherSound.playTap();
                          setPreviewNonce(n => n + 1);
                          setShowPreview(v => !v);
                        }}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl ui-sprite-btn-wood ui-sheet-font font-bold text-xs cursor-pointer whitespace-nowrap"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        <span>{showPreview ? 'Hide Preview' : 'Test Run Preview'}</span>
                      </button>

                      {sourceType !== 'online_url' && hydratedPreviewHtml && (
                        <button
                          type="button"
                          onClick={() => {
                            launcherSound.playTap();
                            downloadStandaloneHtmlGame(
                              title.trim() || 'custom-game',
                              hydratedPreviewHtml
                            );
                          }}
                          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl ui-sprite-btn-wood ui-sheet-font font-bold text-xs cursor-pointer whitespace-nowrap"
                        >
                          <Download className="w-3.5 h-3.5" />
                          <span>Export Offline .html</span>
                        </button>
                      )}

                      {sourceType === 'online_url' && parsedOnline?.url && (
                        <a
                          href={parsedOnline.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl ui-sprite-btn-wood ui-sheet-font font-bold text-xs cursor-pointer whitespace-nowrap"
                        >
                          <ExternalLink className="w-3.5 h-3.5" />
                          <span>Open Link</span>
                        </a>
                      )}
                    </div>
                  )}

                  {/* Automatic Global Central Folder Library Integration Banner */}
                  <div className="rounded-xl border border-amber-500/35 bg-amber-50/75 dark:bg-amber-950/30 px-3.5 py-3 space-y-2 text-xs">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="inline-flex items-center gap-1.5 font-extrabold text-amber-900 dark:text-amber-200">
                        <Globe className="w-4 h-4 shrink-0 text-amber-600 dark:text-amber-400" />
                        <span>Global Central Folder Library Connected</span>
                      </div>
                      <div className="inline-flex items-center gap-1.5">
                        {onOpenLibrary && (
                          <button
                            type="button"
                            onClick={() => {
                              launcherSound.playTap();
                              onOpenLibrary();
                            }}
                            className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-amber-500/20 hover:bg-amber-500/30 text-amber-900 dark:text-amber-100 text-[11px] font-bold cursor-pointer transition-colors"
                          >
                            <Globe className="w-3 h-3" />
                            <span>Open Library</span>
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => setShowLibraryGuide(v => !v)}
                          className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-black/5 hover:bg-black/10 dark:bg-white/10 dark:hover:bg-white/15 text-amber-900 dark:text-amber-100 text-[11px] font-bold cursor-pointer transition-colors"
                        >
                          <Code2 className="w-3 h-3" />
                          <span>{showLibraryGuide ? 'Hide API' : 'Game API'}</span>
                        </button>
                      </div>
                    </div>
                    <p className="text-[11px] font-semibold text-amber-900/80 dark:text-amber-100/80 leading-relaxed">
                      Every added game gets the Globe Library button. Global folders merge with each game&apos;s default template data and appear categorized by folder without overriding the game&apos;s own settings — active folder{' '}
                      <strong>{librarySnapshot.activeFolder?.name || 'selected folder'}</strong>{' '}
                      <span className="tabular-nums">
                        ({librarySnapshot.activeItems.length} {librarySnapshot.activeItems.length === 1 ? 'item' : 'items'} · {librarySnapshot.folders.length} {librarySnapshot.folders.length === 1 ? 'folder' : 'folders'}, {librarySnapshot.allItems.length} total items)
                      </span>.
                    </p>
                    {showLibraryGuide && (
                      <div className="space-y-1.5 pt-1">
                        <div className="flex items-center justify-between gap-2 text-[11px] font-bold text-amber-900 dark:text-amber-200">
                          <span>Use inside any HTML or React/Vite game:</span>
                          <button
                            type="button"
                            onClick={() => {
                              void navigator.clipboard?.writeText(LIBRARY_INTEGRATION_SNIPPET).then(() => {
                                setCopiedSnippet(true);
                                window.setTimeout(() => setCopiedSnippet(false), 1800);
                              }).catch(() => {});
                            }}
                            className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-amber-600 hover:bg-amber-500 text-white text-[10px] font-bold cursor-pointer"
                          >
                            {copiedSnippet ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                            <span>{copiedSnippet ? 'Copied' : 'Copy'}</span>
                          </button>
                        </div>
                        <pre className="p-2.5 rounded-lg bg-slate-950 text-amber-100 text-[10px] font-mono overflow-x-auto leading-relaxed select-text">
                          {LIBRARY_INTEGRATION_SNIPPET}
                        </pre>
                      </div>
                    )}
                  </div>
                </section>
              </div>

              {/* Right Column: Card Metadata & Cover Artwork (5 cols) */}
              <div className="lg:col-span-5 space-y-4">
                <section className="ui-sprite-card p-4 sm:p-5 space-y-3.5">
                  <h3 className={`ui-sheet-font font-bold text-base ${primaryTextClass}`}>
                    Launcher Card Details
                  </h3>

                  {/* Live 16:10 Cover Preview */}
                  <div className="space-y-2">
                    <div className="ui-sprite-card-ribbon relative aspect-[16/10] w-full overflow-hidden rounded-xl">
                      <CustomGameCover
                        title={title.trim() || 'Your Game'}
                        sourceType={sourceType}
                        coverImage={coverImage}
                        coverAccent={coverAccent}
                      />
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2">
                      {/* Accent Palette Dots */}
                      <div className="flex items-center gap-1.5" role="group" aria-label="Cover color">
                        {COVER_ACCENT_PRESETS.map(p => (
                          <button
                            key={p.id}
                            type="button"
                            title={p.label}
                            aria-label={`Cover color: ${p.label}`}
                            aria-pressed={!coverImage && coverAccent === p.id}
                            onClick={() => {
                              launcherSound.playTap();
                              setCoverImage(undefined);
                              setCoverAccent(p.id);
                            }}
                            style={{ backgroundColor: p.swatch }}
                            className={`w-6 h-6 rounded-full cursor-pointer border-2 transition-transform ${
                              !coverImage && coverAccent === p.id
                                ? 'border-slate-900 dark:border-white scale-110 shadow-sm'
                                : 'border-white/70 opacity-85 hover:opacity-100'
                            }`}
                          />
                        ))}
                      </div>

                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => coverInputRef.current?.click()}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg ui-sprite-btn-wood text-[11px] font-bold cursor-pointer whitespace-nowrap"
                        >
                          <ImagePlus className="w-3.5 h-3.5" />
                          <span>{coverImage ? 'Change Cover' : 'Upload Cover'}</span>
                        </button>
                        {coverImage && (
                          <button
                            type="button"
                            onClick={() => setCoverImage(undefined)}
                            title="Remove custom cover"
                            aria-label="Remove custom cover"
                            className="p-1.5 rounded-lg ui-sprite-btn-wood text-rose-600 dark:text-rose-400 cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                        <input
                          ref={coverInputRef}
                          type="file"
                          accept="image/png,image/jpeg,image/webp,image/gif"
                          className="hidden"
                          onChange={e => void handleCoverUpload(e)}
                        />
                      </div>
                    </div>
                  </div>

                  {/* Title */}
                  <div className="space-y-1">
                    <label
                      htmlFor="custom-game-title"
                      className={`block text-xs font-extrabold ${primaryTextClass}`}
                    >
                      Game Title <span className="text-rose-500">*</span>
                    </label>
                    <input
                      id="custom-game-title"
                      type="text"
                      required
                      maxLength={100}
                      value={title}
                      onChange={e => setTitle(e.target.value)}
                      placeholder="e.g. Space Word Blaster"
                      className={`w-full rounded-xl px-3 py-2 text-xs sm:text-sm font-bold focus:outline-none ${inputClass}`}
                    />
                  </div>

                  {/* Category & Players */}
                  <div className="grid grid-cols-2 gap-2.5">
                    <div className="space-y-1">
                      <label
                        htmlFor="custom-game-category"
                        className={`block text-xs font-extrabold ${primaryTextClass}`}
                      >
                        Category
                      </label>
                      <input
                        id="custom-game-category"
                        type="text"
                        list="wf-category-suggestions"
                        maxLength={50}
                        value={category}
                        onChange={e => setCategory(e.target.value)}
                        placeholder="Arcade"
                        className={`w-full rounded-xl px-3 py-2 text-xs font-bold focus:outline-none ${inputClass}`}
                      />
                      <datalist id="wf-category-suggestions">
                        {CATEGORY_SUGGESTIONS.map(c => (
                          <option key={c} value={c} />
                        ))}
                      </datalist>
                    </div>

                    <div className="space-y-1">
                      <label
                        htmlFor="custom-game-players"
                        className={`block text-xs font-extrabold ${primaryTextClass}`}
                      >
                        Players
                      </label>
                      <input
                        id="custom-game-players"
                        type="text"
                        list="wf-player-suggestions"
                        maxLength={30}
                        value={playersLabel}
                        onChange={e => setPlayersLabel(e.target.value)}
                        placeholder="1 Player"
                        className={`w-full rounded-xl px-3 py-2 text-xs font-bold focus:outline-none ${inputClass}`}
                      />
                      <datalist id="wf-player-suggestions">
                        {PLAYER_SUGGESTIONS.map(p => (
                          <option key={p} value={p} />
                        ))}
                      </datalist>
                    </div>
                  </div>

                  {/* Subtitle */}
                  <div className="space-y-1">
                    <label
                      htmlFor="custom-game-subtitle"
                      className={`block text-xs font-extrabold ${primaryTextClass}`}
                    >
                      Subtitle
                    </label>
                    <input
                      id="custom-game-subtitle"
                      type="text"
                      maxLength={120}
                      value={subtitle}
                      onChange={e => setSubtitle(e.target.value)}
                      placeholder="Short tagline shown in details view"
                      className={`w-full rounded-xl px-3 py-2 text-xs font-semibold focus:outline-none ${inputClass}`}
                    />
                  </div>

                  {/* Description */}
                  <div className="space-y-1">
                    <label
                      htmlFor="custom-game-description"
                      className={`block text-xs font-extrabold ${primaryTextClass}`}
                    >
                      Description
                    </label>
                    <textarea
                      id="custom-game-description"
                      rows={2}
                      maxLength={320}
                      value={description}
                      onChange={e => setDescription(e.target.value)}
                      placeholder="Briefly describe how to play..."
                      className={`w-full rounded-xl px-3 py-2 text-xs font-semibold focus:outline-none resize-none ${inputClass}`}
                    />
                  </div>
                </section>
              </div>
            </div>
          </div>

          {/* Sticky Footer Actions */}
          <div
            className={`mt-3 pt-3 px-2 sm:px-3 border-t border-dashed flex flex-wrap items-center justify-between gap-2.5 shrink-0 ${dividerClass}`}
          >
            <div className="flex items-center gap-2">
              {isEditing && editingGame && onDeleteGame && (
                confirmDelete ? (
                  <div className="inline-flex items-center gap-1.5">
                    <span className="text-xs font-bold text-rose-600 dark:text-rose-400">
                      Remove this game?
                    </span>
                    <button
                      type="button"
                      disabled={isSaving}
                      onClick={async () => {
                        setIsSaving(true);
                        try {
                          await onDeleteGame(editingGame.id);
                          onClose();
                        } finally {
                          setIsSaving(false);
                        }
                      }}
                      className="px-3 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-xs font-extrabold cursor-pointer whitespace-nowrap"
                    >
                      Confirm Delete
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmDelete(false)}
                      className="px-2.5 py-1.5 rounded-lg ui-sprite-btn-wood text-xs font-bold cursor-pointer whitespace-nowrap"
                    >
                      Cancel
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => setConfirmDelete(true)}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl ui-sprite-btn-wood text-rose-600 dark:text-rose-400 text-xs font-bold cursor-pointer whitespace-nowrap"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Delete</span>
                  </button>
                )
              )}
              {!isEditing && (
                <span className={`text-[11px] font-semibold hidden sm:inline ${mutedTextClass}`}>
                  Saved locally for offline use &amp; synced to server when online
                </span>
              )}
            </div>

            <div className="flex items-center gap-2 ml-auto">
              <button
                type="button"
                onClick={() => {
                  launcherSound.playTap();
                  onClose();
                }}
                className="h-10 px-4 rounded-xl ui-sprite-btn-wood ui-sheet-font font-bold text-xs sm:text-sm cursor-pointer whitespace-nowrap"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isSaving || isCompiling || isIngesting}
                className="inline-flex items-center gap-1.5 h-10 px-5 rounded-xl ui-sprite-btn-gold ui-sheet-font font-extrabold text-xs sm:text-sm cursor-pointer whitespace-nowrap disabled:opacity-50"
              >
                {isSaving || isCompiling ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Play className="w-3.5 h-3.5 fill-current" />
                )}
                <span>
                  {isSaving
                    ? 'Saving...'
                    : isCompiling
                      ? 'Compiling...'
                      : isEditing
                        ? 'Save Changes'
                        : 'Add to Launcher'}
                </span>
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};
