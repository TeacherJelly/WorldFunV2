import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import confetti from 'canvas-confetti';
import {
  ChevronLeft,
  ChevronRight,
  Globe,
  Home,
  Settings as SettingsIcon,
  Shuffle,
} from 'lucide-react';
import { DotNode, GameItem, GameSettings, VocabFolder } from '../types';
import {
  CANDY_COLORS,
  extractTokens,
  filterItemsByFolder,
  generateDotNodes,
  getNextPlayableFolder,
} from '../utils/gameUtils';
import { sound } from '../utils/audio';
import {
  DynamicBackdrop,
  ThemeTransitionOverlay,
  triggerBackdropBurst,
  triggerThemeTransition,
  unloadBackdropAssets,
} from './DynamicBackdrop';
import { unloadMascotAssets } from './MascotLogo';
import { TitleMenuStep, TitleScreen } from './TitleScreen';
import { GameBoard } from './GameBoard';
import { SentenceTray, SlotAuditStatus } from './SentenceTray';
import { VictoryModal } from './VictoryModal';
import { TwoPlayerArena } from './TwoPlayerArena';
import { AboutModal } from './AboutModal';
import { ConnectDotsSettingsModal } from './ConnectDotsSettingsModal';
import { FullscreenButton } from './FullscreenButton';
import { SettingsTab } from './SettingsModal';

export interface PlayItemRequest {
  item: GameItem;
  nonce: number;
}

interface ConnectDotsGameProps {
  settings: GameSettings;
  folders: VocabFolder[];
  items: GameItem[];
  isOverlayModalOpen: boolean;
  isAudioActive: boolean;
  playItemRequest: PlayItemRequest | null;
  onConsumePlayItemRequest: () => void;
  onUpdateSettings: (newSettings: GameSettings) => void;
  onOpenSettings: (tab?: SettingsTab) => void;
  onExitToLauncher: () => void;
}

interface GameOutgoingSnapshot {
  id: number;
  gameStage: 'title' | 'playing';
  titleMenuStep: TitleMenuStep;
  playerMode: GameSettings['playerMode'];
}

export function shutdownConnectDotsRuntime(): void {
  try {
    confetti.reset();
  } catch {
    // Ignore confetti cleanup errors
  }
  sound.shutdown();
  unloadBackdropAssets();
  unloadMascotAssets();
}

export const ConnectDotsGame: React.FC<ConnectDotsGameProps> = ({
  settings,
  folders,
  items,
  isOverlayModalOpen,
  isAudioActive,
  playItemRequest,
  onConsumePlayItemRequest,
  onUpdateSettings,
  onOpenSettings,
  onExitToLauncher,
}) => {
  const [gameStage, setGameStage] = useState<'title' | 'playing'>(() =>
    playItemRequest ? 'playing' : 'title'
  );
  const [titleMenuStep, setTitleMenuStep] = useState<TitleMenuStep>('home');
  const [isAboutOpen, setIsAboutOpen] = useState(false);
  const [isGameSettingsOpen, setIsGameSettingsOpen] = useState(false);
  const [outgoingSnapshot, setOutgoingSnapshot] = useState<GameOutgoingSnapshot | null>(null);

  // Active Puzzle State
  const [currentIndex, setCurrentIndex] = useState(() => {
    if (!playItemRequest) return 0;
    const list = filterItemsByFolder(items, playItemRequest.item.folderId);
    const idx = list.findIndex(it => it.id === playItemRequest.item.id);
    return idx >= 0 ? idx : 0;
  });
  const [nodes, setNodes] = useState<DotNode[]>([]);
  const [selectedNodeIds, setSelectedNodeIds] = useState<string[]>([]);
  const [auditResults, setAuditResults] = useState<SlotAuditStatus[] | null>(null);

  // Victory Modal & Folder Stage Tracking State
  const [completedStagesInLevel, setCompletedStagesInLevel] = useState<string[]>([]);
  const [isVictoryOpen, setIsVictoryOpen] = useState(false);

  const gameStageRef = useRef(gameStage);
  gameStageRef.current = gameStage;
  const titleMenuStepRef = useRef(titleMenuStep);
  titleMenuStepRef.current = titleMenuStep;
  const playerModeRef = useRef(settings.playerMode);
  playerModeRef.current = settings.playerMode;

  const crossFadeTimerRef = useRef<number | null>(null);
  const victoryTimerRef = useRef<number | null>(null);
  const prevThemeRef = useRef(settings.connectDotsTheme);

  const clearInternalTimers = useCallback(() => {
    if (crossFadeTimerRef.current !== null) {
      window.clearTimeout(crossFadeTimerRef.current);
      crossFadeTimerRef.current = null;
    }
    if (victoryTimerRef.current !== null) {
      window.clearTimeout(victoryTimerRef.current);
      victoryTimerRef.current = null;
    }
  }, []);

  // Full runtime teardown on unmount (and explicit exit)
  useEffect(() => {
    return () => {
      clearInternalTimers();
      shutdownConnectDotsRuntime();
    };
  }, [clearInternalTimers]);

  // Sync game audio preferences strictly while this game is mounted
  useEffect(() => {
    sound.sfxEnabled = settings.sfxEnabled;
    sound.sfxVolume = settings.sfxVolume;
    sound.soundEventsVolume = settings.soundEventsVolume;
    sound.voiceEnabled = settings.voiceEnabled;
    sound.voiceName = settings.voiceName;
    sound.voicePitch = settings.voicePitch;
    sound.voiceRate = settings.voiceRate;

    if (isAudioActive) {
      sound.syncMusicSettings(settings.musicEnabled, settings.musicTrackId, settings.musicVolume);
    } else {
      sound.stopMusic();
    }
  }, [
    settings.sfxEnabled,
    settings.sfxVolume,
    settings.soundEventsVolume,
    settings.voiceEnabled,
    settings.voiceName,
    settings.voicePitch,
    settings.voiceRate,
    settings.musicEnabled,
    settings.musicTrackId,
    settings.musicVolume,
    isAudioActive,
  ]);

  // Trigger game-only theme transition effect when brightness theme changes inside the game
  useEffect(() => {
    const didChange = prevThemeRef.current !== settings.connectDotsTheme;
    prevThemeRef.current = settings.connectDotsTheme;
    if (didChange) {
      triggerThemeTransition(settings.connectDotsTheme, undefined, undefined, true);
    }
  }, [settings.connectDotsTheme]);

  // Handle direct "Play this item" request from Folder Library modal
  useEffect(() => {
    if (!playItemRequest) return;
    const folderItems = filterItemsByFolder(items, playItemRequest.item.folderId);
    const idx = folderItems.findIndex(it => it.id === playItemRequest.item.id);
    setCurrentIndex(idx >= 0 ? idx : 0);
    setGameStage('playing');
    setTitleMenuStep('home');
    setIsVictoryOpen(false);
    sound.unlock();
    onConsumePlayItemRequest();
  }, [playItemRequest, items, onConsumePlayItemRequest]);

  const activeFolder = useMemo(() => {
    return folders.find(f => f.id === settings.selectedFolderId) || folders[0] || null;
  }, [folders, settings.selectedFolderId]);

  const activeFolderId = activeFolder?.id || settings.selectedFolderId;

  const activeModeConfig = useMemo(() => {
    return {
      showNumberHints: settings.showNumberHints,
    };
  }, [settings.showNumberHints]);

  const filteredItems = useMemo(() => {
    return filterItemsByFolder(items, activeFolderId);
  }, [items, activeFolderId]);

  const nextPlayableFolder = useMemo(() => {
    return getNextPlayableFolder(folders, items, activeFolderId);
  }, [folders, items, activeFolderId]);

  // Reset stage progress when selected folder changes
  const prevFolderIdRef = useRef(activeFolderId);
  useEffect(() => {
    if (prevFolderIdRef.current !== activeFolderId) {
      prevFolderIdRef.current = activeFolderId;
      setCompletedStagesInLevel([]);
      if (!playItemRequest) {
        setCurrentIndex(0);
      }
    }
  }, [activeFolderId, playItemRequest]);

  useEffect(() => {
    if (currentIndex >= filteredItems.length) {
      setCurrentIndex(0);
    }
  }, [filteredItems.length, currentIndex]);

  const currentItem = filteredItems[currentIndex] || filteredItems[0] || null;

  const completedStagesCount = useMemo(() => {
    return filteredItems.filter(it => completedStagesInLevel.includes(it.id)).length;
  }, [filteredItems, completedStagesInLevel]);

  const isLevelComplete =
    filteredItems.length > 0 && completedStagesCount >= filteredItems.length;

  const tokens = useMemo(() => {
    if (!currentItem) return [];
    return extractTokens(currentItem);
  }, [currentItem]);

  // Reset puzzle state whenever active item changes
  useEffect(() => {
    if (tokens.length > 0) {
      setNodes(generateDotNodes(tokens));
      setSelectedNodeIds([]);
      setAuditResults(null);
      setIsVictoryOpen(false);
    }
  }, [currentItem?.id, tokens]);

  // Pre-warm active puzzle pronunciation for instant playback on Android & Studio Voices
  useEffect(() => {
    if (gameStage === 'playing' && settings.voiceEnabled && currentItem?.text) {
      sound.prefetchSpeech(currentItem.text);
    }
  }, [gameStage, settings.voiceEnabled, settings.voiceName, currentItem?.text]);

  const handleToggleNode = useCallback(
    (nodeId: string, clientX: number, clientY: number) => {
      if (isVictoryOpen) return;
      setAuditResults(null);

      setSelectedNodeIds(prev => {
        const existingIdx = prev.indexOf(nodeId);
        if (existingIdx !== -1) {
          sound.playDisconnect();
          return prev.filter(id => id !== nodeId);
        }
        if (prev.length >= tokens.length) {
          return prev;
        }
        const node = nodes.find(n => n.id === nodeId);
        const color = node ? CANDY_COLORS[node.colorIndex].hex : '#FBBF24';
        sound.playConnect(prev.length);
        triggerBackdropBurst(clientX, clientY, color, 12);
        return [...prev, nodeId];
      });
    },
    [isVictoryOpen, tokens.length, nodes]
  );

  const handleConnectNode = useCallback(
    (nodeId: string, clientX: number, clientY: number) => {
      if (isVictoryOpen) return;
      setAuditResults(null);

      setSelectedNodeIds(prev => {
        if (prev.includes(nodeId) || prev.length >= tokens.length) {
          return prev;
        }
        const node = nodes.find(n => n.id === nodeId);
        const color = node ? CANDY_COLORS[node.colorIndex].hex : '#FBBF24';
        sound.playConnect(prev.length);
        triggerBackdropBurst(clientX, clientY, color, 10);
        return [...prev, nodeId];
      });
    },
    [isVictoryOpen, tokens.length, nodes]
  );

  const handleDisconnectLast = useCallback(() => {
    if (isVictoryOpen) return;
    sound.playDisconnect();
    setAuditResults(null);
    setSelectedNodeIds(prev => (prev.length > 0 ? prev.slice(0, -1) : prev));
  }, [isVictoryOpen]);

  const handleMoveNode = useCallback((nodeId: string, xPct: number, yPct: number) => {
    setNodes(prev => prev.map(n => (n.id === nodeId ? { ...n, x: xPct, y: yPct } : n)));
  }, []);

  const handleRemoveAtSlot = useCallback((slotIndex: number) => {
    sound.playDisconnect();
    setAuditResults(null);
    setSelectedNodeIds(prev => prev.filter((_, idx) => idx !== slotIndex));
  }, []);

  const handleClearSelection = useCallback(() => {
    sound.playClick();
    setSelectedNodeIds([]);
    setAuditResults(null);
  }, []);

  const handleReshufflePositions = () => {
    sound.playClick();
    setNodes(generateDotNodes(tokens));
  };

  const handleCheckAnswer = () => {
    if (selectedNodeIds.length < tokens.length || !currentItem) return;
    sound.unlock(true);

    const nodeMap = new Map(nodes.map(n => [n.id, n]));
    const slotStatuses: SlotAuditStatus[] = selectedNodeIds.map((id, idx) => {
      const node = nodeMap.get(id);
      if (!node) return 'wrong';
      return node.text === tokens[idx] ? 'correct' : 'wrong';
    });

    const isAllCorrect = slotStatuses.every(s => s === 'correct');
    setAuditResults(slotStatuses);

    if (!isAllCorrect) {
      sound.playTryAgain();
      return;
    }

    sound.playAuditCheck();
    setCompletedStagesInLevel(prev =>
      prev.includes(currentItem.id) ? prev : [...prev, currentItem.id]
    );

    if (victoryTimerRef.current !== null) {
      window.clearTimeout(victoryTimerRef.current);
    }
    victoryTimerRef.current = window.setTimeout(() => {
      victoryTimerRef.current = null;
      setIsVictoryOpen(true);
    }, 320);
  };

  const handlePlayAnotherCurrentFolder = () => {
    sound.playClick();
    setIsVictoryOpen(false);
    if (isLevelComplete) {
      setCompletedStagesInLevel([]);
      setCurrentIndex(0);
      return;
    }
    const len = filteredItems.length;
    for (let offset = 1; offset <= len; offset++) {
      const candidateIdx = (currentIndex + offset) % len;
      if (!completedStagesInLevel.includes(filteredItems[candidateIdx].id)) {
        setCurrentIndex(candidateIdx);
        return;
      }
    }
    setCurrentIndex(prev => (prev + 1) % Math.max(1, len));
  };

  const handleGoToNextFolder = () => {
    sound.playClick();
    setIsVictoryOpen(false);
    setCompletedStagesInLevel([]);
    if (nextPlayableFolder) {
      onUpdateSettings({
        ...settings,
        selectedFolderId: nextPlayableFolder.id,
      });
    }
    setCurrentIndex(0);
  };

  const handleReplayPuzzle = () => {
    sound.playClick();
    setIsVictoryOpen(false);
    setSelectedNodeIds([]);
    setAuditResults(null);
    setNodes(generateDotNodes(tokens));
  };

  const runInternalCrossFade = useCallback((onSwapScreen: () => void) => {
    if (crossFadeTimerRef.current !== null) {
      window.clearTimeout(crossFadeTimerRef.current);
      crossFadeTimerRef.current = null;
    }

    setOutgoingSnapshot({
      id: Date.now() + Math.random(),
      gameStage: gameStageRef.current,
      titleMenuStep: titleMenuStepRef.current,
      playerMode: playerModeRef.current,
    });
    onSwapScreen();

    crossFadeTimerRef.current = window.setTimeout(() => {
      crossFadeTimerRef.current = null;
      setOutgoingSnapshot(null);
    }, 440);
  }, []);

  const handleGoToTitleScreen = () => {
    sound.playClick();
    setIsVictoryOpen(false);
    runInternalCrossFade(() => {
      setTitleMenuStep('home');
      setGameStage('title');
    });
  };

  const handleExitGameCompletely = useCallback(() => {
    clearInternalTimers();
    setOutgoingSnapshot(null);
    setIsAboutOpen(false);
    setIsVictoryOpen(false);
    setSelectedNodeIds([]);
    setNodes([]);
    setAuditResults(null);
    setCompletedStagesInLevel([]);
    setTitleMenuStep('home');
    setGameStage('title');
    shutdownConnectDotsRuntime();
    onExitToLauncher();
  }, [clearInternalTimers, onExitToLauncher]);

  // Active-game keyboard shortcuts
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const targetTag = (e.target as HTMLElement | null)?.tagName;
      if (targetTag === 'INPUT' || targetTag === 'TEXTAREA' || targetTag === 'SELECT') {
        return;
      }

      if (e.key === 'Escape') {
        if (isGameSettingsOpen) {
          setIsGameSettingsOpen(false);
          return;
        }
        if (isAboutOpen) {
          setIsAboutOpen(false);
          return;
        }
        if (isOverlayModalOpen) {
          return;
        }
        if (gameStage === 'title' && titleMenuStep !== 'home') {
          return; // TitleScreen Escape handler navigates back to home menu
        }
        if (!isVictoryOpen) {
          onOpenSettings('library');
        }
        return;
      }

      if (
        gameStage !== 'playing' ||
        settings.playerMode !== 'single' ||
        isOverlayModalOpen ||
        isGameSettingsOpen ||
        isAboutOpen ||
        isVictoryOpen ||
        !currentItem
      ) {
        return;
      }

      if (e.code === 'Space') {
        e.preventDefault();
        sound.unlock(true);
        sound.speak(currentItem.text);
      } else if (e.key === 'ArrowLeft' && filteredItems.length > 1) {
        e.preventDefault();
        sound.playClick();
        setCurrentIndex(prev => (prev - 1 + filteredItems.length) % filteredItems.length);
      } else if (e.key === 'ArrowRight' && filteredItems.length > 1) {
        e.preventDefault();
        sound.playClick();
        setCurrentIndex(prev => (prev + 1) % filteredItems.length);
      } else if (e.key === 'Backspace' && selectedNodeIds.length > 0) {
        e.preventDefault();
        handleDisconnectLast();
      } else if (e.key === 'Enter' && selectedNodeIds.length === tokens.length) {
        e.preventDefault();
        handleCheckAnswer();
      }
    };

    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  const renderGameLayer = (
    layerGameStage: 'title' | 'playing',
    layerMenuStep: TitleMenuStep,
    layerPlayerMode: GameSettings['playerMode'],
    isSnapshot: boolean
  ) => {
    const layerIsPlaying = layerGameStage === 'playing';
    const layerIsBackdropFocused =
      layerMenuStep === 'single_folder' ||
      layerMenuStep === 'two_folder' ||
      (!isSnapshot && (isOverlayModalOpen || isGameSettingsOpen || isAboutOpen));

    const noop = () => {};

    return (
      <>
        <DynamicBackdrop
          variant={layerIsPlaying ? 'playing' : 'title'}
          mode={currentItem?.mode || 'sentence'}
          focusedMenu={layerIsBackdropFocused}
          theme={settings.connectDotsTheme}
        />

        {layerGameStage === 'title' ? (
          <TitleScreen
            onStartGame={
              isSnapshot
                ? noop
                : () => {
                    sound.unlock();
                    runInternalCrossFade(() => {
                      setGameStage('playing');
                    });
                  }
            }
            onOpenSettings={isSnapshot ? noop : () => onOpenSettings('library')}
            onOpenGameSettings={isSnapshot ? noop : () => setIsGameSettingsOpen(true)}
            onOpenAbout={isSnapshot ? noop : () => setIsAboutOpen(true)}
            onBackToGameBrowser={isSnapshot ? noop : handleExitGameCompletely}
            menuStep={layerMenuStep}
            onChangeMenuStep={isSnapshot ? noop : setTitleMenuStep}
            settings={settings}
            onUpdateSettings={isSnapshot ? noop : onUpdateSettings}
            folders={folders}
            items={items}
          />
        ) : layerPlayerMode === 'two' ? (
          <TwoPlayerArena
            settings={settings}
            activeModeConfig={activeModeConfig}
            selectedFolderName={activeFolder?.name || 'Vocabulary'}
            filteredItems={filteredItems}
            onUpdateSettings={isSnapshot ? noop : onUpdateSettings}
            onOpenSettings={isSnapshot ? noop : () => onOpenSettings('library')}
            onOpenGameSettings={isSnapshot ? noop : () => setIsGameSettingsOpen(true)}
            onGoToTitleScreen={isSnapshot ? noop : handleGoToTitleScreen}
          />
        ) : (
          <div className="relative z-10 w-full min-h-dvh gameplay-fit-tall flex flex-col justify-between p-2 sm:p-4 gap-2 sm:gap-3">
            {/* Top Game HUD */}
            <header className="w-full max-w-[1680px] mx-auto flex flex-wrap items-center justify-between gap-2 px-1 z-30">
              {/* Left: Home & Mode/Folder Status */}
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleGoToTitleScreen}
                  className="group flex items-center gap-1.5 px-3 py-2 rounded-2xl shadow-md border-2 hover:-translate-y-0.5 hover:shadow-lg active:translate-y-0.5 transition-all duration-150 font-bold text-xs cursor-pointer bg-white/95 dark:bg-slate-900/90 hover:bg-sky-50 dark:hover:bg-slate-800 text-slate-800 dark:text-slate-100 border-white dark:border-cyan-400/40 hover:border-sky-200 dark:hover:border-cyan-300/70"
                  title="Go to Title Screen"
                >
                  <Home className="w-4 h-4 sm:w-5 sm:h-5 transition-transform duration-150 group-hover:scale-110 text-sky-600 dark:text-cyan-400" />
                  <span className="hidden sm:inline">Title</span>
                </button>

                <div className="px-3 sm:px-3.5 py-2 rounded-2xl shadow-md border text-xs sm:text-sm font-bold flex items-center gap-1.5 sm:gap-2 bg-white/95 dark:bg-slate-900/90 border-white dark:border-slate-700/90 text-slate-700 dark:text-slate-200">
                  <span className="truncate max-w-[200px] sm:max-w-[340px] text-sky-700 dark:text-cyan-300">
                    {activeFolder?.name || 'Vocabulary'}
                  </span>
                  <span className="text-slate-300 dark:text-slate-600" aria-hidden="true">
                    ·
                  </span>
                  <span className="tabular-nums text-slate-600 dark:text-slate-300">
                    {filteredItems.length > 0 ? `${currentIndex + 1}/${filteredItems.length}` : '0/0'}
                  </span>
                </div>
              </div>

              {/* Center: Puzzle Stepper & Reshuffle */}
              <div className="flex items-center gap-1 px-2 py-1 rounded-2xl shadow-md border bg-white/95 dark:bg-slate-900/90 border-white dark:border-slate-700/90">
                <button
                  type="button"
                  onClick={() => {
                    sound.playClick();
                    setCurrentIndex(prev => (prev - 1 + filteredItems.length) % filteredItems.length);
                  }}
                  className="p-1.5 rounded-xl hover:-translate-x-0.5 transition-all duration-150 cursor-pointer active:scale-90 hover:bg-sky-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 hover:text-sky-700 dark:hover:text-cyan-300"
                  title="Previous Puzzle"
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>

                <button
                  type="button"
                  onClick={handleReshufflePositions}
                  className="group p-1.5 rounded-xl transition-all duration-150 cursor-pointer active:scale-90 hover:bg-sky-100 dark:hover:bg-slate-800 text-sky-600 dark:text-cyan-400"
                  title="Shuffle Tile Positions"
                >
                  <Shuffle className="w-4 h-4 transition-transform duration-200 group-hover:rotate-180" />
                </button>

                <button
                  type="button"
                  onClick={() => {
                    sound.playClick();
                    setCurrentIndex(prev => (prev + 1) % filteredItems.length);
                  }}
                  className="p-1.5 rounded-xl hover:translate-x-0.5 transition-all duration-150 cursor-pointer active:scale-90 hover:bg-sky-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 hover:text-sky-700 dark:hover:text-cyan-300"
                  title="Next Puzzle"
                >
                  <ChevronRight className="w-5 h-5" />
                </button>
              </div>

              {/* Right: Settings, Library & Fullscreen */}
              <div className="flex items-center gap-1.5 sm:gap-2">
                <button
                  type="button"
                  onClick={() => {
                    sound.unlock();
                    sound.playClick();
                    setIsGameSettingsOpen(true);
                  }}
                  className="group flex items-center gap-1.5 px-3 py-2 rounded-2xl shadow-md border hover:-translate-y-0.5 hover:shadow-lg active:translate-y-0.5 transition-all duration-150 font-bold text-xs cursor-pointer bg-white/95 dark:bg-slate-900/90 hover:bg-sky-50 dark:hover:bg-slate-800 text-slate-800 dark:text-slate-100 border-white dark:border-cyan-400/40 hover:border-sky-200 dark:hover:border-cyan-400/60"
                  title="Game Settings"
                >
                  <SettingsIcon className="w-4 h-4 sm:w-5 sm:h-5 transition-transform duration-300 group-hover:rotate-90 text-sky-600 dark:text-cyan-400" />
                  <span className="hidden sm:inline">Settings</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    sound.playClick();
                    onOpenSettings('library');
                  }}
                  className="group flex items-center gap-1.5 px-3 py-2 rounded-2xl shadow-md border hover:-translate-y-0.5 hover:shadow-lg active:translate-y-0.5 transition-all duration-150 font-bold text-xs cursor-pointer bg-white/95 dark:bg-slate-900/90 hover:bg-amber-50 dark:hover:bg-slate-800 text-slate-800 dark:text-slate-100 border-white dark:border-slate-700/90 hover:border-amber-200 dark:hover:border-amber-400/60"
                  title="Folder Library"
                >
                  <Globe className="w-4 h-4 sm:w-5 sm:h-5 transition-transform duration-200 group-hover:scale-110 text-amber-600 dark:text-amber-400" />
                  <span className="hidden sm:inline">Library</span>
                </button>

                <FullscreenButton variant="hud" audioScope="game" />
              </div>
            </header>

            {currentItem && (
              <SentenceTray
                item={currentItem}
                tokens={tokens}
                selectedNodeIds={selectedNodeIds}
                nodes={nodes}
                auditResults={auditResults}
                interactionMode={settings.interactionMode}
                onChangeInteractionMode={mode =>
                  onUpdateSettings({ ...settings, interactionMode: mode })
                }
                onRemoveAtSlot={handleRemoveAtSlot}
                onCheckAnswer={handleCheckAnswer}
                onReset={handleClearSelection}
                section="slots"
              />
            )}

            <main className="w-full max-w-[1680px] mx-auto flex-1 min-h-0 flex flex-col">
              {currentItem ? (
                <GameBoard
                  item={currentItem}
                  nodes={nodes}
                  selectedNodeIds={selectedNodeIds}
                  auditResults={auditResults}
                  modeConfig={activeModeConfig}
                  interactionMode={settings.interactionMode}
                  onToggleNode={handleToggleNode}
                  onConnectNode={handleConnectNode}
                  onDisconnectLast={handleDisconnectLast}
                  onMoveNode={handleMoveNode}
                />
              ) : (
                <div className="flex-1 flex items-center justify-center p-4">
                  <div className="rounded-3xl shadow-xl border-2 p-6 sm:p-8 max-w-md w-full text-center space-y-4 bg-white/95 dark:bg-slate-900/95 border-white dark:border-slate-700/80">
                    <h2 className="text-xl font-black text-slate-900 dark:text-slate-50">
                      No Items in "{activeFolder?.name || 'this folder'}"
                    </h2>
                    <p className="text-sm font-semibold text-slate-600 dark:text-slate-300">
                      Open the Folder Library to add words or sentences to this folder or select another folder.
                    </p>
                    <div className="flex flex-wrap justify-center gap-2.5">
                      <button
                        type="button"
                        onClick={() => onOpenSettings('library')}
                        className="px-4 py-2.5 rounded-2xl text-white font-black text-sm shadow cursor-pointer bg-sky-500 hover:bg-sky-600"
                      >
                        Open Folder Library
                      </button>
                      <button
                        type="button"
                        onClick={handleGoToTitleScreen}
                        className="px-4 py-2.5 rounded-2xl font-bold text-sm cursor-pointer bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-100"
                      >
                        Title Screen
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </main>

            {currentItem && (
              <SentenceTray
                item={currentItem}
                tokens={tokens}
                selectedNodeIds={selectedNodeIds}
                nodes={nodes}
                auditResults={auditResults}
                interactionMode={settings.interactionMode}
                onChangeInteractionMode={mode =>
                  onUpdateSettings({ ...settings, interactionMode: mode })
                }
                onRemoveAtSlot={handleRemoveAtSlot}
                onCheckAnswer={handleCheckAnswer}
                onReset={handleClearSelection}
                section="controls"
              />
            )}
          </div>
        )}
      </>
    );
  };

  return (
    <div
      className={`min-h-dvh w-full relative select-none ${
        gameStage === 'playing' ? 'overflow-x-hidden' : ''
      }`}
    >
      <ThemeTransitionOverlay />

      <div className="relative z-10 w-full min-h-dvh">
        {renderGameLayer(gameStage, titleMenuStep, settings.playerMode, false)}
      </div>

      {outgoingSnapshot && (
        <div
          key={outgoingSnapshot.id}
          aria-hidden="true"
          className="fixed inset-0 z-[85] pointer-events-none overflow-hidden isolate animate-crossfade-out"
        >
          {renderGameLayer(
            outgoingSnapshot.gameStage,
            outgoingSnapshot.titleMenuStep,
            outgoingSnapshot.playerMode,
            true
          )}
        </div>
      )}

      {currentItem && (
        <VictoryModal
          isOpen={isVictoryOpen}
          item={currentItem}
          folderName={activeFolder?.name || 'Vocabulary'}
          nextFolder={nextPlayableFolder}
          completedStagesCount={completedStagesCount}
          totalStagesInFolder={filteredItems.length}
          isFolderComplete={isLevelComplete}
          onPlayAnotherCurrentFolder={handlePlayAnotherCurrentFolder}
          onGoToNextFolder={handleGoToNextFolder}
          onReplay={handleReplayPuzzle}
          onGoToTitleScreen={handleGoToTitleScreen}
        />
      )}

      <ConnectDotsSettingsModal
        isOpen={isGameSettingsOpen}
        onClose={() => setIsGameSettingsOpen(false)}
        settings={settings}
        onUpdateSettings={onUpdateSettings}
      />

      <AboutModal isOpen={isAboutOpen} onClose={() => setIsAboutOpen(false)} />
    </div>
  );
};

export default ConnectDotsGame;
