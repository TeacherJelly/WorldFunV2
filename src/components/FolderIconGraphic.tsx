import React from 'react';
import { UiThemeId } from '../types';

export type FolderGraphicSize = 'sm' | 'md' | 'lg';

interface FolderPalette {
  tab: string;
  back: string;
  backBorder: string;
  front: string;
  frontRim: string;
  frontShadow: string;
  crease: string;
  stampBg: string;
  stampText: string;
}

// Simple T&O Flat Ink-Stroke Sky Blue Folder Palette
const SIMPLE_TO_FOLDER_PALETTE: FolderPalette = {
  tab: 'bg-[#3BAEEB] dark:bg-[#0284C7]',
  back: 'bg-[#3BAEEB] dark:bg-[#0369A1]',
  backBorder: 'border-[#1C1C1C] dark:border-[#CBD5E1]',
  front: 'bg-[#61C6FF] dark:bg-[#38BDF8]',
  frontRim: 'border-t-[#BAE6FD] dark:border-t-[#E0F2FE]',
  frontShadow: 'shadow-[2px_2px_0_#1C1C1C] dark:shadow-[2px_2px_0_#CBD5E1]',
  crease: 'bg-[#1C1C1C]/20 dark:bg-[#0F172A]/25',
  stampBg: 'bg-[#FFC02A] border border-[#1C1C1C] dark:border-[#0F172A]',
  stampText: 'text-[#1C1C1C]',
};

// Kawaii Pastel Blush Folder Palette (Cute Pink, inspired by Step 3 icon in reference)
const CUTE_PINK_FOLDER_PALETTE: FolderPalette = {
  tab: 'bg-[#F4A2BD] dark:bg-[#B8436A]',
  back: 'bg-gradient-to-b from-[#F4A2BD] to-[#EC84A6] dark:from-[#B8436A] dark:to-[#913052]',
  backBorder: 'border-[#E492AE] dark:border-[#E492AE]/70',
  front:
    'bg-gradient-to-br from-[#FFE8F0] via-[#FFD1E2] to-[#F7ACC6] dark:from-[#E488A9] dark:via-[#D1698E] dark:to-[#B84C72]',
  frontRim: 'border-t-[#FFFDFE]/95 dark:border-t-[#FCE7F3]/85',
  frontShadow: 'shadow-[#B8436A]/15 dark:shadow-[#2A1422]/55',
  crease: 'bg-[#C84B6E]/20 dark:bg-[#4A1C2D]/25',
  stampBg: 'bg-[#E86387]/95 dark:bg-[#281825]/90',
  stampText: 'text-[#FFFDFE]',
};

// Sketchbook Cerulean Blue Folder Palette (Water Color Blue)
const WATER_COLOR_BLUE_FOLDER_PALETTE: FolderPalette = {
  tab: 'bg-[#5BA4EC] dark:bg-[#3B79C4]',
  back: 'bg-gradient-to-b from-[#69B0F5] to-[#4994E5] dark:from-[#3B79C4] dark:to-[#285999]',
  backBorder: 'border-[#4D8ED4] dark:border-[#69B0F5]/65',
  front:
    'bg-gradient-to-br from-[#F4FAFF] via-[#D8EDFE] to-[#A9D5FA] dark:from-[#5CA2EA] dark:via-[#4284CD] dark:to-[#2C64A8]',
  frontRim: 'border-t-[#FFFFFF]/95 dark:border-t-[#DCEEFF]/85',
  frontShadow: 'shadow-[#2D66B5]/15 dark:shadow-[#0D1A2D]/55',
  crease: 'bg-[#2D66B5]/20 dark:bg-[#0D1A2D]/25',
  stampBg: 'bg-[#3678C9]/95 dark:bg-[#102036]/90',
  stampText: 'text-[#FCFEFF]',
};

// Retro Desktop Butter-Gold Folder Palette (Window Pixels)
const WINDOW_PIXELS_FOLDER_PALETTE: FolderPalette = {
  tab: 'bg-[#F5C758] dark:bg-[#E09B32]',
  back: 'bg-gradient-to-b from-[#F5C758] to-[#E6A339] dark:from-[#D4912F] dark:to-[#B5721E]',
  backBorder: 'border-[#3A2C26] dark:border-[#9694F0]',
  front:
    'bg-gradient-to-br from-[#FFF4CC] via-[#F6D072] to-[#F5C758] dark:from-[#F2BA54] dark:via-[#DF9E38] dark:to-[#C48224]',
  frontRim: 'border-t-[#FAF3E3]/95 dark:border-t-[#FFE4A0]/85',
  frontShadow: 'shadow-[#3A2C26]/20 dark:shadow-[#090A17]/60',
  crease: 'bg-[#3A2C26]/20 dark:bg-[#241913]/30',
  stampBg: 'bg-[#10A7BD] dark:bg-[#0E8FA3]',
  stampText: 'text-[#FFFFFF]',
};

interface FolderIconGraphicProps {
  folderId: string;
  size?: FolderGraphicSize;
  previewUrl?: string;
  itemCount: number;
  isSelected?: boolean;
  showCountStamp?: boolean;
  uiTheme?: UiThemeId;
}

export const FolderIconGraphic: React.FC<FolderIconGraphicProps> = ({
  folderId: _folderId,
  size = 'md',
  previewUrl,
  itemCount,
  isSelected = false,
  showCountStamp = false,
  uiTheme = 'simple_to',
}) => {
  const isSimpleTo = uiTheme === 'simple_to';
  const palette =
    uiTheme === 'cute_pink'
      ? CUTE_PINK_FOLDER_PALETTE
      : uiTheme === 'water_color_blue'
        ? WATER_COLOR_BLUE_FOLDER_PALETTE
        : uiTheme === 'window_pixels'
          ? WINDOW_PIXELS_FOLDER_PALETTE
          : SIMPLE_TO_FOLDER_PALETTE;
  const isEmpty = itemCount <= 0;

  const sizeClasses =
    size === 'sm'
      ? 'w-11 h-9'
      : size === 'md'
        ? 'w-16 h-14'
        : 'w-28 h-24 sm:w-32 sm:h-28';

  const tabHeight =
    size === 'sm' ? 'h-[22%]' : size === 'md' ? 'h-[20%]' : 'h-[19%]';

  const roundedBack =
    size === 'sm'
      ? 'rounded-lg rounded-tl-none'
      : size === 'md'
        ? 'rounded-xl rounded-tl-none'
        : 'rounded-2xl rounded-tl-none';

  const roundedFront =
    size === 'sm'
      ? 'rounded-b-lg rounded-tr-md rounded-tl-sm'
      : size === 'md'
        ? 'rounded-b-xl rounded-tr-lg rounded-tl-md'
        : 'rounded-b-2xl rounded-tr-xl rounded-tl-lg';

  return (
    <div
      aria-hidden="true"
      className={`relative select-none shrink-0 ${sizeClasses}`}
    >
      {/* Top-left Raised Folder Tab */}
      <div
        className={`absolute top-0 left-0 w-[45%] ${tabHeight} ${palette.tab} rounded-t-md sm:rounded-t-lg ${
          isSimpleTo ? 'border-2 border-b-0' : 'border border-b-0 shadow-xs'
        } ${palette.backBorder}`}
      >
        <div
          className={`w-full h-[2px] ${
            isSimpleTo ? 'bg-white/45' : 'bg-white/35 rounded-t-md'
          }`}
        />
      </div>

      {/* Back Cover Plate */}
      <div
        className={`absolute inset-x-0 bottom-0 top-[14%] ${palette.back} ${roundedBack} ${
          isSimpleTo ? 'border-2' : 'border shadow-sm'
        } ${palette.backBorder}`}
      />

      {/* Inside Peeking Document Sheets & Vocab Preview Card */}
      {!isEmpty && (
        <>
          {/* Rear crisp paper sheet */}
          <div
            className={`absolute left-[11%] right-[14%] top-[19%] bottom-[26%] rounded-t-md transition-transform duration-200 ${
              isSimpleTo
                ? 'bg-white dark:bg-[#1E293B] border-[1.5px] border-[#1C1C1C] dark:border-[#CBD5E1]'
                : 'bg-white/85 dark:bg-slate-100/85 border border-slate-200/80 shadow-xs'
            } ${
              isSelected
                ? '-translate-y-1.5 -rotate-2'
                : 'group-hover:-translate-y-1 group-hover:-rotate-2'
            }`}
          />

          {/* Front peeking sheet or illustration card */}
          <div
            className={`absolute left-[14%] right-[10%] top-[16%] bottom-[22%] rounded-t-md overflow-hidden flex items-start justify-center transition-transform duration-200 ${
              isSimpleTo
                ? 'bg-white dark:bg-[#243042] border-[1.5px] border-[#1C1C1C] dark:border-[#CBD5E1]'
                : 'bg-white dark:bg-slate-50 border border-slate-200/90 shadow-sm'
            } ${
              isSelected
                ? '-translate-y-2 rotate-2'
                : 'group-hover:-translate-y-1.5 group-hover:rotate-2'
            }`}
          >
            {previewUrl ? (
              <img
                src={previewUrl}
                alt=""
                className={`w-full h-full object-contain ${
                  size === 'sm' ? 'p-0.5' : size === 'md' ? 'p-1' : 'p-1.5'
                }`}
              />
            ) : (
              <div className="w-full px-1.5 pt-1.5 space-y-1">
                <div
                  className={`h-1 w-3/4 rounded-full ${
                    isSimpleTo ? 'bg-[#1C1C1C]/20 dark:bg-[#CBD5E1]/30' : 'bg-slate-200'
                  }`}
                />
                <div
                  className={`h-1 w-1/2 rounded-full ${
                    isSimpleTo ? 'bg-[#1C1C1C]/15 dark:bg-[#CBD5E1]/20' : 'bg-slate-200/80'
                  }`}
                />
              </div>
            )}
          </div>
        </>
      )}

      {/* Front Folder Flap / Pocket */}
      <div
        className={`absolute inset-x-0 bottom-0 top-[30%] ${palette.front} ${roundedFront} ${
          isSimpleTo ? 'border-2' : `border border-t-2 ${palette.frontRim} shadow-md`
        } ${palette.backBorder} ${palette.frontShadow} overflow-hidden transition-transform duration-200 origin-bottom ${
          isSelected
            ? 'scale-y-[0.97]'
            : 'group-hover:scale-y-[0.97]'
        }`}
      >
        {/* Subtle top highlight strip */}
        {isSimpleTo ? (
          <div className="w-full h-1.5 bg-white/35 pointer-events-none" />
        ) : (
          <div className="w-full h-1/3 bg-gradient-to-b from-white/30 to-transparent pointer-events-none" />
        )}

        {/* Classic tactile folder label stripe */}
        {size !== 'sm' && (
          <div
            className={`mx-auto mt-1 ${
              size === 'md' ? 'w-7 h-1' : 'w-12 h-1.5'
            } rounded-full ${palette.crease}`}
          />
        )}

        {/* Bottom pocket crease shadow */}
        <div
          className={`absolute inset-x-0 bottom-0 h-1.5 ${
            isSimpleTo ? 'bg-[#1C1C1C]/12 dark:bg-[#0F172A]/20' : 'bg-black/10'
          } pointer-events-none`}
        />

        {/* Optional corner item count stamp on Large Icons */}
        {showCountStamp && (
          <div
            className={`absolute bottom-1.5 right-1.5 px-1.5 py-0.5 rounded-md ${palette.stampBg} ${palette.stampText} font-extrabold text-[10px] sm:text-[11px] leading-none tabular-nums shadow-xs`}
          >
            {itemCount}
          </div>
        )}
      </div>
    </div>
  );
};
