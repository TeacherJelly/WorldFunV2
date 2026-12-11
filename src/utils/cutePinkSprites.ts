import { ThemeMode } from '../types';
import type { UiSpriteSet } from './uiSprites';

function svgDataUri(svg: string): string {
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg.trim())}`;
}

const SPRITE_ICON_CHEST = svgDataUri(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">
  <rect x="8" y="24" width="48" height="32" rx="12" fill="#FCE5ED" stroke="#C86D8E" stroke-width="3.2"/>
  <path d="M8 28 C8 20, 14 16, 22 16 L42 16 C50 16, 56 20, 56 28 Z" fill="#F4A2BD" stroke="#C86D8E" stroke-width="3.2"/>
  <rect x="27" y="16" width="10" height="40" rx="4" fill="#F27D9D"/>
  <path d="M32 16 C25 8, 17 11, 20 17 C22 20, 29 18, 32 16 Z" fill="#FFDF9A" stroke="#C86D8E" stroke-width="2.4"/>
  <path d="M32 16 C39 8, 47 11, 44 17 C42 20, 35 18, 32 16 Z" fill="#FFDF9A" stroke="#C86D8E" stroke-width="2.4"/>
  <circle cx="32" cy="17" r="4" fill="#FFF2B8" stroke="#C86D8E" stroke-width="2.2"/>
  <path d="M16 36 C16 33, 19 32, 20.5 34.2 C22 32, 25 33, 25 36 C25 39, 20.5 42, 20.5 42 C20.5 42, 16 39, 16 36 Z" fill="#F27D9D"/>
</svg>
`);

const SPRITE_ICON_SPELLBOOK = svgDataUri(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">
  <rect x="11" y="10" width="42" height="44" rx="10" fill="#ECE4FA" stroke="#9F7AD6" stroke-width="3.2"/>
  <rect x="17" y="10" width="36" height="44" rx="10" fill="#FFFDFE" stroke="#C86D8E" stroke-width="3.2"/>
  <rect x="17" y="16" width="6" height="32" rx="3" fill="#F4A2BD"/>
  <rect x="28" y="21" width="18" height="4.5" rx="2.2" fill="#F27D9D"/>
  <rect x="28" y="29" width="15" height="3.5" rx="1.7" fill="#D5B8EC"/>
  <rect x="28" y="36" width="17" height="3.5" rx="1.7" fill="#BEE9D2"/>
  <path d="M38 42 C38 39.5, 41 38.8, 42.2 40.7 C43.4 38.8, 46.4 39.5, 46.4 42 C46.4 44.8, 42.2 47.4, 42.2 47.4 C42.2 47.4, 38 44.8, 38 42 Z" fill="#F27D9D"/>
</svg>
`);

const SPRITE_ICON_COIN = svgDataUri(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">
  <circle cx="32" cy="32" r="24" fill="#FFE79E" stroke="#C9924A" stroke-width="3.2"/>
  <circle cx="32" cy="32" r="18" fill="#FFF4C8" stroke="#E7B35C" stroke-width="2.2"/>
  <path d="M32 19 L35.6 27.2 L44.4 28.2 L37.8 34.2 L39.6 42.8 L32 38.2 L24.4 42.8 L26.2 34.2 L19.6 28.2 L28.4 27.2 Z" fill="#F6B856" stroke="#C9924A" stroke-width="1.8" stroke-linejoin="round"/>
</svg>
`);

const SPRITE_ICON_GEM = svgDataUri(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">
  <path d="M22 26 V20 C22 13, 42 13, 42 20 V26" fill="none" stroke="#C86D8E" stroke-width="4.2" stroke-linecap="round"/>
  <rect x="13" y="25" width="38" height="29" rx="11" fill="#F7D8EC" stroke="#C86D8E" stroke-width="3.2"/>
  <path d="M26 37 C26 33.8, 30.2 32.8, 32 35.6 C33.8 32.8, 38 33.8, 38 37 C38 41.2, 32 45.5, 32 45.5 C32 45.5, 26 41.2, 26 37 Z" fill="#F27D9D" stroke="#C84B6E" stroke-width="1.8"/>
</svg>
`);

const SPRITE_ICON_HEART = svgDataUri(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">
  <path d="M10 25 C10 15, 22 11, 32 21 C42 11, 54 15, 54 25 C54 39, 32 53, 32 53 C32 53, 10 39, 10 25 Z" fill="#F68DA9" stroke="#C84B6E" stroke-width="3.2" stroke-linejoin="round"/>
  <ellipse cx="22" cy="24" rx="4.5" ry="2.5" transform="rotate(-24 22 24)" fill="#FFF2F6" opacity="0.85"/>
  <circle cx="44" cy="21" r="2.2" fill="#FFE79E"/>
</svg>
`);

const SPRITE_ICON_STAR_LAUREL = svgDataUri(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">
  <circle cx="32" cy="34" r="21" fill="#FCE5ED" stroke="#C86D8E" stroke-width="3"/>
  <path d="M19 22 L24 12 L32 18 L40 12 L45 22 Z" fill="#FFE79E" stroke="#C9924A" stroke-width="2.4" stroke-linejoin="round"/>
  <path d="M23 33 C23 28.5, 29.2 27.2, 32 31 C34.8 27.2, 41 28.5, 41 33 C41 39.2, 32 44.5, 32 44.5 C32 44.5, 23 39.2, 23 33 Z" fill="#F27D9D"/>
</svg>
`);

const SPRITE_BTN_CLOSE_X = svgDataUri(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">
  <circle cx="32" cy="33" r="25" fill="#C84B6E"/>
  <circle cx="32" cy="30" r="25" fill="#F27D9D" stroke="#FFFDFE" stroke-width="3"/>
  <path d="M23 21 L41 39 M41 21 L23 39" stroke="#FFFFFF" stroke-width="5.5" stroke-linecap="round"/>
</svg>
`);

const SPRITE_RIBBON_WIDE = svgDataUri(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 64" preserveAspectRatio="none">
  <rect x="8" y="10" width="344" height="46" rx="23" fill="#C84B6E"/>
  <rect x="8" y="6" width="344" height="46" rx="23" fill="#F27D9D" stroke="#FFFDFE" stroke-width="3"/>
  <rect x="24" y="12" width="312" height="10" rx="5" fill="#FFFFFF" opacity="0.22"/>
  <path d="M32 29 L35 23 L38 29 L44 32 L38 35 L35 41 L32 35 L26 32 Z" fill="#FFE79E"/>
  <path d="M325 22 L327.5 17 L330 22 L335 24.5 L330 27 L327.5 32 L325 27 L320 24.5 Z" fill="#FFE79E"/>
</svg>
`);

const SPRITE_PILL_STARS_5 = svgDataUri(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 140 32">
  <rect x="2" y="2" width="136" height="28" rx="14" fill="#FFF4F8" stroke="#E8B7C8" stroke-width="2"/>
  <g fill="#F8B84E" stroke="#C98A3A" stroke-width="1" stroke-linejoin="round">
    <path d="M20 8 L22.2 13 L27.6 13.6 L23.5 17.2 L24.7 22.5 L20 19.8 L15.3 22.5 L16.5 17.2 L12.4 13.6 L17.8 13 Z"/>
    <path d="M45 8 L47.2 13 L52.6 13.6 L48.5 17.2 L49.7 22.5 L45 19.8 L40.3 22.5 L41.5 17.2 L37.4 13.6 L42.8 13 Z"/>
    <path d="M70 8 L72.2 13 L77.6 13.6 L73.5 17.2 L74.7 22.5 L70 19.8 L65.3 22.5 L66.5 17.2 L62.4 13.6 L67.8 13 Z"/>
    <path d="M95 8 L97.2 13 L102.6 13.6 L98.5 17.2 L99.7 22.5 L95 19.8 L90.3 22.5 L91.5 17.2 L87.4 13.6 L92.8 13 Z"/>
    <path d="M120 8 L122.2 13 L127.6 13.6 L123.5 17.2 L124.7 22.5 L120 19.8 L115.3 22.5 L116.5 17.2 L112.4 13.6 L117.8 13 Z"/>
  </g>
</svg>
`);

const SPRITE_ARROW_LEFT = svgDataUri(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">
  <circle cx="32" cy="32" r="24" fill="#F8E6F0" stroke="#C86D8E" stroke-width="3"/>
  <path d="M36 20 L22 32 L36 44" fill="none" stroke="#4A313D" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>
</svg>
`);

const SPRITE_ARROW_RIGHT = svgDataUri(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">
  <circle cx="32" cy="32" r="24" fill="#F8E6F0" stroke="#C86D8E" stroke-width="3"/>
  <path d="M28 20 L42 32 L28 44" fill="none" stroke="#4A313D" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>
</svg>
`);

const SPRITE_PANEL_FRAME = svgDataUri(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 140" preserveAspectRatio="none">
  <rect x="4" y="4" width="192" height="132" rx="22" fill="#FADBE6" stroke="#E4B6C9" stroke-width="4"/>
</svg>
`);

const SPRITE_CARD_BLANK = svgDataUri(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 180 120" preserveAspectRatio="none">
  <rect x="4" y="4" width="172" height="112" rx="18" fill="#FFFDFE" stroke="#F1C8D7" stroke-width="3"/>
</svg>
`);

const SPRITE_HEADER_PLAQUE = svgDataUri(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 220 56" preserveAspectRatio="none">
  <rect x="4" y="4" width="212" height="48" rx="24" fill="#ECE4FA" stroke="#C8A9E6" stroke-width="3"/>
</svg>
`);

const SPRITE_BTN_PINK = svgDataUri(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 180 56" preserveAspectRatio="none">
  <rect x="4" y="6" width="172" height="46" rx="23" fill="#C84B6E"/>
  <rect x="4" y="3" width="172" height="46" rx="23" fill="#F27D9D" stroke="#FFFDFE" stroke-width="2.5"/>
</svg>
`);

const SPRITE_BTN_LAVENDER = svgDataUri(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 180 56" preserveAspectRatio="none">
  <rect x="4" y="6" width="172" height="46" rx="23" fill="#D5B8EC"/>
  <rect x="4" y="3" width="172" height="46" rx="23" fill="#F8E6F0" stroke="#E4B6C9" stroke-width="2.5"/>
</svg>
`);

const SPRITE_SEARCH_BAR = svgDataUri(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 52" preserveAspectRatio="none">
  <rect x="4" y="4" width="312" height="44" rx="22" fill="#FFFDFE" stroke="#E8B7C8" stroke-width="2.5"/>
</svg>
`);

export const CUTE_PINK_SPRITES: UiSpriteSet = {
  arrowGoldLeft: SPRITE_ARROW_LEFT,
  arrowGoldRight: SPRITE_ARROW_RIGHT,
  arrowWoodRight: SPRITE_ARROW_RIGHT,
  barDualGems: SPRITE_HEADER_PLAQUE,
  barGoldEmpty: SPRITE_BTN_PINK,
  barSearchGold: SPRITE_SEARCH_BAR,
  btnCloseX: SPRITE_BTN_CLOSE_X,
  btnGoldBlank: SPRITE_BTN_PINK,
  btnWoodBlank: SPRITE_BTN_LAVENDER,
  cardBlank: SPRITE_CARD_BLANK,
  cardBlankRibbon: SPRITE_CARD_BLANK,
  headerWoodPlaque: SPRITE_HEADER_PLAQUE,
  iconChest: SPRITE_ICON_CHEST,
  iconCoinHud: SPRITE_ICON_COIN,
  iconGem: SPRITE_ICON_GEM,
  iconHeart: SPRITE_ICON_HEART,
  iconSpellbook: SPRITE_ICON_SPELLBOOK,
  iconStarLaurel: SPRITE_ICON_STAR_LAUREL,
  panelWoodFrame: SPRITE_PANEL_FRAME,
  pillCloseBar: SPRITE_BTN_CLOSE_X,
  pillStars5: SPRITE_PILL_STARS_5,
  ribbonRedWide: SPRITE_RIBBON_WIDE,
  searchBar: SPRITE_SEARCH_BAR,
  switchBlank: SPRITE_BTN_PINK,
};

// Strictly scoped Launcher Wallpapers for Cute Pink (never shared with game wallpapers)
export const CUTE_PINK_LAUNCHER_WALLPAPERS: Record<ThemeMode, string> = {
  light: svgDataUri(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice">
      <defs>
        <linearGradient id="cp-l-sky" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#E8D5FA"/>
          <stop offset="48%" stop-color="#F7D8EC"/>
          <stop offset="100%" stop-color="#FCEFEF"/>
        </linearGradient>
        <radialGradient id="cp-l-glow1" cx="0.22" cy="0.24" r="0.38">
          <stop offset="0%" stop-color="#FFF5D6" stop-opacity="0.72"/>
          <stop offset="100%" stop-color="#FFF5D6" stop-opacity="0"/>
        </radialGradient>
        <radialGradient id="cp-l-glow2" cx="0.82" cy="0.75" r="0.42">
          <stop offset="0%" stop-color="#E1F4E7" stop-opacity="0.68"/>
          <stop offset="100%" stop-color="#E1F4E7" stop-opacity="0"/>
        </radialGradient>
      </defs>
      <rect width="1600" height="900" fill="url(#cp-l-sky)"/>
      <rect width="1600" height="900" fill="url(#cp-l-glow1)"/>
      <rect width="1600" height="900" fill="url(#cp-l-glow2)"/>
      <g opacity="0.62" fill="#FFFDFE">
        <path d="M-40 760 Q140 690 310 740 Q480 650 680 735 Q870 675 1070 740 Q1280 660 1470 725 Q1560 700 1650 745 L1650 920 L-40 920 Z"/>
        <path d="M-20 825 Q220 770 430 815 Q680 760 930 820 Q1190 775 1420 820 Q1540 800 1640 830 L1640 920 L-20 920 Z" fill="#FFF4F8"/>
      </g>
      <g fill="#FFE79E" opacity="0.92">
        <path d="M230 170 L236 154 L242 170 L258 176 L242 182 L236 198 L230 182 L214 176 Z"/>
        <path d="M1280 210 L1287 190 L1294 210 L1314 217 L1294 224 L1287 244 L1280 224 L1260 217 Z"/>
        <path d="M840 120 L844 108 L848 120 L860 124 L848 128 L844 140 L840 128 L828 124 Z"/>
        <path d="M1420 560 L1425 546 L1430 560 L1444 565 L1430 570 L1425 584 L1420 570 L1406 565 Z"/>
      </g>
      <g opacity="0.45">
        <circle cx="150" cy="520" r="54" fill="#E3EFFB"/>
        <circle cx="1450" cy="340" r="68" fill="#ECE4FA"/>
        <circle cx="540" cy="240" r="32" fill="#FFF1D6"/>
      </g>
      <g fill="#F4A2BD" opacity="0.5">
        <path d="M410 610 C410 603, 419 601, 423 606 C427 601, 436 603, 436 610 C436 619, 423 626, 423 626 C423 626, 410 619, 410 610 Z"/>
        <path d="M1140 460 C1140 453, 1149 451, 1153 456 C1157 451, 1166 453, 1166 460 C1166 469, 1153 476, 1153 476 C1153 476, 1140 469, 1140 460 Z"/>
      </g>
    </svg>
  `),
  dark: svgDataUri(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice">
      <defs>
        <linearGradient id="cp-d-sky" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#221226"/>
          <stop offset="52%" stop-color="#331D31"/>
          <stop offset="100%" stop-color="#1A0F18"/>
        </linearGradient>
        <radialGradient id="cp-d-glow1" cx="0.25" cy="0.25" r="0.42">
          <stop offset="0%" stop-color="#F27D9D" stop-opacity="0.22"/>
          <stop offset="100%" stop-color="#F27D9D" stop-opacity="0"/>
        </radialGradient>
        <radialGradient id="cp-d-glow2" cx="0.78" cy="0.72" r="0.42">
          <stop offset="0%" stop-color="#9E7EDB" stop-opacity="0.22"/>
          <stop offset="100%" stop-color="#9E7EDB" stop-opacity="0"/>
        </radialGradient>
      </defs>
      <rect width="1600" height="900" fill="url(#cp-d-sky)"/>
      <rect width="1600" height="900" fill="url(#cp-d-glow1)"/>
      <rect width="1600" height="900" fill="url(#cp-d-glow2)"/>
      <g opacity="0.22" fill="#54314F">
        <path d="M-40 760 Q140 690 310 740 Q480 650 680 735 Q870 675 1070 740 Q1280 660 1470 725 Q1560 700 1650 745 L1650 920 L-40 920 Z"/>
      </g>
      <g fill="#FFE79E" opacity="0.75">
        <path d="M230 170 L236 154 L242 170 L258 176 L242 182 L236 198 L230 182 L214 176 Z"/>
        <path d="M1280 210 L1287 190 L1294 210 L1314 217 L1294 224 L1287 244 L1280 224 L1260 217 Z"/>
        <path d="M780 140 L784 128 L788 140 L800 144 L788 148 L784 160 L780 148 L768 144 Z"/>
        <circle cx="460" cy="190" r="3"/>
        <circle cx="1050" cy="150" r="3.5"/>
        <circle cx="1440" cy="490" r="3"/>
      </g>
      <path d="M1390 120 A46 46 0 1 0 1444 176 A36 36 0 1 1 1390 120 Z" fill="#FFE79E" opacity="0.65"/>
    </svg>
  `),
};

