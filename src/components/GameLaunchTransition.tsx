import React from 'react';
import { Rocket } from 'lucide-react';
import { UiThemeId } from '../types';
import { LAUNCHER_EXCLUSIVE_ASSETS } from '../utils/assetDivision';

export type LaunchTransitionPhase = 'idle' | 'launching' | 'revealing';

interface GameLaunchTransitionProps {
  phase: LaunchTransitionPhase;
  gameTitle: string;
  coverImage?: string;
  customCoverNode?: React.ReactNode;
  uiTheme?: UiThemeId;
}

export const GameLaunchTransition: React.FC<GameLaunchTransitionProps> = ({
  phase,
  gameTitle,
  coverImage = LAUNCHER_EXCLUSIVE_ASSETS.gameCoverCards.connect_dots,
  customCoverNode,
  uiTheme = 'simple_to',
}) => {
  if (phase === 'idle') return null;

  const isRevealing = phase === 'revealing';
  const isCutePink = uiTheme === 'cute_pink';
  const isWaterColorBlue = uiTheme === 'water_color_blue';
  const isWindowPixels = uiTheme === 'window_pixels';

  return (
    <div
      aria-live="polite"
      aria-label={`Launching ${gameTitle}`}
      className={`fixed inset-0 z-[120] flex items-center justify-center overflow-hidden pointer-events-auto select-none transition-opacity duration-300 ${
        isRevealing ? 'opacity-0 pointer-events-none' : 'opacity-100'
      }`}
    >
      {/* Iris Curtain */}
      <div
        className={`absolute inset-0 transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] ${
          isCutePink
            ? 'bg-gradient-to-br from-[#E8D5FA] via-[#FADBE6] to-[#FCEFEF] dark:from-[#2A1624] dark:via-[#1F131C] dark:to-[#170D14]'
            : isWaterColorBlue
              ? 'bg-gradient-to-br from-[#5FA6EB] via-[#A9D5FA] to-[#EBF5FE] dark:from-[#0B1628] dark:via-[#142744] dark:to-[#1E3B63]'
              : isWindowPixels
                ? 'bg-[#C6C4FC] dark:bg-[#141633]'
                : 'bg-[#61C6FF] dark:bg-[#0F172A]'
        } ${isRevealing ? 'scale-110' : 'scale-100 animate-launch-curtain-in'}`}
      />

      {/* Concentric Burst Rings */}
      <div
        aria-hidden="true"
        className={`absolute w-[140vmax] h-[140vmax] rounded-full border-[6px] animate-launch-ring-outer pointer-events-none ${
          isCutePink
            ? 'border-[#E4B6C9]/45 dark:border-[#9E637F]/35'
            : isWaterColorBlue
              ? 'border-[#4994E5]/40 dark:border-[#7ABAF2]/30'
              : isWindowPixels
                ? 'border-[#10A7BD]/45 dark:border-[#7E7CE0]/35'
                : 'border-[#1C1C1C]/20 dark:border-[#61C6FF]/20'
        }`}
      />
      <div
        aria-hidden="true"
        className={`absolute w-[90vmax] h-[90vmax] rounded-full border-[5px] border-dashed animate-launch-ring-inner pointer-events-none ${
          isCutePink
            ? 'border-[#F27D9D]/55 dark:border-[#F9A8D4]/40'
            : isWaterColorBlue
              ? 'border-[#FCEEA8]/75 dark:border-[#FCEEA8]/45'
              : isWindowPixels
                ? 'border-[#F69B24]/70 dark:border-[#F5C758]/50'
                : 'border-[#FFC02A]/65 dark:border-[#FFC02A]/45'
        }`}
      />

      {/* Centered Launcher Execution Card */}
      <div
        className={`relative z-10 ui-sprite-wood-panel px-6 py-6 sm:px-8 sm:py-7 max-w-sm w-[90%] text-center space-y-4 transition-all duration-300 ${
          isRevealing ? 'scale-105 opacity-0' : 'scale-100 opacity-100 animate-pop-in'
        }`}
      >
        <div className="ui-sprite-card-ribbon overflow-hidden aspect-[16/9] w-full relative">
          {customCoverNode ? (
            customCoverNode
          ) : (
            <img
              src={coverImage}
              alt=""
              aria-hidden="true"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
          )}
          <div
            className={`absolute inset-0 bg-gradient-to-t via-transparent to-transparent ${
              isCutePink
                ? 'from-[#4A313D]/45'
                : isWaterColorBlue
                  ? 'from-[#1B3554]/45'
                  : isWindowPixels
                    ? 'from-[#3A2C26]/45'
                    : 'from-[#1C1C1C]/45'
            }`}
          />
          <div
            className={`absolute bottom-2.5 left-1/2 -translate-x-1/2 inline-flex items-center gap-1.5 px-3 py-1 font-extrabold text-xs whitespace-nowrap ${
              isCutePink
                ? 'rounded-full bg-[#F27D9D] border-2 border-[#FFFDFE] text-white shadow-[0_2px_0_#C84B6E]'
                : isWaterColorBlue
                  ? 'rounded-full bg-[#4994E5] border-2 border-[#F8FCFF] text-white shadow-[0_2px_0_#234F8C]'
                  : isWindowPixels
                    ? 'rounded-md bg-[#F5C758] border-2 border-[#3A2C26] text-[#3A2C26] shadow-[2px_2px_0_#3A2C26]'
                    : 'rounded-full bg-[#FFC02A] border-2 border-[#1C1C1C] text-[#1C1C1C] shadow-[2px_2px_0_#1C1C1C]'
            }`}
          >
            <Rocket className="w-3.5 h-3.5 animate-bounce" />
            <span>STARTING GAME</span>
          </div>
        </div>

        <div className="ui-sprite-card px-4 py-3 space-y-2.5">
          <div
            className={`ui-sheet-font font-bold text-base sm:text-lg leading-tight ${
              isCutePink
                ? 'text-[#4A313D] dark:text-[#FFF2F7]'
                : isWaterColorBlue
                  ? 'text-[#1B3554] dark:text-[#EEF6FF]'
                  : isWindowPixels
                    ? 'text-[#3A2C26] dark:text-[#F4F2FF]'
                    : 'text-[#1C1C1C] dark:text-[#F1F5F9]'
            }`}
          >
            {gameTitle}
          </div>

          <div
            className={`w-full h-3.5 border-2 overflow-hidden p-0.5 ${
              isCutePink
                ? 'rounded-full bg-[#FCE5ED] dark:bg-[#1F131C] border-[#E4B6C9] dark:border-[#9E637F]'
                : isWaterColorBlue
                  ? 'rounded-full bg-[#EBF5FE] dark:bg-[#0D1A2D] border-[#7EB6ED] dark:border-[#4B86C8]'
                  : isWindowPixels
                    ? 'rounded-sm bg-[#FAF3E3] dark:bg-[#141633] border-[#3A2C26] dark:border-[#9694F0]'
                    : 'rounded-full bg-[#E0F2FE] dark:bg-[#0F172A] border-[#1C1C1C] dark:border-[#CBD5E1]'
            }`}
          >
            <div
              className={`h-full animate-launch-progress ${
                isCutePink
                  ? 'rounded-full bg-gradient-to-r from-[#F27D9D] via-[#E8D5FA] to-[#86D9B2]'
                  : isWaterColorBlue
                    ? 'rounded-full bg-gradient-to-r from-[#4994E5] via-[#9ED7FF] to-[#FCEEA8]'
                    : isWindowPixels
                      ? 'rounded-[2px] bg-gradient-to-r from-[#10A7BD] via-[#F5C758] to-[#F69B24]'
                      : 'rounded-full bg-gradient-to-r from-[#FF6B35] via-[#FFC02A] to-[#61C6FF]'
              }`}
            />
          </div>
        </div>
      </div>
    </div>
  );
};
