import React from 'react';
import {
  Music,
  Settings as SettingsIcon,
  Sparkles,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { GameSettings } from '../types';
import { getActiveUiThemeSprites } from '../utils/assetDivision';
import { launcherSound } from '../utils/launcherAudio';
import { FullscreenButton } from './FullscreenButton';

interface LauncherSettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  settings: GameSettings;
  onUpdateSettings: (newSettings: GameSettings) => void;
}

export const LauncherSettingsModal: React.FC<LauncherSettingsModalProps> = ({
  isOpen,
  onClose,
  settings,
  onUpdateSettings,
}) => {
  if (!isOpen) return null;

  const sprites = getActiveUiThemeSprites(settings.uiTheme);
  const isCutePink = settings.uiTheme === 'cute_pink';
  const isWaterColorBlue = settings.uiTheme === 'water_color_blue';
  const isWindowPixels = settings.uiTheme === 'window_pixels';

  const audio = settings.launcherAudio;
  const musicPct = Math.round(Math.max(0, Math.min(1, audio.musicVolume)) * 100);
  const sfxPct = Math.round(Math.max(0, Math.min(1, audio.sfxVolume)) * 100);
  const eventsPct = Math.round(Math.max(0, Math.min(1, audio.soundEventsVolume)) * 100);

  const patchLauncherAudio = (patch: Partial<GameSettings['launcherAudio']>) => {
    onUpdateSettings({
      ...settings,
      launcherAudio: {
        ...audio,
        ...patch,
      },
    });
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

  const accentTextClass = isCutePink
    ? 'text-[#D65079] dark:text-[#F9A8D4]'
    : isWaterColorBlue
      ? 'text-[#2D66B5] dark:text-[#9CD1FA]'
      : isWindowPixels
        ? 'text-[#0E8FA3] dark:text-[#F5C758]'
        : 'text-[#0284C7] dark:text-[#38BDF8]';

  const sliderAccentClass = isCutePink
    ? 'bg-[#FADBE6] dark:bg-[#4A2D44] accent-[#E86387] dark:accent-[#F472B6]'
    : isWaterColorBlue
      ? 'bg-[#DCEEFF] dark:bg-[#1E3B63] accent-[#3678C9] dark:accent-[#7ABAF2]'
      : isWindowPixels
        ? 'bg-[#E5DEC9] dark:bg-[#343866] accent-[#F69B24] dark:accent-[#F5C758]'
        : 'bg-sky-200 dark:bg-slate-700 accent-sky-600 dark:accent-cyan-400';

  const iconBadgeClass = (enabled: boolean) => {
    if (!enabled) {
      return isCutePink
        ? 'bg-[#FCE5ED] dark:bg-[#3A2335] text-[#9D7B8B] dark:text-[#C99DB4] border border-[#E4B6C9] dark:border-[#9E637F]/60'
        : isWaterColorBlue
          ? 'bg-[#EBF5FE] dark:bg-[#182C48] text-[#6B87A8] dark:text-[#8FB0D6] border border-[#A7CEF4] dark:border-[#4B86C8]/60'
          : isWindowPixels
            ? 'bg-[#EFE8D5] dark:bg-[#222444] text-[#8C7468] dark:text-[#9E9CE6] border-2 border-[#3A2C26] dark:border-[#9694F0]'
            : 'bg-slate-200 dark:bg-slate-700 text-slate-500 dark:text-slate-300 border-2 border-[#1C1C1C]/30';
    }
    return isCutePink
      ? 'bg-[#F27D9D] text-white border border-[#FFFDFE] shadow-xs'
      : isWaterColorBlue
        ? 'bg-[#4994E5] text-white border border-[#F8FCFF] shadow-xs'
        : isWindowPixels
          ? 'bg-[#10A7BD] text-white border-2 border-[#3A2C26] shadow-[2px_2px_0_#3A2C26]'
          : 'bg-[#FF6B35] text-white border-2 border-[#1C1C1C] shadow-[2px_2px_0_#1C1C1C]';
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="launcher-settings-modal-title"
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
        className="ui-sprite-wood-panel w-full max-w-2xl max-h-[92dvh] flex flex-col animate-dialog-panel my-auto shrink-0 px-4 pt-9 pb-7 sm:px-6 sm:pt-10 sm:pb-8"
      >
        {/* Header Ribbon overlapping Top Frame Rail */}
        <div className="absolute -top-6 left-1/2 -translate-x-1/2 z-30 inline-flex items-center justify-center min-w-[230px] sm:min-w-[290px] h-12 sm:h-[54px] px-10 pointer-events-none">
          <img
            src={sprites.ribbonRedWide}
            alt=""
            aria-hidden="true"
            draggable={false}
            referrerPolicy="no-referrer"
            className="ui-sprite-accent absolute inset-0 w-full h-full object-fill drop-shadow-[0_4px_8px_rgba(15,23,42,0.28)]"
          />
          <span
            id="launcher-settings-modal-title"
            className="relative z-10 inline-flex items-center gap-2 ui-sheet-font ui-sheet-text-light font-bold text-sm sm:text-base -translate-y-0.5 whitespace-nowrap"
          >
            <SettingsIcon className="w-4 h-4 text-white shrink-0" />
            <span>LAUNCHER SETTINGS</span>
          </span>
        </div>

        <div className="flex-1 min-h-0 flex flex-col overflow-hidden rounded-2xl">
          {/* Header Row */}
          <div className={`px-3 sm:px-4 pb-3 border-b border-dashed flex flex-wrap items-center justify-between gap-3 shrink-0 ${dividerClass}`}>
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
                <p className={`text-xs sm:text-sm ui-sheet-font font-bold truncate ${primaryTextClass}`}>
                  Game Launcher Sound &amp; Audio
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0 ml-auto">
              <FullscreenButton variant="portalHeader" uiTheme={settings.uiTheme} />

              <button
                type="button"
                onClick={() => {
                  launcherSound.playTap();
                  onClose();
                }}
                className={`w-10 h-10 sm:w-11 sm:h-11 ui-sprite-icon-btn cursor-pointer shrink-0 focus-visible:outline-none focus-visible:ring-2 rounded-full ${focusRingClass}`}
                aria-label="Close launcher settings"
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

          {/* Settings Body */}
          <div className="flex-1 min-h-0 overflow-y-auto mt-3 space-y-4 pr-1">
            {/* Background Music */}
            <section className="ui-sprite-card p-4 sm:p-5 space-y-3.5">
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${iconBadgeClass(audio.musicEnabled)}`}>
                    <Music className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
                    <h3 className={`ui-sheet-font font-bold text-base ${primaryTextClass}`}>
                      Background Music
                    </h3>
                    <p className={`text-xs font-semibold ${mutedTextClass}`}>
                      {audio.musicEnabled ? 'Launcher soundtrack is On' : 'Launcher soundtrack is Off'}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  role="switch"
                  aria-checked={audio.musicEnabled}
                  aria-label="Launcher Music On or Off"
                  onClick={() => {
                    launcherSound.unlock();
                    launcherSound.playTap();
                    patchLauncherAudio({ musicEnabled: !audio.musicEnabled });
                  }}
                  className={`px-4 py-2 rounded-xl ui-sheet-font font-extrabold text-xs cursor-pointer shrink-0 focus-visible:outline-none focus-visible:ring-2 ${focusRingClass} ${
                    audio.musicEnabled ? 'ui-sprite-btn-gold' : 'ui-sprite-btn-wood opacity-85'
                  }`}
                >
                  {audio.musicEnabled ? 'ON' : 'OFF'}
                </button>
              </div>

              <div className="space-y-1.5">
                <div className={`flex items-center justify-between text-xs sm:text-sm font-bold ${primaryTextClass}`}>
                  <label htmlFor="launcher-music-volume">BG Music Volume</label>
                  <span className={`tabular-nums font-extrabold ${accentTextClass}`}>
                    {musicPct}%
                  </span>
                </div>
                <input
                  id="launcher-music-volume"
                  type="range"
                  min={0}
                  max={100}
                  step={1}
                  value={musicPct}
                  disabled={!audio.musicEnabled}
                  onChange={e => {
                    launcherSound.unlock();
                    patchLauncherAudio({ musicVolume: Number(e.target.value) / 100 });
                  }}
                  className={`w-full h-2.5 rounded-lg appearance-none cursor-pointer disabled:opacity-45 ${sliderAccentClass}`}
                />
              </div>
            </section>

            {/* Sound FX */}
            <section className="ui-sprite-card p-4 sm:p-5 space-y-3.5">
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${iconBadgeClass(audio.sfxEnabled)}`}>
                    {audio.sfxEnabled ? (
                      <Volume2 className="w-5 h-5" />
                    ) : (
                      <VolumeX className="w-5 h-5" />
                    )}
                  </div>
                  <div className="min-w-0">
                    <h3 className={`ui-sheet-font font-bold text-base ${primaryTextClass}`}>
                      Sound FX
                    </h3>
                    <p className={`text-xs font-semibold ${mutedTextClass}`}>
                      Button taps, card hovers &amp; filter switches
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  role="switch"
                  aria-checked={audio.sfxEnabled}
                  aria-label="Launcher Sound FX On or Off"
                  onClick={() => {
                    const next = !audio.sfxEnabled;
                    if (next) {
                      launcherSound.sfxEnabled = true;
                      launcherSound.sfxVolume = audio.sfxVolume;
                      launcherSound.playTap();
                    }
                    patchLauncherAudio({ sfxEnabled: next });
                  }}
                  className={`px-4 py-2 rounded-xl ui-sheet-font font-extrabold text-xs cursor-pointer shrink-0 focus-visible:outline-none focus-visible:ring-2 ${focusRingClass} ${
                    audio.sfxEnabled ? 'ui-sprite-btn-gold' : 'ui-sprite-btn-wood opacity-85'
                  }`}
                >
                  {audio.sfxEnabled ? 'ON' : 'OFF'}
                </button>
              </div>

              <div className="space-y-1.5">
                <div className={`flex items-center justify-between gap-2 text-xs sm:text-sm font-bold ${primaryTextClass}`}>
                  <label htmlFor="launcher-sfx-volume">Sound FX Volume</label>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      disabled={!audio.sfxEnabled}
                      onClick={() => {
                        launcherSound.sfxEnabled = audio.sfxEnabled;
                        launcherSound.sfxVolume = audio.sfxVolume;
                        launcherSound.playFilterSwitch();
                      }}
                      className="px-2.5 py-0.5 rounded-lg text-[11px] font-extrabold ui-sprite-btn-wood disabled:opacity-40 cursor-pointer"
                    >
                      Test
                    </button>
                    <span className={`tabular-nums font-extrabold min-w-[3ch] text-right ${accentTextClass}`}>
                      {sfxPct}%
                    </span>
                  </div>
                </div>
                <input
                  id="launcher-sfx-volume"
                  type="range"
                  min={0}
                  max={100}
                  step={1}
                  value={sfxPct}
                  disabled={!audio.sfxEnabled}
                  onChange={e => {
                    const v = Number(e.target.value) / 100;
                    launcherSound.sfxVolume = v;
                    patchLauncherAudio({ sfxVolume: v });
                  }}
                  className={`w-full h-2.5 rounded-lg appearance-none cursor-pointer disabled:opacity-45 ${sliderAccentClass}`}
                />
              </div>
            </section>

            {/* Sound Events */}
            <section className="ui-sprite-card p-4 sm:p-5 space-y-3.5">
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${iconBadgeClass(audio.soundEventsEnabled)}`}>
                    <Sparkles className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
                    <h3 className={`ui-sheet-font font-bold text-base ${primaryTextClass}`}>
                      Sound Events
                    </h3>
                    <p className={`text-xs font-semibold ${mutedTextClass}`}>
                      Game launch fanfare, return chime &amp; theme shift sounds
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  role="switch"
                  aria-checked={audio.soundEventsEnabled}
                  aria-label="Launcher Sound Events On or Off"
                  onClick={() => {
                    const next = !audio.soundEventsEnabled;
                    if (next) {
                      launcherSound.soundEventsEnabled = true;
                      launcherSound.soundEventsVolume = audio.soundEventsVolume;
                      launcherSound.playThemeConfirm();
                    }
                    patchLauncherAudio({ soundEventsEnabled: next });
                  }}
                  className={`px-4 py-2 rounded-xl ui-sheet-font font-extrabold text-xs cursor-pointer shrink-0 focus-visible:outline-none focus-visible:ring-2 ${focusRingClass} ${
                    audio.soundEventsEnabled ? 'ui-sprite-btn-gold' : 'ui-sprite-btn-wood opacity-85'
                  }`}
                >
                  {audio.soundEventsEnabled ? 'ON' : 'OFF'}
                </button>
              </div>

              <div className="space-y-1.5">
                <div className={`flex items-center justify-between gap-2 text-xs sm:text-sm font-bold ${primaryTextClass}`}>
                  <label htmlFor="launcher-events-volume">Sound Events Volume</label>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      disabled={!audio.soundEventsEnabled}
                      onClick={() => {
                        launcherSound.soundEventsEnabled = audio.soundEventsEnabled;
                        launcherSound.soundEventsVolume = audio.soundEventsVolume;
                        launcherSound.playThemeConfirm();
                      }}
                      className="px-2.5 py-0.5 rounded-lg text-[11px] font-extrabold ui-sprite-btn-wood disabled:opacity-40 cursor-pointer"
                    >
                      Test
                    </button>
                    <span className={`tabular-nums font-extrabold min-w-[3ch] text-right ${accentTextClass}`}>
                      {eventsPct}%
                    </span>
                  </div>
                </div>
                <input
                  id="launcher-events-volume"
                  type="range"
                  min={0}
                  max={100}
                  step={1}
                  value={eventsPct}
                  disabled={!audio.soundEventsEnabled}
                  onChange={e => {
                    const v = Number(e.target.value) / 100;
                    launcherSound.soundEventsVolume = v;
                    patchLauncherAudio({ soundEventsVolume: v });
                  }}
                  className={`w-full h-2.5 rounded-lg appearance-none cursor-pointer disabled:opacity-45 ${sliderAccentClass}`}
                />
              </div>
            </section>

            {/* Footer Info + Done */}
            <div className="ui-sprite-card px-4 py-3 flex flex-wrap items-center justify-between gap-3">
              <span className={`text-xs font-semibold ${mutedTextClass}`}>
                Applies exclusively to the Game Launcher — games keep their own audio settings.
              </span>
              <button
                type="button"
                onClick={() => {
                  launcherSound.playTap();
                  onClose();
                }}
                className={`px-6 py-2 ui-sprite-btn-gold ui-sheet-font font-extrabold text-xs sm:text-sm cursor-pointer ml-auto focus-visible:outline-none focus-visible:ring-2 ${focusRingClass}`}
              >
                DONE
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
