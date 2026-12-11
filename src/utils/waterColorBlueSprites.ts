import { ThemeMode } from '../types';
import type { UiSpriteSet } from './uiSprites';

function svgDataUri(svg: string): string {
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg.trim())}`;
}

const SPRITE_ICON_CHEST = svgDataUri(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">
  <rect x="10" y="22" width="44" height="32" rx="9" fill="#DCEEFF" stroke="#2D66B5" stroke-width="3"/>
  <path d="M10 28 C10 22, 15 19, 22 19 L42 19 C49 19, 54 22, 54 28 L54 33 L10 33 Z" fill="#6FB3F5" stroke="#2D66B5" stroke-width="3"/>
  <path d="M24 19 V14 C24 11, 40 11, 40 14 V19" fill="none" stroke="#2D66B5" stroke-width="3.2" stroke-linecap="round"/>
  <rect x="27" y="29" width="10" height="10" rx="4" fill="#FCEEA8" stroke="#9E7F3B" stroke-width="2.2"/>
  <path d="M17 44 L19 40 L21 44 L25 46 L21 48 L19 52 L17 48 L13 46 Z" fill="#FFFFFF" opacity="0.85"/>
</svg>
`);

const SPRITE_ICON_SPELLBOOK = svgDataUri(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">
  <rect x="14" y="10" width="38" height="44" rx="8" fill="#5A9EE8" stroke="#234F8C" stroke-width="3"/>
  <rect x="18" y="13" width="31" height="38" rx="6" fill="#F8FCFF" stroke="#7EB6ED" stroke-width="2"/>
  <path d="M9 18 H17 M9 26 H17 M9 34 H17 M9 42 H17 M9 50 H17" stroke="#234F8C" stroke-width="3" stroke-linecap="round"/>
  <rect x="24" y="21" width="19" height="4" rx="2" fill="#4994E5"/>
  <rect x="24" y="29" width="15" height="3" rx="1.5" fill="#9CD1FA"/>
  <rect x="24" y="36" width="17" height="3" rx="1.5" fill="#CBE6FD"/>
  <path d="M40 41 L42 37 L44 41 L48 43 L44 45 L42 49 L40 45 L36 43 Z" fill="#F4D06F" stroke="#9E7F3B" stroke-width="1.2"/>
</svg>
`);

const SPRITE_ICON_COIN = svgDataUri(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">
  <circle cx="32" cy="32" r="23" fill="#F5D063" stroke="#9E7F3B" stroke-width="3"/>
  <circle cx="32" cy="32" r="17.5" fill="#FCEEA8" stroke="#D1A647" stroke-width="2"/>
  <path d="M32 20 L35 28 L43 31 L35 34 L32 42 L29 34 L21 31 L29 28 Z" fill="#E6AE36" stroke="#9E7F3B" stroke-width="1.4" stroke-linejoin="round"/>
</svg>
`);

const SPRITE_ICON_GEM = svgDataUri(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">
  <path d="M22 26 V20 C22 13, 42 13, 42 20 V26" fill="none" stroke="#2D66B5" stroke-width="4" stroke-linecap="round"/>
  <rect x="13" y="25" width="38" height="28" rx="9" fill="#DCEEFF" stroke="#2D66B5" stroke-width="3"/>
  <circle cx="32" cy="39" r="6" fill="#4994E5" stroke="#234F8C" stroke-width="2"/>
  <circle cx="32" cy="39" r="2.2" fill="#FCEEA8"/>
</svg>
`);

const SPRITE_ICON_HEART = svgDataUri(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">
  <path d="M11 25 C11 15, 22 11, 32 21 C42 11, 53 15, 53 25 C53 39, 32 52, 32 52 C32 52, 11 39, 11 25 Z" fill="#7ABAF2" stroke="#2D66B5" stroke-width="3" stroke-linejoin="round"/>
  <ellipse cx="22" cy="24" rx="4.5" ry="2.5" transform="rotate(-24 22 24)" fill="#FFFFFF" opacity="0.88"/>
  <path d="M43 18 L44.5 14.5 L46 18 L49.5 19.5 L46 21 L44.5 24.5 L43 21 L39.5 19.5 Z" fill="#FCEEA8"/>
</svg>
`);

const SPRITE_ICON_STAR_LAUREL = svgDataUri(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">
  <path d="M16 25 L20 12 L30 20 L34 20 L44 12 L48 25 Z" fill="#9CD1FA" stroke="#2D66B5" stroke-width="2.6" stroke-linejoin="round"/>
  <circle cx="32" cy="36" r="19" fill="#F8FCFF" stroke="#2D66B5" stroke-width="3"/>
  <circle cx="32" cy="36" r="14" fill="#E5F3FE" stroke="#7ABAF2" stroke-width="1.8"/>
  <path d="M32 26 L34.6 32.8 L41.8 33.4 L36.4 38 L38 45 L32 41.2 L26 45 L27.6 38 L22.2 33.4 L29.4 32.8 Z" fill="#F4D06F" stroke="#9E7F3B" stroke-width="1.5" stroke-linejoin="round"/>
</svg>
`);

const SPRITE_BTN_CLOSE_X = svgDataUri(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">
  <circle cx="32" cy="33" r="24" fill="#234F8C"/>
  <circle cx="32" cy="30" r="24" fill="#4994E5" stroke="#F8FCFF" stroke-width="3"/>
  <circle cx="32" cy="30" r="19" fill="none" stroke="#BDE2FD" stroke-width="1.4" opacity="0.7"/>
  <path d="M23 21 L41 39 M41 21 L23 39" stroke="#FFFFFF" stroke-width="5" stroke-linecap="round"/>
</svg>
`);

const SPRITE_RIBBON_WIDE = svgDataUri(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 64" preserveAspectRatio="none">
  <defs>
    <linearGradient id="wcb-rib" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%" stop-color="#3678C9"/>
      <stop offset="50%" stop-color="#4994E5"/>
      <stop offset="100%" stop-color="#69B0F5"/>
    </linearGradient>
  </defs>
  <rect x="8" y="10" width="344" height="44" rx="14" fill="#234F8C"/>
  <rect x="8" y="6" width="344" height="44" rx="14" fill="url(#wcb-rib)" stroke="#F8FCFF" stroke-width="2.5"/>
  <rect x="18" y="11" width="324" height="8" rx="4" fill="#FFFFFF" opacity="0.22"/>
  <path d="M28 28 L31 22 L34 28 L40 31 L34 34 L31 40 L28 34 L22 31 Z" fill="#FCEEA8"/>
  <path d="M328 22 L330.5 17 L333 22 L338 24.5 L333 27 L330.5 32 L328 27 L323 24.5 Z" fill="#FCEEA8"/>
</svg>
`);

const SPRITE_PILL_STARS_5 = svgDataUri(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 140 32">
  <rect x="2" y="2" width="136" height="28" rx="10" fill="#F8FCFF" stroke="#7EB6ED" stroke-width="2"/>
  <g fill="#F4D06F" stroke="#9E7F3B" stroke-width="1.1" stroke-linejoin="round">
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
  <circle cx="32" cy="32" r="24" fill="#F8FCFF" stroke="#4994E5" stroke-width="3"/>
  <circle cx="32" cy="32" r="19" fill="none" stroke="#9CD1FA" stroke-width="1.5"/>
  <path d="M36 20 L22 32 L36 44" fill="none" stroke="#1E3454" stroke-width="4.8" stroke-linecap="round" stroke-linejoin="round"/>
</svg>
`);

const SPRITE_ARROW_RIGHT = svgDataUri(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">
  <circle cx="32" cy="32" r="24" fill="#F8FCFF" stroke="#4994E5" stroke-width="3"/>
  <circle cx="32" cy="32" r="19" fill="none" stroke="#9CD1FA" stroke-width="1.5"/>
  <path d="M28 20 L42 32 L28 44" fill="none" stroke="#1E3454" stroke-width="4.8" stroke-linecap="round" stroke-linejoin="round"/>
</svg>
`);

const SPRITE_PANEL_FRAME = svgDataUri(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 140" preserveAspectRatio="none">
  <rect x="4" y="4" width="192" height="132" rx="18" fill="#EEF6FE" stroke="#4994E5" stroke-width="3.5"/>
  <rect x="4" y="4" width="192" height="22" rx="10" fill="#4994E5" opacity="0.16"/>
</svg>
`);

const SPRITE_CARD_BLANK = svgDataUri(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 180 120" preserveAspectRatio="none">
  <rect x="4" y="4" width="172" height="112" rx="14" fill="#FCFEFF" stroke="#A7CEF4" stroke-width="2.8"/>
  <line x1="14" y1="36" x2="166" y2="36" stroke="#DCEEFF" stroke-width="1.2"/>
  <line x1="14" y1="62" x2="166" y2="62" stroke="#DCEEFF" stroke-width="1.2"/>
  <line x1="14" y1="88" x2="166" y2="88" stroke="#DCEEFF" stroke-width="1.2"/>
</svg>
`);

const SPRITE_HEADER_PLAQUE = svgDataUri(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 220 56" preserveAspectRatio="none">
  <rect x="4" y="4" width="212" height="48" rx="12" fill="#4994E5" stroke="#F8FCFF" stroke-width="2.5"/>
</svg>
`);

const SPRITE_BTN_SKY = svgDataUri(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 180 56" preserveAspectRatio="none">
  <rect x="4" y="6" width="172" height="46" rx="14" fill="#4587CE"/>
  <rect x="4" y="3" width="172" height="46" rx="14" fill="#9ED7FF" stroke="#4D8ED4" stroke-width="2.5"/>
  <path d="M18 26 L20 21 L22 26 L27 28 L22 30 L20 35 L18 30 L13 28 Z" fill="#FFFFFF" opacity="0.72"/>
</svg>
`);

const SPRITE_BTN_CREAM = svgDataUri(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 180 56" preserveAspectRatio="none">
  <rect x="4" y="6" width="172" height="46" rx="14" fill="#C4A654"/>
  <rect x="4" y="3" width="172" height="46" rx="14" fill="#FAF0C4" stroke="#B89844" stroke-width="2.5"/>
</svg>
`);

const SPRITE_SEARCH_BAR = svgDataUri(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 52" preserveAspectRatio="none">
  <rect x="4" y="4" width="312" height="44" rx="14" fill="#FCFEFF" stroke="#7EB6ED" stroke-width="2.5"/>
</svg>
`);

export const WATER_COLOR_BLUE_SPRITES: UiSpriteSet = {
  arrowGoldLeft: SPRITE_ARROW_LEFT,
  arrowGoldRight: SPRITE_ARROW_RIGHT,
  arrowWoodRight: SPRITE_ARROW_RIGHT,
  barDualGems: SPRITE_HEADER_PLAQUE,
  barGoldEmpty: SPRITE_BTN_SKY,
  barSearchGold: SPRITE_SEARCH_BAR,
  btnCloseX: SPRITE_BTN_CLOSE_X,
  btnGoldBlank: SPRITE_BTN_SKY,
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
  switchBlank: SPRITE_BTN_SKY,
};

// Strictly scoped Launcher Wallpapers for Water Color (Blue) (never shared with game wallpapers)
export const WATER_COLOR_BLUE_LAUNCHER_WALLPAPERS: Record<ThemeMode, string> = {
  light: svgDataUri(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice">
      <defs>
        <linearGradient id="wcb-l-sky" x1="0" y1="0" x2="0.2" y2="1">
          <stop offset="0%" stop-color="#4A92DF"/>
          <stop offset="42%" stop-color="#87C6F8"/>
          <stop offset="78%" stop-color="#CBE8FD"/>
          <stop offset="100%" stop-color="#EFF7FF"/>
        </linearGradient>
        <radialGradient id="wcb-l-sun" cx="0.72" cy="0.2" r="0.38">
          <stop offset="0%" stop-color="#FFFCE6" stop-opacity="0.92"/>
          <stop offset="55%" stop-color="#FCEEA8" stop-opacity="0.35"/>
          <stop offset="100%" stop-color="#FCEEA8" stop-opacity="0"/>
        </radialGradient>
        <radialGradient id="wcb-l-wash" cx="0.18" cy="0.78" r="0.46">
          <stop offset="0%" stop-color="#B6DCFC" stop-opacity="0.55"/>
          <stop offset="100%" stop-color="#B6DCFC" stop-opacity="0"/>
        </radialGradient>
      </defs>
      <rect width="1600" height="900" fill="url(#wcb-l-sky)"/>
      <rect width="1600" height="900" fill="url(#wcb-l-sun)"/>
      <rect width="1600" height="900" fill="url(#wcb-l-wash)"/>

      <!-- Fluffy watercolor summer clouds -->
      <g fill="#FFFFFF" opacity="0.88">
        <path d="M560 390 Q610 310 700 325 Q765 245 875 275 Q955 235 1030 295 Q1115 280 1165 345 Q1225 350 1250 405 L540 405 Z"/>
        <path d="M120 340 Q175 285 255 305 Q315 260 390 295 Q450 295 480 345 L100 345 Z" opacity="0.65"/>
        <path d="M1240 270 Q1300 220 1375 240 Q1445 205 1515 245 Q1575 250 1615 295 L1220 295 Z" opacity="0.72"/>
      </g>

      <!-- Subtle station overhead catenary lines & roof beams -->
      <g stroke="#2C5D9E" stroke-opacity="0.22" fill="none">
        <line x1="0" y1="150" x2="1600" y2="290" stroke-width="2.5"/>
        <line x1="0" y1="210" x2="1600" y2="335" stroke-width="1.8"/>
        <line x1="210" y1="0" x2="210" y2="620" stroke-width="10" stroke-opacity="0.14"/>
        <line x1="560" y1="0" x2="560" y2="540" stroke-width="7" stroke-opacity="0.11"/>
        <path d="M0 120 L740 240 L1600 300" stroke-width="6" stroke-opacity="0.12"/>
      </g>

      <!-- Soft watercolor commuter train silhouette along platform horizon -->
      <g opacity="0.82">
        <path d="M360 560 L1580 415 L1620 415 L1620 620 L345 645 Z" fill="#D4E4F5" stroke="#6E9ED1" stroke-width="2"/>
        <path d="M355 595 L1610 470 L1610 508 L350 618 Z" fill="#5298E6" opacity="0.78"/>
        <path d="M480 572 L560 563 L560 595 L480 603 Z" fill="#EAF4FE" stroke="#7AAAD8" stroke-width="1.5"/>
        <path d="M620 556 L710 546 L710 581 L620 590 Z" fill="#EAF4FE" stroke="#7AAAD8" stroke-width="1.5"/>
        <path d="M770 539 L865 529 L865 566 L770 575 Z" fill="#EAF4FE" stroke="#7AAAD8" stroke-width="1.5"/>
        <path d="M930 521 L1035 510 L1035 550 L930 560 Z" fill="#EAF4FE" stroke="#7AAAD8" stroke-width="1.5"/>
        <path d="M1110 502 L1230 489 L1230 532 L1110 543 Z" fill="#EAF4FE" stroke="#7AAAD8" stroke-width="1.5"/>
      </g>

      <!-- Sunlit watercolor station platform foreground wash -->
      <path d="M0 645 L1600 590 L1600 900 L0 900 Z" fill="#E6F1FC"/>
      <path d="M0 735 Q420 695 880 725 Q1280 750 1600 710 L1600 900 L0 900 Z" fill="#F8FCFF" opacity="0.75"/>
      <line x1="0" y1="652" x2="1600" y2="598" stroke="#FCEEA8" stroke-width="8" opacity="0.68"/>

      <!-- Delicate watercolor star glints -->
      <g fill="#FFFFFF" opacity="0.9">
        <path d="M190 120 L195 106 L200 120 L214 125 L200 130 L195 144 L190 130 L176 125 Z"/>
        <path d="M1330 140 L1336 124 L1342 140 L1358 146 L1342 152 L1336 168 L1330 152 L1314 146 Z" fill="#FCEEA8"/>
        <path d="M940 165 L943.5 155 L947 165 L957 168.5 L947 172 L943.5 182 L940 172 L930 168.5 Z"/>
      </g>
    </svg>
  `),
  dark: svgDataUri(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice">
      <defs>
        <linearGradient id="wcb-d-sky" x1="0" y1="0" x2="0.25" y2="1">
          <stop offset="0%" stop-color="#0B1628"/>
          <stop offset="50%" stop-color="#142744"/>
          <stop offset="100%" stop-color="#1E3B63"/>
        </linearGradient>
        <radialGradient id="wcb-d-glow1" cx="0.76" cy="0.22" r="0.38">
          <stop offset="0%" stop-color="#58A6F5" stop-opacity="0.28"/>
          <stop offset="100%" stop-color="#58A6F5" stop-opacity="0"/>
        </radialGradient>
        <radialGradient id="wcb-d-glow2" cx="0.28" cy="0.65" r="0.4">
          <stop offset="0%" stop-color="#FCEEA8" stop-opacity="0.14"/>
          <stop offset="100%" stop-color="#FCEEA8" stop-opacity="0"/>
        </radialGradient>
      </defs>
      <rect width="1600" height="900" fill="url(#wcb-d-sky)"/>
      <rect width="1600" height="900" fill="url(#wcb-d-glow1)"/>
      <rect width="1600" height="900" fill="url(#wcb-d-glow2)"/>

      <!-- Crescent moon & twilight clouds -->
      <path d="M1365 110 A46 46 0 1 0 1420 165 A36 36 0 1 1 1365 110 Z" fill="#FCEEA8" opacity="0.82"/>
      <g fill="#234572" opacity="0.45">
        <path d="M520 390 Q580 320 675 335 Q750 265 865 295 Q955 255 1035 315 Q1135 305 1190 365 L500 390 Z"/>
      </g>

      <!-- Overhead station wires -->
      <g stroke="#7ABAF2" stroke-opacity="0.16" fill="none">
        <line x1="0" y1="150" x2="1600" y2="290" stroke-width="2"/>
        <line x1="0" y1="210" x2="1600" y2="335" stroke-width="1.5"/>
        <line x1="210" y1="0" x2="210" y2="620" stroke-width="9" stroke-opacity="0.12"/>
      </g>

      <!-- Twilight commuter train with warm glowing windows -->
      <g opacity="0.88">
        <path d="M360 560 L1580 415 L1620 415 L1620 620 L345 645 Z" fill="#183052" stroke="#3D6CA8" stroke-width="2"/>
        <path d="M355 595 L1610 470 L1610 508 L350 618 Z" fill="#2E6EC2" opacity="0.72"/>
        <path d="M480 572 L560 563 L560 595 L480 603 Z" fill="#FCEEA8" opacity="0.65"/>
        <path d="M620 556 L710 546 L710 581 L620 590 Z" fill="#FCEEA8" opacity="0.58"/>
        <path d="M770 539 L865 529 L865 566 L770 575 Z" fill="#FCEEA8" opacity="0.65"/>
        <path d="M930 521 L1035 510 L1035 550 L930 560 Z" fill="#FCEEA8" opacity="0.54"/>
        <path d="M1110 502 L1230 489 L1230 532 L1110 543 Z" fill="#FCEEA8" opacity="0.62"/>
      </g>

      <!-- Night station platform -->
      <path d="M0 645 L1600 590 L1600 900 L0 900 Z" fill="#0F1F36"/>
      <line x1="0" y1="652" x2="1600" y2="598" stroke="#FCEEA8" stroke-width="5" opacity="0.32"/>

      <!-- Twinkling sky stars -->
      <g fill="#FCEEA8" opacity="0.82">
        <path d="M230 140 L234 128 L238 140 L250 144 L238 148 L234 160 L230 148 L218 144 Z"/>
        <path d="M840 120 L844 108 L848 120 L860 124 L848 128 L844 140 L840 128 L828 124 Z"/>
        <circle cx="460" cy="185" r="2.6" fill="#9CD1FA"/>
        <circle cx="1050" cy="155" r="3" fill="#FFFFFF"/>
        <circle cx="1475" cy="330" r="2.6" fill="#9CD1FA"/>
      </g>
    </svg>
  `),
};
