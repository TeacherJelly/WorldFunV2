export type GameMode = 'sentence' | 'spelling';

export type GradeLevel = 1 | 2 | 3 | 4 | 5 | 6;

export type SemesterNumber = 1 | 2;

export type UnitNumber = 1 | 2 | 3 | 4;

export interface VocabFolder {
  id: string;
  name: string;
  description: string;
  createdAt: string;
  updatedAt: string;
  isStarter?: boolean;
}

export interface GameItem {
  id: string;
  folderId: string;
  text: string;
  mode: GameMode;
  category: string;
  imageUrl?: string;
  imageName?: string;
  hint?: string;
  isCustom?: boolean;
  // Legacy optional fields kept solely for backward compatibility with older backups
  grade?: GradeLevel;
  semester?: SemesterNumber;
  unit?: UnitNumber;
}

export interface DotNode {
  id: string;
  text: string;
  targetIndex: number;
  x: number; // Percentage (10 - 90)
  y: number; // Percentage (15 - 85)
  colorIndex: number;
}

export type PlayerMode = 'single' | 'two';

export type InteractionMode = 'move_tap' | 'swap_line';

export type TwoPlayerVocabMode = 'same' | 'random';

export interface TwoPlayerConfig {
  vocabMode: TwoPlayerVocabMode;
  targetScore: number;
}

export interface ModeConfig {
  grade?: GradeLevel;
  semester?: SemesterNumber;
  unit?: UnitNumber;
  targetWordCount?: number;
  showNumberHints: boolean;
}

export type GitHubSyncConfig = {
  repo: string;
  branch: string;
  filePath: string;
  autoLoadOnStart: boolean;
  autoSaveOnline: boolean;
};

export type ThemeMode = 'light' | 'dark';

export type UiThemeId = 'simple_to' | 'cute_pink' | 'water_color_blue' | 'window_pixels';

export interface LauncherAudioConfig {
  musicEnabled: boolean;
  musicVolume: number; // 0 to 1
  sfxEnabled: boolean;
  sfxVolume: number; // 0 to 1
  soundEventsEnabled: boolean;
  soundEventsVolume: number; // 0 to 1
}

export interface GameSettings {
  gameMode: GameMode;
  playerMode: PlayerMode;
  interactionMode: InteractionMode;
  selectedFolderId: string;
  showNumberHints: boolean;
  theme: ThemeMode; // Game Launcher & Global Config Light/Dark theme
  connectDotsTheme: ThemeMode; // Connect The Dots isolated Light/Dark theme
  uiTheme: UiThemeId;
  launcherAudio: LauncherAudioConfig; // Game Launcher isolated audio settings
  twoPlayerConfig: TwoPlayerConfig;
  sentenceConfig: ModeConfig;
  wordsConfig: ModeConfig;
  musicEnabled: boolean;
  musicTrackId: number;
  musicVolume: number; // 0 to 1
  sfxEnabled: boolean;
  sfxVolume: number; // 0 to 1
  soundEventsVolume: number; // 0 to 1
  voiceEnabled: boolean;
  voiceName: string; // Preferred SpeechSynthesisVoice name or 'auto'
  voicePitch: number; // 0.7 to 1.5
  voiceRate: number; // 0.6 to 1.2
  githubSync: GitHubSyncConfig;
}

export interface IllustrationPreset {
  id: string;
  label: string;
  category: string;
  keywords: string[];
  imageUrl: string;
}

export type SongSectionName =
  | 'Intro'
  | '1st Stanza'
  | 'Refrain'
  | 'Chorus'
  | '2nd Stanza'
  | 'Bridge'
  | '2nd Chorus'
  | 'Outro';

export interface MusicSectionTiming {
  name: SongSectionName;
  startSec: number;
  endSec: number;
}

export interface MusicTrack {
  id: number;
  name: string;
  mood: string;
  tempo: number; // BPM
  instrument: string;
  durationSeconds: number;
  audioUrl: string;
  sections: SongSectionName[];
  sectionTimeline: MusicSectionTiming[];
}

export type CustomGameSourceType = 'html_offline' | 'vite_react_offline' | 'online_url';

export type CustomGameAvailability = 'offline' | 'online' | 'hybrid';

export interface UploadedGameFile {
  path: string;
  /** UTF-8 text when encoding === 'utf8', base64 string when encoding === 'base64' */
  content: string;
  encoding: 'utf8' | 'base64';
  mimeType: string;
  size: number;
}

export interface CustomGameMeta {
  id: string;
  title: string;
  subtitle: string;
  category: string;
  playersLabel: string;
  description: string;
  sourceType: CustomGameSourceType;
  availability: CustomGameAvailability;
  /** Validated https:// or http:// URL when sourceType === 'online_url' */
  onlineUrl?: string;
  /** Optional safe cover image (compressed data:image/jpeg|webp|png;base64,... or empty for generated artwork) */
  coverImage?: string;
  /** Accent palette key when no custom cover image is uploaded */
  coverAccent?: 'coral' | 'ocean' | 'emerald' | 'amber' | 'violet' | 'rose';
  /** Number of source files packaged into this bundle */
  fileCount: number;
  /** Byte size of the compiled standalone HTML bundle (0 for online_url) */
  bundleSizeBytes: number;
  /** External npm/CDN specifiers if any were left external */
  externalDependencies?: string[];
  /** Non-fatal build notices from compiler */
  buildWarnings?: string[];
  /** Optional compiler engine tag ('esbuild-server' | 'static-packager' | 'browser-sucrase' | 'url') */
  compilerEngine?: 'esbuild-server' | 'static-packager' | 'browser-sucrase' | 'url';
  /** Allow relaxed sandbox compatibility mode for online games that require cookies/storage */
  relaxedOnlineSandbox?: boolean;
  /** Whether synced copy exists on backend server */
  syncedToServer?: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CustomGameRecord extends CustomGameMeta {
  /** Self-contained executable HTML document for offline HTML and compiled React/Vite games */
  bundleHtml?: string;
}

export interface CustomGameSavedSetup {
  gameId: string;
  gameTitle?: string;
  updatedAt: string;
  relaxedOnlineSandbox?: boolean;
  storage: Record<string, string>;
}
