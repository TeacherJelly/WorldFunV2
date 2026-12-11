import { UiThemeId } from '../types';
import { CUTE_PINK_SPRITES } from './cutePinkSprites';
import { WATER_COLOR_BLUE_SPRITES } from './waterColorBlueSprites';
import { WINDOW_PIXELS_SPRITES } from './windowPixelsSprites';

import simpleArrowLeft from '../assets/ui/simple_to/arrow_simple_left.png';
import simpleArrowRight from '../assets/ui/simple_to/arrow_simple_right.png';
import simpleBtnBlue from '../assets/ui/simple_to/btn_simple_blue.png';
import simpleBtnCloseX from '../assets/ui/simple_to/btn_simple_close_x.png';
import simpleBtnOrange from '../assets/ui/simple_to/btn_simple_orange.png';
import simpleBtnYellow from '../assets/ui/simple_to/btn_simple_yellow.png';
import simpleCardBlank from '../assets/ui/simple_to/card_simple_blank.png';
import simpleCardRibbon from '../assets/ui/simple_to/card_simple_ribbon.png';
import simpleHeaderPlaque from '../assets/ui/simple_to/header_simple_plaque.png';
import simpleIconBadge from '../assets/ui/simple_to/icon_simple_badge.png';
import simpleIconBag from '../assets/ui/simple_to/icon_simple_bag.png';
import simpleIconBook from '../assets/ui/simple_to/icon_simple_book.png';
import simpleIconCoin from '../assets/ui/simple_to/icon_simple_coin.png';
import simpleIconHeart from '../assets/ui/simple_to/icon_simple_heart.png';
import simpleIconLock from '../assets/ui/simple_to/icon_simple_lock.png';
import simplePanelFrame from '../assets/ui/simple_to/panel_simple_frame.png';
import simpleRibbonBanner from '../assets/ui/simple_to/ribbon_simple_banner.png';
import simpleSearchBar from '../assets/ui/simple_to/search_simple_bar.png';
import simpleStars5 from '../assets/ui/simple_to/stars_simple_5.png';

export const SIMPLE_TO_SPRITES = {
  arrowGoldLeft: simpleArrowLeft,
  arrowGoldRight: simpleArrowRight,
  arrowWoodRight: simpleArrowRight,
  barDualGems: simpleHeaderPlaque,
  barGoldEmpty: simpleBtnYellow,
  barSearchGold: simpleSearchBar,
  btnCloseX: simpleBtnCloseX,
  btnGoldBlank: simpleBtnYellow,
  btnWoodBlank: simpleBtnBlue,
  cardBlank: simpleCardBlank,
  cardBlankRibbon: simpleCardRibbon,
  headerWoodPlaque: simpleHeaderPlaque,
  iconChest: simpleIconBag,
  iconCoinHud: simpleIconCoin,
  iconGem: simpleIconLock,
  iconHeart: simpleIconHeart,
  iconSpellbook: simpleIconBook,
  iconStarLaurel: simpleIconBadge,
  panelWoodFrame: simplePanelFrame,
  pillCloseBar: simpleBtnCloseX,
  pillStars5: simpleStars5,
  ribbonRedWide: simpleRibbonBanner,
  searchBar: simpleSearchBar,
  switchBlank: simpleBtnOrange,
} as const;

export const UI_SPRITES = SIMPLE_TO_SPRITES;

export type UiSpriteSet = {
  [K in keyof typeof SIMPLE_TO_SPRITES]: string;
};

export const UI_SPRITE_SETS: Record<UiThemeId, UiSpriteSet> = {
  simple_to: SIMPLE_TO_SPRITES,
  cute_pink: CUTE_PINK_SPRITES,
  water_color_blue: WATER_COLOR_BLUE_SPRITES,
  window_pixels: WINDOW_PIXELS_SPRITES,
};

export function getUiSprites(uiTheme: UiThemeId): UiSpriteSet {
  if (!Object.prototype.hasOwnProperty.call(UI_SPRITE_SETS, uiTheme)) {
    throw new Error(`Theme asset division violation: "${String(uiTheme)}" is not an active UI theme.`);
  }
  return UI_SPRITE_SETS[uiTheme];
}
