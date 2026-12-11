import React from 'react';
import { Maximize2, Minimize2 } from 'lucide-react';
import { useFullscreen } from '../hooks/useFullscreen';
import { UiThemeId } from '../types';
import { sound } from '../utils/audio';
import { launcherSound } from '../utils/launcherAudio';

type FullscreenButtonVariant = 'titleHeader' | 'portalHeader' | 'hud' | 'panel' | 'modalHeader' | 'modalCorner';

interface FullscreenButtonProps {
  variant?: FullscreenButtonVariant;
  showLabel?: boolean;
  className?: string;
  uiTheme?: UiThemeId;
  audioScope?: 'launcher' | 'connect_dots' | 'game';
}

export const FullscreenButton: React.FC<FullscreenButtonProps> = ({
  variant = 'hud',
  showLabel = true,
  className = '',
  uiTheme = 'simple_to',
  audioScope,
}) => {
  const { isFullscreen, toggleFullscreen } = useFullscreen();

  const label = isFullscreen ? 'Exit Full' : 'Full Screen';
  const title = isFullscreen ? 'Exit Full Screen' : 'Enter Full Screen';
  const isCutePink = uiTheme === 'cute_pink';
  const isWaterColorBlue = uiTheme === 'water_color_blue';
  const isWindowPixels = uiTheme === 'window_pixels';

  const variantClasses: Record<FullscreenButtonVariant, string> = isCutePink
    ? {
        titleHeader: isFullscreen
          ? 'flex items-center justify-center gap-1.5 h-10 sm:h-[42px] px-3 sm:px-3.5 rounded-2xl font-bold text-xs sm:text-sm shadow-sm transition-all duration-150 cursor-pointer hover:-translate-y-0.5 hover:shadow-md active:translate-y-0.5 whitespace-nowrap shrink-0 bg-[#F27D9D] text-white hover:bg-[#E86387] border border-[#FFFDFE] border-b-[3px] border-b-[#C84B6E]'
          : 'flex items-center justify-center gap-1.5 h-10 sm:h-[42px] px-3 sm:px-3.5 rounded-2xl font-bold text-xs sm:text-sm shadow-sm transition-all duration-150 cursor-pointer hover:-translate-y-0.5 hover:shadow-md active:translate-y-0.5 whitespace-nowrap shrink-0 bg-[#FFFDFE]/95 dark:bg-[#33202F]/95 text-[#4A313D] dark:text-[#FFF2F7] hover:bg-[#FCE5ED] dark:hover:bg-[#432A3E] border border-[#E4B6C9] dark:border-[#9E637F] border-b-[3px] border-b-[#DFB3C8] dark:border-b-[#261423]',
        portalHeader: isFullscreen
          ? 'flex items-center justify-center gap-1.5 h-10 sm:h-[44px] px-4 rounded-xl ui-sprite-btn-gold ui-sheet-font font-bold text-xs sm:text-sm whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F27D9D]'
          : 'flex items-center justify-center gap-1.5 h-10 sm:h-[44px] px-4 rounded-xl ui-sprite-btn-wood ui-sheet-font font-bold text-xs sm:text-sm whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F27D9D]',
        hud: isFullscreen
          ? 'flex items-center gap-1.5 px-3 py-2 rounded-2xl bg-[#F27D9D] hover:bg-[#E86387] text-white shadow-md border border-[#FFFDFE] hover:-translate-y-0.5 hover:shadow-lg active:translate-y-0.5 transition-all duration-150 font-bold text-xs cursor-pointer whitespace-nowrap shrink-0'
          : 'flex items-center gap-1.5 px-3 py-2 rounded-2xl bg-[#FFFDFE]/95 dark:bg-[#33202F]/95 hover:bg-[#FCE5ED] dark:hover:bg-[#432A3E] text-[#4A313D] dark:text-[#FFF2F7] shadow-md border border-[#E4B6C9] dark:border-[#9E637F] hover:-translate-y-0.5 hover:shadow-lg active:translate-y-0.5 transition-all duration-150 font-bold text-xs cursor-pointer whitespace-nowrap shrink-0',
        panel: isFullscreen
          ? 'inline-flex items-center gap-1.5 px-3 py-2 rounded-2xl bg-[#F27D9D] hover:bg-[#E86387] text-white font-bold text-xs sm:text-sm transition-colors cursor-pointer whitespace-nowrap shrink-0'
          : 'inline-flex items-center gap-1.5 px-3 py-2 rounded-2xl bg-[#FCE5ED] dark:bg-[#3A2335] hover:bg-[#FADBE6] dark:hover:bg-[#4A2D44] text-[#4A313D] dark:text-[#FFF2F7] font-bold text-xs sm:text-sm transition-colors cursor-pointer whitespace-nowrap shrink-0',
        modalHeader: isFullscreen
          ? 'inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#FFFDFE] dark:bg-[#33202F] text-[#B8436A] dark:text-[#F9A8D4] hover:bg-[#FCE5ED] dark:hover:bg-[#432A3E] font-bold text-xs transition-colors cursor-pointer whitespace-nowrap shrink-0 shadow-sm'
          : 'inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/30 hover:bg-white/40 text-white font-bold text-xs transition-colors cursor-pointer whitespace-nowrap shrink-0',
        modalCorner: isFullscreen
          ? 'inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-full bg-[#F27D9D] hover:bg-[#E86387] text-white font-bold text-xs transition-colors cursor-pointer whitespace-nowrap shrink-0 shadow-sm'
          : 'inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-full bg-[#FCE5ED] dark:bg-[#3A2335] hover:bg-[#FADBE6] dark:hover:bg-[#4A2D44] text-[#4A313D] dark:text-[#FFF2F7] font-bold text-xs transition-colors cursor-pointer whitespace-nowrap shrink-0',
      }
    : isWaterColorBlue
      ? {
          titleHeader: isFullscreen
            ? 'flex items-center justify-center gap-1.5 h-10 sm:h-[42px] px-3 sm:px-3.5 rounded-xl font-bold text-xs sm:text-sm shadow-sm transition-all duration-150 cursor-pointer hover:-translate-y-0.5 hover:shadow-md active:translate-y-0.5 whitespace-nowrap shrink-0 bg-[#4994E5] text-white hover:bg-[#3678C9] border border-[#F8FCFF] border-b-[3px] border-b-[#234F8C]'
            : 'flex items-center justify-center gap-1.5 h-10 sm:h-[42px] px-3 sm:px-3.5 rounded-xl font-bold text-xs sm:text-sm shadow-sm transition-all duration-150 cursor-pointer hover:-translate-y-0.5 hover:shadow-md active:translate-y-0.5 whitespace-nowrap shrink-0 bg-[#FCFEFF]/95 dark:bg-[#162944]/95 text-[#1B3554] dark:text-[#EEF6FF] hover:bg-[#EBF5FE] dark:hover:bg-[#213A5C] border border-[#A7CEF4] dark:border-[#4B86C8] border-b-[3px] border-b-[#7EB6ED] dark:border-b-[#0D1A2D]',
          portalHeader: isFullscreen
            ? 'flex items-center justify-center gap-1.5 h-10 sm:h-[44px] px-4 rounded-xl ui-sprite-btn-gold ui-sheet-font font-bold text-xs sm:text-sm whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4994E5]'
            : 'flex items-center justify-center gap-1.5 h-10 sm:h-[44px] px-4 rounded-xl ui-sprite-btn-wood ui-sheet-font font-bold text-xs sm:text-sm whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4994E5]',
          hud: isFullscreen
            ? 'flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#4994E5] hover:bg-[#3678C9] text-white shadow-md border border-[#F8FCFF] hover:-translate-y-0.5 hover:shadow-lg active:translate-y-0.5 transition-all duration-150 font-bold text-xs cursor-pointer whitespace-nowrap shrink-0'
            : 'flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#FCFEFF]/95 dark:bg-[#162944]/95 hover:bg-[#EBF5FE] dark:hover:bg-[#213A5C] text-[#1B3554] dark:text-[#EEF6FF] shadow-md border border-[#A7CEF4] dark:border-[#4B86C8] hover:-translate-y-0.5 hover:shadow-lg active:translate-y-0.5 transition-all duration-150 font-bold text-xs cursor-pointer whitespace-nowrap shrink-0',
          panel: isFullscreen
            ? 'inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#4994E5] hover:bg-[#3678C9] text-white font-bold text-xs sm:text-sm transition-colors cursor-pointer whitespace-nowrap shrink-0'
            : 'inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#EBF5FE] dark:bg-[#182C48] hover:bg-[#DCEEFF] dark:hover:bg-[#213A5C] text-[#1B3554] dark:text-[#EEF6FF] font-bold text-xs sm:text-sm transition-colors cursor-pointer whitespace-nowrap shrink-0',
          modalHeader: isFullscreen
            ? 'inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#FCFEFF] dark:bg-[#162944] text-[#2D66B5] dark:text-[#9CD1FA] hover:bg-[#EBF5FE] dark:hover:bg-[#213A5C] font-bold text-xs transition-colors cursor-pointer whitespace-nowrap shrink-0 shadow-sm'
            : 'inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/30 hover:bg-white/40 text-white font-bold text-xs transition-colors cursor-pointer whitespace-nowrap shrink-0',
          modalCorner: isFullscreen
            ? 'inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-[#4994E5] hover:bg-[#3678C9] text-white font-bold text-xs transition-colors cursor-pointer whitespace-nowrap shrink-0 shadow-sm'
            : 'inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-[#EBF5FE] dark:bg-[#182C48] hover:bg-[#DCEEFF] dark:hover:bg-[#213A5C] text-[#1B3554] dark:text-[#EEF6FF] font-bold text-xs transition-colors cursor-pointer whitespace-nowrap shrink-0',
        }
      : isWindowPixels
        ? {
            titleHeader: isFullscreen
              ? 'flex items-center justify-center gap-1.5 h-10 sm:h-[42px] px-3 sm:px-3.5 rounded-md font-bold text-xs sm:text-sm shadow-[2.5px_2.5px_0_#3A2C26] transition-all duration-150 cursor-pointer hover:-translate-y-0.5 active:translate-y-0.5 whitespace-nowrap shrink-0 bg-[#F5C758] text-[#3A2C26] hover:bg-[#F69B24] border-2 border-[#3A2C26]'
              : 'flex items-center justify-center gap-1.5 h-10 sm:h-[42px] px-3 sm:px-3.5 rounded-md font-bold text-xs sm:text-sm shadow-[2.5px_2.5px_0_#3A2C26] dark:shadow-[2.5px_2.5px_0_#090A17] transition-all duration-150 cursor-pointer hover:-translate-y-0.5 active:translate-y-0.5 whitespace-nowrap shrink-0 bg-[#FAF3E3] dark:bg-[#2E3159] text-[#3A2C26] dark:text-[#F4F2FF] hover:bg-[#FFF9EC] dark:hover:bg-[#383C6B] border-2 border-[#3A2C26] dark:border-[#9694F0]',
            portalHeader: isFullscreen
              ? 'flex items-center justify-center gap-1.5 h-10 sm:h-[44px] px-4 rounded-md ui-sprite-btn-gold ui-sheet-font font-bold text-xs sm:text-sm whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#10A7BD]'
              : 'flex items-center justify-center gap-1.5 h-10 sm:h-[44px] px-4 rounded-md ui-sprite-btn-wood ui-sheet-font font-bold text-xs sm:text-sm whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#10A7BD]',
            hud: isFullscreen
              ? 'flex items-center gap-1.5 px-3 py-2 rounded-md bg-[#F5C758] hover:bg-[#F69B24] text-[#3A2C26] shadow-[2.5px_2.5px_0_#3A2C26] border-2 border-[#3A2C26] hover:-translate-y-0.5 active:translate-y-0.5 transition-all duration-150 font-bold text-xs cursor-pointer whitespace-nowrap shrink-0'
              : 'flex items-center gap-1.5 px-3 py-2 rounded-md bg-[#FAF3E3] dark:bg-[#2E3159] hover:bg-[#FFF9EC] dark:hover:bg-[#383C6B] text-[#3A2C26] dark:text-[#F4F2FF] shadow-[2.5px_2.5px_0_#3A2C26] dark:shadow-[2.5px_2.5px_0_#090A17] border-2 border-[#3A2C26] dark:border-[#9694F0] hover:-translate-y-0.5 active:translate-y-0.5 transition-all duration-150 font-bold text-xs cursor-pointer whitespace-nowrap shrink-0',
            panel: isFullscreen
              ? 'inline-flex items-center gap-1.5 px-3 py-2 rounded-md bg-[#F5C758] hover:bg-[#F69B24] text-[#3A2C26] border-2 border-[#3A2C26] font-bold text-xs sm:text-sm transition-colors cursor-pointer whitespace-nowrap shrink-0'
              : 'inline-flex items-center gap-1.5 px-3 py-2 rounded-md bg-[#FAF3E3] dark:bg-[#2E3159] hover:bg-[#FFF9EC] dark:hover:bg-[#383C6B] text-[#3A2C26] dark:text-[#F4F2FF] border-2 border-[#3A2C26] dark:border-[#9694F0] font-bold text-xs sm:text-sm transition-colors cursor-pointer whitespace-nowrap shrink-0',
            modalHeader: isFullscreen
              ? 'inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-[#F5C758] text-[#3A2C26] border-2 border-[#3A2C26] font-bold text-xs transition-colors cursor-pointer whitespace-nowrap shrink-0 shadow-[2px_2px_0_#3A2C26]'
              : 'inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-[#FAF3E3] dark:bg-[#2E3159] text-[#3A2C26] dark:text-[#F4F2FF] border-2 border-[#3A2C26] dark:border-[#9694F0] font-bold text-xs transition-colors cursor-pointer whitespace-nowrap shrink-0',
            modalCorner: isFullscreen
              ? 'inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md bg-[#F5C758] hover:bg-[#F69B24] text-[#3A2C26] border-2 border-[#3A2C26] font-bold text-xs transition-colors cursor-pointer whitespace-nowrap shrink-0 shadow-[2px_2px_0_#3A2C26]'
              : 'inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md bg-[#FAF3E3] dark:bg-[#2E3159] hover:bg-[#FFF9EC] dark:hover:bg-[#383C6B] text-[#3A2C26] dark:text-[#F4F2FF] border-2 border-[#3A2C26] dark:border-[#9694F0] font-bold text-xs transition-colors cursor-pointer whitespace-nowrap shrink-0',
          }
        : {
          titleHeader: isFullscreen
            ? 'flex items-center justify-center gap-1.5 h-10 sm:h-[42px] px-3 sm:px-3.5 rounded-2xl font-bold text-xs sm:text-sm shadow-sm transition-all duration-150 cursor-pointer hover:-translate-y-0.5 hover:shadow-md active:translate-y-0.5 whitespace-nowrap shrink-0 bg-sky-500 text-white hover:bg-sky-600 border border-sky-400 border-b-[3px] border-b-sky-700'
            : 'flex items-center justify-center gap-1.5 h-10 sm:h-[42px] px-3 sm:px-3.5 rounded-2xl font-bold text-xs sm:text-sm shadow-sm transition-all duration-150 cursor-pointer hover:-translate-y-0.5 hover:shadow-md active:translate-y-0.5 whitespace-nowrap shrink-0 bg-white/95 dark:bg-slate-900/90 text-slate-700 dark:text-slate-100 hover:bg-white dark:hover:bg-slate-800 border border-white/80 dark:border-cyan-400/35 border-b-[3px] border-b-slate-200 dark:border-b-slate-700',
          portalHeader: isFullscreen
            ? 'flex items-center justify-center gap-1.5 h-10 sm:h-[44px] px-4 rounded-xl ui-sprite-btn-gold ui-sheet-font font-bold text-xs sm:text-sm whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FCE07A]'
            : 'flex items-center justify-center gap-1.5 h-10 sm:h-[44px] px-4 rounded-xl ui-sprite-btn-wood ui-sheet-font font-bold text-xs sm:text-sm whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FCE07A]',
          hud: isFullscreen
            ? 'flex items-center gap-1.5 px-3 py-2 rounded-2xl bg-sky-500 hover:bg-sky-600 text-white shadow-md border border-sky-300 hover:-translate-y-0.5 hover:shadow-lg active:translate-y-0.5 transition-all duration-150 font-bold text-xs cursor-pointer whitespace-nowrap shrink-0'
            : 'flex items-center gap-1.5 px-3 py-2 rounded-2xl bg-white/95 dark:bg-slate-900/90 hover:bg-sky-50 dark:hover:bg-slate-800 text-slate-800 dark:text-slate-100 shadow-md border border-white dark:border-slate-700/90 hover:border-sky-200 dark:hover:border-cyan-400/50 hover:-translate-y-0.5 hover:shadow-lg active:translate-y-0.5 transition-all duration-150 font-bold text-xs cursor-pointer whitespace-nowrap shrink-0',
          panel: isFullscreen
            ? 'inline-flex items-center gap-1.5 px-3 py-2 rounded-2xl bg-sky-500 hover:bg-sky-600 text-white font-bold text-xs sm:text-sm transition-colors cursor-pointer whitespace-nowrap shrink-0'
            : 'inline-flex items-center gap-1.5 px-3 py-2 rounded-2xl bg-slate-100 dark:bg-slate-800 hover:bg-sky-100 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 hover:text-sky-800 dark:hover:text-cyan-300 font-bold text-xs sm:text-sm transition-colors cursor-pointer whitespace-nowrap shrink-0',
          modalHeader: isFullscreen
            ? 'inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white dark:bg-slate-800 text-sky-700 dark:text-cyan-300 hover:bg-sky-50 dark:hover:bg-slate-700 font-bold text-xs transition-colors cursor-pointer whitespace-nowrap shrink-0 shadow-sm'
            : 'inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/20 hover:bg-white/30 text-white font-bold text-xs transition-colors cursor-pointer whitespace-nowrap shrink-0',
          modalCorner: isFullscreen
            ? 'inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-full bg-sky-500 hover:bg-sky-600 text-white font-bold text-xs transition-colors cursor-pointer whitespace-nowrap shrink-0 shadow-sm'
            : 'inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-full bg-slate-100 dark:bg-slate-800 hover:bg-sky-100 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 hover:text-sky-800 dark:hover:text-cyan-300 font-bold text-xs transition-colors cursor-pointer whitespace-nowrap shrink-0',
        };

  return (
    <button
      type="button"
      onClick={(e) => {
        e.stopPropagation();
        if (audioScope === 'launcher' || variant === 'portalHeader') {
          launcherSound.playTap();
        } else {
          sound.unlock();
          sound.playClick();
        }
        void toggleFullscreen();
      }}
      aria-label={title}
      aria-pressed={isFullscreen}
      title={title}
      className={`group ${variantClasses[variant]} ${className}`}
    >
      {isFullscreen ? (
        <Minimize2 className="relative z-10 w-4 h-4 shrink-0 transition-transform duration-150 group-hover:scale-110" />
      ) : (
        <Maximize2 className="relative z-10 w-4 h-4 shrink-0 transition-transform duration-150 group-hover:scale-110" />
      )}
      {showLabel && (
        <span
          className={`relative z-10 ${
            variant === 'titleHeader' || variant === 'portalHeader' || variant === 'modalHeader'
              ? 'inline'
              : 'hidden sm:inline'
          }`}
        >
          {label}
        </span>
      )}
    </button>
  );
};
