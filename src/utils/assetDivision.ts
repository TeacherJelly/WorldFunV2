import { ThemeMode, UiThemeId } from '../types';
import { UiSpriteSet, SIMPLE_TO_SPRITES } from './uiSprites';
import {
  CUTE_PINK_SPRITES,
  CUTE_PINK_LAUNCHER_WALLPAPERS,
} from './cutePinkSprites';
import {
  WATER_COLOR_BLUE_SPRITES,
  WATER_COLOR_BLUE_LAUNCHER_WALLPAPERS,
} from './waterColorBlueSprites';
import {
  WINDOW_PIXELS_SPRITES,
  WINDOW_PIXELS_LAUNCHER_WALLPAPERS,
} from './windowPixelsSprites';
import LAUNCHER_WALLPAPER_LIGHT from '../assets/images/launcher_wallpaper_light_1796105241710.jpg';
import LAUNCHER_WALLPAPER_DARK from '../assets/images/launcher_wallpaper_dark_1796105241757.jpg';
import LAUNCHER_CARD_WORD_PUZZLE from '../assets/images/launcher_card_word_puzzle_1796105242033.jpg';
import LAUNCHER_TITLE_WORD_FUN from '../assets/images/word_fun_portal_title_ref.png';

/**
 * Strict Application Asset Division
 *
 * Rule 1 (Scope Division):
 *   - 'launcher' assets are used exclusively by the Game Launcher shell, Lock Screen,
 *     Launcher Backdrop, Launcher Audio, and Game Launch Transition.
 *   - 'game:connect_dots' assets live exclusively inside src/utils/gameAssets.ts and
 *     the lazy-loaded ConnectDotsGame runtime.
 *   - No scope may import or render assets belonging to another scope.
 *
 * Rule 2 (Active Theme Isolation):
 *   - Within any theme registry (UI Theme or Light/Dark Brightness Theme), only the
 *     currently active theme's asset entry may be resolved, mounted, or preloaded.
 *   - Inactive theme assets must never be rendered in hidden DOM layers or pre-baked
 *     in the background while another theme is active.
 */
export type AssetScope =
  | 'launcher'
  | 'game:connect_dots';

export const LAUNCHER_EXCLUSIVE_ASSETS = {
  scope: 'launcher' as const,
  brandTitleLogo: LAUNCHER_TITLE_WORD_FUN,
  gameCoverCards: {
    connect_dots: LAUNCHER_CARD_WORD_PUZZLE,
  },
} as const;

const LAUNCHER_WALLPAPER_BY_UI_THEME: Record<UiThemeId, Record<ThemeMode, string>> = {
  simple_to: {
    light: LAUNCHER_WALLPAPER_LIGHT,
    dark: LAUNCHER_WALLPAPER_DARK,
  },
  cute_pink: CUTE_PINK_LAUNCHER_WALLPAPERS,
  water_color_blue: WATER_COLOR_BLUE_LAUNCHER_WALLPAPERS,
  window_pixels: WINDOW_PIXELS_LAUNCHER_WALLPAPERS,
};

const UI_THEME_SPRITE_REGISTRY: Record<UiThemeId, UiSpriteSet> = {
  simple_to: SIMPLE_TO_SPRITES,
  cute_pink: CUTE_PINK_SPRITES,
  water_color_blue: WATER_COLOR_BLUE_SPRITES,
  window_pixels: WINDOW_PIXELS_SPRITES,
};

/**
 * Resolves ONLY the currently active theme asset from a theme-keyed map.
 * Inactive theme assets are never returned or exposed.
 */
export function resolveActiveThemeAsset<K extends string, T>(
  activeKey: K,
  registry: Record<K, T>
): T {
  if (!Object.prototype.hasOwnProperty.call(registry, activeKey)) {
    throw new Error(`Theme asset division violation: "${String(activeKey)}" is not a registered active theme.`);
  }
  return registry[activeKey];
}

/**
 * Resolves ONLY the active UI theme's sprite bundle.
 */
export function getActiveUiThemeSprites(activeUiTheme: UiThemeId): UiSpriteSet {
  return resolveActiveThemeAsset(activeUiTheme, UI_THEME_SPRITE_REGISTRY);
}

/**
 * Resolves ONLY the active UI Theme + Light/Dark wallpaper for the Game Launcher scope.
 */
export function getActiveLauncherWallpaper(
  activeTheme: ThemeMode,
  activeUiTheme: UiThemeId = 'simple_to'
): string {
  const byBrightness = resolveActiveThemeAsset(activeUiTheme, LAUNCHER_WALLPAPER_BY_UI_THEME);
  return resolveActiveThemeAsset(activeTheme, byBrightness);
}
