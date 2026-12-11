import React, { useEffect, useState } from 'react';
import {
  Check,
  Disc3,
  Music,
  Play,
  Settings as SettingsIcon,
  Sparkles,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { GameSettings } from '../types';
import {
  MUSIC_TRACKS,
  formatDurationSeconds,
  sound,
} from '../utils/audio';
import { FullscreenButton } from './FullscreenButton';

interface ConnectDotsSettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  settings: GameSettings;
  onUpdateSettings: (newSettings: GameSettings) => void;
}

export const ConnectDotsSettingsModal: React.FC<ConnectDotsSettingsModalProps> = ({
  isOpen,
  onClose,
  settings,
  onUpdateSettings,
}) => {
  const [playbackInfo, setPlaybackInfo] = useState(() => sound.getMusicPlaybackInfo());

  useEffect(() => {
    if (!isOpen) return;
    setPlaybackInfo(sound.getMusicPlaybackInfo());
    const id = window.setInterval(() => {
      setPlaybackInfo(sound.getMusicPlaybackInfo());
    }, 350);
    return () => window.clearInterval(id);
  }, [isOpen, settings.musicEnabled, settings.musicTrackId, settings.musicVolume]);

  if (!isOpen) return null;

  const musicPct = Math.round(Math.max(0, Math.min(1, settings.musicVolume)) * 100);
  const sfxPct = Math.round(Math.max(0, Math.min(1, settings.sfxVolume)) * 100);
  const eventsPct = Math.round(Math.max(0, Math.min(1, settings.soundEventsVolume)) * 100);

  const handleToggleMusic = () => {
    sound.unlock();
    const next = !settings.musicEnabled;
    sound.playClick();
    onUpdateSettings({
      ...settings,
      musicEnabled: next,
    });
  };

  const handleMusicVolumeChange = (pct: number) => {
    sound.unlock();
    const vol = Math.max(0, Math.min(1, pct / 100));
    onUpdateSettings({
      ...settings,
      musicVolume: vol,
    });
  };

  const handleSelectTrack = (trackId: number) => {
    sound.unlock();
    sound.playClick();
    onUpdateSettings({
      ...settings,
      musicTrackId: trackId,
      musicEnabled: true,
    });
  };

  const handleToggleSfx = () => {
    sound.unlock();
    const next = !settings.sfxEnabled;
    if (next) {
      sound.sfxEnabled = true;
      sound.playClick();
    }
    onUpdateSettings({
      ...settings,
      sfxEnabled: next,
    });
  };

  const handleSfxVolumeChange = (pct: number) => {
    sound.unlock();
    const vol = Math.max(0, Math.min(1, pct / 100));
    sound.sfxVolume = vol;
    onUpdateSettings({
      ...settings,
      sfxVolume: vol,
    });
  };

  const handleSoundEventsVolumeChange = (pct: number) => {
    sound.unlock();
    const vol = Math.max(0, Math.min(1, pct / 100));
    sound.soundEventsVolume = vol;
    onUpdateSettings({
      ...settings,
      soundEventsVolume: vol,
    });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex flex-col items-center p-3 sm:p-4 bg-slate-900/50 dark:bg-slate-950/75 backdrop-blur-[3px] overflow-y-auto touch-auto"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="connect-dots-settings-title"
    >
      <div
        className="relative bg-white dark:bg-slate-900 rounded-[2rem] max-w-xl w-full shadow-2xl border-4 border-sky-200 dark:border-cyan-400/55 overflow-hidden animate-pop-in my-auto shrink-0"
        onClick={e => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-5 sm:px-6 py-4 bg-gradient-to-r from-sky-50 via-cyan-50/70 to-indigo-50 dark:from-slate-900 dark:via-sky-950/55 dark:to-indigo-950/55 border-b border-sky-100 dark:border-cyan-500/30 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-sky-500 to-indigo-500 text-white shadow-md flex items-center justify-center shrink-0">
              <SettingsIcon className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h2
                id="connect-dots-settings-title"
                className="font-display font-bold text-xl sm:text-2xl text-slate-900 dark:text-slate-50 leading-tight"
              >
                Settings
              </h2>
              <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 truncate">
                Music, Sound FX &amp; Sound Events
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <FullscreenButton variant="modalCorner" />
            <button
              type="button"
              onClick={() => {
                sound.playClick();
                onClose();
              }}
              aria-label="Close Settings"
              className="p-2 rounded-full bg-white dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-200 border border-slate-200 dark:border-slate-700 transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="p-5 sm:p-6 space-y-5 max-h-[75dvh] overflow-y-auto">
          {/* Music Controls */}
          <section className="rounded-2xl p-4 sm:p-5 bg-violet-50/75 dark:bg-violet-950/25 border-2 border-violet-200/80 dark:border-violet-500/35 space-y-4">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-9 h-9 rounded-xl bg-violet-500 text-white flex items-center justify-center shadow-xs shrink-0">
                  <Music className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <h3 className="font-display font-bold text-base sm:text-lg text-slate-900 dark:text-slate-50">
                    Background Music
                  </h3>
                  <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                    {settings.musicEnabled ? 'Music is On' : 'Music is Off'}
                  </p>
                </div>
              </div>

              <button
                type="button"
                role="switch"
                aria-checked={settings.musicEnabled}
                aria-label="Music On or Off"
                onClick={handleToggleMusic}
                className={`px-4 py-2 rounded-xl font-extrabold text-xs sm:text-sm border-b-[3px] transition-all cursor-pointer shrink-0 ${
                  settings.musicEnabled
                    ? 'bg-violet-500 hover:bg-violet-600 text-white border-violet-700 shadow-sm'
                    : 'bg-white dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 border-slate-300 dark:border-slate-700'
                }`}
              >
                {settings.musicEnabled ? 'ON' : 'OFF'}
              </button>
            </div>

            {/* Music Volume */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs sm:text-sm font-bold text-slate-700 dark:text-slate-200">
                <label htmlFor="ctd-music-volume">Music Volume</label>
                <span className="tabular-nums text-violet-700 dark:text-violet-300 font-extrabold">
                  {musicPct}%
                </span>
              </div>
              <input
                id="ctd-music-volume"
                type="range"
                min={0}
                max={100}
                step={1}
                value={musicPct}
                onChange={e => handleMusicVolumeChange(Number(e.target.value))}
                className="w-full h-2.5 rounded-lg appearance-none cursor-pointer bg-violet-200 dark:bg-slate-700 accent-violet-600 dark:accent-violet-400"
              />
            </div>

            {/* Music Playlist */}
            <div className="space-y-2 pt-1">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs sm:text-sm font-bold text-slate-700 dark:text-slate-200 flex items-center gap-1.5">
                  <Disc3
                    className={`w-4 h-4 text-violet-600 dark:text-violet-400 ${
                      settings.musicEnabled && playbackInfo.isPlaying ? 'animate-spin' : ''
                    }`}
                  />
                  Music Playlist
                </span>
                {settings.musicEnabled && playbackInfo.currentSection && (
                  <span className="text-[11px] font-bold text-violet-700 dark:text-violet-300 bg-white/90 dark:bg-slate-800/90 px-2.5 py-0.5 rounded-lg border border-violet-200 dark:border-violet-500/40">
                    {playbackInfo.currentSection} · {formatDurationSeconds(playbackInfo.elapsedSec)}
                  </span>
                )}
              </div>

              <div className="grid grid-cols-1 gap-2">
                {MUSIC_TRACKS.map(track => {
                  const isSelected = settings.musicTrackId === track.id;
                  const isTrackPlaying =
                    isSelected && settings.musicEnabled && playbackInfo.isPlaying;
                  const progressPct =
                    isTrackPlaying && playbackInfo.durationSec > 0
                      ? Math.min(100, (playbackInfo.elapsedSec / playbackInfo.durationSec) * 100)
                      : 0;

                  return (
                    <button
                      key={track.id}
                      type="button"
                      onClick={() => handleSelectTrack(track.id)}
                      className={`w-full text-left rounded-xl p-3 border-2 transition-all cursor-pointer ${
                        isSelected
                          ? 'bg-white dark:bg-slate-800/95 border-violet-400 dark:border-violet-400 shadow-sm'
                          : 'bg-white/60 dark:bg-slate-900/60 hover:bg-white dark:hover:bg-slate-800 border-violet-100 dark:border-slate-700'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <span className="font-bold text-sm text-slate-900 dark:text-slate-50 truncate">
                              {track.id}. {track.name}
                            </span>
                            {isTrackPlaying && (
                              <span className="inline-flex items-center gap-1 text-[10px] font-extrabold uppercase tracking-wide text-violet-700 dark:text-violet-300 bg-violet-100 dark:bg-violet-500/20 px-2 py-0.5 rounded-md">
                                <Play className="w-2.5 h-2.5 fill-current" />
                                Playing
                              </span>
                            )}
                          </div>
                          <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 truncate mt-0.5">
                            {track.mood} · {track.tempo} BPM · {formatDurationSeconds(track.durationSeconds)}
                          </p>
                        </div>

                        <div
                          className={`w-6 h-6 rounded-lg flex items-center justify-center shrink-0 ${
                            isSelected
                              ? 'bg-violet-500 text-white'
                              : 'bg-slate-100 dark:bg-slate-700 text-transparent'
                          }`}
                        >
                          <Check className="w-3.5 h-3.5" />
                        </div>
                      </div>

                      {isTrackPlaying && (
                        <div className="mt-2 h-1.5 w-full rounded-full bg-violet-100 dark:bg-slate-700 overflow-hidden">
                          <div
                            className="h-full bg-gradient-to-r from-violet-500 to-fuchsia-500 transition-all duration-300"
                            style={{ width: `${progressPct}%` }}
                          />
                        </div>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          </section>

          {/* Sound FX Controls */}
          <section className="rounded-2xl p-4 sm:p-5 bg-emerald-50/75 dark:bg-emerald-950/25 border-2 border-emerald-200/80 dark:border-emerald-500/35 space-y-4">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5 min-w-0">
                <div
                  className={`w-9 h-9 rounded-xl flex items-center justify-center shadow-xs shrink-0 ${
                    settings.sfxEnabled
                      ? 'bg-emerald-500 text-white'
                      : 'bg-slate-200 dark:bg-slate-700 text-slate-500 dark:text-slate-300'
                  }`}
                >
                  {settings.sfxEnabled ? (
                    <Volume2 className="w-4 h-4" />
                  ) : (
                    <VolumeX className="w-4 h-4" />
                  )}
                </div>
                <div className="min-w-0">
                  <h3 className="font-display font-bold text-base sm:text-lg text-slate-900 dark:text-slate-50">
                    Sound FX
                  </h3>
                  <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                    Dot connections, taps &amp; tile interactions
                  </p>
                </div>
              </div>

              <button
                type="button"
                role="switch"
                aria-checked={settings.sfxEnabled}
                aria-label="Sound FX On or Off"
                onClick={handleToggleSfx}
                className={`px-4 py-2 rounded-xl font-extrabold text-xs sm:text-sm border-b-[3px] transition-all cursor-pointer shrink-0 ${
                  settings.sfxEnabled
                    ? 'bg-emerald-500 hover:bg-emerald-600 text-white border-emerald-700 shadow-sm'
                    : 'bg-white dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 border-slate-300 dark:border-slate-700'
                }`}
              >
                {settings.sfxEnabled ? 'ON' : 'OFF'}
              </button>
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between gap-2 text-xs sm:text-sm font-bold text-slate-700 dark:text-slate-200">
                <label htmlFor="ctd-sfx-volume">Sound FX Volume</label>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={!settings.sfxEnabled}
                    onClick={() => {
                      sound.unlock();
                      sound.sfxEnabled = settings.sfxEnabled;
                      sound.sfxVolume = settings.sfxVolume;
                      sound.playConnect(3);
                    }}
                    className="px-2.5 py-0.5 rounded-lg text-[11px] font-extrabold bg-white dark:bg-slate-800 hover:bg-emerald-100 dark:hover:bg-slate-700 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-500/40 disabled:opacity-40 cursor-pointer transition-colors"
                  >
                    Test
                  </button>
                  <span className="tabular-nums text-emerald-700 dark:text-emerald-300 font-extrabold min-w-[3ch] text-right">
                    {sfxPct}%
                  </span>
                </div>
              </div>
              <input
                id="ctd-sfx-volume"
                type="range"
                min={0}
                max={100}
                step={1}
                value={sfxPct}
                disabled={!settings.sfxEnabled}
                onChange={e => handleSfxVolumeChange(Number(e.target.value))}
                className="w-full h-2.5 rounded-lg appearance-none cursor-pointer bg-emerald-200 dark:bg-slate-700 accent-emerald-600 dark:accent-emerald-400 disabled:opacity-50"
              />
            </div>
          </section>

          {/* Sound Events Volume */}
          <section className="rounded-2xl p-4 sm:p-5 bg-amber-50/75 dark:bg-amber-950/20 border-2 border-amber-200/80 dark:border-amber-500/35 space-y-3">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-9 h-9 rounded-xl bg-amber-500 text-white flex items-center justify-center shadow-xs shrink-0">
                  <Sparkles className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <h3 className="font-display font-bold text-base sm:text-lg text-slate-900 dark:text-slate-50">
                    Sound Events
                  </h3>
                  <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                    Victory fanfares, win chimes &amp; theme transitions
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => {
                  sound.unlock();
                  sound.soundEventsVolume = settings.soundEventsVolume;
                  sound.playRewardChime();
                }}
                className="px-3 py-1.5 rounded-xl text-xs font-extrabold bg-white dark:bg-slate-800 hover:bg-amber-100 dark:hover:bg-slate-700 text-amber-700 dark:text-amber-300 border border-amber-200 dark:border-amber-500/40 cursor-pointer transition-colors shrink-0"
              >
                Test Event
              </button>
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs sm:text-sm font-bold text-slate-700 dark:text-slate-200">
                <label htmlFor="ctd-sound-events-volume">Sound Events Volume</label>
                <span className="tabular-nums text-amber-700 dark:text-amber-300 font-extrabold">
                  {eventsPct}%
                </span>
              </div>
              <input
                id="ctd-sound-events-volume"
                type="range"
                min={0}
                max={100}
                step={1}
                value={eventsPct}
                onChange={e => handleSoundEventsVolumeChange(Number(e.target.value))}
                className="w-full h-2.5 rounded-lg appearance-none cursor-pointer bg-amber-200 dark:bg-slate-700 accent-amber-500 dark:accent-amber-400"
              />
            </div>
          </section>
        </div>

        {/* Footer */}
        <div className="px-5 sm:px-6 py-4 bg-slate-50/90 dark:bg-slate-900/95 border-t border-slate-200/80 dark:border-slate-800 flex justify-end">
          <button
            type="button"
            onClick={() => {
              sound.playClick();
              onClose();
            }}
            className="w-full sm:w-auto px-7 py-2.5 rounded-2xl bg-gradient-to-r from-sky-500 to-blue-600 hover:from-sky-400 hover:to-blue-500 text-white font-display font-bold text-base shadow-md border-b-4 border-blue-800 hover:-translate-y-0.5 active:translate-y-0.5 transition-all cursor-pointer"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
};
