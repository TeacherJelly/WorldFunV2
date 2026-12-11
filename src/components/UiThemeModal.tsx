import React, { useEffect, useMemo, useState } from 'react';
import {
  BookOpen,
  Check,
  Folder,
  Heart,
  LayoutGrid,
  LayoutList,
  Monitor,
  Moon,
  Palette,
  Search,
  Smile,
  Sparkles,
  Star,
  Sun,
  TableProperties,
  Trophy,
  X,
} from 'lucide-react';
import { GameSettings, ThemeMode, UiThemeId } from '../types';
import { getActiveUiThemeSprites } from '../utils/assetDivision';
import { launcherSound } from '../utils/launcherAudio';
import { UI_THEMES, UiThemeDefinition, getUiThemeDefinition } from '../utils/uiThemes';
import { triggerLauncherBurst, triggerLauncherThemeTransition } from './LauncherBackdrop';
import { FullscreenButton } from './FullscreenButton';

type ThemeBrowserViewMode = 'icons' | 'tiles' | 'details';

const THEME_VIEW_MODE_STORAGE_KEY = 'wordfun_ui_theme_view_mode';

function loadThemeViewMode(): ThemeBrowserViewMode {
  try {
    const raw = localStorage.getItem(THEME_VIEW_MODE_STORAGE_KEY);
    if (raw === 'icons' || raw === 'tiles' || raw === 'details') {
      return raw;
    }
  } catch {
    // Ignore storage read errors
  }
  return 'icons';
}

interface UiThemeModalProps {
  isOpen: boolean;
  onClose: () => void;
  settings: GameSettings;
  onUpdateSettings: (newSettings: GameSettings) => void;
}

export const UiThemeModal: React.FC<UiThemeModalProps> = ({
  isOpen,
  onClose,
  settings,
  onUpdateSettings,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [viewMode, setViewMode] = useState<ThemeBrowserViewMode>(() => loadThemeViewMode());

  useEffect(() => {
    try {
      localStorage.setItem(THEME_VIEW_MODE_STORAGE_KEY, viewMode);
    } catch {
      // Ignore storage write errors
    }
  }, [viewMode]);

  const filteredThemes = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return UI_THEMES;
    return UI_THEMES.filter(themeDef => {
      const swatchText = themeDef.swatches.map(s => s.label).join(' ');
      const haystack = `${themeDef.name} ${themeDef.subtitle} ${themeDef.description} ${swatchText}`.toLowerCase();
      return haystack.includes(q);
    });
  }, [searchQuery]);

  if (!isOpen) return null;

  const sprites = getActiveUiThemeSprites(settings.uiTheme);
  const isCutePink = settings.uiTheme === 'cute_pink';
  const isWaterColorBlue = settings.uiTheme === 'water_color_blue';
  const isWindowPixels = settings.uiTheme === 'window_pixels';
  const activeThemeDef = getUiThemeDefinition(settings.uiTheme);

  const handleSelectUiTheme = (
    uiThemeId: UiThemeId,
    e: React.MouseEvent<HTMLElement>
  ) => {
    launcherSound.playThemeConfirm();
    const rect = e.currentTarget.getBoundingClientRect();
    triggerLauncherBurst(
      rect.left + rect.width / 2,
      rect.top + rect.height / 2,
      uiThemeId === 'cute_pink'
        ? '#F27D9D'
        : uiThemeId === 'water_color_blue'
          ? '#4994E5'
          : uiThemeId === 'window_pixels'
            ? '#F69B24'
            : '#FF6B35',
      16
    );
    if (settings.uiTheme !== uiThemeId) {
      onUpdateSettings({ ...settings, uiTheme: uiThemeId });
    }
  };

  const handleSelectBrightness = (
    nextMode: ThemeMode,
    e: React.MouseEvent<HTMLButtonElement>
  ) => {
    launcherSound.unlock();
    if (settings.theme === nextMode) {
      launcherSound.playTap();
      return;
    }
    launcherSound.playThemeShift(nextMode === 'dark');
    const rect = e.currentTarget.getBoundingClientRect();
    triggerLauncherThemeTransition(
      nextMode,
      rect.left + rect.width / 2,
      rect.top + rect.height / 2,
      false,
      settings.uiTheme
    );
    onUpdateSettings({ ...settings, theme: nextMode });
  };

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

  const subtitleTextClass = isCutePink
    ? 'text-[#B8436A] dark:text-[#F9A8D4]'
    : isWaterColorBlue
      ? 'text-[#3678C9] dark:text-[#7ABAF2]'
      : isWindowPixels
        ? 'text-[#D97706] dark:text-[#F5C758]'
        : 'text-[#FF6B35] dark:text-[#FF8A50]';

  const mutedTextClass = isCutePink
    ? 'text-[#7A5B69] dark:text-[#DFC2D0]'
    : isWaterColorBlue
      ? 'text-[#4A668A] dark:text-[#B4CBE8]'
      : isWindowPixels
        ? 'text-[#6A5248] dark:text-[#C4C2F8]'
        : 'text-[#475569] dark:text-[#94A3B8]';

  const dashedBorderClass = isCutePink
    ? 'border-[#E4B6C9] dark:border-[#9E637F]/60'
    : isWaterColorBlue
      ? 'border-[#7EB6ED] dark:border-[#4B86C8]/60'
      : isWindowPixels
        ? 'border-[#3A2C26]/30 dark:border-[#9694F0]/45'
        : 'border-[#1C1C1C]/25 dark:border-[#CBD5E1]/25';

  const renderThemePreview = (
    themeDef: UiThemeDefinition,
    isSelected: boolean,
    compact = false
  ) => {
    const cardIsCute = themeDef.id === 'cute_pink';
    const cardIsWater = themeDef.id === 'water_color_blue';
    const cardIsWindowPixels = themeDef.id === 'window_pixels';
    const minHClass = compact ? 'min-h-[126px] p-3' : 'min-h-[178px] p-4 pt-5';
    const badgeWClass = compact ? 'min-w-[130px] h-7 px-3' : 'min-w-[180px] h-8 px-5';

    if (isSelected) {
      return (
        <div
          className={`ui-sprite-card-ribbon relative flex flex-col items-center justify-between gap-2.5 ${
            compact ? 'min-h-[126px] p-3 h-full' : 'min-h-[178px] p-4 pt-5'
          }`}
        >
          <div
            className={`inline-flex items-center justify-center relative pointer-events-none ${
              compact ? 'min-w-[136px] h-7 px-4' : 'min-w-[185px] h-9 px-6'
            }`}
          >
            <img
              src={sprites.ribbonRedWide}
              alt=""
              aria-hidden="true"
              draggable={false}
              referrerPolicy="no-referrer"
              className="ui-sprite-accent absolute inset-0 w-full h-full object-fill drop-shadow-sm"
            />
            <span
              className={`relative z-10 ui-sheet-font ui-sheet-text-light font-bold -translate-y-0.5 whitespace-nowrap ${
                compact ? 'text-[10px]' : 'text-xs'
              }`}
            >
              {themeDef.name.toUpperCase()}
            </span>
          </div>

          <div className={`flex items-center justify-center ${compact ? 'gap-2.5' : 'gap-4'}`}>
            <img
              src={sprites.iconChest}
              alt=""
              aria-hidden="true"
              draggable={false}
              referrerPolicy="no-referrer"
              className={`${compact ? 'w-8 h-8' : 'w-11 h-11'} object-contain drop-shadow-md`}
            />
            <img
              src={sprites.iconSpellbook}
              alt=""
              aria-hidden="true"
              draggable={false}
              referrerPolicy="no-referrer"
              className={`${compact ? 'w-7 h-7' : 'w-10 h-10'} object-contain drop-shadow-md`}
            />
            <img
              src={sprites.iconHeart}
              alt=""
              aria-hidden="true"
              draggable={false}
              referrerPolicy="no-referrer"
              className={`${compact ? 'w-7 h-7' : 'w-9 h-9'} object-contain drop-shadow-md`}
            />
          </div>

          <div className="flex items-center justify-between w-full gap-2 pt-0.5">
            <img
              src={sprites.pillStars5}
              alt=""
              aria-hidden="true"
              draggable={false}
              referrerPolicy="no-referrer"
              className={`ui-sprite-accent w-auto object-contain ${compact ? 'h-4' : 'h-5'}`}
            />
            <span
              className={`inline-flex items-center gap-1 ui-sprite-btn-gold ui-sheet-font font-extrabold pointer-events-none ${
                compact ? 'px-2.5 py-0.5 text-[10px]' : 'px-4 py-1 text-[11px]'
              }`}
            >
              {compact ? 'ACTIVE' : 'ACTIVE STYLE'}
            </span>
          </div>
        </div>
      );
    }

    if (cardIsCute) {
      return (
        <div
          className={`relative flex flex-col items-center justify-between gap-2.5 h-full ${minHClass} rounded-[20px] bg-gradient-to-b from-[#FCEFEF] via-[#FCE5ED] to-[#F3E8FA] dark:from-[#33202F] dark:via-[#281825] dark:to-[#1F131C] border-2 border-[#E4B6C9] dark:border-[#9E637F] shadow-sm`}
        >
          <div
            className={`inline-flex items-center justify-center rounded-full bg-gradient-to-r from-[#E8D5FA] via-[#F7D8EC] to-[#FADBE6] dark:from-[#5E354B] dark:to-[#4A2D44] border border-[#E4B6C9] dark:border-[#9E637F] shadow-sm ${badgeWClass}`}
          >
            <span className={`ui-sheet-font font-bold text-[#4A313D] dark:text-[#FFF2F7] whitespace-nowrap ${compact ? 'text-[10px]' : 'text-xs'}`}>
              CUTE PINK
            </span>
          </div>

          <div className={`flex items-center justify-center ${compact ? 'gap-2' : 'gap-3'}`}>
            <span className={`${compact ? 'w-8 h-8 rounded-xl' : 'w-10 h-10 rounded-2xl'} bg-[#FCE5ED] dark:bg-[#4A2D44] border border-[#F0C6D6] dark:border-[#9E637F] flex items-center justify-center text-[#EE7897]`}>
              <Heart className={`${compact ? 'w-4 h-4' : 'w-5 h-5'} fill-current`} />
            </span>
            <span className={`${compact ? 'w-8 h-8 rounded-xl' : 'w-10 h-10 rounded-2xl'} bg-[#E1F4E7] dark:bg-[#2E4239] border border-[#BBE5C8] dark:border-[#5CB88A]/60 flex items-center justify-center text-[#45A878] dark:text-[#6EE7B7]`}>
              <Folder className={`${compact ? 'w-4 h-4' : 'w-5 h-5'}`} />
            </span>
            <span className={`${compact ? 'w-8 h-8 rounded-xl' : 'w-10 h-10 rounded-2xl'} bg-[#ECE4FA] dark:bg-[#3A2B52] border border-[#D4C2F4] dark:border-[#9E7EDB]/60 flex items-center justify-center text-[#9E7EDB] dark:text-[#C4B5FD]`}>
              <Sparkles className={`${compact ? 'w-4 h-4' : 'w-5 h-5'}`} />
            </span>
          </div>

          <div className="flex items-center justify-between w-full gap-2 pt-0.5">
            <span className="inline-flex items-center gap-0.5 px-2 py-0.5 rounded-full bg-[#FFFDFE]/90 dark:bg-[#281825] border border-[#E4B6C9] dark:border-[#9E637F] text-[#F27D9D]">
              <Star className="w-3 h-3 fill-current" />
              <Star className="w-3 h-3 fill-current" />
              <Star className="w-3 h-3 fill-current" />
            </span>
            <span className={`inline-flex items-center gap-1 rounded-full bg-[#F27D9D] text-white border border-[#FFFDFE] font-bold shadow-[0_2px_0_#C84B6E] ${compact ? 'px-2.5 py-0.5 text-[10px]' : 'px-4 py-1 text-[11px]'}`}>
              PREVIEW
            </span>
          </div>
        </div>
      );
    }

    if (cardIsWater) {
      return (
        <div
          className={`relative flex flex-col items-center justify-between gap-2.5 h-full ${minHClass} rounded-[16px] bg-gradient-to-b from-[#FCFEFF] via-[#EBF5FE] to-[#D8EDFE] dark:from-[#182C48] dark:via-[#14253D] dark:to-[#0F1C30] border-2 border-[#4994E5] dark:border-[#4B86C8] shadow-[0_3px_0_#A7CEF4] dark:shadow-[0_3px_0_#0C192C]`}
        >
          <div
            className={`inline-flex items-center justify-center rounded-xl bg-gradient-to-r from-[#3678C9] via-[#4994E5] to-[#69B0F5] border border-[#F8FCFF] shadow-[0_2px_0_#234F8C] ${badgeWClass}`}
          >
            <span className={`ui-sheet-font font-bold text-white whitespace-nowrap ${compact ? 'text-[10px]' : 'text-xs'}`}>
              WATER COLOR (BLUE)
            </span>
          </div>

          <div className={`flex items-center justify-center ${compact ? 'gap-2' : 'gap-3'}`}>
            <span className={`${compact ? 'w-8 h-8' : 'w-10 h-10'} rounded-full bg-[#FCFEFF] dark:bg-[#1E3554] border-2 border-[#4994E5] flex items-center justify-center text-[#3678C9] dark:text-[#9CD1FA]`}>
              <BookOpen className={`${compact ? 'w-4 h-4' : 'w-5 h-5'}`} />
            </span>
            <span className={`${compact ? 'w-8 h-8' : 'w-10 h-10'} rounded-xl bg-[#DCEEFF] dark:bg-[#23436E] border-2 border-[#7EB6ED] flex items-center justify-center text-[#2D66B5] dark:text-[#BAE0FF]`}>
              <Folder className={`${compact ? 'w-4 h-4' : 'w-5 h-5'}`} />
            </span>
            <span className={`${compact ? 'w-8 h-8' : 'w-10 h-10'} rounded-xl bg-[#FAF0C4] dark:bg-[#3A3522] border-2 border-[#C3A962] flex items-center justify-center text-[#9E7F3B] dark:text-[#FCEEA8]`}>
              <Sparkles className={`${compact ? 'w-4 h-4' : 'w-5 h-5'}`} />
            </span>
          </div>

          <div className="flex items-center justify-between w-full gap-2 pt-0.5">
            <span className="inline-flex items-center gap-0.5 px-2 py-0.5 rounded-lg bg-[#FCFEFF] dark:bg-[#182C48] border border-[#7EB6ED] dark:border-[#4B86C8] text-[#E6AE36]">
              <Star className="w-3 h-3 fill-current" />
              <Star className="w-3 h-3 fill-current" />
              <Star className="w-3 h-3 fill-current" />
            </span>
            <span className={`inline-flex items-center gap-1 rounded-xl bg-[#9ED7FF] text-[#163357] border border-[#4D8ED4] font-extrabold shadow-[0_2px_0_#4587CE] ${compact ? 'px-2.5 py-0.5 text-[10px]' : 'px-4 py-1 text-[11px]'}`}>
              PREVIEW
            </span>
          </div>
        </div>
      );
    }

    if (cardIsWindowPixels) {
      return (
        <div
          className={`relative flex flex-col items-center justify-between gap-2.5 h-full ${minHClass} rounded-[8px] bg-[#FAF3E3] dark:bg-[#222444] border-2 border-[#3A2C26] dark:border-[#9694F0] shadow-[3px_3px_0_#3A2C26] dark:shadow-[3px_3px_0_#090A17]`}
        >
          <div
            className={`inline-flex items-center justify-between gap-2 rounded-[5px] bg-[#10A7BD] border-2 border-[#3A2C26] shadow-[2px_2px_0_#3A2C26] ${
              compact ? 'min-w-[136px] h-7 px-2.5' : 'min-w-[190px] h-8 px-3'
            }`}
          >
            <span className={`ui-sheet-font font-extrabold text-white whitespace-nowrap ${compact ? 'text-[10px]' : 'text-xs'}`}>
              WINDOW PIXELS
            </span>
            <span className="w-3 h-3 rounded-[2px] bg-[#F28E89] border border-[#3A2C26] inline-block shrink-0" />
          </div>

          <div className={`flex items-center justify-center ${compact ? 'gap-2' : 'gap-3'}`}>
            <span className={`${compact ? 'w-8 h-8' : 'w-10 h-10'} rounded-md bg-[#26B9CE] border-2 border-[#3A2C26] flex items-center justify-center text-[#FAF3E3] shadow-[2px_2px_0_#3A2C26]`}>
              <Monitor className={`${compact ? 'w-4 h-4' : 'w-5 h-5'}`} />
            </span>
            <span className={`${compact ? 'w-8 h-8' : 'w-10 h-10'} rounded-md bg-[#F6D072] border-2 border-[#3A2C26] flex items-center justify-center text-[#3A2C26] shadow-[2px_2px_0_#3A2C26]`}>
              <Folder className={`${compact ? 'w-4 h-4' : 'w-5 h-5'}`} />
            </span>
            <span className={`${compact ? 'w-8 h-8' : 'w-10 h-10'} rounded-md bg-[#C6C4FC] border-2 border-[#3A2C26] flex items-center justify-center text-[#3A2C26] shadow-[2px_2px_0_#3A2C26]`}>
              <Smile className={`${compact ? 'w-4 h-4' : 'w-5 h-5'}`} />
            </span>
          </div>

          <div className="flex items-center justify-between w-full gap-2 pt-0.5">
            <span className="inline-flex items-center gap-0.5 px-2 py-0.5 rounded-full bg-[#FAF3E3] border-2 border-[#3A2C26] text-[#F5C758]">
              <Star className="w-3 h-3 fill-current" />
              <Star className="w-3 h-3 fill-current" />
              <Star className="w-3 h-3 fill-current" />
            </span>
            <span className={`inline-flex items-center gap-1 rounded-md bg-[#F5C758] text-[#3A2C26] border-2 border-[#3A2C26] font-extrabold shadow-[2px_2px_0_#3A2C26] ${compact ? 'px-2.5 py-0.5 text-[10px]' : 'px-4 py-1 text-[11px]'}`}>
              PREVIEW
            </span>
          </div>
        </div>
      );
    }

    return (
      <div
        className={`relative flex flex-col items-center justify-between gap-2.5 h-full ${minHClass} rounded-[16px] bg-gradient-to-b from-[#E0F2FE] to-[#BAE6FD] dark:from-[#1E3A5F] dark:to-[#0F172A] border-2 border-[#1C1C1C] dark:border-[#CBD5E1] shadow-[3px_3px_0_#1C1C1C] dark:shadow-[3px_3px_0_#CBD5E1]`}
      >
        <div
          className={`inline-flex items-center justify-center rounded-full bg-[#FF6B35] border-2 border-[#1C1C1C] dark:border-[#CBD5E1] shadow-[2px_2px_0_#1C1C1C] ${badgeWClass}`}
        >
          <span className={`ui-sheet-font font-extrabold text-white whitespace-nowrap ${compact ? 'text-[10px]' : 'text-xs'}`}>
            SIMPLE T&amp;O
          </span>
        </div>

        <div className={`flex items-center justify-center ${compact ? 'gap-2' : 'gap-3'}`}>
          <span className={`${compact ? 'w-8 h-8' : 'w-10 h-10'} rounded-xl bg-[#FFC02A] border-2 border-[#1C1C1C] flex items-center justify-center text-[#1C1C1C]`}>
            <Trophy className={`${compact ? 'w-4 h-4' : 'w-5 h-5'}`} />
          </span>
          <span className={`${compact ? 'w-8 h-8' : 'w-10 h-10'} rounded-xl bg-[#61C6FF] border-2 border-[#1C1C1C] flex items-center justify-center text-[#1C1C1C]`}>
            <Folder className={`${compact ? 'w-4 h-4' : 'w-5 h-5'}`} />
          </span>
          <span className={`${compact ? 'w-8 h-8' : 'w-10 h-10'} rounded-xl bg-white border-2 border-[#1C1C1C] flex items-center justify-center text-[#FF6B35]`}>
            <Sparkles className={`${compact ? 'w-4 h-4' : 'w-5 h-5'}`} />
          </span>
        </div>

        <div className="flex items-center justify-between w-full gap-2 pt-0.5">
          <span className="inline-flex items-center gap-0.5 px-2 py-0.5 rounded-full bg-white border-2 border-[#1C1C1C] text-[#FFC02A]">
            <Star className="w-3 h-3 fill-current" />
            <Star className="w-3 h-3 fill-current" />
            <Star className="w-3 h-3 fill-current" />
          </span>
          <span className={`inline-flex items-center gap-1 rounded-full bg-[#FFC02A] text-[#1C1C1C] border-2 border-[#1C1C1C] font-extrabold shadow-[2px_2px_0_#1C1C1C] ${compact ? 'px-2.5 py-0.5 text-[10px]' : 'px-4 py-1 text-[11px]'}`}>
            PREVIEW
          </span>
        </div>
      </div>
    );
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="ui-theme-modal-title"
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
        className="ui-sprite-wood-panel w-full max-w-6xl max-h-[92dvh] flex flex-col animate-dialog-panel my-auto shrink-0 px-4 pt-9 pb-7 sm:px-6 sm:pt-10 sm:pb-8"
      >
        {/* Header Ribbon overlapping Top Frame Rail */}
        <div className="absolute -top-6 left-1/2 -translate-x-1/2 z-30 inline-flex items-center justify-center min-w-[250px] sm:min-w-[320px] h-12 sm:h-[54px] px-10 pointer-events-none">
          <img
            src={sprites.ribbonRedWide}
            alt=""
            aria-hidden="true"
            draggable={false}
            referrerPolicy="no-referrer"
            className="ui-sprite-accent absolute inset-0 w-full h-full object-fill drop-shadow-[0_4px_8px_rgba(15,23,42,0.28)]"
          />
          <span
            id="ui-theme-modal-title"
            className="relative z-10 inline-flex items-center gap-2 ui-sheet-font ui-sheet-text-light font-bold text-sm sm:text-base -translate-y-0.5 whitespace-nowrap"
          >
            <Palette className="w-4 h-4 text-white shrink-0" />
            <span>UI DESIGN THEME</span>
          </span>
        </div>

        <div className="flex-1 min-h-0 flex flex-col overflow-hidden rounded-2xl">
          {/* Header Row: Description + Light/Dark Preview Switch + Fullscreen + Close X */}
          <div
            className={`px-3 sm:px-5 pb-3 border-b border-dashed flex flex-wrap items-center justify-between gap-3 shrink-0 ${
              isCutePink
                ? 'border-[#E4B6C9] dark:border-[#9E637F]/60'
                : isWaterColorBlue
                  ? 'border-[#7EB6ED] dark:border-[#4B86C8]/60'
                  : isWindowPixels
                    ? 'border-[#3A2C26]/30 dark:border-[#9694F0]/45'
                    : 'border-[#1C1C1C]/25 dark:border-[#CBD5E1]/25'
            }`}
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <img
                src={sprites.iconChest}
                alt=""
                aria-hidden="true"
                draggable={false}
                referrerPolicy="no-referrer"
                className="w-9 h-9 sm:w-10 sm:h-10 object-contain shrink-0"
              />
              <div className="min-w-0">
                <p
                  className={`text-xs sm:text-sm ui-sheet-font font-bold truncate ${
                    isCutePink
                      ? 'text-[#4A313D] dark:text-[#FFF2F7]'
                      : isWaterColorBlue
                        ? 'text-[#1B3554] dark:text-[#EEF6FF]'
                        : isWindowPixels
                          ? 'text-[#3A2C26] dark:text-[#F4F2FF]'
                          : 'text-[#1C1C1C] dark:text-[#F1F5F9]'
                  }`}
                >
                  Choose Game Launcher UI Design &amp; Light / Dark Mode
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0 ml-auto">
              <div
                role="group"
                aria-label="Theme brightness mode"
                className="inline-flex items-center gap-1.5"
              >
                <button
                  type="button"
                  onClick={e => handleSelectBrightness('light', e)}
                  aria-pressed={settings.theme === 'light'}
                  title="Preview in Light Mode"
                  className={`flex items-center gap-1.5 h-9 sm:h-[40px] px-3 rounded-xl ui-sheet-font font-bold text-xs cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 ${focusRingClass} ${
                    settings.theme === 'light'
                      ? 'ui-sprite-btn-gold'
                      : 'ui-sprite-btn-wood opacity-95'
                  }`}
                >
                  <Sun className="w-3.5 h-3.5" />
                  <span>Light</span>
                </button>
                <button
                  type="button"
                  onClick={e => handleSelectBrightness('dark', e)}
                  aria-pressed={settings.theme === 'dark'}
                  title="Preview in Dark Mode"
                  className={`flex items-center gap-1.5 h-9 sm:h-[40px] px-3 rounded-xl ui-sheet-font font-bold text-xs cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 ${focusRingClass} ${
                    settings.theme === 'dark'
                      ? 'ui-sprite-btn-gold'
                      : 'ui-sprite-btn-wood opacity-95'
                  }`}
                >
                  <Moon className="w-3.5 h-3.5" />
                  <span>Dark</span>
                </button>
              </div>

              <FullscreenButton variant="portalHeader" uiTheme={settings.uiTheme} />

              <button
                type="button"
                onClick={() => {
                  launcherSound.playTap();
                  onClose();
                }}
                className={`w-10 h-10 sm:w-11 sm:h-11 ui-sprite-icon-btn cursor-pointer shrink-0 focus-visible:outline-none focus-visible:ring-2 rounded-full ${focusRingClass}`}
                aria-label="Close UI theme selector"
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

          {/* Toolbar Row: Short Search Bar + Icon-Only Icons / Tiles / Details View Switcher */}
          <div className={`px-3 sm:px-5 pt-2.5 pb-3 border-b border-dashed flex flex-wrap items-center gap-2 shrink-0 ${dashedBorderClass}`}>
            {/* Search Bar */}
            <div className="ui-sprite-search-bar w-48 sm:w-56 md:w-64 shrink-0 h-[42px] flex items-center relative">
              <input
                type="text"
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                placeholder="Search themes..."
                aria-label="Search themes"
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
                  aria-label="Clear theme search"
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

            {/* View Switcher (Icons Only): Icons | Tiles | Details */}
            <div
              role="group"
              aria-label="Theme browser view"
              className="inline-flex items-center gap-1.5 shrink-0"
            >
              <button
                type="button"
                onClick={() => {
                  launcherSound.playFilterSwitch();
                  setViewMode('icons');
                }}
                aria-label="Icons View"
                aria-pressed={viewMode === 'icons'}
                title="Icons View"
                className={`flex items-center justify-center w-[40px] h-[40px] rounded-xl ui-sheet-font cursor-pointer shrink-0 focus-visible:outline-none focus-visible:ring-2 ${focusRingClass} ${
                  viewMode === 'icons' ? 'ui-sprite-btn-gold' : 'ui-sprite-btn-wood opacity-90'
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
          </div>

          {/* Theme Selection Stage: Icons / Tiles / Details */}
          <div
            className={`flex-1 min-h-0 overflow-y-auto rounded-2xl mt-3 p-4 sm:p-6 space-y-5 ${
              isCutePink
                ? 'bg-gradient-to-b from-[#FCEFEF] via-[#FCE5ED] to-[#F3E8FA] dark:from-[#261622] dark:via-[#21131D] dark:to-[#190E16]'
                : isWaterColorBlue
                  ? 'bg-gradient-to-b from-[#F5FAFF] via-[#E8F3FE] to-[#D4EAFC] dark:from-[#122238] dark:via-[#0F1E33] dark:to-[#0A1525]'
                  : isWindowPixels
                    ? 'bg-gradient-to-b from-[#C6C4FC] via-[#DFDEFF] to-[#FAF3E3] dark:from-[#141633] dark:via-[#1B1D42] dark:to-[#222444]'
                    : 'bg-gradient-to-b from-[#F0F9FF] via-[#E0F2FE] to-[#BAE6FD] dark:from-[#1E293B] dark:via-[#1A2234] dark:to-[#0F172A]'
            }`}
          >
            {filteredThemes.length === 0 ? (
              <div className="ui-sprite-wood-panel p-6 max-w-md mx-auto">
                <div className="ui-sprite-card p-6 text-center space-y-4">
                  <Palette
                    className={`w-10 h-10 mx-auto ${subtitleTextClass}`}
                  />
                  <p className={`text-sm font-semibold ${mutedTextClass}`}>
                    No themes match &ldquo;{searchQuery}&rdquo;.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      launcherSound.playSearchClear();
                      setSearchQuery('');
                    }}
                    className="min-h-[42px] px-6 py-2 ui-sprite-btn-gold ui-sheet-font font-extrabold text-sm cursor-pointer whitespace-nowrap"
                  >
                    CLEAR SEARCH
                  </button>
                </div>
              </div>
            ) : viewMode === 'icons' ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5 items-stretch">
                {filteredThemes.map(themeDef => {
                  const isSelected = settings.uiTheme === themeDef.id;
                  return (
                    <div
                      key={themeDef.id}
                      data-ui-preview={themeDef.id}
                      onClick={e => handleSelectUiTheme(themeDef.id, e)}
                      className={`ui-sprite-wood-panel p-4 pt-5 pb-5 flex flex-col gap-3 transition-transform duration-200 hover:-translate-y-1 cursor-pointer ${
                        isSelected
                          ? isCutePink
                            ? 'ring-4 ring-[#F27D9D] dark:ring-[#F9A8D4]'
                            : isWaterColorBlue
                              ? 'ring-4 ring-[#4994E5] dark:ring-[#7ABAF2]'
                              : isWindowPixels
                                ? 'ring-4 ring-[#F69B24] dark:ring-[#F5C758]'
                                : 'ring-4 ring-[#1C1C1C] dark:ring-[#CBD5E1]'
                          : 'opacity-95 hover:opacity-100'
                      }`}
                    >
                      {renderThemePreview(themeDef, isSelected, false)}

                      {/* Theme Metadata + Select Action */}
                      <div className="ui-sprite-card p-4 flex-1 flex flex-col justify-between gap-3">
                        <div className="space-y-1.5">
                          <div className="flex items-center justify-between gap-2">
                            <h2 className={`ui-sheet-font font-bold text-lg ${primaryTextClass}`}>
                              {themeDef.name}
                            </h2>
                            {isSelected && (
                              <span
                                className={`inline-flex items-center gap-1 text-xs font-extrabold whitespace-nowrap ${
                                  isCutePink
                                    ? 'text-[#D65079] dark:text-[#F9A8D4]'
                                    : isWaterColorBlue
                                      ? 'text-[#2D66B5] dark:text-[#9CD1FA]'
                                      : isWindowPixels
                                        ? 'text-[#0E8FA3] dark:text-[#F5C758]'
                                        : 'text-[#0284C7] dark:text-[#38BDF8]'
                                }`}
                              >
                                <Check className="w-4 h-4 shrink-0" />
                                <span>Active</span>
                              </span>
                            )}
                          </div>
                          <p className={`text-xs font-bold ${subtitleTextClass}`}>
                            {themeDef.subtitle}
                          </p>
                          <p className={`text-xs font-medium leading-relaxed ${mutedTextClass}`}>
                            {themeDef.description}
                          </p>
                        </div>

                        <div
                          className={`flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-dashed ${
                            isCutePink
                              ? 'border-[#E4B6C9] dark:border-[#9E637F]/50'
                              : isWaterColorBlue
                                ? 'border-[#A7CEF4] dark:border-[#4B86C8]/50'
                                : isWindowPixels
                                  ? 'border-[#3A2C26]/25 dark:border-[#9694F0]/40'
                                  : 'border-[#1C1C1C]/20 dark:border-[#CBD5E1]/20'
                          }`}
                        >
                          <div className="flex items-center gap-1.5" aria-label="Theme color palette">
                            {themeDef.swatches.map(swatch => (
                              <span
                                key={swatch.label}
                                title={swatch.label}
                                style={{ backgroundColor: swatch.hex }}
                                className={`w-5 h-5 rounded-md border shadow-sm ${
                                  isCutePink
                                    ? 'border-[#E4B6C9] dark:border-[#9E637F]'
                                    : isWaterColorBlue
                                      ? 'border-[#7EB6ED] dark:border-[#4B86C8]'
                                      : isWindowPixels
                                        ? 'border-[#3A2C26] dark:border-[#9694F0]'
                                        : 'border-[#1C1C1C]/40 dark:border-[#CBD5E1]/40'
                                }`}
                              />
                            ))}
                          </div>

                          <button
                            type="button"
                            onClick={e => {
                              e.stopPropagation();
                              handleSelectUiTheme(themeDef.id, e);
                            }}
                            className={`inline-flex items-center gap-1.5 min-h-[40px] px-4 py-1.5 ui-sheet-font font-extrabold text-xs cursor-pointer whitespace-nowrap ${
                              isSelected ? 'ui-sprite-btn-gold' : 'ui-sprite-btn-wood'
                            }`}
                          >
                            {isSelected && <Check className="w-3.5 h-3.5" />}
                            <span>{isSelected ? 'ACTIVE THEME' : 'APPLY THEME'}</span>
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : viewMode === 'tiles' ? (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 items-stretch">
                {filteredThemes.map(themeDef => {
                  const isSelected = settings.uiTheme === themeDef.id;
                  return (
                    <div
                      key={themeDef.id}
                      data-ui-preview={themeDef.id}
                      onClick={e => handleSelectUiTheme(themeDef.id, e)}
                      className={`ui-sprite-wood-panel p-3.5 flex flex-col sm:flex-row items-stretch gap-3 transition-transform duration-200 hover:-translate-y-1 cursor-pointer ${
                        isSelected
                          ? isCutePink
                            ? 'ring-4 ring-[#F27D9D] dark:ring-[#F9A8D4]'
                            : isWaterColorBlue
                              ? 'ring-4 ring-[#4994E5] dark:ring-[#7ABAF2]'
                              : isWindowPixels
                                ? 'ring-4 ring-[#F69B24] dark:ring-[#F5C758]'
                                : 'ring-4 ring-[#1C1C1C] dark:ring-[#CBD5E1]'
                          : 'opacity-95 hover:opacity-100'
                      }`}
                    >
                      <div className="sm:w-44 shrink-0">
                        {renderThemePreview(themeDef, isSelected, true)}
                      </div>

                      <div className="ui-sprite-card p-3.5 flex-1 flex flex-col justify-between gap-2.5 min-w-0">
                        <div className="space-y-1">
                          <div className="flex items-center justify-between gap-2">
                            <h2 className={`ui-sheet-font font-bold text-base truncate ${primaryTextClass}`}>
                              {themeDef.name}
                            </h2>
                            {isSelected && (
                              <span
                                className={`inline-flex items-center gap-1 text-[11px] font-extrabold whitespace-nowrap shrink-0 ${
                                  isCutePink
                                    ? 'text-[#D65079] dark:text-[#F9A8D4]'
                                    : isWaterColorBlue
                                      ? 'text-[#2D66B5] dark:text-[#9CD1FA]'
                                      : isWindowPixels
                                        ? 'text-[#0E8FA3] dark:text-[#F5C758]'
                                        : 'text-[#0284C7] dark:text-[#38BDF8]'
                                }`}
                              >
                                <Check className="w-3.5 h-3.5 shrink-0" />
                                <span>Active</span>
                              </span>
                            )}
                          </div>
                          <p className={`text-[11px] font-bold line-clamp-1 ${subtitleTextClass}`}>
                            {themeDef.subtitle}
                          </p>
                          <p className={`text-xs font-medium line-clamp-2 ${mutedTextClass}`}>
                            {themeDef.description}
                          </p>
                        </div>

                        <div className="flex items-center justify-between gap-2 pt-1">
                          <div className="flex items-center gap-1" aria-label="Theme color palette">
                            {themeDef.swatches.map(swatch => (
                              <span
                                key={swatch.label}
                                title={swatch.label}
                                style={{ backgroundColor: swatch.hex }}
                                className={`w-4 h-4 rounded border shadow-xs ${
                                  isCutePink
                                    ? 'border-[#E4B6C9] dark:border-[#9E637F]'
                                    : isWaterColorBlue
                                      ? 'border-[#7EB6ED] dark:border-[#4B86C8]'
                                      : isWindowPixels
                                        ? 'border-[#3A2C26] dark:border-[#9694F0]'
                                        : 'border-[#1C1C1C]/40 dark:border-[#CBD5E1]/40'
                                }`}
                              />
                            ))}
                          </div>

                          <button
                            type="button"
                            onClick={e => {
                              e.stopPropagation();
                              handleSelectUiTheme(themeDef.id, e);
                            }}
                            className={`inline-flex items-center gap-1 min-h-[34px] px-3 py-1 ui-sheet-font font-extrabold text-[11px] cursor-pointer whitespace-nowrap ${
                              isSelected ? 'ui-sprite-btn-gold' : 'ui-sprite-btn-wood'
                            }`}
                          >
                            {isSelected && <Check className="w-3 h-3" />}
                            <span>{isSelected ? 'ACTIVE' : 'APPLY'}</span>
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="ui-sprite-wood-panel px-4 pt-5 pb-6">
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
                        <th className="py-3 px-4">Theme</th>
                        <th className="py-3 px-4 hidden sm:table-cell">Style Overview</th>
                        <th className="py-3 px-4 hidden md:table-cell">Palette</th>
                        <th className="py-3 px-4 text-right">Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredThemes.map(themeDef => {
                        const isSelected = settings.uiTheme === themeDef.id;
                        return (
                          <tr
                            key={themeDef.id}
                            data-ui-preview={themeDef.id}
                            onClick={e => handleSelectUiTheme(themeDef.id, e)}
                            className={`border-b last:border-b-0 cursor-pointer transition-colors ${
                              isCutePink
                                ? 'border-[#F0C6D6]/70 dark:border-[#7F4D66]/40 hover:bg-[#FCE5ED]/75 dark:hover:bg-[#3A2335]/70'
                                : isWaterColorBlue
                                  ? 'border-[#CFE5FA]/80 dark:border-[#3D6CA8]/40 hover:bg-[#EBF5FE]/85 dark:hover:bg-[#1E3B63]/60'
                                  : isWindowPixels
                                    ? 'border-[#3A2C26]/15 dark:border-[#7E7CE0]/30 hover:bg-[#FAF3E3] dark:hover:bg-[#343866]'
                                    : 'border-[#1C1C1C]/15 dark:border-[#CBD5E1]/15 hover:bg-[#F0F9FF] dark:hover:bg-[#334155]/60'
                            }`}
                          >
                            <td className="py-3 px-4">
                              <div className="flex items-center gap-3">
                                <div className="flex -space-x-1.5 shrink-0">
                                  {themeDef.swatches.slice(0, 3).map(swatch => (
                                    <span
                                      key={swatch.label}
                                      style={{ backgroundColor: swatch.hex }}
                                      className={`w-5 h-5 rounded-full border-2 shadow-xs ${
                                        isCutePink
                                          ? 'border-[#FFFDFE] dark:border-[#281825]'
                                          : isWaterColorBlue
                                            ? 'border-[#FCFEFF] dark:border-[#182C48]'
                                            : isWindowPixels
                                              ? 'border-[#3A2C26] dark:border-[#9694F0]'
                                              : 'border-[#1C1C1C] dark:border-[#CBD5E1]'
                                      }`}
                                    />
                                  ))}
                                </div>
                                <div className="min-w-0">
                                  <div className={`ui-sheet-font font-bold text-sm sm:text-base truncate ${primaryTextClass}`}>
                                    {themeDef.name}
                                  </div>
                                  <div className={`text-xs font-bold truncate ${subtitleTextClass}`}>
                                    {themeDef.subtitle}
                                  </div>
                                </div>
                              </div>
                            </td>
                            <td className={`py-3 px-4 text-xs font-medium hidden sm:table-cell max-w-xs ${mutedTextClass}`}>
                              <span className="line-clamp-2">{themeDef.description}</span>
                            </td>
                            <td className="py-3 px-4 hidden md:table-cell whitespace-nowrap">
                              <div className="flex items-center gap-1.5">
                                {themeDef.swatches.map(swatch => (
                                  <span
                                    key={swatch.label}
                                    title={swatch.label}
                                    style={{ backgroundColor: swatch.hex }}
                                    className={`w-5 h-5 rounded-md border shadow-xs ${
                                      isCutePink
                                        ? 'border-[#E4B6C9] dark:border-[#9E637F]'
                                        : isWaterColorBlue
                                          ? 'border-[#7EB6ED] dark:border-[#4B86C8]'
                                          : isWindowPixels
                                            ? 'border-[#3A2C26] dark:border-[#9694F0]'
                                            : 'border-[#1C1C1C]/40 dark:border-[#CBD5E1]/40'
                                    }`}
                                  />
                                ))}
                              </div>
                            </td>
                            <td className="py-3 px-4 text-right whitespace-nowrap">
                              <span
                                className={`inline-flex items-center gap-1.5 px-4 py-1.5 ui-sheet-font font-extrabold text-xs ${
                                  isSelected ? 'ui-sprite-btn-gold' : 'ui-sprite-btn-wood'
                                }`}
                              >
                                {isSelected && <Check className="w-3.5 h-3.5" />}
                                <span>{isSelected ? 'ACTIVE' : 'APPLY'}</span>
                              </span>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            <div className="ui-sprite-card px-4 py-3 flex flex-wrap items-center justify-between gap-2">
              <div
                className={`inline-flex items-center gap-2 text-xs font-bold ${
                  isCutePink
                    ? 'text-[#7A5B69] dark:text-[#DFC2D0]'
                    : isWaterColorBlue
                      ? 'text-[#4A668A] dark:text-[#B4CBE8]'
                      : isWindowPixels
                        ? 'text-[#6A5248] dark:text-[#C4C2F8]'
                        : 'text-[#475569] dark:text-[#94A3B8]'
                }`}
              >
                <Sparkles
                  className={`w-4 h-4 shrink-0 ${
                    isCutePink
                      ? 'text-[#F27D9D]'
                      : isWaterColorBlue
                        ? 'text-[#4994E5] dark:text-[#7ABAF2]'
                        : isWindowPixels
                          ? 'text-[#F69B24] dark:text-[#F5C758]'
                          : 'text-[#FF6B35]'
                  }`}
                />
                <span>
                  Applies exclusively to the Game Launcher — only the active theme&apos;s artwork and wallpapers are loaded.
                </span>
              </div>
              <span
                className={`text-xs font-extrabold ${
                  isCutePink
                    ? 'text-[#D65079] dark:text-[#F9A8D4]'
                    : isWaterColorBlue
                      ? 'text-[#2D66B5] dark:text-[#9CD1FA]'
                      : isWindowPixels
                        ? 'text-[#0E8FA3] dark:text-[#F5C758]'
                        : 'text-[#0284C7] dark:text-[#38BDF8]'
                }`}
              >
                {activeThemeDef.name} Active
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
