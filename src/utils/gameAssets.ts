import { ThemeMode } from '../types';
import { resolveActiveThemeAsset } from './assetDivision';
import CONNECT_DOTS_WALLPAPER_LIGHT from '../assets/images/connect_dots_meadow_day_vivid_1795885666803.jpg';
import CONNECT_DOTS_WALLPAPER_DARK from '../assets/images/connect_dots_meadow_night_vivid_1795885667773.jpg';
import CONNECT_DOTS_MASCOT_DAY from '../assets/images/mascot_day_butterfly_net.png';
import CONNECT_DOTS_MASCOT_NIGHT from '../assets/images/mascot_night_wonder.png';
import CONNECT_DOTS_MASCOT_VICTORY_OK from '../assets/images/mascot_ok_audience.png';

/**
 * Connect The Dots Game-Only Asset Registry ('game:connect_dots' scope).
 * Kept strictly separated from launcher assets so exiting the game unloads
 * and isolates all game runtime assets cleanly from the Game Launcher.
 */
const CONNECT_DOTS_WALLPAPER_BY_THEME: Record<ThemeMode, string> = {
  light: CONNECT_DOTS_WALLPAPER_LIGHT,
  dark: CONNECT_DOTS_WALLPAPER_DARK,
};

const CONNECT_DOTS_MASCOT_BY_VARIANT: Record<'day' | 'night', string> = {
  day: CONNECT_DOTS_MASCOT_DAY,
  night: CONNECT_DOTS_MASCOT_NIGHT,
};

/**
 * Resolves ONLY the active Light/Dark wallpaper for the Connect The Dots game scope.
 */
export function getActiveGameWallpaper(activeTheme: ThemeMode): string {
  return resolveActiveThemeAsset(activeTheme, CONNECT_DOTS_WALLPAPER_BY_THEME);
}

/**
 * Resolves ONLY the active day/night mascot asset for the Connect The Dots game scope.
 */
export function getActiveGameMascotAsset(activeVariant: 'day' | 'night'): string {
  return resolveActiveThemeAsset(activeVariant, CONNECT_DOTS_MASCOT_BY_VARIANT);
}

/**
 * Resolves the Connect The Dots single-player victory mascot PNG (OK sign celebration).
 */
export function getGameVictoryMascotAsset(): string {
  return CONNECT_DOTS_MASCOT_VICTORY_OK;
}
