import React, { useEffect, useState } from 'react';
import confetti from 'canvas-confetti';
import {
  ArrowRight,
  RotateCcw,
  Volume2,
  Sparkles,
  Layers,
  Home,
} from 'lucide-react';
import { GameItem, VocabFolder } from '../types';
import { sound } from '../utils/audio';
import { getGameVictoryMascotAsset } from '../utils/gameAssets';
import { FullscreenButton } from './FullscreenButton';

interface VictoryModalProps {
  isOpen: boolean;
  item: GameItem;
  folderName: string;
  nextFolder: VocabFolder | null;
  completedStagesCount: number;
  totalStagesInFolder: number;
  isFolderComplete: boolean;
  onPlayAnotherCurrentFolder: () => void;
  onGoToNextFolder: () => void;
  onReplay: () => void;
  onGoToTitleScreen: () => void;
}

export const VictoryModal: React.FC<VictoryModalProps> = ({
  isOpen,
  item,
  folderName,
  nextFolder,
  completedStagesCount,
  totalStagesInFolder,
  isFolderComplete,
  onPlayAnotherCurrentFolder,
  onGoToNextFolder,
  onReplay,
  onGoToTitleScreen,
}) => {
  const [mascotError, setMascotError] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    setMascotError(false);
    if (isFolderComplete) {
      sound.playWinningFanfare();
    } else {
      sound.playShortWinSound();
    }

    try {
      confetti({
        particleCount: isFolderComplete ? 140 : 90,
        spread: isFolderComplete ? 95 : 75,
        origin: { y: 0.58 },
        colors: ['#F59E0B', '#10B981', '#EC4899', '#3B82F6', '#8B5CF6'],
      });
    } catch {
      // Ignore confetti fallback
    }

    const speakTimer = setTimeout(() => {
      sound.speak(item.text);
    }, isFolderComplete ? 1500 : 1350);

    return () => {
      clearTimeout(speakTimer);
      try {
        confetti.reset();
      } catch {
        // Ignore confetti reset errors
      }
    };
  }, [isOpen, item, isFolderComplete]);

  if (!isOpen) return null;

  const progressPct =
    totalStagesInFolder > 0
      ? Math.min(100, Math.round((completedStagesCount / totalStagesInFolder) * 100))
      : 100;

  return (
    <div className="fixed inset-0 z-50 flex flex-col items-center p-4 bg-slate-900/65 dark:bg-slate-950/80 backdrop-blur-[2px] overflow-y-auto touch-auto">
      <div className="relative bg-white dark:bg-slate-900 rounded-3xl p-6 sm:p-8 max-w-lg w-full shadow-2xl border-4 border-amber-300 dark:border-amber-400/70 text-center space-y-4 animate-pop-in overflow-hidden my-auto shrink-0">
        <div className="absolute top-3.5 right-3.5 z-10">
          <FullscreenButton variant="modalCorner" />
        </div>

        {/* Cute Mascot Celebration */}
        <div className="flex flex-col items-center gap-2 pt-1">
          <div className="relative w-28 h-28 sm:w-32 sm:h-32 flex items-center justify-center">
            <div
              aria-hidden="true"
              className="absolute inset-2 rounded-full bg-amber-200/55 dark:bg-amber-400/20 blur-md"
            />
            {!mascotError ? (
              <img
                src={getGameVictoryMascotAsset()}
                alt="Cute fox mascot giving an OK sign"
                draggable={false}
                referrerPolicy="no-referrer"
                onError={() => setMascotError(true)}
                className="relative z-10 w-full h-full object-contain drop-shadow-[0_6px_12px_rgba(245,158,11,0.28)]"
              />
            ) : (
              <Sparkles className="relative z-10 w-12 h-12 text-amber-500 dark:text-amber-400" />
            )}
          </div>

          <h2 className="font-display font-bold text-3xl sm:text-4xl text-slate-900 dark:text-slate-50">
            {isFolderComplete ? `${folderName} Cleared!` : 'Amazing Job!'}
          </h2>
          <p className="text-sm font-bold text-slate-500 dark:text-slate-300">
            {isFolderComplete
              ? `You finished all ${totalStagesInFolder} stages in ${folderName}!`
              : 'You solved the puzzle!'}
          </p>
        </div>

        {/* Stage Progress Bar within Current Folder */}
        <div className="bg-sky-50/80 dark:bg-slate-800/85 border border-sky-200 dark:border-cyan-500/35 rounded-2xl p-3 space-y-1.5">
          <div className="flex items-center justify-between text-xs font-extrabold text-sky-900 dark:text-cyan-200 gap-2">
            <span className="truncate">{folderName}</span>
            <span className="tabular-nums shrink-0">
              {completedStagesCount} / {totalStagesInFolder} completed
            </span>
          </div>
          <div className="w-full h-3 rounded-full bg-white dark:bg-slate-950 overflow-hidden border border-sky-200 dark:border-slate-700">
            <div
              className={`h-full rounded-full transition-all duration-500 ${
                isFolderComplete
                  ? 'bg-gradient-to-r from-emerald-400 to-teal-500'
                  : 'bg-gradient-to-r from-amber-400 to-sky-500'
              }`}
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </div>

        {/* Completed Sentence/Word + Illustration */}
        <div className="p-4 rounded-2xl bg-gradient-to-br from-sky-50 to-amber-50 dark:from-slate-800 dark:to-indigo-950/70 border border-amber-200 dark:border-amber-400/40 space-y-2.5">
          {item.imageUrl && (
            <div className="w-16 h-16 sm:w-20 sm:h-20 mx-auto rounded-2xl overflow-hidden bg-white dark:bg-slate-900 shadow-sm border border-amber-100 dark:border-slate-700 p-1.5 flex items-center justify-center">
              <img
                src={item.imageUrl}
                alt={item.text}
                referrerPolicy="no-referrer"
                className="w-full h-full object-contain"
              />
            </div>
          )}

          <div className="font-display font-bold text-2xl sm:text-4xl text-slate-800 dark:text-slate-50 leading-snug">
            "{item.text}"
          </div>

          <button
            type="button"
            onClick={() => {
              sound.unlock(true);
              sound.speak(item.text);
            }}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-white dark:bg-slate-800 hover:bg-sky-50 dark:hover:bg-slate-700 text-sky-800 dark:text-cyan-300 font-bold text-xs border border-sky-200 dark:border-cyan-500/40 shadow-sm hover:-translate-y-0.5 active:translate-y-0.5 transition-all cursor-pointer"
          >
            <Volume2 className="w-4 h-4 text-sky-600 dark:text-cyan-400" />
            <span>Hear Again</span>
          </button>
        </div>

        {/* Continue Choices */}
        <div className="pt-1 space-y-2.5">
          {isFolderComplete ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {nextFolder && (
                <button
                  type="button"
                  onClick={onGoToNextFolder}
                  className="flex items-center justify-center gap-2 px-4 py-3.5 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-400 hover:to-teal-500 text-white font-display font-bold text-base shadow-lg hover:-translate-y-0.5 active:translate-y-0.5 transition-all cursor-pointer sm:col-span-2"
                >
                  <span>Go to {nextFolder.name}</span>
                  <ArrowRight className="w-5 h-5" />
                </button>
              )}

              <button
                type="button"
                onClick={onPlayAnotherCurrentFolder}
                className={`flex items-center justify-center gap-2 px-4 py-3 rounded-2xl bg-gradient-to-r from-sky-500 to-blue-600 hover:from-sky-400 hover:to-blue-500 text-white font-display font-bold text-sm sm:text-base shadow-md hover:-translate-y-0.5 active:translate-y-0.5 transition-all cursor-pointer ${
                  !nextFolder ? 'sm:col-span-2' : ''
                }`}
              >
                <Layers className="w-4 h-4" />
                <span>Play {folderName} Again</span>
              </button>

              <button
                type="button"
                onClick={onGoToTitleScreen}
                className={`flex items-center justify-center gap-2 px-4 py-3 rounded-2xl bg-amber-500 hover:bg-amber-400 text-white font-display font-bold text-sm sm:text-base shadow-md hover:-translate-y-0.5 active:translate-y-0.5 transition-all cursor-pointer ${
                  !nextFolder ? 'sm:col-span-2' : ''
                }`}
              >
                <Home className="w-4 h-4" />
                <span>Go to Title Screen</span>
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={onPlayAnotherCurrentFolder}
                className="flex items-center justify-center gap-2 px-4 py-3.5 rounded-2xl bg-gradient-to-r from-sky-500 to-blue-600 hover:from-sky-400 hover:to-blue-500 text-white font-display font-bold text-base shadow-lg hover:-translate-y-0.5 active:translate-y-0.5 transition-all cursor-pointer sm:col-span-2"
              >
                <span>Next Stage ({folderName})</span>
                <ArrowRight className="w-5 h-5" />
              </button>

              <button
                type="button"
                onClick={onReplay}
                className="flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-2xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 font-bold text-xs sm:text-sm hover:-translate-y-0.5 active:translate-y-0.5 transition-all cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
                <span>Replay Stage</span>
              </button>

              <button
                type="button"
                onClick={onGoToTitleScreen}
                className="flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-2xl bg-amber-100 dark:bg-amber-500/20 hover:bg-amber-200 dark:hover:bg-amber-500/30 text-amber-900 dark:text-amber-200 font-bold text-xs sm:text-sm hover:-translate-y-0.5 active:translate-y-0.5 transition-all cursor-pointer"
              >
                <Home className="w-4 h-4" />
                <span>Go to Title Screen</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
