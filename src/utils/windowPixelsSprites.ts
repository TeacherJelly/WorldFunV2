import { ThemeMode } from '../types';
import type { UiSpriteSet } from './uiSprites';

function svgDataUri(svg: string): string {
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg.trim())}`;
}

// Retro desktop PC monitor & tower icon inspired by reference graphic elements
const SPRITE_ICON_CHEST = svgDataUri(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">
  <rect x="14" y="10" width="38" height="28" rx="2" fill="#3A2C26"/>
  <rect x="12" y="8" width="38" height="28" rx="2" fill="#26B9CE" stroke="#3A2C26" stroke-width="2.5"/>
  <rect x="17" y="13" width="28" height="18" rx="1" fill="#FAF3E3" stroke="#3A2C26" stroke-width="2"/>
  <rect x="20" y="16" width="12" height="5" fill="#10A7BD" stroke="#3A2C26" stroke-width="1.4"/>
  <rect x="30" y="21" width="12" height="6" fill="#F5C758" stroke="#3A2C26" stroke-width="1.4"/>
  <rect x="13" y="42" width="40" height="14" rx="2" fill="#3A2C26"/>
  <rect x="11" y="40" width="40" height="14" rx="2" fill="#FAF3E3" stroke="#3A2C26" stroke-width="2.5"/>
  <rect x="16" y="45" width="14" height="3.5" fill="#F69B24" stroke="#3A2C26" stroke-width="1.3"/>
  <circle cx="43" cy="47" r="2.2" fill="#1EB08D" stroke="#3A2C26" stroke-width="1.3"/>
</svg>
`);

// Retro golden folder icon from reference image
const SPRITE_ICON_SPELLBOOK = svgDataUri(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">
  <path d="M12 16 H27 L32 22 H54 V50 H12 Z" fill="#3A2C26"/>
  <path d="M10 14 H25 L30 20 H52 V48 H10 Z" fill="#F6D072" stroke="#3A2C26" stroke-width="2.5" stroke-linejoin="round"/>
  <rect x="10" y="24" width="42" height="24" rx="1.5" fill="#F5C758" stroke="#3A2C26" stroke-width="2.5"/>
  <rect x="16" y="29" width="22" height="3.5" fill="#FAF3E3" opacity="0.8"/>
</svg>
`);

// Classic yellow smiley face coin from reference image
const SPRITE_ICON_COIN = svgDataUri(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">
  <circle cx="34" cy="34" r="22" fill="#3A2C26"/>
  <circle cx="31" cy="31" r="22" fill="#F5C758" stroke="#3A2C26" stroke-width="2.6"/>
  <circle cx="24" cy="26" r="2.6" fill="#3A2C26"/>
  <circle cx="38" cy="26" r="2.6" fill="#3A2C26"/>
  <path d="M21 35 Q31 44 41 35" fill="none" stroke="#3A2C26" stroke-width="2.8" stroke-linecap="round"/>
</svg>
`);

// Retro exclamation / padlock alert badge from reference image
const SPRITE_ICON_GEM = svgDataUri(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">
  <path d="M22 26 V19 C22 12, 42 12, 42 19 V26" fill="none" stroke="#3A2C26" stroke-width="4" stroke-linecap="round"/>
  <rect x="15" y="27" width="38" height="27" rx="3" fill="#3A2C26"/>
  <rect x="13" y="25" width="38" height="27" rx="3" fill="#F5C758" stroke="#3A2C26" stroke-width="2.5"/>
  <circle cx="32" cy="37" r="5" fill="#FAF3E3" stroke="#3A2C26" stroke-width="2"/>
  <rect x="30" y="39" width="4" height="7" fill="#3A2C26"/>
</svg>
`);

// Authentic 8-bit stepped pixel red heart directly matching reference sheet
const SPRITE_ICON_HEART = svgDataUri(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" shape-rendering="crispEdges">
  <path d="M16 14 H26 V18 H30 V22 H34 V18 H38 V14 H48 V18 H52 V30 H48 V36 H42 V42 H36 V48 H30 V48 H24 V42 H18 V36 H14 V30 H10 V18 H16 Z" fill="#3A2C26" transform="translate(2,2)"/>
  <path d="M16 14 H26 V18 H30 V22 H34 V18 H38 V14 H48 V18 H52 V30 H48 V36 H42 V42 H36 V48 H28 V42 H22 V36 H16 V30 H12 V18 H16 Z" fill="#E84C30" stroke="#3A2C26" stroke-width="2.4"/>
  <rect x="17" y="18" width="6" height="5" fill="#FF9B82"/>
  <rect x="17" y="23" width="3" height="4" fill="#FF9B82"/>
</svg>
`);

// Retro orange daisy / starburst badge from reference sheet
const SPRITE_ICON_STAR_LAUREL = svgDataUri(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">
  <polygon points="34,9 39,20 51,14 45,26 57,33 45,39 51,51 39,45 34,57 29,45 17,51 23,39 11,33 23,26 17,14 29,20" fill="#3A2C26"/>
  <polygon points="32,7 37,18 49,12 43,24 55,31 43,37 49,49 37,43 32,55 27,43 15,49 21,37 9,31 21,24 15,12 27,18" fill="#F69B24" stroke="#3A2C26" stroke-width="2.2" stroke-linejoin="round"/>
  <circle cx="32" cy="31" r="7.5" fill="#F5C758" stroke="#3A2C26" stroke-width="2.2"/>
</svg>
`);

// Square retro OS window close [X] button
const SPRITE_BTN_CLOSE_X = svgDataUri(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">
  <rect x="11" y="11" width="46" height="46" rx="5" fill="#3A2C26"/>
  <rect x="7" y="7" width="46" height="46" rx="5" fill="#F28E89" stroke="#3A2C26" stroke-width="3"/>
  <rect x="10" y="10" width="40" height="6" rx="2" fill="#FFB5B0" opacity="0.65"/>
  <path d="M21 21 L39 39 M39 21 L21 39" stroke="#3A2C26" stroke-width="5.2" stroke-linecap="square"/>
</svg>
`);

// Retro OS cyan/tangerine window titlebar ribbon with [_][□][X] glyphs
const SPRITE_RIBBON_WIDE = svgDataUri(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 64" preserveAspectRatio="none">
  <rect x="10" y="11" width="344" height="44" rx="6" fill="#3A2C26"/>
  <rect x="6" y="7" width="344" height="44" rx="6" fill="#10A7BD" stroke="#3A2C26" stroke-width="2.8"/>
  <rect x="10" y="11" width="336" height="7" rx="2" fill="#63D2E3" opacity="0.55"/>
  <rect x="292" y="19" width="14" height="14" rx="2" fill="#FAF3E3" stroke="#3A2C26" stroke-width="1.8"/>
  <line x1="295" y1="29" x2="303" y2="29" stroke="#3A2C26" stroke-width="2"/>
  <rect x="310" y="19" width="14" height="14" rx="2" fill="#FAF3E3" stroke="#3A2C26" stroke-width="1.8"/>
  <rect x="313.5" y="22.5" width="7" height="7" fill="none" stroke="#3A2C26" stroke-width="1.6"/>
  <rect x="328" y="19" width="14" height="14" rx="2" fill="#F28E89" stroke="#3A2C26" stroke-width="1.8"/>
  <path d="M332 23 L338 29 M338 23 L332 29" stroke="#3A2C26" stroke-width="1.8"/>
</svg>
`);

// Cream 5-star rating bar matching the top-left element of the reference image
const SPRITE_PILL_STARS_5 = svgDataUri(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 144 34">
  <rect x="4" y="4" width="138" height="28" rx="14" fill="#3A2C26"/>
  <rect x="2" y="2" width="138" height="28" rx="14" fill="#FAF3E3" stroke="#3A2C26" stroke-width="2.2"/>
  <g fill="#F5C758" stroke="#3A2C26" stroke-width="1.4" stroke-linejoin="round">
    <path d="M21 8 L23.2 13 L28.6 13.6 L24.5 17.2 L25.7 22.5 L21 19.8 L16.3 22.5 L17.5 17.2 L13.4 13.6 L18.8 13 Z"/>
    <path d="M46 8 L48.2 13 L53.6 13.6 L49.5 17.2 L50.7 22.5 L46 19.8 L41.3 22.5 L42.5 17.2 L38.4 13.6 L43.8 13 Z"/>
    <path d="M71 8 L73.2 13 L78.6 13.6 L74.5 17.2 L75.7 22.5 L71 19.8 L66.3 22.5 L67.5 17.2 L63.4 13.6 L68.8 13 Z"/>
    <path d="M96 8 L98.2 13 L103.6 13.6 L99.5 17.2 L100.7 22.5 L96 19.8 L91.3 22.5 L92.5 17.2 L88.4 13.6 L93.8 13 Z"/>
    <path d="M121 8 L123.2 13 L128.6 13.6 L124.5 17.2 L125.7 22.5 L121 19.8 L116.3 22.5 L117.5 17.2 L113.4 13.6 L118.8 13 Z"/>
  </g>
</svg>
`);

const SPRITE_ARROW_LEFT = svgDataUri(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">
  <rect x="11" y="11" width="46" height="46" rx="6" fill="#3A2C26"/>
  <rect x="7" y="7" width="46" height="46" rx="6" fill="#FAF3E3" stroke="#3A2C26" stroke-width="2.8"/>
  <path d="M35 19 L21 30 L35 41" fill="none" stroke="#3A2C26" stroke-width="4.8" stroke-linecap="square" stroke-linejoin="miter"/>
</svg>
`);

const SPRITE_ARROW_RIGHT = svgDataUri(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">
  <rect x="11" y="11" width="46" height="46" rx="6" fill="#3A2C26"/>
  <rect x="7" y="7" width="46" height="46" rx="6" fill="#FAF3E3" stroke="#3A2C26" stroke-width="2.8"/>
  <path d="M25 19 L39 30 L25 41" fill="none" stroke="#3A2C26" stroke-width="4.8" stroke-linecap="square" stroke-linejoin="miter"/>
</svg>
`);

const SPRITE_PANEL_FRAME = svgDataUri(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 140" preserveAspectRatio="none">
  <rect x="6" y="6" width="190" height="130" rx="6" fill="#3A2C26"/>
  <rect x="3" y="3" width="190" height="130" rx="6" fill="#FAF3E3" stroke="#3A2C26" stroke-width="2.8"/>
  <rect x="3" y="3" width="190" height="20" rx="4" fill="#10A7BD" stroke="#3A2C26" stroke-width="2.8"/>
</svg>
`);

const SPRITE_CARD_BLANK = svgDataUri(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 180 120" preserveAspectRatio="none">
  <rect x="6" y="6" width="170" height="110" rx="5" fill="#3A2C26"/>
  <rect x="3" y="3" width="170" height="110" rx="5" fill="#FFFDF7" stroke="#3A2C26" stroke-width="2.5"/>
</svg>
`);

const SPRITE_HEADER_PLAQUE = svgDataUri(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 220 56" preserveAspectRatio="none">
  <rect x="6" y="6" width="210" height="46" rx="5" fill="#3A2C26"/>
  <rect x="3" y="3" width="210" height="46" rx="5" fill="#10A7BD" stroke="#3A2C26" stroke-width="2.5"/>
</svg>
`);

const SPRITE_BTN_GOLD = svgDataUri(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 180 56" preserveAspectRatio="none">
  <rect x="6" y="6" width="170" height="46" rx="5" fill="#3A2C26"/>
  <rect x="3" y="3" width="170" height="46" rx="5" fill="#F5C758" stroke="#3A2C26" stroke-width="2.5"/>
</svg>
`);

const SPRITE_BTN_CREAM = svgDataUri(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 180 56" preserveAspectRatio="none">
  <rect x="6" y="6" width="170" height="46" rx="5" fill="#3A2C26"/>
  <rect x="3" y="3" width="170" height="46" rx="5" fill="#FAF3E3" stroke="#3A2C26" stroke-width="2.5"/>
</svg>
`);

const SPRITE_SEARCH_BAR = svgDataUri(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 52" preserveAspectRatio="none">
  <rect x="6" y="6" width="310" height="42" rx="5" fill="#F5C758"/>
  <rect x="3" y="3" width="310" height="42" rx="5" fill="#FAF3E3" stroke="#3A2C26" stroke-width="2.5"/>
</svg>
`);

export const WINDOW_PIXELS_SPRITES: UiSpriteSet = {
  arrowGoldLeft: SPRITE_ARROW_LEFT,
  arrowGoldRight: SPRITE_ARROW_RIGHT,
  arrowWoodRight: SPRITE_ARROW_RIGHT,
  barDualGems: SPRITE_HEADER_PLAQUE,
  barGoldEmpty: SPRITE_BTN_GOLD,
  barSearchGold: SPRITE_SEARCH_BAR,
  btnCloseX: SPRITE_BTN_CLOSE_X,
  btnGoldBlank: SPRITE_BTN_GOLD,
  btnWoodBlank: SPRITE_BTN_CREAM,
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
  switchBlank: SPRITE_BTN_GOLD,
};

// Strictly scoped Launcher Wallpapers for Window Pixels (never shared with game wallpapers)
export const WINDOW_PIXELS_LAUNCHER_WALLPAPERS: Record<ThemeMode, string> = {
  light: svgDataUri(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice">
      <defs>
        <pattern id="wp-light-grid" width="64" height="64" patternUnits="userSpaceOnUse">
          <rect width="64" height="64" fill="#C6C4FC"/>
          <path d="M 64 0 L 0 0 0 64" fill="none" stroke="#E0DEFF" stroke-width="2"/>
        </pattern>
        <radialGradient id="wp-light-glow" cx="0.5" cy="0.4" r="0.65">
          <stop offset="0%" stop-color="#E7E6FF" stop-opacity="0.45"/>
          <stop offset="100%" stop-color="#A8A5F6" stop-opacity="0.22"/>
        </radialGradient>
      </defs>
      <rect width="1600" height="900" fill="url(#wp-light-grid)"/>
      <rect width="1600" height="900" fill="url(#wp-light-glow)"/>

      <!-- Decorative corner retro rainbow arc (matches reference sheet) -->
      <g transform="translate(88, 680) scale(1.15)" opacity="0.88">
        <path d="M 0 70 A 70 70 0 0 1 140 70" fill="none" stroke="#3A2C26" stroke-width="26"/>
        <path d="M 0 70 A 70 70 0 0 1 140 70" fill="none" stroke="#F69B24" stroke-width="20"/>
        <path d="M 16 70 A 54 54 0 0 1 124 70" fill="none" stroke="#3A2C26" stroke-width="18"/>
        <path d="M 16 70 A 54 54 0 0 1 124 70" fill="none" stroke="#F5C758" stroke-width="14"/>
        <path d="M 30 70 A 40 40 0 0 1 110 70" fill="none" stroke="#3A2C26" stroke-width="16"/>
        <path d="M 30 70 A 40 40 0 0 1 110 70" fill="none" stroke="#26B9CE" stroke-width="11"/>
      </g>

      <!-- Subtle floating cream mini-window frame outline on top-right -->
      <g transform="translate(1335, 118)" opacity="0.82">
        <rect x="6" y="6" width="160" height="106" rx="5" fill="#3A2C26"/>
        <rect x="0" y="0" width="160" height="106" rx="5" fill="#FAF3E3" stroke="#3A2C26" stroke-width="2.5"/>
        <rect x="0" y="0" width="160" height="20" rx="4" fill="#10A7BD" stroke="#3A2C26" stroke-width="2.5"/>
        <rect x="139" y="4" width="12" height="12" rx="1.5" fill="#F28E89" stroke="#3A2C26" stroke-width="1.5"/>
        <circle cx="80" cy="62" r="18" fill="#F5C758" stroke="#3A2C26" stroke-width="2.2"/>
        <circle cx="74" cy="57" r="2.2" fill="#3A2C26"/>
        <circle cx="86" cy="57" r="2.2" fill="#3A2C26"/>
        <path d="M72 65 Q80 72 88 65" fill="none" stroke="#3A2C26" stroke-width="2.2" stroke-linecap="round"/>
      </g>

      <!-- Subtle pixel star glints & cursor outline -->
      <g opacity="0.85">
        <rect x="176" y="168" width="10" height="10" fill="#FAF3E3" stroke="#3A2C26" stroke-width="2"/>
        <rect x="1420" y="690" width="12" height="12" fill="#F5C758" stroke="#3A2C26" stroke-width="2"/>
        <path d="M1260 270 L1264 256 L1268 270 L1282 274 L1268 278 L1264 292 L1260 278 L1246 274 Z" fill="#F5C758" stroke="#3A2C26" stroke-width="2"/>
        <path d="M270 310 L273 300 L276 310 L286 313 L276 316 L273 326 L270 316 L260 313 Z" fill="#FAF3E3" stroke="#3A2C26" stroke-width="1.8"/>
      </g>
    </svg>
  `),
  dark: svgDataUri(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice">
      <defs>
        <pattern id="wp-dark-grid" width="64" height="64" patternUnits="userSpaceOnUse">
          <rect width="64" height="64" fill="#141633"/>
          <path d="M 64 0 L 0 0 0 64" fill="none" stroke="#282B5C" stroke-width="2"/>
        </pattern>
        <radialGradient id="wp-dark-glow1" cx="0.22" cy="0.3" r="0.45">
          <stop offset="0%" stop-color="#10A7BD" stop-opacity="0.18"/>
          <stop offset="100%" stop-color="#141633" stop-opacity="0"/>
        </radialGradient>
        <radialGradient id="wp-dark-glow2" cx="0.78" cy="0.72" r="0.48">
          <stop offset="0%" stop-color="#F69B24" stop-opacity="0.14"/>
          <stop offset="100%" stop-color="#141633" stop-opacity="0"/>
        </radialGradient>
      </defs>
      <rect width="1600" height="900" fill="url(#wp-dark-grid)"/>
      <rect width="1600" height="900" fill="url(#wp-dark-glow1)"/>
      <rect width="1600" height="900" fill="url(#wp-dark-glow2)"/>

      <!-- Midnight pixel rainbow arc -->
      <g transform="translate(88, 680) scale(1.15)" opacity="0.55">
        <path d="M 0 70 A 70 70 0 0 1 140 70" fill="none" stroke="#090A17" stroke-width="26"/>
        <path d="M 0 70 A 70 70 0 0 1 140 70" fill="none" stroke="#F69B24" stroke-width="18"/>
        <path d="M 16 70 A 54 54 0 0 1 124 70" fill="none" stroke="#F5C758" stroke-width="13"/>
        <path d="M 30 70 A 40 40 0 0 1 110 70" fill="none" stroke="#26B9CE" stroke-width="10"/>
      </g>

      <!-- Dark OS corner decorative window -->
      <g transform="translate(1335, 118)" opacity="0.72">
        <rect x="6" y="6" width="160" height="106" rx="5" fill="#090A17"/>
        <rect x="0" y="0" width="160" height="106" rx="5" fill="#23254A" stroke="#7E7CE0" stroke-width="2.2"/>
        <rect x="0" y="0" width="160" height="20" rx="4" fill="#0E8FA3" stroke="#7E7CE0" stroke-width="2.2"/>
        <rect x="139" y="4" width="12" height="12" rx="1.5" fill="#E87A75" stroke="#090A17" stroke-width="1.5"/>
        <path d="M80 42 L84 55 L97 59 L84 63 L80 76 L76 63 L63 59 L76 55 Z" fill="#F5C758"/>
      </g>

      <!-- Glowing retro pixel stars -->
      <g opacity="0.88">
        <rect x="184" y="176" width="10" height="10" fill="#26B9CE"/>
        <rect x="1420" y="690" width="12" height="12" fill="#F5C758"/>
        <rect x="680" y="140" width="8" height="8" fill="#C6C4FC"/>
        <path d="M1260 270 L1264 256 L1268 270 L1282 274 L1268 278 L1264 292 L1260 278 L1246 274 Z" fill="#F5C758"/>
      </g>
    </svg>
  `),
};
