import { IllustrationPreset } from '../types';
import { makeSvg } from './svgHelper';

export const EXTRA_FOOD_AND_HOME_ILLUSTRATIONS: IllustrationPreset[] = [
  // EXTRA FOOD & TREATS (60)
  {
    id: 'blueberry',
    label: 'Blueberry',
    category: 'Food & Treats',
    keywords: ['blueberry', 'blueberries', 'berry', 'fruit', 'blue'],
    imageUrl: makeSvg('#EFF6FF', `
      <ellipse cx="100" cy="48" rx="18" ry="8" fill="#16A34A"/>
      <circle cx="80" cy="112" r="34" fill="#2563EB"/>
      <circle cx="122" cy="118" r="32" fill="#1D4ED8"/>
      <circle cx="100" cy="90" r="36" fill="#3B82F6"/>
      <polygon points="100,52 90,62 96,64 100,58 104,64 110,62" fill="#1E3A8A"/>
      <circle cx="86" cy="78" r="7" fill="#93C5FD" opacity="0.6"/>
    `),
  },
  {
    id: 'raspberry',
    label: 'Raspberry',
    category: 'Food & Treats',
    keywords: ['raspberry', 'raspberries', 'berry', 'pink', 'red'],
    imageUrl: makeSvg('#FFF1F2', `
      <polygon points="84,50 100,36 116,50 108,58 92,58" fill="#16A34A"/>
      <circle cx="84" cy="74" r="14" fill="#E11D48"/><circle cx="116" cy="74" r="14" fill="#E11D48"/>
      <circle cx="100" cy="70" r="15" fill="#F43F5E"/>
      <circle cx="76" cy="98" r="14" fill="#BE123C"/><circle cx="124" cy="98" r="14" fill="#BE123C"/>
      <circle cx="100" cy="96" r="16" fill="#F43F5E"/>
      <circle cx="86" cy="122" r="14" fill="#E11D48"/><circle cx="114" cy="122" r="14" fill="#E11D48"/>
      <circle cx="100" cy="142" r="14" fill="#BE123C"/>
    `),
  },
  {
    id: 'blackberry',
    label: 'Blackberry',
    category: 'Food & Treats',
    keywords: ['blackberry', 'blackberries', 'berry', 'dark', 'fruit'],
    imageUrl: makeSvg('#F3E8FF', `
      <polygon points="82,48 100,34 118,48 108,56 92,56" fill="#15803D"/>
      <circle cx="84" cy="72" r="14" fill="#312E81"/><circle cx="116" cy="72" r="14" fill="#312E81"/>
      <circle cx="100" cy="68" r="15" fill="#4338CA"/>
      <circle cx="76" cy="96" r="14" fill="#1E1B4B"/><circle cx="124" cy="96" r="14" fill="#1E1B4B"/>
      <circle cx="100" cy="96" r="16" fill="#3730A3"/>
      <circle cx="86" cy="122" r="14" fill="#312E81"/><circle cx="114" cy="122" r="14" fill="#312E81"/>
      <circle cx="100" cy="142" r="14" fill="#1E1B4B"/>
    `),
  },
  {
    id: 'plum',
    label: 'Plum',
    category: 'Food & Treats',
    keywords: ['plum', 'plums', 'purple', 'fruit', 'sweet'],
    imageUrl: makeSvg('#FAF5FF', `
      <rect x="97" y="34" width="6" height="22" rx="3" fill="#78350F"/>
      <ellipse cx="118" cy="44" rx="16" ry="8" fill="#22C55E" transform="rotate(-20 118 44)"/>
      <circle cx="100" cy="108" r="52" fill="#7E22CE"/>
      <path d="M100 56 Q88 108 100 160" stroke="#581C87" stroke-width="4" fill="none"/>
      <circle cx="78" cy="88" r="10" fill="#C084FC" opacity="0.45"/>
    `),
  },
  {
    id: 'apricot',
    label: 'Apricot',
    category: 'Food & Treats',
    keywords: ['apricot', 'apricots', 'nectarine', 'fruit', 'orange'],
    imageUrl: makeSvg('#FFF7ED', `
      <rect x="97" y="36" width="6" height="22" rx="3" fill="#78350F"/>
      <ellipse cx="116" cy="44" rx="15" ry="7" fill="#16A34A" transform="rotate(-18 116 44)"/>
      <circle cx="100" cy="108" r="50" fill="#FB923C"/>
      <path d="M100 58 Q112 108 100 158" stroke="#EA580C" stroke-width="4" fill="none"/>
      <circle cx="76" cy="88" r="9" fill="#FED7AA" opacity="0.65"/>
    `),
  },
  {
    id: 'papaya',
    label: 'Papaya',
    category: 'Food & Treats',
    keywords: ['papaya', 'tropical', 'fruit', 'orange'],
    imageUrl: makeSvg('#FEFCE8', `
      <ellipse cx="100" cy="104" rx="44" ry="62" fill="#F59E0B" transform="rotate(-15 100 104)"/>
      <ellipse cx="100" cy="104" rx="32" ry="50" fill="#FB7185" transform="rotate(-15 100 104)"/>
      <ellipse cx="100" cy="104" rx="14" ry="26" fill="#FFF7ED" transform="rotate(-15 100 104)"/>
      <circle cx="96" cy="92" r="4" fill="#1E293B"/><circle cx="104" cy="102" r="4" fill="#1E293B"/>
      <circle cx="95" cy="112" r="4" fill="#1E293B"/><circle cx="105" cy="116" r="4" fill="#1E293B"/>
    `),
  },
  {
    id: 'fig',
    label: 'Fig',
    category: 'Food & Treats',
    keywords: ['fig', 'figs', 'fruit', 'purple'],
    imageUrl: makeSvg('#FDF4FF', `
      <path d="M100 36 C112 52 142 82 142 118 A42 42 0 1 1 58 118 C58 82 88 52 100 36 Z" fill="#6B21A8"/>
      <circle cx="100" cy="122" r="24" fill="#F43F5E"/>
      <circle cx="94" cy="116" r="2.5" fill="#FEF08A"/><circle cx="106" cy="116" r="2.5" fill="#FEF08A"/>
      <circle cx="100" cy="128" r="2.5" fill="#FEF08A"/>
    `),
  },
  {
    id: 'pomegranate',
    label: 'Pomegranate',
    category: 'Food & Treats',
    keywords: ['pomegranate', 'seeds', 'red', 'fruit'],
    imageUrl: makeSvg('#FFF1F2', `
      <polygon points="84,48 92,32 100,44 108,32 116,48" fill="#BE123C"/>
      <circle cx="100" cy="106" r="52" fill="#E11D48"/>
      <circle cx="100" cy="106" r="34" fill="#FFE4E6"/>
      <circle cx="88" cy="96" r="6" fill="#BE123C"/><circle cx="112" cy="96" r="6" fill="#BE123C"/>
      <circle cx="100" cy="114" r="6" fill="#BE123C"/><circle cx="86" cy="118" r="5" fill="#E11D48"/>
      <circle cx="114" cy="118" r="5" fill="#E11D48"/>
    `),
  },
  {
    id: 'grapefruit',
    label: 'Grapefruit',
    category: 'Food & Treats',
    keywords: ['grapefruit', 'citrus', 'pink', 'breakfast'],
    imageUrl: makeSvg('#FFF1F2', `
      <circle cx="100" cy="100" r="58" fill="#F59E0B"/>
      <circle cx="100" cy="100" r="50" fill="#FEF3C7"/>
      <circle cx="100" cy="100" r="44" fill="#FB7185"/>
      <line x1="100" y1="56" x2="100" y2="144" stroke="#FFF" stroke-width="4"/>
      <line x1="56" y1="100" x2="144" y2="100" stroke="#FFF" stroke-width="4"/>
      <line x1="69" y1="69" x2="131" y2="131" stroke="#FFF" stroke-width="4"/>
      <line x1="131" y1="69" x2="69" y2="131" stroke="#FFF" stroke-width="4"/>
    `),
  },
  {
    id: 'lime',
    label: 'Lime',
    category: 'Food & Treats',
    keywords: ['lime', 'limes', 'green', 'citrus', 'sour'],
    imageUrl: makeSvg('#ECFDF5', `
      <ellipse cx="100" cy="104" rx="54" ry="44" fill="#16A34A"/>
      <ellipse cx="100" cy="104" rx="44" ry="34" fill="#86EFAC"/>
      <ellipse cx="100" cy="104" rx="38" ry="28" fill="#22C55E"/>
      <circle cx="78" cy="88" r="7" fill="#BBF7D0" opacity="0.6"/>
    `),
  },
  {
    id: 'cantaloupe',
    label: 'Cantaloupe / Melon',
    category: 'Food & Treats',
    keywords: ['cantaloupe', 'melon', 'orange', 'fruit'],
    imageUrl: makeSvg('#FFF7ED', `
      <path d="M36 96 A64 64 0 0 0 164 96 Z" fill="#16A34A"/>
      <path d="M46 96 A54 54 0 0 0 154 96 Z" fill="#FDBA74"/>
      <path d="M54 96 A46 46 0 0 0 146 96 Z" fill="#F97316"/>
      <circle cx="88" cy="106" r="3" fill="#FEF3C7"/><circle cx="100" cy="110" r="3" fill="#FEF3C7"/><circle cx="112" cy="106" r="3" fill="#FEF3C7"/>
    `),
  },
  {
    id: 'pea_pod',
    label: 'Peas / Pea Pod',
    category: 'Food & Treats',
    keywords: ['pea', 'peas', 'pod', 'green', 'vegetable'],
    imageUrl: makeSvg('#ECFDF5', `
      <path d="M34 114 Q100 170 168 78 Q154 64 138 78 Q94 128 52 98 Q36 96 34 114 Z" fill="#15803D"/>
      <circle cx="66" cy="112" r="14" fill="#4ADE80"/>
      <circle cx="96" cy="118" r="14" fill="#4ADE80"/>
      <circle cx="126" cy="104" r="14" fill="#4ADE80"/>
    `),
  },
  {
    id: 'bell_pepper',
    label: 'Bell Pepper',
    category: 'Food & Treats',
    keywords: ['pepper', 'bell pepper', 'vegetable', 'sweet pepper'],
    imageUrl: makeSvg('#FEF2F2', `
      <path d="M96 38 Q104 26 114 34" stroke="#16A34A" stroke-width="8" stroke-linecap="round" fill="none"/>
      <ellipse cx="72" cy="110" rx="28" ry="44" fill="#EF4444"/>
      <ellipse cx="128" cy="110" rx="28" ry="44" fill="#DC2626"/>
      <ellipse cx="100" cy="112" rx="26" ry="46" fill="#F87171"/>
      <circle cx="88" cy="86" r="7" fill="#FECACA" opacity="0.7"/>
    `),
  },
  {
    id: 'chili_pepper',
    label: 'Chili Pepper',
    category: 'Food & Treats',
    keywords: ['chili', 'spicy', 'hot pepper', 'red'],
    imageUrl: makeSvg('#FFF7ED', `
      <path d="M126 42 Q138 30 148 38" stroke="#16A34A" stroke-width="8" stroke-linecap="round" fill="none"/>
      <path d="M132 48 C156 80 132 146 52 158 C78 130 96 92 108 50 Z" fill="#EF4444"/>
      <circle cx="118" cy="68" r="6" fill="#FCA5A5" opacity="0.6"/>
    `),
  },
  {
    id: 'cucumber',
    label: 'Cucumber',
    category: 'Food & Treats',
    keywords: ['cucumber', 'vegetable', 'salad', 'green'],
    imageUrl: makeSvg('#ECFDF5', `
      <rect x="44" y="78" width="112" height="44" rx="22" fill="#15803D" transform="rotate(-24 100 100)"/>
      <circle cx="76" cy="108" r="3" fill="#86EFAC"/><circle cx="104" cy="96" r="3" fill="#86EFAC"/><circle cx="128" cy="88" r="3" fill="#86EFAC"/>
    `),
  },
  {
    id: 'eggplant',
    label: 'Eggplant',
    category: 'Food & Treats',
    keywords: ['eggplant', 'aubergine', 'purple', 'vegetable'],
    imageUrl: makeSvg('#FAF5FF', `
      <path d="M100 32 L100 54" stroke="#16A34A" stroke-width="8" stroke-linecap="round"/>
      <path d="M74 62 Q100 44 126 62 L116 74 L100 64 L84 74 Z" fill="#22C55E"/>
      <path d="M76 62 C64 96 58 148 100 160 C142 148 136 96 124 62 Z" fill="#6B21A8"/>
      <ellipse cx="86" cy="102" rx="6" ry="18" fill="#A855F7" opacity="0.45"/>
    `),
  },
  {
    id: 'radish',
    label: 'Radish',
    category: 'Food & Treats',
    keywords: ['radish', 'garden', 'vegetable', 'pink'],
    imageUrl: makeSvg('#FFF1F2', `
      <ellipse cx="86" cy="48" rx="12" ry="22" fill="#22C55E" transform="rotate(-20 86 48)"/>
      <ellipse cx="114" cy="48" rx="12" ry="22" fill="#16A34A" transform="rotate(20 114 48)"/>
      <circle cx="100" cy="108" r="42" fill="#E11D48"/>
      <path d="M70 132 A42 42 0 0 0 130 132 Z" fill="#FFF"/>
      <path d="M100 148 L100 172" stroke="#E2E8F0" stroke-width="5" stroke-linecap="round"/>
    `),
  },
  {
    id: 'turnip',
    label: 'Turnip',
    category: 'Food & Treats',
    keywords: ['turnip', 'root', 'vegetable', 'purple'],
    imageUrl: makeSvg('#FAF5FF', `
      <ellipse cx="88" cy="46" rx="12" ry="24" fill="#16A34A" transform="rotate(-18 88 46)"/>
      <ellipse cx="112" cy="46" rx="12" ry="24" fill="#22C55E" transform="rotate(18 112 46)"/>
      <circle cx="100" cy="108" r="44" fill="#F8FAFC" stroke="#CBD5E1" stroke-width="2"/>
      <path d="M58 96 A44 44 0 0 1 142 96 Z" fill="#A855F7"/>
      <path d="M100 150 L100 172" stroke="#CBD5E1" stroke-width="5" stroke-linecap="round"/>
    `),
  },
  {
    id: 'celery',
    label: 'Celery',
    category: 'Food & Treats',
    keywords: ['celery', 'stalk', 'green', 'crunchy'],
    imageUrl: makeSvg('#ECFDF5', `
      <rect x="80" y="64" width="16" height="104" rx="8" fill="#4ADE80"/>
      <rect x="104" y="64" width="16" height="104" rx="8" fill="#22C55E"/>
      <circle cx="80" cy="52" r="14" fill="#16A34A"/><circle cx="100" cy="44" r="16" fill="#22C55E"/><circle cx="120" cy="52" r="14" fill="#15803D"/>
    `),
  },
  {
    id: 'lettuce',
    label: 'Lettuce',
    category: 'Food & Treats',
    keywords: ['lettuce', 'salad', 'leaf', 'green'],
    imageUrl: makeSvg('#DCFCE7', `
      <circle cx="72" cy="98" r="34" fill="#16A34A"/>
      <circle cx="128" cy="98" r="34" fill="#16A34A"/>
      <circle cx="100" cy="76" r="36" fill="#22C55E"/>
      <circle cx="100" cy="116" r="38" fill="#4ADE80"/>
      <path d="M84 114 Q100 94 116 114" stroke="#BBF7D0" stroke-width="4" fill="none"/>
    `),
  },
  {
    id: 'cabbage',
    label: 'Cabbage',
    category: 'Food & Treats',
    keywords: ['cabbage', 'vegetable', 'green', 'farm'],
    imageUrl: makeSvg('#ECFDF5', `
      <circle cx="100" cy="104" r="54" fill="#22C55E"/>
      <path d="M60 88 Q100 128 140 88" stroke="#15803D" stroke-width="5" fill="none"/>
      <path d="M68 124 Q100 90 132 124" stroke="#86EFAC" stroke-width="5" fill="none"/>
      <circle cx="100" cy="104" r="24" fill="#4ADE80" opacity="0.65"/>
    `),
  },
  {
    id: 'cauliflower',
    label: 'Cauliflower',
    category: 'Food & Treats',
    keywords: ['cauliflower', 'vegetable', 'white', 'healthy'],
    imageUrl: makeSvg('#F0FDF4', `
      <ellipse cx="64" cy="132" rx="28" ry="18" fill="#16A34A" transform="rotate(-24 64 132)"/>
      <ellipse cx="136" cy="132" rx="28" ry="18" fill="#16A34A" transform="rotate(24 136 132)"/>
      <circle cx="78" cy="96" r="24" fill="#F8FAFC" stroke="#E2E8F0" stroke-width="2"/>
      <circle cx="122" cy="96" r="24" fill="#F8FAFC" stroke="#E2E8F0" stroke-width="2"/>
      <circle cx="100" cy="76" r="28" fill="#FFF" stroke="#E2E8F0" stroke-width="2"/>
      <circle cx="100" cy="112" r="24" fill="#FFF"/>
    `),
  },
  {
    id: 'asparagus',
    label: 'Asparagus',
    category: 'Food & Treats',
    keywords: ['asparagus', 'spears', 'green', 'vegetable'],
    imageUrl: makeSvg('#ECFDF5', `
      <rect x="64" y="64" width="14" height="102" rx="7" fill="#16A34A"/>
      <polygon points="62,68 71,38 80,68" fill="#14532D"/>
      <rect x="93" y="54" width="14" height="112" rx="7" fill="#22C55E"/>
      <polygon points="91,58 100,28 109,58" fill="#15803D"/>
      <rect x="122" y="68" width="14" height="98" rx="7" fill="#16A34A"/>
      <polygon points="120,72 129,42 138,72" fill="#14532D"/>
    `),
  },
  {
    id: 'pie',
    label: 'Pie',
    category: 'Food & Treats',
    keywords: ['pie', 'apple pie', 'bakery', 'dessert'],
    imageUrl: makeSvg('#FEF3C7', `
      <ellipse cx="100" cy="124" rx="64" ry="28" fill="#D97706"/>
      <ellipse cx="100" cy="108" rx="60" ry="26" fill="#F59E0B"/>
      <ellipse cx="100" cy="106" rx="50" ry="20" fill="#EF4444"/>
      <path d="M60 100 L140 100 M68 112 L132 112 M84 90 L84 122 M116 90 L116 122" stroke="#FDE68A" stroke-width="6" stroke-linecap="round"/>
    `),
  },
  {
    id: 'waffle',
    label: 'Waffle',
    category: 'Food & Treats',
    keywords: ['waffle', 'waffles', 'breakfast', 'syrup'],
    imageUrl: makeSvg('#FFFBEB', `
      <circle cx="100" cy="102" r="56" fill="#F59E0B"/>
      <circle cx="100" cy="102" r="46" fill="#FBBF24"/>
      <path d="M68 84 H132 M64 102 H136 M68 120 H132 M82 68 V136 M100 64 V140 M118 68 V136" stroke="#D97706" stroke-width="4" stroke-linecap="round"/>
      <rect x="88" y="88" width="24" height="20" rx="4" fill="#FEF08A"/>
    `),
  },
  {
    id: 'bagel',
    label: 'Bagel',
    category: 'Food & Treats',
    keywords: ['bagel', 'bakery', 'breakfast', 'bread'],
    imageUrl: makeSvg('#FEF3C7', `
      <circle cx="100" cy="102" r="54" fill="#D97706"/>
      <circle cx="100" cy="102" r="20" fill="#FEF3C7"/>
      <circle cx="72" cy="76" r="3" fill="#FFF"/><circle cx="124" cy="78" r="3" fill="#FFF"/>
      <circle cx="64" cy="108" r="3" fill="#FFF"/><circle cx="136" cy="112" r="3" fill="#FFF"/>
      <circle cx="96" cy="138" r="3" fill="#FFF"/>
    `),
  },
  {
    id: 'toast',
    label: 'Toast',
    category: 'Food & Treats',
    keywords: ['toast', 'bread', 'breakfast', 'jam'],
    imageUrl: makeSvg('#FFF7ED', `
      <path d="M52 72 Q52 46 100 46 Q148 46 148 72 L140 152 Q140 160 132 160 L68 160 Q60 160 60 152 Z" fill="#B45309"/>
      <path d="M60 76 Q60 56 100 56 Q140 56 140 76 L133 148 L67 148 Z" fill="#FDE68A"/>
      <rect x="80" y="90" width="40" height="36" rx="10" fill="#F43F5E" opacity="0.85"/>
    `),
  },
  {
    id: 'jam_jar',
    label: 'Jam Jar',
    category: 'Food & Treats',
    keywords: ['jam', 'jelly', 'jar', 'strawberry'],
    imageUrl: makeSvg('#FFF1F2', `
      <rect x="64" y="64" width="72" height="92" rx="16" fill="#E11D48"/>
      <rect x="68" y="46" width="64" height="18" rx="6" fill="#F59E0B"/>
      <rect x="74" y="92" width="52" height="36" rx="6" fill="#FFF"/>
      <circle cx="100" cy="110" r="10" fill="#F43F5E"/>
    `),
  },
  {
    id: 'butter',
    label: 'Butter',
    category: 'Food & Treats',
    keywords: ['butter', 'cooking', 'breakfast', 'yellow'],
    imageUrl: makeSvg('#FEFCE8', `
      <ellipse cx="100" cy="136" rx="70" ry="18" fill="#E2E8F0"/>
      <rect x="56" y="88" width="88" height="44" rx="6" fill="#FACC15"/>
      <polygon points="56,88 76,72 152,72 144,88" fill="#FEF08A"/>
    `),
  },
  {
    id: 'yogurt',
    label: 'Yogurt',
    category: 'Food & Treats',
    keywords: ['yogurt', 'snack', 'dairy', 'healthy'],
    imageUrl: makeSvg('#FDF2F8', `
      <polygon points="62,76 138,76 126,154 74,154" fill="#FFF" stroke="#F472B6" stroke-width="4"/>
      <rect x="56" y="62" width="88" height="16" rx="6" fill="#F472B6"/>
      <circle cx="100" cy="116" r="16" fill="#FBCFE8"/>
      <circle cx="100" cy="116" r="7" fill="#E11D48"/>
    `),
  },
  {
    id: 'cupcake',
    label: 'Cupcake',
    category: 'Food & Treats',
    keywords: ['cupcake', 'muffin', 'frosting', 'sweet'],
    imageUrl: makeSvg('#FCE7F3', `
      <polygon points="62,106 138,106 126,158 74,158" fill="#38BDF8"/>
      <ellipse cx="100" cy="92" rx="44" ry="22" fill="#F472B6"/>
      <ellipse cx="100" cy="72" rx="32" ry="18" fill="#F9A8D4"/>
      <circle cx="100" cy="48" r="10" fill="#EF4444"/>
      <line x1="82" y1="112" x2="86" y2="152" stroke="#0284C7" stroke-width="3"/>
      <line x1="118" y1="112" x2="114" y2="152" stroke="#0284C7" stroke-width="3"/>
    `),
  },
  {
    id: 'brownie',
    label: 'Brownie',
    category: 'Food & Treats',
    keywords: ['brownie', 'chocolate', 'fudge', 'dessert'],
    imageUrl: makeSvg('#FEF3C7', `
      <polygon points="48,106 100,76 152,106 100,136" fill="#78350F"/>
      <polygon points="48,106 100,136 100,160 48,130" fill="#451A03"/>
      <polygon points="152,106 100,136 100,160 152,130" fill="#5C2D12"/>
      <circle cx="100" cy="94" r="10" fill="#FDE68A"/>
    `),
  },
  {
    id: 'macaron',
    label: 'Macaron',
    category: 'Food & Treats',
    keywords: ['macaron', 'cookie', 'sweet', 'bakery'],
    imageUrl: makeSvg('#FAF5FF', `
      <path d="M48 92 A52 34 0 0 1 152 92 Z" fill="#C084FC"/>
      <rect x="46" y="92" width="108" height="18" rx="9" fill="#FFF"/>
      <path d="M48 110 A52 30 0 0 0 152 110 Z" fill="#A855F7"/>
    `),
  },
  {
    id: 'candy_cane',
    label: 'Candy Cane',
    category: 'Food & Treats',
    keywords: ['candy cane', 'christmas', 'peppermint', 'sweet'],
    imageUrl: makeSvg('#FEF2F2', `
      <path d="M124 84 A26 26 0 0 0 72 84 L72 162" stroke="#FFF" stroke-width="22" stroke-linecap="round" fill="none"/>
      <path d="M124 84 A26 26 0 0 0 72 84 L72 162" stroke="#EF4444" stroke-width="22" stroke-dasharray="14 14" stroke-linecap="round" fill="none"/>
    `),
  },
  {
    id: 'lollipop',
    label: 'Lollipop',
    category: 'Food & Treats',
    keywords: ['lollipop', 'candy', 'swirl', 'sweet'],
    imageUrl: makeSvg('#FCE7F3', `
      <rect x="96" y="114" width="8" height="60" rx="4" fill="#CBD5E1"/>
      <circle cx="100" cy="82" r="44" fill="#F43F5E"/>
      <path d="M100 82 m0,-28 a28,28 0 1,1 -20,8" stroke="#FFF" stroke-width="7" stroke-linecap="round" fill="none"/>
      <circle cx="100" cy="82" r="10" fill="#FACC15"/>
    `),
  },
  {
    id: 'gummy_bear',
    label: 'Gummy Bear',
    category: 'Food & Treats',
    keywords: ['gummy', 'candy', 'bear', 'sweet'],
    imageUrl: makeSvg('#ECFDF5', `
      <circle cx="72" cy="54" r="12" fill="#10B981"/><circle cx="128" cy="54" r="12" fill="#10B981"/>
      <circle cx="100" cy="76" r="28" fill="#34D399"/>
      <ellipse cx="100" cy="126" rx="34" ry="36" fill="#10B981"/>
      <circle cx="68" cy="116" r="14" fill="#34D399"/><circle cx="132" cy="116" r="14" fill="#34D399"/>
      <circle cx="78" cy="158" r="14" fill="#34D399"/><circle cx="122" cy="158" r="14" fill="#34D399"/>
      <circle cx="90" cy="72" r="3" fill="#064E3B"/><circle cx="110" cy="72" r="3" fill="#064E3B"/>
    `),
  },
  {
    id: 'marshmallow',
    label: 'Marshmallow',
    category: 'Food & Treats',
    keywords: ['marshmallow', 'campfire', 'smores', 'fluffy'],
    imageUrl: makeSvg('#EFF6FF', `
      <rect x="64" y="58" width="72" height="86" rx="22" fill="#FFF" stroke="#CBD5E1" stroke-width="3"/>
      <ellipse cx="100" cy="64" rx="32" ry="10" fill="#F1F5F9"/>
      <circle cx="88" cy="96" r="4" fill="#334155"/><circle cx="112" cy="96" r="4" fill="#334155"/>
      <path d="M90 110 Q100 118 110 110" stroke="#F43F5E" stroke-width="3" fill="none" stroke-linecap="round"/>
    `),
  },
  {
    id: 'cotton_candy',
    label: 'Cotton Candy',
    category: 'Food & Treats',
    keywords: ['cotton candy', 'carnival', 'fair', 'pink'],
    imageUrl: makeSvg('#FDF4FF', `
      <polygon points="90,118 110,118 104,174 96,174" fill="#F8FAFC" stroke="#CBD5E1" stroke-width="2"/>
      <circle cx="76" cy="84" r="30" fill="#F472B6"/>
      <circle cx="124" cy="84" r="30" fill="#F9A8D4"/>
      <circle cx="100" cy="62" r="34" fill="#F472B6"/>
      <circle cx="100" cy="96" r="32" fill="#FBCFE8"/>
    `),
  },
  {
    id: 'lemonade',
    label: 'Lemonade',
    category: 'Food & Treats',
    keywords: ['lemonade', 'drink', 'summer', 'juice'],
    imageUrl: makeSvg('#FEFCE8', `
      <line x1="114" y1="36" x2="104" y2="82" stroke="#EF4444" stroke-width="7" stroke-linecap="round"/>
      <polygon points="68,66 132,66 122,158 78,158" fill="#FEF08A" stroke="#CA8A04" stroke-width="4"/>
      <circle cx="132" cy="66" r="18" fill="#FACC15" stroke="#CA8A04" stroke-width="3"/>
      <rect x="80" y="96" width="14" height="14" rx="3" fill="#FFF" opacity="0.7"/>
    `),
  },
  {
    id: 'hot_cocoa',
    label: 'Hot Cocoa',
    category: 'Food & Treats',
    keywords: ['hot cocoa', 'chocolate', 'mug', 'winter'],
    imageUrl: makeSvg('#FFF7ED', `
      <circle cx="138" cy="114" r="18" fill="none" stroke="#EF4444" stroke-width="10"/>
      <rect x="58" y="82" width="76" height="72" rx="14" fill="#EF4444"/>
      <ellipse cx="96" cy="82" rx="38" ry="12" fill="#78350F"/>
      <rect x="76" y="72" width="14" height="12" rx="3" fill="#FFF"/>
      <rect x="96" y="74" width="14" height="12" rx="3" fill="#FFF"/>
    `),
  },
  {
    id: 'milkshake',
    label: 'Milkshake',
    category: 'Food & Treats',
    keywords: ['milkshake', 'shake', 'ice cream', 'strawberry'],
    imageUrl: makeSvg('#FDF2F8', `
      <line x1="116" y1="26" x2="106" y2="76" stroke="#38BDF8" stroke-width="7" stroke-linecap="round"/>
      <polygon points="68,78 132,78 118,150 82,150" fill="#F9A8D4"/>
      <rect x="92" y="150" width="16" height="16" fill="#CBD5E1"/>
      <ellipse cx="100" cy="168" rx="30" ry="6" fill="#CBD5E1"/>
      <circle cx="100" cy="66" r="24" fill="#FFF"/>
      <circle cx="100" cy="40" r="8" fill="#E11D48"/>
    `),
  },
  {
    id: 'boba_tea',
    label: 'Boba Tea',
    category: 'Food & Treats',
    keywords: ['boba', 'bubble tea', 'milk tea', 'drink'],
    imageUrl: makeSvg('#FFFBEB', `
      <line x1="100" y1="28" x2="100" y2="86" stroke="#7C3AED" stroke-width="10" stroke-linecap="round"/>
      <polygon points="68,66 132,66 122,158 78,158" fill="#FDE68A" stroke="#D97706" stroke-width="3"/>
      <rect x="64" y="58" width="72" height="12" rx="6" fill="#A855F7"/>
      <circle cx="88" cy="144" r="6" fill="#1E293B"/><circle cx="104" cy="146" r="6" fill="#1E293B"/>
      <circle cx="114" cy="136" r="6" fill="#1E293B"/><circle cx="94" cy="132" r="6" fill="#1E293B"/>
    `),
  },
  {
    id: 'spaghetti',
    label: 'Spaghetti',
    category: 'Food & Treats',
    keywords: ['spaghetti', 'pasta', 'italian', 'dinner'],
    imageUrl: makeSvg('#FEF2F2', `
      <ellipse cx="100" cy="124" rx="64" ry="28" fill="#F8FAFC" stroke="#CBD5E1" stroke-width="3"/>
      <ellipse cx="100" cy="108" rx="46" ry="24" fill="#FACC15"/>
      <ellipse cx="100" cy="98" rx="32" ry="16" fill="#EF4444"/>
      <circle cx="88" cy="96" r="9" fill="#92400E"/><circle cx="112" cy="98" r="9" fill="#92400E"/><circle cx="100" cy="86" r="9" fill="#78350F"/>
    `),
  },
  {
    id: 'sushi',
    label: 'Sushi',
    category: 'Food & Treats',
    keywords: ['sushi', 'rice', 'fish', 'japanese'],
    imageUrl: makeSvg('#ECFDF5', `
      <ellipse cx="100" cy="116" rx="56" ry="34" fill="#1E293B"/>
      <ellipse cx="100" cy="94" rx="56" ry="26" fill="#FFF"/>
      <circle cx="100" cy="94" r="18" fill="#F97316"/>
      <circle cx="100" cy="94" r="7" fill="#16A34A"/>
    `),
  },
  {
    id: 'dumpling',
    label: 'Dumpling',
    category: 'Food & Treats',
    keywords: ['dumpling', 'bao', 'dim sum', 'food'],
    imageUrl: makeSvg('#FFF7ED', `
      <path d="M46 122 C46 72 154 72 154 122 Q154 146 100 146 Q46 146 46 122 Z" fill="#FEF3C7" stroke="#D97706" stroke-width="3"/>
      <path d="M76 80 Q88 94 100 80 Q112 94 124 80" stroke="#D97706" stroke-width="3" fill="none"/>
      <circle cx="88" cy="114" r="4" fill="#1E293B"/><circle cx="112" cy="114" r="4" fill="#1E293B"/>
      <path d="M94 124 Q100 130 106 124" stroke="#F43F5E" stroke-width="3" fill="none" stroke-linecap="round"/>
    `),
  },
  {
    id: 'omelette',
    label: 'Omelette',
    category: 'Food & Treats',
    keywords: ['omelette', 'egg', 'breakfast', 'pan'],
    imageUrl: makeSvg('#FFFBEB', `
      <circle cx="100" cy="100" r="62" fill="#334155"/>
      <rect x="148" y="92" width="38" height="16" rx="8" fill="#1E293B"/>
      <path d="M56 112 A46 38 0 0 1 144 112 Z" fill="#FACC15"/>
      <circle cx="88" cy="94" r="5" fill="#EF4444"/><circle cx="112" cy="96" r="5" fill="#22C55E"/>
    `),
  },
  {
    id: 'steak',
    label: 'Steak / Meat',
    category: 'Food & Treats',
    keywords: ['steak', 'meat', 'grill', 'dinner'],
    imageUrl: makeSvg('#FEF2F2', `
      <path d="M48 96 C48 64 136 58 152 94 C164 124 132 148 92 146 C60 144 48 124 48 96 Z" fill="#991B1B"/>
      <path d="M58 98 C58 74 130 70 142 96 C150 118 126 136 92 134 C68 132 58 118 58 98 Z" fill="#DC2626"/>
      <circle cx="120" cy="100" r="10" fill="#FEF2F2"/>
    `),
  },
  {
    id: 'crepe',
    label: 'Crepe',
    category: 'Food & Treats',
    keywords: ['crepe', 'dessert', 'fruit', 'sweet'],
    imageUrl: makeSvg('#FDF2F8', `
      <polygon points="48,74 152,74 100,168" fill="#FDE68A" stroke="#D97706" stroke-width="3"/>
      <circle cx="84" cy="68" r="14" fill="#EF4444"/><circle cx="116" cy="68" r="14" fill="#3B82F6"/>
      <circle cx="100" cy="64" r="16" fill="#FFF"/>
    `),
  },
  {
    id: 'baguette',
    label: 'Baguette',
    category: 'Food & Treats',
    keywords: ['baguette', 'bread', 'french', 'bakery'],
    imageUrl: makeSvg('#FEF3C7', `
      <rect x="34" y="82" width="132" height="36" rx="18" fill="#D97706" transform="rotate(-24 100 100)"/>
      <line x1="72" y1="100" x2="84" y2="114" stroke="#FEF3C7" stroke-width="5" stroke-linecap="round"/>
      <line x1="96" y1="90" x2="108" y2="104" stroke="#FEF3C7" stroke-width="5" stroke-linecap="round"/>
      <line x1="120" y1="80" x2="132" y2="94" stroke="#FEF3C7" stroke-width="5" stroke-linecap="round"/>
    `),
  },
  {
    id: 'cereal',
    label: 'Cereal Bowl',
    category: 'Food & Treats',
    keywords: ['cereal', 'bowl', 'breakfast', 'milk'],
    imageUrl: makeSvg('#EFF6FF', `
      <ellipse cx="100" cy="94" rx="58" ry="18" fill="#F8FAFC" stroke="#38BDF8" stroke-width="4"/>
      <path d="M42 94 A58 58 0 0 0 158 94 Z" fill="#38BDF8"/>
      <circle cx="76" cy="92" r="8" fill="#F59E0B"/><circle cx="100" cy="88" r="8" fill="#F43F5E"/>
      <circle cx="122" cy="94" r="8" fill="#10B981"/><circle cx="90" cy="98" r="7" fill="#FACC15"/>
    `),
  },
  {
    id: 'oatmeal',
    label: 'Oatmeal',
    category: 'Food & Treats',
    keywords: ['oatmeal', 'porridge', 'breakfast', 'warm'],
    imageUrl: makeSvg('#FFFBEB', `
      <path d="M44 98 A56 54 0 0 0 156 98 Z" fill="#F59E0B"/>
      <ellipse cx="100" cy="98" rx="56" ry="18" fill="#FEF3C7"/>
      <circle cx="86" cy="96" r="7" fill="#EF4444"/><circle cx="114" cy="96" r="7" fill="#2563EB"/>
    `),
  },
  {
    id: 'salad',
    label: 'Salad',
    category: 'Food & Treats',
    keywords: ['salad', 'greens', 'healthy', 'bowl'],
    imageUrl: makeSvg('#ECFDF5', `
      <circle cx="76" cy="84" r="22" fill="#22C55E"/><circle cx="124" cy="84" r="22" fill="#16A34A"/>
      <circle cx="100" cy="78" r="24" fill="#4ADE80"/>
      <circle cx="84" cy="86" r="7" fill="#EF4444"/><circle cx="116" cy="88" r="7" fill="#F59E0B"/>
      <path d="M42 98 A58 54 0 0 0 158 98 Z" fill="#E2E8F0"/>
    `),
  },
  {
    id: 'pickle',
    label: 'Pickle',
    category: 'Food & Treats',
    keywords: ['pickle', 'pickles', 'sour', 'green'],
    imageUrl: makeSvg('#ECFDF5', `
      <rect x="76" y="40" width="48" height="120" rx="24" fill="#15803D" transform="rotate(14 100 100)"/>
      <circle cx="92" cy="74" r="5" fill="#14532D"/><circle cx="110" cy="100" r="5" fill="#14532D"/><circle cx="88" cy="126" r="5" fill="#14532D"/>
    `),
  },
  {
    id: 'olive',
    label: 'Olive',
    category: 'Food & Treats',
    keywords: ['olive', 'olives', 'green', 'mediterranean'],
    imageUrl: makeSvg('#F0FDF4', `
      <ellipse cx="100" cy="104" rx="38" ry="50" fill="#65A30D" transform="rotate(-14 100 104)"/>
      <circle cx="92" cy="68" r="12" fill="#EF4444"/>
      <ellipse cx="114" cy="108" rx="6" ry="14" fill="#BEF264" opacity="0.55"/>
    `),
  },
  {
    id: 'peanut',
    label: 'Peanut',
    category: 'Food & Treats',
    keywords: ['peanut', 'peanuts', 'nut', 'snack'],
    imageUrl: makeSvg('#FEF3C7', `
      <circle cx="100" cy="74" r="28" fill="#D97706"/>
      <circle cx="100" cy="128" r="32" fill="#D97706"/>
      <rect x="82" y="76" width="36" height="46" fill="#D97706"/>
      <path d="M88 62 V140 M112 62 V140" stroke="#B45309" stroke-width="3"/>
    `),
  },
  {
    id: 'almond',
    label: 'Almond',
    category: 'Food & Treats',
    keywords: ['almond', 'almonds', 'nut', 'healthy'],
    imageUrl: makeSvg('#FFF7ED', `
      <path d="M100 38 C134 72 138 128 100 158 C62 128 66 72 100 38 Z" fill="#B45309"/>
      <path d="M100 54 V144 M84 82 L88 128 M116 82 L112 128" stroke="#78350F" stroke-width="3" fill="none"/>
    `),
  },
  {
    id: 'walnut',
    label: 'Walnut',
    category: 'Food & Treats',
    keywords: ['walnut', 'nut', 'autumn', 'shell'],
    imageUrl: makeSvg('#FEF3C7', `
      <ellipse cx="100" cy="102" rx="46" ry="52" fill="#92400E"/>
      <line x1="100" y1="50" x2="100" y2="154" stroke="#451A03" stroke-width="4"/>
      <path d="M74 80 Q86 92 74 108 Q86 122 74 134" stroke="#78350F" stroke-width="4" fill="none"/>
      <path d="M126 80 Q114 92 126 108 Q114 122 126 134" stroke="#78350F" stroke-width="4" fill="none"/>
    `),
  },
  {
    id: 'chestnut',
    label: 'Chestnut',
    category: 'Food & Treats',
    keywords: ['chestnut', 'autumn', 'roast', 'nut'],
    imageUrl: makeSvg('#FFF7ED', `
      <path d="M100 44 C138 72 148 120 132 146 Q100 160 68 146 C52 120 62 72 100 44 Z" fill="#78350F"/>
      <ellipse cx="100" cy="138" rx="34" ry="14" fill="#FDE68A"/>
    `),
  },
  {
    id: 'gingerbread',
    label: 'Gingerbread Man',
    category: 'Food & Treats',
    keywords: ['gingerbread', 'cookie', 'christmas', 'holiday'],
    imageUrl: makeSvg('#FEF3C7', `
      <rect x="44" y="88" width="112" height="22" rx="11" fill="#B45309"/>
      <rect x="74" y="122" width="22" height="46" rx="11" fill="#B45309"/>
      <rect x="104" y="122" width="22" height="46" rx="11" fill="#B45309"/>
      <rect x="74" y="78" width="52" height="64" rx="20" fill="#B45309"/>
      <circle cx="100" cy="60" r="26" fill="#B45309"/>
      <circle cx="91" cy="56" r="4" fill="#FFF"/><circle cx="109" cy="56" r="4" fill="#FFF"/>
      <circle cx="100" cy="98" r="5" fill="#EF4444"/><circle cx="100" cy="116" r="5" fill="#22C55E"/>
    `),
  },
  {
    id: 'pancake_syrup',
    label: 'Maple Syrup',
    category: 'Food & Treats',
    keywords: ['syrup', 'maple', 'bottle', 'pancake'],
    imageUrl: makeSvg('#FFFBEB', `
      <rect x="86" y="34" width="28" height="14" rx="4" fill="#EF4444"/>
      <path d="M84 48 L64 88 L64 156 Q64 166 74 166 L126 166 Q136 166 136 156 L136 88 L116 48 Z" fill="#D97706"/>
      <rect x="76" y="96" width="48" height="40" rx="8" fill="#FEF3C7"/>
      <polygon points="100,104 108,116 116,114 106,126 100,122 94,126 84,114 92,116" fill="#EF4444"/>
    `),
  },

  // EXTRA SCHOOL & HOME (45)
  {
    id: 'desk',
    label: 'Desk',
    category: 'School & Home',
    keywords: ['desk', 'table', 'study', 'classroom', 'homework'],
    imageUrl: makeSvg('#EFF6FF', `
      <rect x="38" y="76" width="124" height="14" rx="5" fill="#B45309"/>
      <rect x="48" y="90" width="12" height="66" rx="4" fill="#78350F"/>
      <rect x="140" y="90" width="12" height="66" rx="4" fill="#78350F"/>
      <rect x="96" y="90" width="48" height="36" rx="4" fill="#D97706"/>
      <circle cx="120" cy="108" r="4" fill="#FEF08A"/>
    `),
  },
  {
    id: 'bookshelf',
    label: 'Bookshelf',
    category: 'School & Home',
    keywords: ['bookshelf', 'library', 'books', 'shelf'],
    imageUrl: makeSvg('#FEF3C7', `
      <rect x="46" y="40" width="108" height="122" rx="8" fill="#92400E"/>
      <rect x="56" y="50" width="88" height="44" fill="#451A03"/>
      <rect x="56" y="104" width="88" height="44" fill="#451A03"/>
      <rect x="62" y="56" width="14" height="38" fill="#EF4444"/><rect x="78" y="58" width="14" height="36" fill="#3B82F6"/><rect x="94" y="54" width="14" height="40" fill="#10B981"/>
      <rect x="64" y="110" width="14" height="38" fill="#F59E0B"/><rect x="80" y="112" width="14" height="36" fill="#A855F7"/>
    `),
  },
  {
    id: 'globe',
    label: 'Globe',
    category: 'School & Home',
    keywords: ['globe', 'world', 'geography', 'earth', 'map'],
    imageUrl: makeSvg('#E0F2FE', `
      <path d="M56 146 H144 L132 162 H68 Z" fill="#78350F"/>
      <path d="M100 138 V148" stroke="#78350F" stroke-width="8"/>
      <path d="M100 38 A56 56 0 0 1 100 142" fill="none" stroke="#94A3B8" stroke-width="8"/>
      <circle cx="100" cy="90" r="42" fill="#0EA5E9"/>
      <path d="M74 74 Q94 64 106 82 Q92 98 76 92 Z" fill="#22C55E"/>
      <path d="M108 98 Q128 94 128 114 Q112 124 102 110 Z" fill="#22C55E"/>
    `),
  },
  {
    id: 'calculator',
    label: 'Calculator',
    category: 'School & Home',
    keywords: ['calculator', 'math', 'numbers', 'add', 'count'],
    imageUrl: makeSvg('#F1F5F9', `
      <rect x="56" y="34" width="88" height="132" rx="14" fill="#334155"/>
      <rect x="68" y="46" width="64" height="28" rx="6" fill="#BBF7D0"/>
      <rect x="68" y="86" width="16" height="16" rx="4" fill="#94A3B8"/><rect x="92" y="86" width="16" height="16" rx="4" fill="#94A3B8"/><rect x="116" y="86" width="16" height="16" rx="4" fill="#F59E0B"/>
      <rect x="68" y="110" width="16" height="16" rx="4" fill="#94A3B8"/><rect x="92" y="110" width="16" height="16" rx="4" fill="#94A3B8"/><rect x="116" y="110" width="16" height="16" rx="4" fill="#F59E0B"/>
      <rect x="68" y="134" width="40" height="16" rx="4" fill="#94A3B8"/><rect x="116" y="134" width="16" height="16" rx="4" fill="#10B981"/>
    `),
  },
  {
    id: 'microscope',
    label: 'Microscope',
    category: 'School & Home',
    keywords: ['microscope', 'science', 'lab', 'biology'],
    imageUrl: makeSvg('#EEF2FF', `
      <rect x="54" y="148" width="92" height="16" rx="6" fill="#334155"/>
      <path d="M124 148 Q144 98 114 66" stroke="#475569" stroke-width="12" fill="none" stroke-linecap="round"/>
      <rect x="78" y="42" width="18" height="54" rx="5" fill="#0EA5E9" transform="rotate(24 88 70)"/>
      <rect x="68" y="120" width="44" height="8" rx="3" fill="#64748B"/>
    `),
  },
  {
    id: 'test_tube',
    label: 'Test Tube',
    category: 'School & Home',
    keywords: ['test tube', 'science', 'chemistry', 'potion'],
    imageUrl: makeSvg('#ECFDF5', `
      <rect x="80" y="42" width="40" height="118" rx="20" fill="#FFF" stroke="#38BDF8" stroke-width="5"/>
      <rect x="74" y="36" width="52" height="10" rx="5" fill="#0EA5E9"/>
      <path d="M84 98 H116 V140 A16 16 0 0 1 84 140 Z" fill="#10B981"/>
      <circle cx="96" cy="116" r="4" fill="#FFF"/><circle cx="106" cy="128" r="3" fill="#FFF"/>
    `),
  },
  {
    id: 'beaker',
    label: 'Beaker / Flask',
    category: 'School & Home',
    keywords: ['beaker', 'flask', 'science', 'experiment'],
    imageUrl: makeSvg('#FAF5FF', `
      <path d="M84 40 H116 V70 L146 144 Q150 156 136 156 H64 Q50 156 54 144 L84 70 Z" fill="#FFF" stroke="#8B5CF6" stroke-width="5"/>
      <path d="M64 114 H136 L144 144 Q146 152 136 152 H64 Q54 152 56 144 Z" fill="#A855F7"/>
      <circle cx="90" cy="132" r="5" fill="#FDE047"/><circle cx="110" cy="126" r="4" fill="#FDE047"/>
    `),
  },
  {
    id: 'protractor',
    label: 'Protractor',
    category: 'School & Home',
    keywords: ['protractor', 'geometry', 'math', 'measure'],
    imageUrl: makeSvg('#E0F2FE', `
      <path d="M36 134 A64 64 0 0 1 164 134 Z" fill="#BAE6FD" stroke="#0284C7" stroke-width="5"/>
      <path d="M64 134 A36 36 0 0 1 136 134 Z" fill="#E0F2FE" stroke="#0284C7" stroke-width="4"/>
      <line x1="100" y1="70" x2="100" y2="86" stroke="#0284C7" stroke-width="4"/>
    `),
  },
  {
    id: 'stapler',
    label: 'Stapler',
    category: 'School & Home',
    keywords: ['stapler', 'office', 'school', 'paper'],
    imageUrl: makeSvg('#FEE2E2', `
      <rect x="44" y="120" width="112" height="18" rx="6" fill="#475569"/>
      <polygon points="44,120 144,72 152,92 48,128" fill="#EF4444"/>
    `),
  },
  {
    id: 'paperclip',
    label: 'Paperclip',
    category: 'School & Home',
    keywords: ['paperclip', 'clip', 'office', 'school'],
    imageUrl: makeSvg('#E0F2FE', `
      <path d="M76 58 V130 A24 24 0 0 0 124 130 V64 A16 16 0 0 0 92 64 V122 A8 8 0 0 0 108 122 V72" stroke="#0284C7" stroke-width="9" stroke-linecap="round" fill="none"/>
    `),
  },
  {
    id: 'tape_roll',
    label: 'Tape',
    category: 'School & Home',
    keywords: ['tape', 'craft', 'sticky', 'school'],
    imageUrl: makeSvg('#FEFCE8', `
      <circle cx="96" cy="102" r="48" fill="#38BDF8"/>
      <circle cx="96" cy="102" r="24" fill="#FEFCE8"/>
      <polygon points="134,116 164,132 146,144 124,132" fill="#E0F2FE" stroke="#94A3B8" stroke-width="2"/>
    `),
  },
  {
    id: 'folder_doc',
    label: 'Folder',
    category: 'School & Home',
    keywords: ['folder', 'files', 'school', 'organize'],
    imageUrl: makeSvg('#FEF9C3', `
      <path d="M40 58 H84 L96 72 H160 V148 H40 Z" fill="#F59E0B" stroke="#D97706" stroke-width="4" stroke-linejoin="round"/>
      <rect x="40" y="76" width="120" height="72" rx="8" fill="#FBBF24"/>
    `),
  },
  {
    id: 'envelope',
    label: 'Envelope / Mail',
    category: 'School & Home',
    keywords: ['envelope', 'mail', 'letter', 'post'],
    imageUrl: makeSvg('#EFF6FF', `
      <rect x="38" y="62" width="124" height="78" rx="10" fill="#FFF" stroke="#3B82F6" stroke-width="5"/>
      <polyline points="40,66 100,108 160,66" fill="none" stroke="#3B82F6" stroke-width="5" stroke-linejoin="round"/>
      <circle cx="100" cy="106" r="10" fill="#EF4444"/>
    `),
  },
  {
    id: 'calendar',
    label: 'Calendar',
    category: 'School & Home',
    keywords: ['calendar', 'date', 'day', 'month', 'schedule'],
    imageUrl: makeSvg('#FFF1F2', `
      <rect x="46" y="48" width="108" height="108" rx="14" fill="#FFF" stroke="#CBD5E1" stroke-width="4"/>
      <rect x="46" y="48" width="108" height="32" rx="10" fill="#EF4444"/>
      <circle cx="72" cy="48" r="6" fill="#334155"/><circle cx="128" cy="48" r="6" fill="#334155"/>
      <text x="100" y="136" text-anchor="middle" font-size="48" font-weight="900" font-family="Fredoka, sans-serif" fill="#1E293B">15</text>
    `),
  },
  {
    id: 'easel',
    label: 'Art Easel',
    category: 'School & Home',
    keywords: ['easel', 'art', 'paint', 'canvas'],
    imageUrl: makeSvg('#FEF3C7', `
      <line x1="100" y1="36" x2="62" y2="164" stroke="#92400E" stroke-width="8" stroke-linecap="round"/>
      <line x1="100" y1="36" x2="138" y2="164" stroke="#92400E" stroke-width="8" stroke-linecap="round"/>
      <rect x="62" y="54" width="76" height="68" rx="6" fill="#FFF" stroke="#CBD5E1" stroke-width="3"/>
      <circle cx="88" cy="84" r="14" fill="#FACC15"/><polygon points="74,116 102,88 126,116" fill="#38BDF8"/>
    `),
  },
  {
    id: 'pillow',
    label: 'Pillow',
    category: 'School & Home',
    keywords: ['pillow', 'sleep', 'bed', 'soft'],
    imageUrl: makeSvg('#EEF2FF', `
      <path d="M44 68 Q100 58 156 68 Q148 100 156 132 Q100 142 44 132 Q52 100 44 68 Z" fill="#C7D2FE" stroke="#6366F1" stroke-width="4"/>
      <circle cx="100" cy="100" r="10" fill="#FFF" opacity="0.6"/>
    `),
  },
  {
    id: 'blanket',
    label: 'Blanket',
    category: 'School & Home',
    keywords: ['blanket', 'warm', 'cozy', 'bed'],
    imageUrl: makeSvg('#FDF2F8', `
      <rect x="46" y="56" width="108" height="88" rx="14" fill="#F472B6"/>
      <rect x="46" y="84" width="108" height="22" fill="#FBCFE8"/>
      <rect x="46" y="122" width="108" height="10" fill="#FDE68A"/>
    `),
  },
  {
    id: 'curtain',
    label: 'Curtain',
    category: 'School & Home',
    keywords: ['curtain', 'window', 'room', 'home'],
    imageUrl: makeSvg('#EFF6FF', `
      <rect x="34" y="42" width="132" height="8" rx="4" fill="#475569"/>
      <path d="M44 50 H92 Q78 104 86 154 H44 Z" fill="#FB7185"/>
      <path d="M156 50 H108 Q122 104 114 154 H156 Z" fill="#FB7185"/>
    `),
  },
  {
    id: 'window_home',
    label: 'Window',
    category: 'School & Home',
    keywords: ['window', 'glass', 'house', 'view'],
    imageUrl: makeSvg('#E0F2FE', `
      <rect x="48" y="46" width="104" height="108" rx="8" fill="#BAE6FD" stroke="#78350F" stroke-width="8"/>
      <line x1="100" y1="46" x2="100" y2="154" stroke="#78350F" stroke-width="6"/>
      <line x1="48" y1="100" x2="152" y2="100" stroke="#78350F" stroke-width="6"/>
      <circle cx="76" cy="72" r="10" fill="#FACC15"/>
    `),
  },
  {
    id: 'door_home',
    label: 'Door',
    category: 'School & Home',
    keywords: ['door', 'entrance', 'knock', 'house'],
    imageUrl: makeSvg('#FEF3C7', `
      <rect x="64" y="38" width="72" height="128" rx="6" fill="#B45309" stroke="#78350F" stroke-width="5"/>
      <rect x="76" y="52" width="48" height="38" rx="4" fill="#D97706"/>
      <rect x="76" y="102" width="48" height="48" rx="4" fill="#D97706"/>
      <circle cx="124" cy="100" r="6" fill="#FACC15"/>
    `),
  },
  {
    id: 'stairs',
    label: 'Stairs',
    category: 'School & Home',
    keywords: ['stairs', 'steps', 'climb', 'house'],
    imageUrl: makeSvg('#F1F5F9', `
      <polygon points="40,152 40,124 72,124 72,96 104,96 104,68 136,68 136,44 164,44 164,152" fill="#D97706"/>
      <line x1="40" y1="124" x2="72" y2="124" stroke="#78350F" stroke-width="5"/>
      <line x1="72" y1="96" x2="104" y2="96" stroke="#78350F" stroke-width="5"/>
      <line x1="104" y1="68" x2="136" y2="68" stroke="#78350F" stroke-width="5"/>
    `),
  },
  {
    id: 'mirror',
    label: 'Mirror',
    category: 'School & Home',
    keywords: ['mirror', 'reflection', 'bathroom', 'glass'],
    imageUrl: makeSvg('#F5F3FF', `
      <ellipse cx="100" cy="100" rx="44" ry="58" fill="#BAE6FD" stroke="#A855F7" stroke-width="10"/>
      <line x1="78" y1="74" x2="96" y2="58" stroke="#FFF" stroke-width="6" stroke-linecap="round"/>
      <line x1="80" y1="92" x2="112" y2="64" stroke="#FFF" stroke-width="6" stroke-linecap="round"/>
    `),
  },
  {
    id: 'bathtub',
    label: 'Bathtub',
    category: 'School & Home',
    keywords: ['bathtub', 'bath', 'bubbles', 'wash'],
    imageUrl: makeSvg('#EFF6FF', `
      <circle cx="72" cy="82" r="14" fill="#FFF" stroke="#93C5FD" stroke-width="2"/>
      <circle cx="96" cy="74" r="18" fill="#FFF" stroke="#93C5FD" stroke-width="2"/>
      <circle cx="122" cy="84" r="14" fill="#FFF" stroke="#93C5FD" stroke-width="2"/>
      <path d="M40 98 H160 L146 144 Q142 152 130 152 H70 Q58 152 54 144 Z" fill="#38BDF8"/>
      <rect x="34" y="92" width="132" height="12" rx="6" fill="#0284C7"/>
    `),
  },
  {
    id: 'shower',
    label: 'Shower',
    category: 'School & Home',
    keywords: ['shower', 'water', 'clean', 'bathroom'],
    imageUrl: makeSvg('#E0F2FE', `
      <path d="M52 156 V66 Q52 44 78 44 H96" stroke="#64748B" stroke-width="10" fill="none" stroke-linecap="round"/>
      <polygon points="84,54 126,54 134,74 76,74" fill="#94A3B8"/>
      <line x1="86" y1="86" x2="82" y2="104" stroke="#0EA5E9" stroke-width="5" stroke-linecap="round"/>
      <line x1="105" y1="86" x2="105" y2="108" stroke="#0EA5E9" stroke-width="5" stroke-linecap="round"/>
      <line x1="124" y1="86" x2="128" y2="104" stroke="#0EA5E9" stroke-width="5" stroke-linecap="round"/>
    `),
  },
  {
    id: 'sink',
    label: 'Sink',
    category: 'School & Home',
    keywords: ['sink', 'faucet', 'wash hands', 'bathroom'],
    imageUrl: makeSvg('#ECFDF5', `
      <path d="M100 84 V60 Q100 46 114 46 Q126 46 126 58" stroke="#64748B" stroke-width="10" fill="none" stroke-linecap="round"/>
      <path d="M46 92 H154 L142 126 Q138 134 124 134 H76 Q62 134 58 126 Z" fill="#FFF" stroke="#CBD5E1" stroke-width="4"/>
      <rect x="86" y="134" width="28" height="32" fill="#E2E8F0"/>
    `),
  },
  {
    id: 'towel',
    label: 'Towel',
    category: 'School & Home',
    keywords: ['towel', 'dry', 'bath', 'beach'],
    imageUrl: makeSvg('#FFF7ED', `
      <rect x="42" y="48" width="116" height="8" rx="4" fill="#64748B"/>
      <rect x="64" y="52" width="72" height="96" rx="6" fill="#38BDF8"/>
      <rect x="64" y="120" width="72" height="12" fill="#FFF"/>
    `),
  },
  {
    id: 'broom',
    label: 'Broom',
    category: 'School & Home',
    keywords: ['broom', 'sweep', 'clean', 'chore'],
    imageUrl: makeSvg('#FEF3C7', `
      <line x1="124" y1="36" x2="88" y2="124" stroke="#92400E" stroke-width="10" stroke-linecap="round"/>
      <polygon points="72,118 106,132 104,166 54,148" fill="#F59E0B"/>
    `),
  },
  {
    id: 'mop',
    label: 'Mop',
    category: 'School & Home',
    keywords: ['mop', 'clean', 'floor', 'water'],
    imageUrl: makeSvg('#EFF6FF', `
      <line x1="100" y1="34" x2="100" y2="124" stroke="#0284C7" stroke-width="10" stroke-linecap="round"/>
      <rect x="66" y="122" width="68" height="14" rx="6" fill="#334155"/>
      <path d="M68 136 L60 162 M84 136 L80 164 M100 136 L100 164 M116 136 L120 164 M132 136 L140 162" stroke="#E2E8F0" stroke-width="8" stroke-linecap="round"/>
    `),
  },
  {
    id: 'vacuum',
    label: 'Vacuum Cleaner',
    category: 'School & Home',
    keywords: ['vacuum', 'clean', 'carpet', 'home'],
    imageUrl: makeSvg('#F1F5F9', `
      <path d="M52 134 A36 36 0 0 1 124 134 Z" fill="#EF4444"/>
      <circle cx="62" cy="140" r="14" fill="#1E293B"/><circle cx="114" cy="140" r="10" fill="#1E293B"/>
      <path d="M90 98 Q128 60 144 96 L152 146" stroke="#334155" stroke-width="9" fill="none" stroke-linecap="round"/>
      <rect x="136" y="144" width="32" height="10" rx="4" fill="#475569"/>
    `),
  },
  {
    id: 'washing_machine',
    label: 'Washing Machine',
    category: 'School & Home',
    keywords: ['washing machine', 'laundry', 'clothes', 'clean'],
    imageUrl: makeSvg('#E0F2FE', `
      <rect x="52" y="40" width="96" height="122" rx="12" fill="#FFF" stroke="#CBD5E1" stroke-width="4"/>
      <line x1="52" y1="68" x2="148" y2="68" stroke="#CBD5E1" stroke-width="3"/>
      <circle cx="128" cy="54" r="6" fill="#38BDF8"/>
      <circle cx="100" cy="114" r="32" fill="#BAE6FD" stroke="#64748B" stroke-width="7"/>
      <path d="M74 118 Q100 130 126 114" stroke="#0EA5E9" stroke-width="6" fill="none"/>
    `),
  },
  {
    id: 'toaster',
    label: 'Toaster',
    category: 'School & Home',
    keywords: ['toaster', 'kitchen', 'toast', 'breakfast'],
    imageUrl: makeSvg('#FEF2F2', `
      <rect x="64" y="54" width="32" height="36" rx="6" fill="#FDE68A" stroke="#D97706" stroke-width="3"/>
      <rect x="104" y="54" width="32" height="36" rx="6" fill="#FDE68A" stroke="#D97706" stroke-width="3"/>
      <rect x="46" y="84" width="108" height="66" rx="16" fill="#EF4444"/>
      <rect x="150" y="106" width="12" height="10" rx="4" fill="#1E293B"/>
    `),
  },
  {
    id: 'blender',
    label: 'Blender',
    category: 'School & Home',
    keywords: ['blender', 'smoothie', 'kitchen', 'juice'],
    imageUrl: makeSvg('#ECFDF5', `
      <rect x="74" y="34" width="52" height="12" rx="5" fill="#1E293B"/>
      <polygon points="70,46 130,46 120,114 80,114" fill="#E0F2FE" stroke="#0284C7" stroke-width="3"/>
      <polygon points="75,78 125,78 120,112 80,112" fill="#F472B6"/>
      <rect x="68" y="114" width="64" height="44" rx="10" fill="#10B981"/>
      <circle cx="100" cy="136" r="8" fill="#FFF"/>
    `),
  },
  {
    id: 'kettle',
    label: 'Kettle',
    category: 'School & Home',
    keywords: ['kettle', 'teapot', 'tea', 'boil'],
    imageUrl: makeSvg('#FFF7ED', `
      <path d="M64 114 Q40 100 50 76" stroke="#334155" stroke-width="10" fill="none" stroke-linecap="round"/>
      <path d="M134 114 L158 92" stroke="#F97316" stroke-width="12" stroke-linecap="round"/>
      <path d="M60 148 L74 80 H126 L140 148 Z" fill="#F97316"/>
      <rect x="84" y="66" width="32" height="14" rx="5" fill="#334155"/>
    `),
  },
  {
    id: 'microwave',
    label: 'Microwave',
    category: 'School & Home',
    keywords: ['microwave', 'kitchen', 'heat', 'cook'],
    imageUrl: makeSvg('#F1F5F9', `
      <rect x="38" y="62" width="124" height="76" rx="10" fill="#94A3B8"/>
      <rect x="50" y="74" width="74" height="52" rx="6" fill="#1E293B"/>
      <circle cx="142" cy="88" r="7" fill="#38BDF8"/>
      <rect x="134" y="106" width="16" height="16" rx="3" fill="#CBD5E1"/>
    `),
  },
  {
    id: 'spoon',
    label: 'Spoon',
    category: 'School & Home',
    keywords: ['spoon', 'eat', 'kitchen', 'cutlery'],
    imageUrl: makeSvg('#EFF6FF', `
      <ellipse cx="100" cy="64" rx="22" ry="30" fill="#94A3B8"/>
      <rect x="93" y="92" width="14" height="72" rx="7" fill="#64748B"/>
    `),
  },
  {
    id: 'fork',
    label: 'Fork',
    category: 'School & Home',
    keywords: ['fork', 'eat', 'dinner', 'cutlery'],
    imageUrl: makeSvg('#F1F5F9', `
      <rect x="82" y="38" width="6" height="42" rx="3" fill="#64748B"/>
      <rect x="97" y="38" width="6" height="42" rx="3" fill="#64748B"/>
      <rect x="112" y="38" width="6" height="42" rx="3" fill="#64748B"/>
      <path d="M82 76 Q100 94 118 76 Z" fill="#64748B"/>
      <rect x="93" y="84" width="14" height="80" rx="7" fill="#64748B"/>
    `),
  },
  {
    id: 'plate',
    label: 'Plate / Dish',
    category: 'School & Home',
    keywords: ['plate', 'dish', 'dinner', 'kitchen'],
    imageUrl: makeSvg('#F8FAFC', `
      <circle cx="100" cy="100" r="60" fill="#FFF" stroke="#CBD5E1" stroke-width="5"/>
      <circle cx="100" cy="100" r="38" fill="#F1F5F9" stroke="#E2E8F0" stroke-width="3"/>
    `),
  },
  {
    id: 'mug',
    label: 'Mug',
    category: 'School & Home',
    keywords: ['mug', 'cup', 'coffee', 'drink'],
    imageUrl: makeSvg('#FFF7ED', `
      <circle cx="142" cy="108" r="18" fill="none" stroke="#0EA5E9" stroke-width="10"/>
      <rect x="58" y="72" width="78" height="82" rx="14" fill="#0EA5E9"/>
      <ellipse cx="97" cy="72" rx="39" ry="10" fill="#BAE6FD"/>
    `),
  },
  {
    id: 'teacup',
    label: 'Teacup',
    category: 'School & Home',
    keywords: ['teacup', 'tea', 'saucer', 'drink'],
    imageUrl: makeSvg('#FDF2F8', `
      <ellipse cx="100" cy="138" rx="58" ry="14" fill="#F9A8D4"/>
      <circle cx="140" cy="106" r="14" fill="none" stroke="#F472B6" stroke-width="8"/>
      <path d="M62 84 H138 L126 132 H74 Z" fill="#F472B6"/>
    `),
  },
  {
    id: 'trash_bin',
    label: 'Trash Bin',
    category: 'School & Home',
    keywords: ['trash', 'bin', 'recycle', 'clean'],
    imageUrl: makeSvg('#ECFDF5', `
      <rect x="58" y="54" width="84" height="14" rx="5" fill="#15803D"/>
      <rect x="86" y="42" width="28" height="12" rx="4" fill="#16A34A"/>
      <polygon points="64,68 136,68 128,158 72,158" fill="#22C55E"/>
      <line x1="86" y1="84" x2="88" y2="142" stroke="#15803D" stroke-width="5" stroke-linecap="round"/>
      <line x1="114" y1="84" x2="112" y2="142" stroke="#15803D" stroke-width="5" stroke-linecap="round"/>
    `),
  },
  {
    id: 'mailbox',
    label: 'Mailbox',
    category: 'School & Home',
    keywords: ['mailbox', 'mail', 'letter', 'post'],
    imageUrl: makeSvg('#EFF6FF', `
      <rect x="94" y="114" width="16" height="56" fill="#78350F"/>
      <path d="M52 84 A32 32 0 0 1 116 84 H148 V118 H52 Z" fill="#2563EB"/>
      <rect x="116" y="64" width="8" height="32" rx="3" fill="#EF4444"/>
      <rect x="116" y="64" width="22" height="12" rx="3" fill="#EF4444"/>
    `),
  },
  {
    id: 'keyhole',
    label: 'Padlock & Key',
    category: 'School & Home',
    keywords: ['keyhole', 'secret', 'unlock', 'door'],
    imageUrl: makeSvg('#FEF3C7', `
      <circle cx="100" cy="100" r="52" fill="#F59E0B"/>
      <circle cx="100" cy="86" r="14" fill="#1E293B"/>
      <polygon points="92,94 108,94 114,130 86,130" fill="#1E293B"/>
    `),
  },
  {
    id: 'candle',
    label: 'Candle',
    category: 'School & Home',
    keywords: ['candle', 'light', 'flame', 'warm'],
    imageUrl: makeSvg('#FFFBEB', `
      <path d="M100 32 Q114 50 100 66 Q86 50 100 32 Z" fill="#F59E0B"/>
      <rect x="78" y="72" width="44" height="82" rx="8" fill="#FEF08A" stroke="#EAB308" stroke-width="3"/>
      <ellipse cx="100" cy="156" rx="38" ry="10" fill="#CBD5E1"/>
    `),
  },
  {
    id: 'vase',
    label: 'Vase',
    category: 'School & Home',
    keywords: ['vase', 'flowers', 'pot', 'home'],
    imageUrl: makeSvg('#FDF2F8', `
      <line x1="100" y1="54" x2="100" y2="96" stroke="#16A34A" stroke-width="6"/>
      <circle cx="100" cy="50" r="16" fill="#F43F5E"/><circle cx="100" cy="50" r="6" fill="#FACC15"/>
      <path d="M78 86 H122 L114 106 C134 120 130 156 100 158 C70 156 66 120 86 106 Z" fill="#38BDF8"/>
    `),
  },
  {
    id: 'rug',
    label: 'Rug / Carpet',
    category: 'School & Home',
    keywords: ['rug', 'carpet', 'floor', 'room'],
    imageUrl: makeSvg('#FFF7ED', `
      <rect x="44" y="64" width="112" height="72" rx="8" fill="#EA580C"/>
      <rect x="56" y="76" width="88" height="48" rx="4" fill="#FDBA74"/>
      <polygon points="100,82 126,100 100,118 74,100" fill="#EF4444"/>
    `),
  },
];
