import { IllustrationPreset } from '../types';
import { makeSvg } from './svgHelper';

export const EXTRA_ANIMALS_AND_NATURE_ILLUSTRATIONS: IllustrationPreset[] = [
  // EXTRA ANIMALS (65)
  {
    id: 'raccoon',
    label: 'Raccoon',
    category: 'Animals',
    keywords: ['raccoon', 'raccoons', 'bandit', 'mask', 'forest'],
    imageUrl: makeSvg('#F1F5F9', `
      <circle cx="58" cy="64" r="16" fill="#64748B"/><circle cx="58" cy="64" r="8" fill="#E2E8F0"/>
      <circle cx="142" cy="64" r="16" fill="#64748B"/><circle cx="142" cy="64" r="8" fill="#E2E8F0"/>
      <ellipse cx="100" cy="110" rx="52" ry="44" fill="#94A3B8"/>
      <ellipse cx="78" cy="100" rx="18" ry="14" fill="#1E293B"/><ellipse cx="122" cy="100" rx="18" ry="14" fill="#1E293B"/>
      <circle cx="80" cy="99" r="5" fill="#FFF"/><circle cx="80" cy="99" r="2.5" fill="#0F172A"/>
      <circle cx="120" cy="99" r="5" fill="#FFF"/><circle cx="120" cy="99" r="2.5" fill="#0F172A"/>
      <ellipse cx="100" cy="126" rx="22" ry="15" fill="#F8FAFC"/>
      <ellipse cx="100" cy="120" rx="7" ry="5" fill="#0F172A"/>
    `),
  },
  {
    id: 'wolf',
    label: 'Wolf',
    category: 'Animals',
    keywords: ['wolf', 'wolves', 'howl', 'pack', 'wild'],
    imageUrl: makeSvg('#E2E8F0', `
      <polygon points="52,92 48,36 86,66" fill="#475569"/><polygon points="148,92 152,36 114,66" fill="#475569"/>
      <polygon points="58,82 54,48 78,66" fill="#CBD5E1"/><polygon points="142,82 146,48 122,66" fill="#CBD5E1"/>
      <ellipse cx="100" cy="112" rx="48" ry="44" fill="#64748B"/>
      <path d="M54 114 Q100 96 146 114 Q134 156 100 156 Q66 156 54 114 Z" fill="#F1F5F9"/>
      <circle cx="80" cy="100" r="6" fill="#FACC15"/><circle cx="80" cy="100" r="3" fill="#0F172A"/>
      <circle cx="120" cy="100" r="6" fill="#FACC15"/><circle cx="120" cy="100" r="3" fill="#0F172A"/>
      <polygon points="100,130 92,120 108,120" fill="#0F172A"/>
    `),
  },
  {
    id: 'otter',
    label: 'Otter',
    category: 'Animals',
    keywords: ['otter', 'otters', 'river', 'swim', 'float'],
    imageUrl: makeSvg('#E0F2FE', `
      <circle cx="56" cy="82" r="12" fill="#78350F"/><circle cx="144" cy="82" r="12" fill="#78350F"/>
      <ellipse cx="100" cy="110" rx="50" ry="44" fill="#92400E"/>
      <ellipse cx="100" cy="122" rx="34" ry="26" fill="#FDE68A"/>
      <circle cx="80" cy="100" r="6" fill="#1E293B"/><circle cx="78" cy="98" r="2" fill="#FFF"/>
      <circle cx="120" cy="100" r="6" fill="#1E293B"/><circle cx="118" cy="98" r="2" fill="#FFF"/>
      <ellipse cx="100" cy="114" rx="9" ry="6" fill="#451A03"/>
      <path d="M88 125 Q100 133 112 125" stroke="#451A03" stroke-width="3" fill="none" stroke-linecap="round"/>
      <line x1="66" y1="118" x2="44" y2="114" stroke="#451A03" stroke-width="2"/><line x1="134" y1="118" x2="156" y2="114" stroke="#451A03" stroke-width="2"/>
    `),
  },
  {
    id: 'beaver',
    label: 'Beaver',
    category: 'Animals',
    keywords: ['beaver', 'beavers', 'dam', 'wood', 'teeth'],
    imageUrl: makeSvg('#FEF3C7', `
      <circle cx="62" cy="70" r="13" fill="#78350F"/><circle cx="138" cy="70" r="13" fill="#78350F"/>
      <ellipse cx="100" cy="110" rx="48" ry="44" fill="#92400E"/>
      <ellipse cx="100" cy="124" rx="28" ry="18" fill="#D97706"/>
      <rect x="91" y="132" width="8" height="14" rx="2" fill="#FFF"/><rect x="101" y="132" width="8" height="14" rx="2" fill="#FFF"/>
      <circle cx="82" cy="98" r="6" fill="#1E293B"/><circle cx="118" cy="98" r="6" fill="#1E293B"/>
      <ellipse cx="100" cy="116" rx="10" ry="7" fill="#451A03"/>
    `),
  },
  {
    id: 'sloth',
    label: 'Sloth',
    category: 'Animals',
    keywords: ['sloth', 'sloths', 'slow', 'tree', 'hang', 'sleepy'],
    imageUrl: makeSvg('#DCFCE7', `
      <rect x="30" y="42" width="140" height="14" rx="7" fill="#78350F"/>
      <ellipse cx="100" cy="112" rx="48" ry="44" fill="#A8A29E"/>
      <ellipse cx="100" cy="116" rx="38" ry="34" fill="#F5F5F4"/>
      <ellipse cx="78" cy="108" rx="14" ry="10" fill="#78716C" transform="rotate(-18 78 108)"/>
      <ellipse cx="122" cy="108" rx="14" ry="10" fill="#78716C" transform="rotate(18 122 108)"/>
      <circle cx="78" cy="108" r="4" fill="#1E293B"/><circle cx="122" cy="108" r="4" fill="#1E293B"/>
      <ellipse cx="100" cy="120" rx="6" ry="4" fill="#292524"/>
      <path d="M90 129 Q100 136 110 129" stroke="#292524" stroke-width="3" fill="none" stroke-linecap="round"/>
    `),
  },
  {
    id: 'llama',
    label: 'Llama',
    category: 'Animals',
    keywords: ['llama', 'llamas', 'alpaca', 'fluffy', 'wool'],
    imageUrl: makeSvg('#FFF7ED', `
      <ellipse cx="76" cy="52" rx="10" ry="26" fill="#FDE68A" transform="rotate(-10 76 52)"/>
      <ellipse cx="124" cy="52" rx="10" ry="26" fill="#FDE68A" transform="rotate(10 124 52)"/>
      <rect x="76" y="110" width="48" height="60" rx="20" fill="#FEF3C7"/>
      <ellipse cx="100" cy="96" rx="36" ry="34" fill="#FEF3C7"/>
      <ellipse cx="100" cy="108" rx="20" ry="15" fill="#FFF"/>
      <circle cx="84" cy="88" r="5" fill="#1E293B"/><circle cx="116" cy="88" r="5" fill="#1E293B"/>
      <path d="M94 106 L100 112 L106 106" stroke="#78350F" stroke-width="3" fill="none" stroke-linecap="round"/>
    `),
  },
  {
    id: 'gorilla',
    label: 'Gorilla',
    category: 'Animals',
    keywords: ['gorilla', 'gorillas', 'ape', 'strong', 'jungle'],
    imageUrl: makeSvg('#E0F2FE', `
      <circle cx="52" cy="100" r="14" fill="#57534E"/><circle cx="148" cy="100" r="14" fill="#57534E"/>
      <ellipse cx="100" cy="104" rx="48" ry="50" fill="#292524"/>
      <ellipse cx="100" cy="116" rx="34" ry="30" fill="#57534E"/>
      <circle cx="84" cy="94" r="6" fill="#FFF"/><circle cx="84" cy="94" r="3" fill="#0F172A"/>
      <circle cx="116" cy="94" r="6" fill="#FFF"/><circle cx="116" cy="94" r="3" fill="#0F172A"/>
      <circle cx="92" cy="116" r="4" fill="#1C1917"/><circle cx="108" cy="116" r="4" fill="#1C1917"/>
      <path d="M84 132 Q100 138 116 132" stroke="#1C1917" stroke-width="3.5" fill="none" stroke-linecap="round"/>
    `),
  },
  {
    id: 'leopard',
    label: 'Leopard',
    category: 'Animals',
    keywords: ['leopard', 'leopards', 'spots', 'jungle', 'cat'],
    imageUrl: makeSvg('#FEF9C3', `
      <circle cx="58" cy="64" r="16" fill="#F59E0B"/><circle cx="142" cy="64" r="16" fill="#F59E0B"/>
      <circle cx="100" cy="108" r="50" fill="#FBBF24"/>
      <circle cx="72" cy="80" r="5" fill="#78350F"/><circle cx="128" cy="80" r="5" fill="#78350F"/>
      <circle cx="100" cy="72" r="5" fill="#78350F"/><circle cx="66" cy="116" r="5" fill="#78350F"/><circle cx="134" cy="116" r="5" fill="#78350F"/>
      <ellipse cx="100" cy="126" rx="22" ry="15" fill="#FEF3C7"/>
      <circle cx="82" cy="100" r="6" fill="#1E293B"/><circle cx="118" cy="100" r="6" fill="#1E293B"/>
      <polygon points="100,122 93,115 107,115" fill="#EC4899"/>
    `),
  },
  {
    id: 'panther',
    label: 'Panther',
    category: 'Animals',
    keywords: ['panther', 'panthers', 'black cat', 'stealth'],
    imageUrl: makeSvg('#EDE9FE', `
      <polygon points="56,88 50,42 86,66" fill="#1E293B"/><polygon points="144,88 150,42 114,66" fill="#1E293B"/>
      <circle cx="100" cy="110" r="48" fill="#0F172A"/>
      <ellipse cx="80" cy="102" rx="8" ry="10" fill="#10B981"/><circle cx="80" cy="102" r="4" fill="#064E3B"/>
      <ellipse cx="120" cy="102" rx="8" ry="10" fill="#10B981"/><circle cx="120" cy="102" r="4" fill="#064E3B"/>
      <polygon points="100,122 94,116 106,116" fill="#64748B"/>
      <path d="M88 130 Q100 137 112 130" stroke="#94A3B8" stroke-width="3" fill="none" stroke-linecap="round"/>
    `),
  },
  {
    id: 'moose',
    label: 'Moose',
    category: 'Animals',
    keywords: ['moose', 'antlers', 'forest', 'canada'],
    imageUrl: makeSvg('#ECFDF5', `
      <path d="M74 68 Q40 42 36 58 Q34 74 64 76 Z" fill="#D97706"/>
      <path d="M126 68 Q160 42 164 58 Q166 74 136 76 Z" fill="#D97706"/>
      <ellipse cx="100" cy="104" rx="34" ry="38" fill="#78350F"/>
      <ellipse cx="100" cy="134" rx="28" ry="22" fill="#92400E"/>
      <circle cx="84" cy="96" r="5" fill="#FFF"/><circle cx="84" cy="96" r="2.5" fill="#0F172A"/>
      <circle cx="116" cy="96" r="5" fill="#FFF"/><circle cx="116" cy="96" r="2.5" fill="#0F172A"/>
      <circle cx="90" cy="132" r="4" fill="#451A03"/><circle cx="110" cy="132" r="4" fill="#451A03"/>
    `),
  },
  {
    id: 'reindeer',
    label: 'Reindeer',
    category: 'Animals',
    keywords: ['reindeer', 'rudolph', 'antlers', 'santa', 'winter'],
    imageUrl: makeSvg('#FEE2E2', `
      <path d="M78 66 L62 34 M68 48 L52 44 M72 56 L82 42" stroke="#92400E" stroke-width="6" stroke-linecap="round"/>
      <path d="M122 66 L138 34 M132 48 L148 44 M128 56 L118 42" stroke="#92400E" stroke-width="6" stroke-linecap="round"/>
      <ellipse cx="100" cy="112" rx="42" ry="44" fill="#B45309"/>
      <ellipse cx="100" cy="130" rx="26" ry="18" fill="#FDE68A"/>
      <circle cx="84" cy="98" r="5" fill="#1E293B"/><circle cx="116" cy="98" r="5" fill="#1E293B"/>
      <circle cx="100" cy="122" r="11" fill="#EF4444"/><circle cx="96" cy="118" r="3" fill="#FFF" opacity="0.7"/>
    `),
  },
  {
    id: 'bison',
    label: 'Bison / Buffalo',
    category: 'Animals',
    keywords: ['bison', 'buffalo', 'plains', 'horns'],
    imageUrl: makeSvg('#FEF3C7', `
      <path d="M56 76 Q44 50 66 56" stroke="#CBD5E1" stroke-width="10" stroke-linecap="round" fill="none"/>
      <path d="M144 76 Q156 50 134 56" stroke="#CBD5E1" stroke-width="10" stroke-linecap="round" fill="none"/>
      <circle cx="100" cy="108" r="50" fill="#78350F"/>
      <ellipse cx="100" cy="130" rx="26" ry="20" fill="#451A03"/>
      <circle cx="78" cy="102" r="5" fill="#FFF"/><circle cx="78" cy="102" r="2.5" fill="#0F172A"/>
      <circle cx="122" cy="102" r="5" fill="#FFF"/><circle cx="122" cy="102" r="2.5" fill="#0F172A"/>
      <circle cx="91" cy="128" r="3.5" fill="#A8A29E"/><circle cx="109" cy="128" r="3.5" fill="#A8A29E"/>
    `),
  },
  {
    id: 'donkey',
    label: 'Donkey',
    category: 'Animals',
    keywords: ['donkey', 'donkeys', 'mule', 'farm', 'ears'],
    imageUrl: makeSvg('#E2E8F0', `
      <ellipse cx="72" cy="48" rx="12" ry="34" fill="#64748B" transform="rotate(-14 72 48)"/>
      <ellipse cx="128" cy="48" rx="12" ry="34" fill="#64748B" transform="rotate(14 128 48)"/>
      <ellipse cx="100" cy="112" rx="40" ry="44" fill="#94A3B8"/>
      <ellipse cx="100" cy="134" rx="28" ry="20" fill="#E2E8F0"/>
      <circle cx="82" cy="100" r="6" fill="#1E293B"/><circle cx="118" cy="100" r="6" fill="#1E293B"/>
      <circle cx="90" cy="132" r="3.5" fill="#475569"/><circle cx="110" cy="132" r="3.5" fill="#475569"/>
    `),
  },
  {
    id: 'hamster',
    label: 'Hamster',
    category: 'Animals',
    keywords: ['hamster', 'hamsters', 'pet', 'cheeks', 'wheel'],
    imageUrl: makeSvg('#FFF7ED', `
      <circle cx="62" cy="64" r="14" fill="#F59E0B"/><circle cx="62" cy="64" r="7" fill="#FBCFE8"/>
      <circle cx="138" cy="64" r="14" fill="#F59E0B"/><circle cx="138" cy="64" r="7" fill="#FBCFE8"/>
      <ellipse cx="100" cy="112" rx="54" ry="44" fill="#FBBF24"/>
      <ellipse cx="100" cy="124" rx="40" ry="28" fill="#FEF3C7"/>
      <circle cx="68" cy="118" r="11" fill="#F9A8D4" opacity="0.6"/><circle cx="132" cy="118" r="11" fill="#F9A8D4" opacity="0.6"/>
      <circle cx="82" cy="96" r="6" fill="#1E293B"/><circle cx="118" cy="96" r="6" fill="#1E293B"/>
      <polygon points="100,114 95,108 105,108" fill="#F43F5E"/>
    `),
  },
  {
    id: 'mouse',
    label: 'Mouse',
    category: 'Animals',
    keywords: ['mouse', 'mice', 'cheese', 'tiny', 'squeak'],
    imageUrl: makeSvg('#F1F5F9', `
      <circle cx="56" cy="64" r="28" fill="#94A3B8"/><circle cx="56" cy="64" r="17" fill="#FBCFE8"/>
      <circle cx="144" cy="64" r="28" fill="#94A3B8"/><circle cx="144" cy="64" r="17" fill="#FBCFE8"/>
      <ellipse cx="100" cy="118" rx="44" ry="38" fill="#CBD5E1"/>
      <circle cx="84" cy="108" r="6" fill="#0F172A"/><circle cx="116" cy="108" r="6" fill="#0F172A"/>
      <circle cx="100" cy="130" r="8" fill="#F43F5E"/>
      <line x1="68" y1="126" x2="36" y2="122" stroke="#64748B" stroke-width="2.5"/><line x1="132" y1="126" x2="164" y2="122" stroke="#64748B" stroke-width="2.5"/>
    `),
  },
  {
    id: 'skunk',
    label: 'Skunk',
    category: 'Animals',
    keywords: ['skunk', 'skunks', 'stripe', 'black', 'white'],
    imageUrl: makeSvg('#F8FAFC', `
      <circle cx="62" cy="68" r="14" fill="#1E293B"/><circle cx="138" cy="68" r="14" fill="#1E293B"/>
      <ellipse cx="100" cy="112" rx="48" ry="44" fill="#0F172A"/>
      <path d="M100 68 L84 110 L116 110 Z" fill="#FFF"/>
      <ellipse cx="100" cy="128" rx="22" ry="15" fill="#E2E8F0"/>
      <circle cx="80" cy="104" r="5" fill="#FFF"/><circle cx="80" cy="104" r="2.5" fill="#0F172A"/>
      <circle cx="120" cy="104" r="5" fill="#FFF"/><circle cx="120" cy="104" r="2.5" fill="#0F172A"/>
      <circle cx="100" cy="124" r="6" fill="#F43F5E"/>
    `),
  },
  {
    id: 'badger',
    label: 'Badger',
    category: 'Animals',
    keywords: ['badger', 'badgers', 'burrow', 'stripes'],
    imageUrl: makeSvg('#ECFCCB', `
      <circle cx="58" cy="70" r="14" fill="#334155"/><circle cx="142" cy="70" r="14" fill="#334155"/>
      <ellipse cx="100" cy="112" rx="50" ry="42" fill="#E2E8F0"/>
      <ellipse cx="76" cy="106" rx="14" ry="26" fill="#1E293B"/><ellipse cx="124" cy="106" rx="14" ry="26" fill="#1E293B"/>
      <circle cx="76" cy="104" r="4" fill="#FFF"/><circle cx="124" cy="104" r="4" fill="#FFF"/>
      <ellipse cx="100" cy="134" rx="9" ry="6" fill="#0F172A"/>
    `),
  },
  {
    id: 'porcupine',
    label: 'Porcupine',
    category: 'Animals',
    keywords: ['porcupine', 'quills', 'spiky', 'forest'],
    imageUrl: makeSvg('#FEF3C7', `
      <polygon points="100,36 112,72 88,72" fill="#78350F"/><polygon points="62,48 84,78 62,88" fill="#78350F"/>
      <polygon points="138,48 138,88 116,78" fill="#78350F"/><polygon points="40,86 72,100 54,116" fill="#78350F"/>
      <polygon points="160,86 146,116 128,100" fill="#78350F"/>
      <ellipse cx="100" cy="116" rx="44" ry="38" fill="#A16207"/>
      <ellipse cx="100" cy="126" rx="28" ry="22" fill="#FDE68A"/>
      <circle cx="86" cy="112" r="5" fill="#1E293B"/><circle cx="114" cy="112" r="5" fill="#1E293B"/>
      <circle cx="100" cy="128" r="6" fill="#451A03"/>
    `),
  },
  {
    id: 'armadillo',
    label: 'Armadillo',
    category: 'Animals',
    keywords: ['armadillo', 'armor', 'shell', 'desert'],
    imageUrl: makeSvg('#FFEDD5', `
      <path d="M44 134 C44 74 146 74 146 134 Z" fill="#9A3412"/>
      <path d="M74 82 L74 134 M96 78 L96 134 M118 82 L118 134" stroke="#FDBA74" stroke-width="5"/>
      <ellipse cx="152" cy="122" rx="24" ry="16" fill="#D97706"/>
      <circle cx="160" cy="118" r="4" fill="#1E293B"/>
      <rect x="64" y="132" width="12" height="16" rx="5" fill="#78350F"/><rect x="114" y="132" width="12" height="16" rx="5" fill="#78350F"/>
    `),
  },
  {
    id: 'platypus',
    label: 'Platypus',
    category: 'Animals',
    keywords: ['platypus', 'duckbill', 'australia', 'river'],
    imageUrl: makeSvg('#E0F2FE', `
      <ellipse cx="96" cy="108" rx="48" ry="38" fill="#92400E"/>
      <ellipse cx="136" cy="120" rx="28" ry="15" fill="#F97316"/>
      <circle cx="88" cy="96" r="5" fill="#FFF"/><circle cx="88" cy="96" r="2.5" fill="#0F172A"/>
      <circle cx="114" cy="96" r="5" fill="#FFF"/><circle cx="114" cy="96" r="2.5" fill="#0F172A"/>
      <circle cx="148" cy="118" r="2.5" fill="#7C2D12"/><circle cx="138" cy="118" r="2.5" fill="#7C2D12"/>
    `),
  },
  {
    id: 'wombat',
    label: 'Wombat',
    category: 'Animals',
    keywords: ['wombat', 'australia', 'burrow', 'chubby'],
    imageUrl: makeSvg('#ECFCCB', `
      <circle cx="62" cy="70" r="14" fill="#78716C"/><circle cx="138" cy="70" r="14" fill="#78716C"/>
      <ellipse cx="100" cy="112" rx="50" ry="44" fill="#A8A29E"/>
      <circle cx="82" cy="102" r="5" fill="#1C1917"/><circle cx="118" cy="102" r="5" fill="#1C1917"/>
      <ellipse cx="100" cy="122" rx="14" ry="10" fill="#44403C"/>
      <path d="M88 136 Q100 142 112 136" stroke="#292524" stroke-width="3" fill="none" stroke-linecap="round"/>
    `),
  },
  {
    id: 'alpaca',
    label: 'Alpaca',
    category: 'Animals',
    keywords: ['alpaca', 'alpacas', 'fleece', 'andes', 'soft'],
    imageUrl: makeSvg('#FCE7F3', `
      <ellipse cx="78" cy="54" rx="9" ry="22" fill="#FFF" stroke="#CBD5E1" stroke-width="2"/>
      <ellipse cx="122" cy="54" rx="9" ry="22" fill="#FFF" stroke="#CBD5E1" stroke-width="2"/>
      <circle cx="100" cy="96" r="38" fill="#FFF" stroke="#CBD5E1" stroke-width="2"/>
      <ellipse cx="100" cy="72" rx="22" ry="12" fill="#FDE68A"/>
      <circle cx="84" cy="96" r="5" fill="#1E293B"/><circle cx="116" cy="96" r="5" fill="#1E293B"/>
      <ellipse cx="100" cy="112" rx="16" ry="12" fill="#FBCFE8"/>
      <rect x="78" y="130" width="44" height="36" rx="14" fill="#FFF" stroke="#CBD5E1" stroke-width="2"/>
    `),
  },
  {
    id: 'toucan',
    label: 'Toucan',
    category: 'Animals',
    keywords: ['toucan', 'toucans', 'beak', 'tropical', 'rainforest'],
    imageUrl: makeSvg('#DCFCE7', `
      <ellipse cx="82" cy="112" rx="34" ry="44" fill="#0F172A"/>
      <ellipse cx="88" cy="104" rx="20" ry="22" fill="#FACC15"/>
      <path d="M98 84 Q166 80 166 108 L98 112 Z" fill="#F97316"/>
      <path d="M148 87 Q166 92 166 108 L148 109 Z" fill="#EF4444"/>
      <circle cx="84" cy="94" r="7" fill="#38BDF8"/><circle cx="84" cy="94" r="3.5" fill="#0F172A"/>
    `),
  },
  {
    id: 'pelican',
    label: 'Pelican',
    category: 'Animals',
    keywords: ['pelican', 'pelicans', 'sea', 'beak', 'coast'],
    imageUrl: makeSvg('#E0F2FE', `
      <ellipse cx="82" cy="116" rx="36" ry="42" fill="#FFF" stroke="#CBD5E1" stroke-width="2"/>
      <path d="M100 84 L168 94 L100 102 Z" fill="#FBBF24"/>
      <path d="M100 100 Q134 134 166 94 Z" fill="#F59E0B"/>
      <circle cx="88" cy="90" r="6" fill="#0F172A"/><circle cx="86" cy="88" r="2" fill="#FFF"/>
    `),
  },
  {
    id: 'woodpecker',
    label: 'Woodpecker',
    category: 'Animals',
    keywords: ['woodpecker', 'bird', 'tree', 'peck'],
    imageUrl: makeSvg('#FEF2F2', `
      <rect x="132" y="34" width="32" height="132" rx="8" fill="#92400E"/>
      <ellipse cx="86" cy="112" rx="28" ry="38" fill="#1E293B"/>
      <ellipse cx="80" cy="118" rx="16" ry="26" fill="#FFF"/>
      <path d="M74 62 Q94 46 106 72 Z" fill="#EF4444"/>
      <polygon points="104,76 132,82 104,88" fill="#F59E0B"/>
      <circle cx="92" cy="76" r="5" fill="#FFF"/><circle cx="93" cy="76" r="2.5" fill="#0F172A"/>
    `),
  },
  {
    id: 'hummingbird',
    label: 'Hummingbird',
    category: 'Animals',
    keywords: ['hummingbird', 'tiny', 'hover', 'nectar', 'wings'],
    imageUrl: makeSvg('#ECFDF5', `
      <ellipse cx="72" cy="74" rx="28" ry="14" fill="#34D399" transform="rotate(-32 72 74)"/>
      <ellipse cx="102" cy="110" rx="28" ry="20" fill="#10B981" transform="rotate(-24 102 110)"/>
      <circle cx="122" cy="90" r="18" fill="#059669"/>
      <polygon points="136,88 172,82 138,94" fill="#1E293B"/>
      <circle cx="126" cy="86" r="4" fill="#FFF"/><circle cx="127" cy="86" r="2" fill="#0F172A"/>
      <ellipse cx="114" cy="108" rx="10" ry="8" fill="#F43F5E"/>
    `),
  },
  {
    id: 'puffin',
    label: 'Puffin',
    category: 'Animals',
    keywords: ['puffin', 'seabird', 'arctic', 'beak'],
    imageUrl: makeSvg('#E0F2FE', `
      <ellipse cx="96" cy="118" rx="38" ry="44" fill="#0F172A"/>
      <ellipse cx="96" cy="126" rx="26" ry="34" fill="#FFF"/>
      <circle cx="96" cy="76" r="26" fill="#FFF" stroke="#0F172A" stroke-width="8"/>
      <polygon points="116,74 156,82 118,94" fill="#F97316"/>
      <circle cx="98" cy="74" r="5" fill="#0F172A"/>
    `),
  },
  {
    id: 'ostrich',
    label: 'Ostrich',
    category: 'Animals',
    keywords: ['ostrich', 'fast', 'tall', 'bird', 'feathers'],
    imageUrl: makeSvg('#FEF3C7', `
      <rect x="92" y="76" width="16" height="62" rx="8" fill="#FDBA74"/>
      <ellipse cx="100" cy="144" rx="36" ry="24" fill="#1E293B"/>
      <circle cx="100" cy="64" r="22" fill="#FDBA74"/>
      <polygon points="116,60 144,66 116,72" fill="#F59E0B"/>
      <circle cx="106" cy="58" r="5" fill="#FFF"/><circle cx="107" cy="58" r="2.5" fill="#0F172A"/>
    `),
  },
  {
    id: 'turkey',
    label: 'Turkey',
    category: 'Animals',
    keywords: ['turkey', 'gobble', 'feathers', 'thanksgiving'],
    imageUrl: makeSvg('#FFF7ED', `
      <circle cx="100" cy="96" r="54" fill="#EA580C"/><circle cx="70" cy="68" r="18" fill="#F59E0B"/>
      <circle cx="130" cy="68" r="18" fill="#F59E0B"/><circle cx="100" cy="56" r="18" fill="#EF4444"/>
      <circle cx="100" cy="118" r="36" fill="#78350F"/>
      <circle cx="100" cy="94" r="22" fill="#92400E"/>
      <polygon points="94,98 106,98 100,108" fill="#FACC15"/>
      <ellipse cx="106" cy="108" rx="4" ry="8" fill="#EF4444"/>
      <circle cx="91" cy="88" r="4" fill="#FFF"/><circle cx="109" cy="88" r="4" fill="#FFF"/>
    `),
  },
  {
    id: 'goose',
    label: 'Goose',
    category: 'Animals',
    keywords: ['goose', 'geese', 'honk', 'pond', 'white'],
    imageUrl: makeSvg('#E0F2FE', `
      <ellipse cx="94" cy="134" rx="44" ry="26" fill="#FFF" stroke="#CBD5E1" stroke-width="2"/>
      <path d="M116 124 Q124 72 114 58" stroke="#FFF" stroke-width="20" stroke-linecap="round" fill="none"/>
      <circle cx="114" cy="58" r="16" fill="#FFF" stroke="#CBD5E1" stroke-width="2"/>
      <polygon points="128,54 156,60 128,66" fill="#F97316"/>
      <circle cx="118" cy="54" r="3.5" fill="#0F172A"/>
    `),
  },
  {
    id: 'crow',
    label: 'Crow / Raven',
    category: 'Animals',
    keywords: ['crow', 'raven', 'blackbird', 'caw'],
    imageUrl: makeSvg('#E2E8F0', `
      <ellipse cx="94" cy="118" rx="34" ry="38" fill="#1E293B"/>
      <circle cx="106" cy="76" r="24" fill="#0F172A"/>
      <polygon points="126,72 160,80 126,86" fill="#475569"/>
      <circle cx="114" cy="72" r="5" fill="#FFF"/><circle cx="115" cy="72" r="2.5" fill="#0F172A"/>
    `),
  },
  {
    id: 'robin',
    label: 'Robin',
    category: 'Animals',
    keywords: ['robin', 'spring', 'redbreast', 'bird'],
    imageUrl: makeSvg('#EFF6FF', `
      <ellipse cx="96" cy="116" rx="40" ry="34" fill="#78350F"/>
      <ellipse cx="106" cy="122" rx="24" ry="24" fill="#EF4444"/>
      <circle cx="112" cy="80" r="22" fill="#78350F"/>
      <polygon points="132,78 156,82 132,86" fill="#F59E0B"/>
      <circle cx="118" cy="76" r="4.5" fill="#FFF"/><circle cx="119" cy="76" r="2.2" fill="#0F172A"/>
    `),
  },
  {
    id: 'lobster',
    label: 'Lobster',
    category: 'Animals',
    keywords: ['lobster', 'lobsters', 'claws', 'ocean', 'red'],
    imageUrl: makeSvg('#E0F2FE', `
      <ellipse cx="100" cy="114" rx="24" ry="44" fill="#DC2626"/>
      <circle cx="56" cy="74" r="18" fill="#EF4444"/><circle cx="144" cy="74" r="18" fill="#EF4444"/>
      <path d="M56 74 L78 96 M144 74 L122 96" stroke="#DC2626" stroke-width="10" stroke-linecap="round"/>
      <circle cx="90" cy="76" r="4" fill="#0F172A"/><circle cx="110" cy="76" r="4" fill="#0F172A"/>
      <polygon points="86,154 114,154 100,170" fill="#B91C1C"/>
    `),
  },
  {
    id: 'shrimp',
    label: 'Shrimp',
    category: 'Animals',
    keywords: ['shrimp', 'prawn', 'sea', 'pink'],
    imageUrl: makeSvg('#ECFEFF', `
      <path d="M134 118 C134 62 62 62 62 114 C62 140 88 152 106 144" stroke="#FB7185" stroke-width="28" stroke-linecap="round" fill="none"/>
      <circle cx="136" cy="112" r="5" fill="#0F172A"/>
      <path d="M144 106 Q168 88 172 72" stroke="#F43F5E" stroke-width="3" fill="none"/>
      <polygon points="104,142 122,158 96,162" fill="#E11D48"/>
    `),
  },
  {
    id: 'squid',
    label: 'Squid',
    category: 'Animals',
    keywords: ['squid', 'tentacles', 'ocean', 'sea'],
    imageUrl: makeSvg('#EFF6FF', `
      <polygon points="100,34 66,74 134,74" fill="#A855F7"/>
      <rect x="74" y="68" width="52" height="58" rx="22" fill="#C084FC"/>
      <circle cx="88" cy="100" r="7" fill="#FFF"/><circle cx="88" cy="100" r="3.5" fill="#0F172A"/>
      <circle cx="112" cy="100" r="7" fill="#FFF"/><circle cx="112" cy="100" r="3.5" fill="#0F172A"/>
      <path d="M80 124 L74 162 M94 124 L92 166 M106 124 L108 166 M120 124 L126 162" stroke="#A855F7" stroke-width="8" stroke-linecap="round"/>
    `),
  },
  {
    id: 'stingray',
    label: 'Stingray',
    category: 'Animals',
    keywords: ['stingray', 'manta', 'ray', 'ocean'],
    imageUrl: makeSvg('#E0F2FE', `
      <polygon points="100,48 164,104 100,144 36,104" fill="#0284C7"/>
      <polygon points="100,62 140,104 100,132 60,104" fill="#38BDF8"/>
      <path d="M100 142 Q108 164 124 172" stroke="#0284C7" stroke-width="7" stroke-linecap="round" fill="none"/>
      <circle cx="88" cy="96" r="4" fill="#0F172A"/><circle cx="112" cy="96" r="4" fill="#0F172A"/>
    `),
  },
  {
    id: 'starfish',
    label: 'Starfish',
    category: 'Animals',
    keywords: ['starfish', 'sea star', 'beach', 'ocean'],
    imageUrl: makeSvg('#ECFEFF', `
      <polygon points="100,36 118,78 164,82 128,112 140,158 100,132 60,158 72,112 36,82 82,78" fill="#FB7185" stroke="#E11D48" stroke-width="4" stroke-linejoin="round"/>
      <circle cx="90" cy="98" r="4.5" fill="#0F172A"/><circle cx="110" cy="98" r="4.5" fill="#0F172A"/>
      <path d="M92 110 Q100 116 108 110" stroke="#0F172A" stroke-width="3" fill="none" stroke-linecap="round"/>
    `),
  },
  {
    id: 'clownfish',
    label: 'Clownfish',
    category: 'Animals',
    keywords: ['clownfish', 'nemo', 'coral', 'fish', 'ocean'],
    imageUrl: makeSvg('#E0F2FE', `
      <polygon points="146,100 178,76 172,100 178,124" fill="#EA580C"/>
      <ellipse cx="102" cy="100" rx="48" ry="34" fill="#F97316"/>
      <path d="M84 68 Q92 100 84 132" stroke="#FFF" stroke-width="10" fill="none"/>
      <path d="M118 70 Q124 100 118 130" stroke="#FFF" stroke-width="9" fill="none"/>
      <circle cx="70" cy="94" r="6" fill="#FFF"/><circle cx="69" cy="94" r="3" fill="#0F172A"/>
    `),
  },
  {
    id: 'pufferfish',
    label: 'Pufferfish',
    category: 'Animals',
    keywords: ['pufferfish', 'blowfish', 'spiky', 'ocean'],
    imageUrl: makeSvg('#ECFEFF', `
      <circle cx="100" cy="100" r="52" fill="#FBBF24"/>
      <polygon points="100,34 94,50 106,50" fill="#D97706"/><polygon points="100,166 94,150 106,150" fill="#D97706"/>
      <polygon points="34,100 50,94 50,106" fill="#D97706"/><polygon points="166,100 150,94 150,106" fill="#D97706"/>
      <ellipse cx="100" cy="122" rx="34" ry="22" fill="#FEF3C7"/>
      <circle cx="82" cy="92" r="8" fill="#FFF"/><circle cx="82" cy="92" r="4" fill="#0F172A"/>
      <circle cx="118" cy="92" r="8" fill="#FFF"/><circle cx="118" cy="92" r="4" fill="#0F172A"/>
      <circle cx="100" cy="112" r="5" fill="#92400E"/>
    `),
  },
  {
    id: 'narwhal',
    label: 'Narwhal',
    category: 'Animals',
    keywords: ['narwhal', 'whale', 'unicorn', 'arctic', 'tusk'],
    imageUrl: makeSvg('#E0F2FE', `
      <polygon points="130,86 176,56 136,96" fill="#FACC15"/>
      <ellipse cx="96" cy="114" rx="52" ry="34" fill="#38BDF8"/>
      <ellipse cx="96" cy="126" rx="36" ry="18" fill="#E0F2FE"/>
      <circle cx="116" cy="104" r="5" fill="#0F172A"/>
      <polygon points="48,114 28,94 34,114 28,134" fill="#0284C7"/>
    `),
  },
  {
    id: 'orca',
    label: 'Orca / Killer Whale',
    category: 'Animals',
    keywords: ['orca', 'whale', 'killer whale', 'ocean'],
    imageUrl: makeSvg('#E0F2FE', `
      <polygon points="94,48 110,82 78,82" fill="#0F172A"/>
      <ellipse cx="100" cy="112" rx="56" ry="34" fill="#0F172A"/>
      <ellipse cx="122" cy="104" rx="14" ry="8" fill="#FFF"/>
      <ellipse cx="94" cy="132" rx="36" ry="14" fill="#FFF"/>
      <circle cx="132" cy="108" r="4" fill="#FFF"/>
    `),
  },
  {
    id: 'manatee',
    label: 'Manatee',
    category: 'Animals',
    keywords: ['manatee', 'sea cow', 'gentle', 'ocean'],
    imageUrl: makeSvg('#ECFEFF', `
      <ellipse cx="100" cy="112" rx="54" ry="36" fill="#94A3B8"/>
      <ellipse cx="138" cy="120" rx="22" ry="16" fill="#CBD5E1"/>
      <circle cx="124" cy="104" r="4.5" fill="#0F172A"/>
      <path d="M132 126 Q142 132 150 126" stroke="#475569" stroke-width="2.5" fill="none" stroke-linecap="round"/>
    `),
  },
  {
    id: 'eel',
    label: 'Eel',
    category: 'Animals',
    keywords: ['eel', 'ocean', 'electric', 'swim'],
    imageUrl: makeSvg('#EFF6FF', `
      <path d="M40 120 Q68 72 98 114 Q128 156 158 96" stroke="#10B981" stroke-width="22" stroke-linecap="round" fill="none"/>
      <circle cx="154" cy="92" r="4" fill="#FFF"/><circle cx="154" cy="92" r="2" fill="#0F172A"/>
    `),
  },
  {
    id: 'beetle',
    label: 'Beetle',
    category: 'Animals',
    keywords: ['beetle', 'bug', 'insect', 'shell'],
    imageUrl: makeSvg('#ECFDF5', `
      <circle cx="100" cy="70" r="20" fill="#1E293B"/>
      <ellipse cx="100" cy="116" rx="40" ry="44" fill="#3B82F6"/>
      <line x1="100" y1="74" x2="100" y2="160" stroke="#1E3A8A" stroke-width="4"/>
      <path d="M62 96 L40 84 M60 118 L36 118 M64 140 L42 152 M138 96 L160 84 M140 118 L164 118 M136 140 L158 152" stroke="#1E293B" stroke-width="5" stroke-linecap="round"/>
    `),
  },
  {
    id: 'dragonfly',
    label: 'Dragonfly',
    category: 'Animals',
    keywords: ['dragonfly', 'wings', 'pond', 'insect'],
    imageUrl: makeSvg('#ECFEFF', `
      <ellipse cx="64" cy="82" rx="34" ry="12" fill="#38BDF8" opacity="0.8" transform="rotate(-16 64 82)"/>
      <ellipse cx="136" cy="82" rx="34" ry="12" fill="#38BDF8" opacity="0.8" transform="rotate(16 136 82)"/>
      <ellipse cx="66" cy="104" rx="28" ry="10" fill="#7DD3FC" opacity="0.8" transform="rotate(12 66 104)"/>
      <ellipse cx="134" cy="104" rx="28" ry="10" fill="#7DD3FC" opacity="0.8" transform="rotate(-12 134 104)"/>
      <rect x="95" y="64" width="10" height="92" rx="5" fill="#0EA5E9"/>
      <circle cx="100" cy="60" r="11" fill="#0284C7"/>
    `),
  },
  {
    id: 'grasshopper',
    label: 'Grasshopper',
    category: 'Animals',
    keywords: ['grasshopper', 'cricket', 'hop', 'green', 'insect'],
    imageUrl: makeSvg('#ECFCCB', `
      <ellipse cx="96" cy="114" rx="46" ry="18" fill="#22C55E"/>
      <circle cx="142" cy="100" r="16" fill="#16A34A"/>
      <path d="M90 112 L68 74 L50 132" stroke="#15803D" stroke-width="7" stroke-linecap="round" stroke-linejoin="round" fill="none"/>
      <circle cx="146" cy="96" r="4" fill="#FFF"/><circle cx="146" cy="96" r="2" fill="#0F172A"/>
    `),
  },
  {
    id: 'firefly',
    label: 'Firefly',
    category: 'Animals',
    keywords: ['firefly', 'lightning bug', 'glow', 'night'],
    imageUrl: makeSvg('#0F172A', `
      <ellipse cx="74" cy="84" rx="26" ry="14" fill="#CBD5E1" opacity="0.8" transform="rotate(-24 74 84)"/>
      <ellipse cx="126" cy="84" rx="26" ry="14" fill="#CBD5E1" opacity="0.8" transform="rotate(24 126 84)"/>
      <circle cx="100" cy="128" r="26" fill="#FDE047" opacity="0.9"/>
      <circle cx="100" cy="86" r="18" fill="#334155"/>
      <circle cx="94" cy="82" r="3" fill="#FFF"/><circle cx="106" cy="82" r="3" fill="#FFF"/>
    `),
  },
  {
    id: 'worm',
    label: 'Worm / Earthworm',
    category: 'Animals',
    keywords: ['worm', 'earthworm', 'soil', 'garden', 'wiggle'],
    imageUrl: makeSvg('#FEF2F2', `
      <path d="M40 124 Q64 82 88 120 Q112 154 136 106 Q148 84 160 98" stroke="#FB7185" stroke-width="24" stroke-linecap="round" fill="none"/>
      <circle cx="154" cy="94" r="3.5" fill="#0F172A"/>
    `),
  },
  {
    id: 'iguana',
    label: 'Iguana / Lizard',
    category: 'Animals',
    keywords: ['iguana', 'lizard', 'reptile', 'green'],
    imageUrl: makeSvg('#DCFCE7', `
      <polygon points="84,74 92,58 100,74" fill="#F59E0B"/><polygon points="104,76 112,60 120,76" fill="#F59E0B"/>
      <ellipse cx="96" cy="112" rx="44" ry="26" fill="#22C55E"/>
      <circle cx="136" cy="98" r="22" fill="#16A34A"/>
      <circle cx="142" cy="92" r="5" fill="#FFF"/><circle cx="142" cy="92" r="2.5" fill="#0F172A"/>
      <path d="M52 114 Q32 118 30 134" stroke="#16A34A" stroke-width="10" stroke-linecap="round" fill="none"/>
    `),
  },
  {
    id: 'gecko',
    label: 'Gecko',
    category: 'Animals',
    keywords: ['gecko', 'lizard', 'climb', 'reptile'],
    imageUrl: makeSvg('#ECFEFF', `
      <ellipse cx="100" cy="108" rx="18" ry="42" fill="#10B981"/>
      <circle cx="100" cy="64" r="20" fill="#34D399"/>
      <circle cx="91" cy="60" r="5" fill="#FACC15"/><circle cx="91" cy="60" r="2.5" fill="#0F172A"/>
      <circle cx="109" cy="60" r="5" fill="#FACC15"/><circle cx="109" cy="60" r="2.5" fill="#0F172A"/>
      <path d="M84 94 L62 84 M116 94 L138 84 M84 128 L62 138 M116 128 L138 138" stroke="#059669" stroke-width="7" stroke-linecap="round"/>
    `),
  },
  {
    id: 'snake',
    label: 'Snake',
    category: 'Animals',
    keywords: ['snake', 'snakes', 'cobra', 'python', 'slither', 'hiss'],
    imageUrl: makeSvg('#ECFCCB', `
      <path d="M46 144 C46 106 140 130 140 94 C140 62 72 62 72 90" stroke="#22C55E" stroke-width="22" stroke-linecap="round" fill="none"/>
      <circle cx="72" cy="88" r="16" fill="#16A34A"/>
      <circle cx="67" cy="84" r="4" fill="#FFF"/><circle cx="67" cy="84" r="2" fill="#0F172A"/>
      <path d="M56 92 L42 92 L36 86 M42 92 L36 98" stroke="#EF4444" stroke-width="3" stroke-linecap="round" fill="none"/>
    `),
  },
  {
    id: 'axolotl',
    label: 'Axolotl',
    category: 'Animals',
    keywords: ['axolotl', 'salamander', 'pink', 'water', 'cute'],
    imageUrl: makeSvg('#FCE7F3', `
      <path d="M56 84 L34 72 M54 100 L30 100 M56 116 L34 128" stroke="#F43F5E" stroke-width="8" stroke-linecap="round"/>
      <path d="M144 84 L166 72 M146 100 L170 100 M144 116 L166 128" stroke="#F43F5E" stroke-width="8" stroke-linecap="round"/>
      <ellipse cx="100" cy="108" rx="48" ry="38" fill="#FBCFE8"/>
      <circle cx="80" cy="100" r="6" fill="#1E293B"/><circle cx="120" cy="100" r="6" fill="#1E293B"/>
      <path d="M88 116 Q100 124 112 116" stroke="#BE185D" stroke-width="3.5" fill="none" stroke-linecap="round"/>
    `),
  },
  {
    id: 'bat_animal',
    label: 'Bat (Animal)',
    category: 'Animals',
    keywords: ['bat', 'bats', 'cave', 'night', 'wings'],
    imageUrl: makeSvg('#EDE9FE', `
      <path d="M100 94 Q56 54 32 94 Q56 108 74 122 Q86 112 100 126 Q114 112 126 122 Q144 108 168 94 Q144 54 100 94 Z" fill="#4C1D95"/>
      <polygon points="84,82 80,58 94,74" fill="#6D28D9"/><polygon points="116,82 120,58 106,74" fill="#6D28D9"/>
      <circle cx="100" cy="98" r="24" fill="#6D28D9"/>
      <circle cx="91" cy="94" r="4" fill="#FACC15"/><circle cx="109" cy="94" r="4" fill="#FACC15"/>
    `),
  },
  {
    id: 'swan_goose',
    label: 'Seagull',
    category: 'Animals',
    keywords: ['seagull', 'gull', 'beach', 'ocean', 'fly'],
    imageUrl: makeSvg('#E0F2FE', `
      <ellipse cx="98" cy="116" rx="42" ry="26" fill="#FFF" stroke="#CBD5E1" stroke-width="2"/>
      <ellipse cx="86" cy="110" rx="26" ry="14" fill="#94A3B8"/>
      <circle cx="128" cy="86" r="18" fill="#FFF" stroke="#CBD5E1" stroke-width="2"/>
      <polygon points="144,84 168,88 144,94" fill="#F59E0B"/>
      <circle cx="132" cy="82" r="3.5" fill="#0F172A"/>
    `),
  },
  {
    id: 'heron',
    label: 'Heron / Stork',
    category: 'Animals',
    keywords: ['heron', 'stork', 'crane', 'marsh', 'bird'],
    imageUrl: makeSvg('#ECFEFF', `
      <line x1="94" y1="136" x2="94" y2="168" stroke="#EA580C" stroke-width="4"/>
      <line x1="108" y1="136" x2="108" y2="168" stroke="#EA580C" stroke-width="4"/>
      <ellipse cx="96" cy="118" rx="34" ry="22" fill="#CBD5E1"/>
      <path d="M114 110 Q126 76 116 58" stroke="#E2E8F0" stroke-width="14" stroke-linecap="round" fill="none"/>
      <circle cx="116" cy="58" r="12" fill="#FFF"/>
      <polygon points="126,56 164,62 126,64" fill="#F97316"/>
    `),
  },
  {
    id: 'pigeon',
    label: 'Dove / Pigeon',
    category: 'Animals',
    keywords: ['dove', 'pigeon', 'peace', 'bird', 'park'],
    imageUrl: makeSvg('#F1F5F9', `
      <ellipse cx="94" cy="116" rx="38" ry="28" fill="#94A3B8"/>
      <ellipse cx="86" cy="114" rx="22" ry="14" fill="#CBD5E1"/>
      <circle cx="122" cy="84" r="18" fill="#94A3B8"/>
      <polygon points="138,82 156,86 138,90" fill="#475569"/>
      <circle cx="126" cy="80" r="4" fill="#FACC15"/><circle cx="126" cy="80" r="2" fill="#0F172A"/>
    `),
  },
  {
    id: 'ferret',
    label: 'Ferret / Weasel',
    category: 'Animals',
    keywords: ['ferret', 'weasel', 'pet', 'long'],
    imageUrl: makeSvg('#FEF3C7', `
      <circle cx="64" cy="70" r="12" fill="#92400E"/><circle cx="136" cy="70" r="12" fill="#92400E"/>
      <ellipse cx="100" cy="110" rx="44" ry="40" fill="#FEF3C7" stroke="#D97706" stroke-width="4"/>
      <ellipse cx="100" cy="102" rx="34" ry="14" fill="#78350F"/>
      <circle cx="82" cy="102" r="5" fill="#FFF"/><circle cx="82" cy="102" r="2.5" fill="#0F172A"/>
      <circle cx="118" cy="102" r="5" fill="#FFF"/><circle cx="118" cy="102" r="2.5" fill="#0F172A"/>
      <polygon points="100,124 94,116 106,116" fill="#F43F5E"/>
    `),
  },
  {
    id: 'guinea_pig',
    label: 'Guinea Pig',
    category: 'Animals',
    keywords: ['guinea pig', 'cavy', 'pet', 'furry'],
    imageUrl: makeSvg('#FFF7ED', `
      <ellipse cx="64" cy="86" rx="14" ry="18" fill="#92400E"/>
      <ellipse cx="136" cy="86" rx="14" ry="18" fill="#92400E"/>
      <ellipse cx="100" cy="112" rx="52" ry="42" fill="#FDE68A"/>
      <path d="M52 104 Q76 72 100 108 L52 126 Z" fill="#D97706"/>
      <circle cx="80" cy="102" r="6" fill="#1E293B"/><circle cx="120" cy="102" r="6" fill="#1E293B"/>
      <ellipse cx="100" cy="122" rx="8" ry="6" fill="#F43F5E"/>
    `),
  },
  {
    id: 'hyena',
    label: 'Hyena',
    category: 'Animals',
    keywords: ['hyena', 'safari', 'laugh', 'spots'],
    imageUrl: makeSvg('#FEF3C7', `
      <circle cx="62" cy="64" r="18" fill="#92400E"/><circle cx="138" cy="64" r="18" fill="#92400E"/>
      <ellipse cx="100" cy="110" rx="46" ry="44" fill="#D97706"/>
      <ellipse cx="100" cy="126" rx="24" ry="18" fill="#78350F"/>
      <circle cx="82" cy="98" r="6" fill="#1E293B"/><circle cx="118" cy="98" r="6" fill="#1E293B"/>
      <circle cx="72" cy="84" r="4" fill="#451A03"/><circle cx="128" cy="84" r="4" fill="#451A03"/>
      <polygon points="100,124 93,116 107,116" fill="#1E293B"/>
    `),
  },
  {
    id: 'gazelle',
    label: 'Gazelle / Antelope',
    category: 'Animals',
    keywords: ['gazelle', 'antelope', 'horns', 'leap', 'safari'],
    imageUrl: makeSvg('#FEF9C3', `
      <path d="M84 72 Q76 34 62 32" stroke="#451A03" stroke-width="6" stroke-linecap="round" fill="none"/>
      <path d="M116 72 Q124 34 138 32" stroke="#451A03" stroke-width="6" stroke-linecap="round" fill="none"/>
      <ellipse cx="100" cy="112" rx="34" ry="40" fill="#F59E0B"/>
      <ellipse cx="100" cy="126" rx="22" ry="22" fill="#FEF3C7"/>
      <circle cx="84" cy="100" r="5" fill="#1E293B"/><circle cx="116" cy="100" r="5" fill="#1E293B"/>
      <circle cx="100" cy="130" r="5" fill="#451A03"/>
    `),
  },
  {
    id: 'beluga',
    label: 'Beluga Whale',
    category: 'Animals',
    keywords: ['beluga', 'white whale', 'arctic', 'ocean'],
    imageUrl: makeSvg('#E0F2FE', `
      <ellipse cx="100" cy="110" rx="54" ry="38" fill="#FFF" stroke="#BAE6FD" stroke-width="3"/>
      <circle cx="122" cy="104" r="5" fill="#0F172A"/>
      <path d="M132 118 Q144 124 150 116" stroke="#38BDF8" stroke-width="3" fill="none" stroke-linecap="round"/>
      <polygon points="50,112 30,94 36,112 30,130" fill="#E0F2FE" stroke="#BAE6FD" stroke-width="2"/>
    `),
  },
  {
    id: 'sea_urchin',
    label: 'Sea Urchin',
    category: 'Animals',
    keywords: ['sea urchin', 'spiky', 'ocean', 'tidepool'],
    imageUrl: makeSvg('#F3E8FF', `
      <line x1="100" y1="36" x2="100" y2="164" stroke="#581C87" stroke-width="6" stroke-linecap="round"/>
      <line x1="36" y1="100" x2="164" y2="100" stroke="#581C87" stroke-width="6" stroke-linecap="round"/>
      <line x1="54" y1="54" x2="146" y2="146" stroke="#581C87" stroke-width="6" stroke-linecap="round"/>
      <line x1="146" y1="54" x2="54" y2="146" stroke="#581C87" stroke-width="6" stroke-linecap="round"/>
      <circle cx="100" cy="100" r="38" fill="#7E22CE"/>
      <circle cx="88" cy="96" r="5" fill="#FFF"/><circle cx="112" cy="96" r="5" fill="#FFF"/>
    `),
  },
  {
    id: 'moth',
    label: 'Moth',
    category: 'Animals',
    keywords: ['moth', 'night', 'wings', 'insect'],
    imageUrl: makeSvg('#F1F5F9', `
      <ellipse cx="64" cy="86" rx="34" ry="32" fill="#D97706" transform="rotate(-18 64 86)"/>
      <ellipse cx="136" cy="86" rx="34" ry="32" fill="#D97706" transform="rotate(18 136 86)"/>
      <circle cx="62" cy="84" r="10" fill="#FEF3C7"/><circle cx="138" cy="84" r="10" fill="#FEF3C7"/>
      <ellipse cx="100" cy="106" rx="12" ry="38" fill="#78350F"/>
      <path d="M94 68 Q80 46 68 50 M106 68 Q120 46 132 50" stroke="#78350F" stroke-width="3" fill="none"/>
    `),
  },
  {
    id: 'scorpion',
    label: 'Scorpion',
    category: 'Animals',
    keywords: ['scorpion', 'desert', 'stinger', 'claws'],
    imageUrl: makeSvg('#FEF3C7', `
      <path d="M100 132 Q156 132 154 84 Q152 54 128 56" stroke="#B45309" stroke-width="14" stroke-linecap="round" fill="none"/>
      <ellipse cx="96" cy="122" rx="28" ry="20" fill="#D97706"/>
      <circle cx="56" cy="92" r="12" fill="#B45309"/><circle cx="64" cy="144" r="12" fill="#B45309"/>
      <polygon points="128,56 116,46 122,64" fill="#EF4444"/>
    `),
  },
  {
    id: 'centipede',
    label: 'Centipede',
    category: 'Animals',
    keywords: ['centipede', 'legs', 'bug', 'crawl'],
    imageUrl: makeSvg('#FFF7ED', `
      <circle cx="58" cy="104" r="18" fill="#EA580C"/>
      <circle cx="86" cy="104" r="18" fill="#F97316"/>
      <circle cx="114" cy="104" r="18" fill="#EA580C"/>
      <circle cx="142" cy="104" r="18" fill="#F97316"/>
      <path d="M58 122 L52 142 M86 122 L80 142 M114 122 L108 142 M142 122 L136 142" stroke="#7C2D12" stroke-width="4" stroke-linecap="round"/>
      <circle cx="52" cy="98" r="3" fill="#FFF"/>
    `),
  },
  {
    id: 'orangutan',
    label: 'Orangutan',
    category: 'Animals',
    keywords: ['orangutan', 'ape', 'orange', 'rainforest'],
    imageUrl: makeSvg('#ECFDF5', `
      <circle cx="100" cy="108" r="50" fill="#EA580C"/>
      <ellipse cx="100" cy="112" rx="34" ry="34" fill="#9A3412"/>
      <ellipse cx="100" cy="124" rx="22" ry="14" fill="#FDBA74"/>
      <circle cx="84" cy="98" r="5" fill="#FFF"/><circle cx="84" cy="98" r="2.5" fill="#0F172A"/>
      <circle cx="116" cy="98" r="5" fill="#FFF"/><circle cx="116" cy="98" r="2.5" fill="#0F172A"/>
    `),
  },
  {
    id: 'kingfisher',
    label: 'Kingfisher',
    category: 'Animals',
    keywords: ['kingfisher', 'bird', 'river', 'blue'],
    imageUrl: makeSvg('#E0F2FE', `
      <ellipse cx="94" cy="118" rx="36" ry="32" fill="#0284C7"/>
      <ellipse cx="96" cy="126" rx="22" ry="22" fill="#F97316"/>
      <circle cx="108" cy="80" r="22" fill="#0EA5E9"/>
      <polygon points="126,76 168,84 126,88" fill="#1E293B"/>
      <circle cx="114" cy="76" r="4.5" fill="#FFF"/><circle cx="115" cy="76" r="2.2" fill="#0F172A"/>
    `),
  },
  {
    id: 'emu',
    label: 'Kiwi Bird',
    category: 'Animals',
    keywords: ['kiwi bird', 'new zealand', 'bird', 'flightless'],
    imageUrl: makeSvg('#ECFCCB', `
      <ellipse cx="90" cy="118" rx="44" ry="34" fill="#78350F"/>
      <circle cx="126" cy="96" r="18" fill="#92400E"/>
      <polygon points="140,94 174,110 140,104" fill="#FBBF24"/>
      <circle cx="130" cy="92" r="4" fill="#FFF"/><circle cx="131" cy="92" r="2" fill="#0F172A"/>
      <line x1="82" y1="148" x2="82" y2="168" stroke="#D97706" stroke-width="5" stroke-linecap="round"/>
      <line x1="104" y1="148" x2="104" y2="168" stroke="#D97706" stroke-width="5" stroke-linecap="round"/>
    `),
  },
  {
    id: 'sparrow',
    label: 'Sparrow',
    category: 'Animals',
    keywords: ['sparrow', 'bird', 'chirp', 'brown'],
    imageUrl: makeSvg('#FEF3C7', `
      <ellipse cx="94" cy="116" rx="36" ry="30" fill="#B45309"/>
      <ellipse cx="100" cy="124" rx="20" ry="20" fill="#FEF3C7"/>
      <circle cx="114" cy="82" r="20" fill="#92400E"/>
      <polygon points="132,80 152,84 132,90" fill="#F59E0B"/>
      <circle cx="118" cy="78" r="4" fill="#FFF"/><circle cx="119" cy="78" r="2" fill="#0F172A"/>
    `),
  },

  // EXTRA NATURE & SKY (35)
  {
    id: 'aurora',
    label: 'Aurora / Northern Lights',
    category: 'Nature & Sky',
    keywords: ['aurora', 'northern lights', 'sky', 'arctic', 'night'],
    imageUrl: makeSvg('#0F172A', `
      <path d="M24 114 Q62 46 100 92 Q138 136 176 58" stroke="#34D399" stroke-width="24" stroke-linecap="round" fill="none" opacity="0.65"/>
      <path d="M24 128 Q68 62 110 104 Q146 138 176 74" stroke="#38BDF8" stroke-width="14" stroke-linecap="round" fill="none" opacity="0.7"/>
      <polygon points="36,170 72,124 108,170" fill="#1E293B"/><polygon points="94,170 134,116 172,170" fill="#334155"/>
    `),
  },
  {
    id: 'crescent_moon',
    label: 'Crescent Moon',
    category: 'Nature & Sky',
    keywords: ['crescent', 'moon', 'night', 'sleep', 'sky'],
    imageUrl: makeSvg('#1E1B4B', `
      <path d="M114 42 A56 56 0 1 0 152 138 A44 44 0 1 1 114 42 Z" fill="#FDE047"/>
      <circle cx="136" cy="72" r="5" fill="#FEF9C3"/><circle cx="152" cy="96" r="4" fill="#FEF9C3"/>
    `),
  },
  {
    id: 'shooting_star',
    label: 'Shooting Star',
    category: 'Nature & Sky',
    keywords: ['shooting star', 'wish', 'meteor', 'sky', 'night'],
    imageUrl: makeSvg('#0F172A', `
      <path d="M38 148 L128 66" stroke="#38BDF8" stroke-width="14" stroke-linecap="round" opacity="0.5"/>
      <path d="M52 136 L128 66" stroke="#FDE047" stroke-width="6" stroke-linecap="round"/>
      <polygon points="134,42 142,60 162,62 146,74 150,94 134,82 118,94 122,74 106,62 126,60" fill="#FACC15"/>
    `),
  },
  {
    id: 'galaxy',
    label: 'Galaxy',
    category: 'Nature & Sky',
    keywords: ['galaxy', 'space', 'spiral', 'stars'],
    imageUrl: makeSvg('#1E1B4B', `
      <ellipse cx="100" cy="100" rx="68" ry="30" fill="#7C3AED" opacity="0.45" transform="rotate(-24 100 100)"/>
      <ellipse cx="100" cy="100" rx="46" ry="20" fill="#EC4899" opacity="0.55" transform="rotate(-24 100 100)"/>
      <circle cx="100" cy="100" r="14" fill="#FEF08A"/>
      <circle cx="54" cy="64" r="3" fill="#FFF"/><circle cx="152" cy="134" r="3" fill="#FFF"/>
    `),
  },
  {
    id: 'eclipse',
    label: 'Solar Eclipse',
    category: 'Nature & Sky',
    keywords: ['eclipse', 'sun', 'moon', 'sky'],
    imageUrl: makeSvg('#0F172A', `
      <circle cx="100" cy="100" r="56" fill="#F59E0B" opacity="0.45"/>
      <circle cx="100" cy="100" r="46" fill="#FACC15"/>
      <circle cx="104" cy="100" r="42" fill="#0F172A"/>
    `),
  },
  {
    id: 'canyon',
    label: 'Canyon',
    category: 'Nature & Sky',
    keywords: ['canyon', 'cliff', 'rock', 'desert', 'valley'],
    imageUrl: makeSvg('#FFEDD5', `
      <polygon points="20,170 20,66 64,66 84,170" fill="#C2410C"/>
      <polygon points="180,170 180,58 134,58 116,170" fill="#EA580C"/>
      <path d="M84 170 L94 128 L106 128 L116 170 Z" fill="#38BDF8"/>
      <circle cx="100" cy="52" r="18" fill="#FACC15"/>
    `),
  },
  {
    id: 'desert',
    label: 'Desert Dunes',
    category: 'Nature & Sky',
    keywords: ['desert', 'sand', 'dunes', 'hot', 'dry'],
    imageUrl: makeSvg('#FEF3C7', `
      <circle cx="144" cy="58" r="22" fill="#F97316"/>
      <path d="M0 140 Q56 96 112 134 Q158 164 200 120 L200 200 L0 200 Z" fill="#F59E0B"/>
      <path d="M0 156 Q80 124 148 156 Q178 168 200 154 L200 200 L0 200 Z" fill="#D97706"/>
    `),
  },
  {
    id: 'oasis',
    label: 'Oasis',
    category: 'Nature & Sky',
    keywords: ['oasis', 'palm', 'water', 'desert'],
    imageUrl: makeSvg('#FEF9C3', `
      <ellipse cx="100" cy="150" rx="68" ry="22" fill="#0EA5E9"/>
      <path d="M104 134 Q100 94 114 68" stroke="#92400E" stroke-width="10" stroke-linecap="round" fill="none"/>
      <ellipse cx="94" cy="64" rx="22" ry="8" fill="#16A34A" transform="rotate(-24 94 64)"/>
      <ellipse cx="132" cy="64" rx="22" ry="8" fill="#22C55E" transform="rotate(24 132 64)"/>
    `),
  },
  {
    id: 'glacier',
    label: 'Glacier / Iceberg',
    category: 'Nature & Sky',
    keywords: ['glacier', 'iceberg', 'ice', 'arctic', 'cold'],
    imageUrl: makeSvg('#E0F2FE', `
      <rect x="0" y="128" width="200" height="72" fill="#0284C7"/>
      <polygon points="48,132 76,58 106,84 128,48 158,132" fill="#FFF" stroke="#BAE6FD" stroke-width="3"/>
      <polygon points="76,58 106,84 96,132 48,132" fill="#E0F2FE"/>
    `),
  },
  {
    id: 'geyser',
    label: 'Geyser',
    category: 'Nature & Sky',
    keywords: ['geyser', 'steam', 'water', 'spring'],
    imageUrl: makeSvg('#E0F2FE', `
      <ellipse cx="100" cy="160" rx="68" ry="18" fill="#78716C"/>
      <path d="M88 156 L92 66 L108 66 L112 156 Z" fill="#38BDF8"/>
      <circle cx="88" cy="54" r="14" fill="#FFF"/><circle cx="112" cy="52" r="16" fill="#FFF"/><circle cx="100" cy="40" r="18" fill="#FFF"/>
    `),
  },
  {
    id: 'river',
    label: 'River',
    category: 'Nature & Sky',
    keywords: ['river', 'stream', 'water', 'brook', 'flow'],
    imageUrl: makeSvg('#DCFCE7', `
      <path d="M74 30 Q126 70 86 112 Q52 148 118 184" stroke="#0EA5E9" stroke-width="34" stroke-linecap="round" fill="none"/>
      <path d="M76 34 Q122 72 84 114" stroke="#BAE6FD" stroke-width="6" stroke-linecap="round" fill="none"/>
    `),
  },
  {
    id: 'lake',
    label: 'Lake / Pond',
    category: 'Nature & Sky',
    keywords: ['lake', 'pond', 'water', 'reflection'],
    imageUrl: makeSvg('#D1FAE5', `
      <ellipse cx="100" cy="126" rx="74" ry="38" fill="#0EA5E9"/>
      <ellipse cx="88" cy="122" rx="46" ry="16" fill="#38BDF8"/>
      <polygon points="40,94 64,54 88,94" fill="#16A34A"/><polygon points="122,94 148,48 174,94" fill="#15803D"/>
    `),
  },
  {
    id: 'meadow',
    label: 'Meadow',
    category: 'Nature & Sky',
    keywords: ['meadow', 'field', 'grass', 'hill', 'prairie'],
    imageUrl: makeSvg('#E0F2FE', `
      <circle cx="148" cy="56" r="20" fill="#FACC15"/>
      <path d="M0 130 Q68 96 140 128 Q174 140 200 124 L200 200 L0 200 Z" fill="#4ADE80"/>
      <path d="M0 148 Q90 122 200 148 L200 200 L0 200 Z" fill="#22C55E"/>
      <circle cx="56" cy="146" r="6" fill="#F43F5E"/><circle cx="118" cy="154" r="6" fill="#FACC15"/>
    `),
  },
  {
    id: 'palm_tree',
    label: 'Palm Tree',
    category: 'Nature & Sky',
    keywords: ['palm', 'tree', 'beach', 'tropical', 'coconut'],
    imageUrl: makeSvg('#FEF9C3', `
      <path d="M92 170 Q84 114 106 72" stroke="#92400E" stroke-width="14" stroke-linecap="round" fill="none"/>
      <ellipse cx="78" cy="64" rx="28" ry="10" fill="#22C55E" transform="rotate(-24 78 64)"/>
      <ellipse cx="132" cy="66" rx="28" ry="10" fill="#16A34A" transform="rotate(24 132 66)"/>
      <ellipse cx="106" cy="52" rx="12" ry="26" fill="#4ADE80"/>
      <circle cx="100" cy="78" r="8" fill="#78350F"/><circle cx="114" cy="80" r="8" fill="#78350F"/>
    `),
  },
  {
    id: 'maple_leaf',
    label: 'Maple Leaf',
    category: 'Nature & Sky',
    keywords: ['maple', 'autumn', 'fall', 'leaf', 'red'],
    imageUrl: makeSvg('#FFF7ED', `
      <polygon points="100,34 114,66 148,58 130,90 160,108 124,122 130,144 100,132 70,144 76,122 40,108 70,90 52,58 86,66" fill="#EA580C"/>
      <line x1="100" y1="132" x2="100" y2="168" stroke="#9A3412" stroke-width="6" stroke-linecap="round"/>
    `),
  },
  {
    id: 'fern',
    label: 'Fern',
    category: 'Nature & Sky',
    keywords: ['fern', 'plant', 'forest', 'green'],
    imageUrl: makeSvg('#ECFDF5', `
      <path d="M62 162 Q82 104 128 48" stroke="#15803D" stroke-width="6" stroke-linecap="round" fill="none"/>
      <ellipse cx="80" cy="126" rx="18" ry="6" fill="#22C55E" transform="rotate(-30 80 126)"/>
      <ellipse cx="98" cy="100" rx="16" ry="6" fill="#22C55E" transform="rotate(-30 98 100)"/>
      <ellipse cx="114" cy="76" rx="14" ry="5" fill="#4ADE80" transform="rotate(-30 114 76)"/>
      <ellipse cx="104" cy="130" rx="18" ry="6" fill="#16A34A" transform="rotate(20 104 130)"/>
      <ellipse cx="120" cy="104" rx="16" ry="6" fill="#16A34A" transform="rotate(20 120 104)"/>
    `),
  },
  {
    id: 'pebble',
    label: 'Rocks & Pebbles',
    category: 'Nature & Sky',
    keywords: ['rock', 'stone', 'pebble', 'boulder', 'mineral'],
    imageUrl: makeSvg('#F1F5F9', `
      <ellipse cx="88" cy="126" rx="44" ry="28" fill="#64748B"/>
      <ellipse cx="128" cy="134" rx="28" ry="20" fill="#94A3B8"/>
      <ellipse cx="74" cy="116" rx="18" ry="8" fill="#CBD5E1" opacity="0.5"/>
    `),
  },
  {
    id: 'crystal',
    label: 'Crystal / Geode',
    category: 'Nature & Sky',
    keywords: ['crystal', 'mineral', 'quartz', 'gem', 'cave'],
    imageUrl: makeSvg('#FAF5FF', `
      <polygon points="74,154 62,84 86,54 106,84 96,154" fill="#A855F7"/>
      <polygon points="104,154 100,66 126,38 144,68 128,154" fill="#C084FC"/>
      <polygon points="122,154 134,102 154,84 162,110 144,154" fill="#7E22CE"/>
    `),
  },
  {
    id: 'raindrop',
    label: 'Dewdrop / Raindrop',
    category: 'Nature & Sky',
    keywords: ['dewdrop', 'raindrop', 'water', 'drop'],
    imageUrl: makeSvg('#EFF6FF', `
      <path d="M100 38 C100 38 146 96 146 124 A46 46 0 1 1 54 124 C54 96 100 38 100 38 Z" fill="#0EA5E9"/>
      <ellipse cx="82" cy="118" rx="8" ry="18" fill="#BAE6FD" opacity="0.7" transform="rotate(-12 82 118)"/>
    `),
  },
  {
    id: 'puddle',
    label: 'Puddle',
    category: 'Nature & Sky',
    keywords: ['puddle', 'rain', 'splash', 'water'],
    imageUrl: makeSvg('#E0F2FE', `
      <ellipse cx="100" cy="126" rx="68" ry="26" fill="#0284C7"/>
      <ellipse cx="96" cy="124" rx="46" ry="15" fill="#38BDF8"/>
      <circle cx="100" cy="122" r="10" fill="none" stroke="#FFF" stroke-width="3" opacity="0.7"/>
    `),
  },
  {
    id: 'fog',
    label: 'Fog / Mist',
    category: 'Nature & Sky',
    keywords: ['fog', 'mist', 'haze', 'weather', 'morning'],
    imageUrl: makeSvg('#E2E8F0', `
      <rect x="34" y="72" width="132" height="14" rx="7" fill="#94A3B8"/>
      <rect x="48" y="98" width="118" height="14" rx="7" fill="#CBD5E1"/>
      <rect x="30" y="124" width="128" height="14" rx="7" fill="#94A3B8"/>
    `),
  },
  {
    id: 'hail',
    label: 'Hailstorm',
    category: 'Nature & Sky',
    keywords: ['hail', 'ice', 'storm', 'weather'],
    imageUrl: makeSvg('#EFF6FF', `
      <path d="M52 96 A24 24 0 0 1 78 60 A28 28 0 0 1 134 66 A22 22 0 0 1 148 96 Z" fill="#64748B"/>
      <circle cx="68" cy="124" r="9" fill="#BAE6FD" stroke="#38BDF8" stroke-width="2"/>
      <circle cx="100" cy="138" r="10" fill="#BAE6FD" stroke="#38BDF8" stroke-width="2"/>
      <circle cx="132" cy="122" r="9" fill="#BAE6FD" stroke="#38BDF8" stroke-width="2"/>
    `),
  },
  {
    id: 'willow',
    label: 'Willow Tree',
    category: 'Nature & Sky',
    keywords: ['willow', 'tree', 'park', 'leaves'],
    imageUrl: makeSvg('#DCFCE7', `
      <rect x="92" y="106" width="16" height="60" rx="6" fill="#78350F"/>
      <ellipse cx="100" cy="82" rx="54" ry="38" fill="#4ADE80"/>
      <path d="M58 92 L58 140 M78 96 L78 148 M122 96 L122 148 M142 92 L142 140" stroke="#16A34A" stroke-width="5" stroke-linecap="round"/>
    `),
  },
  {
    id: 'oak_tree',
    label: 'Oak Tree',
    category: 'Nature & Sky',
    keywords: ['oak', 'tree', 'forest', 'acorn', 'shade'],
    imageUrl: makeSvg('#ECFCCB', `
      <rect x="88" y="114" width="24" height="54" rx="6" fill="#78350F"/>
      <circle cx="72" cy="94" r="32" fill="#16A34A"/><circle cx="128" cy="94" r="32" fill="#15803D"/>
      <circle cx="100" cy="70" r="38" fill="#22C55E"/>
    `),
  },
  {
    id: 'pond_lily',
    label: 'Water Lily',
    category: 'Nature & Sky',
    keywords: ['lily', 'lotus', 'pond', 'flower', 'water'],
    imageUrl: makeSvg('#E0F2FE', `
      <ellipse cx="100" cy="138" rx="60" ry="20" fill="#16A34A"/>
      <ellipse cx="100" cy="108" rx="18" ry="28" fill="#F472B6"/>
      <ellipse cx="78" cy="116" rx="16" ry="24" fill="#F9A8D4" transform="rotate(-24 78 116)"/>
      <ellipse cx="122" cy="116" rx="16" ry="24" fill="#F9A8D4" transform="rotate(24 122 116)"/>
    `),
  },
  {
    id: 'cliff',
    label: 'Sea Cliff',
    category: 'Nature & Sky',
    keywords: ['cliff', 'coast', 'ocean', 'rock'],
    imageUrl: makeSvg('#E0F2FE', `
      <rect x="0" y="138" width="200" height="62" fill="#0284C7"/>
      <polygon points="20,148 20,62 98,62 112,148" fill="#78716C"/>
      <rect x="20" y="54" width="80" height="14" rx="6" fill="#22C55E"/>
    `),
  },
  {
    id: 'brook',
    label: 'Waterfall Creek',
    category: 'Nature & Sky',
    keywords: ['creek', 'brook', 'stream', 'nature'],
    imageUrl: makeSvg('#ECFDF5', `
      <path d="M52 164 L82 64 L118 64 L148 164 Z" fill="#38BDF8"/>
      <circle cx="52" cy="130" r="14" fill="#64748B"/><circle cx="148" cy="120" r="16" fill="#64748B"/>
    `),
  },
  {
    id: 'frost',
    label: 'Frost / Icicles',
    category: 'Nature & Sky',
    keywords: ['frost', 'icicle', 'winter', 'cold', 'ice'],
    imageUrl: makeSvg('#E0F2FE', `
      <rect x="24" y="42" width="152" height="20" rx="8" fill="#CBD5E1"/>
      <polygon points="38,62 56,62 47,128" fill="#7DD3FC"/><polygon points="72,62 94,62 83,146" fill="#BAE6FD"/>
      <polygon points="108,62 128,62 118,122" fill="#7DD3FC"/><polygon points="138,62 160,62 149,140" fill="#BAE6FD"/>
    `),
  },
  {
    id: 'nebula',
    label: 'Nebula',
    category: 'Nature & Sky',
    keywords: ['nebula', 'cosmos', 'space', 'clouds', 'stars'],
    imageUrl: makeSvg('#0F172A', `
      <circle cx="84" cy="96" r="44" fill="#8B5CF6" opacity="0.55"/>
      <circle cx="122" cy="108" r="38" fill="#EC4899" opacity="0.55"/>
      <circle cx="102" cy="98" r="24" fill="#38BDF8" opacity="0.55"/>
      <circle cx="72" cy="82" r="3" fill="#FFF"/><circle cx="128" cy="112" r="3.5" fill="#FEF08A"/>
    `),
  },
  {
    id: 'daisy',
    label: 'Daisy',
    category: 'Nature & Sky',
    keywords: ['daisy', 'flower', 'white', 'spring', 'petal'],
    imageUrl: makeSvg('#ECFDF5', `
      <ellipse cx="100" cy="54" rx="14" ry="26" fill="#FFF"/><ellipse cx="100" cy="146" rx="14" ry="26" fill="#FFF"/>
      <ellipse cx="54" cy="100" rx="26" ry="14" fill="#FFF"/><ellipse cx="146" cy="100" rx="26" ry="14" fill="#FFF"/>
      <ellipse cx="68" cy="68" rx="14" ry="24" fill="#FFF" transform="rotate(-45 68 68)"/>
      <ellipse cx="132" cy="68" rx="14" ry="24" fill="#FFF" transform="rotate(45 132 68)"/>
      <ellipse cx="68" cy="132" rx="14" ry="24" fill="#FFF" transform="rotate(45 68 132)"/>
      <ellipse cx="132" cy="132" rx="14" ry="24" fill="#FFF" transform="rotate(-45 132 132)"/>
      <circle cx="100" cy="100" r="24" fill="#FACC15"/>
    `),
  },
  {
    id: 'lavender',
    label: 'Lavender',
    category: 'Nature & Sky',
    keywords: ['lavender', 'flower', 'purple', 'scent'],
    imageUrl: makeSvg('#FAF5FF', `
      <line x1="100" y1="62" x2="100" y2="168" stroke="#16A34A" stroke-width="5" stroke-linecap="round"/>
      <circle cx="92" cy="62" r="10" fill="#A855F7"/><circle cx="108" cy="62" r="10" fill="#9333EA"/>
      <circle cx="92" cy="82" r="10" fill="#9333EA"/><circle cx="108" cy="82" r="10" fill="#A855F7"/>
      <circle cx="92" cy="102" r="10" fill="#A855F7"/><circle cx="108" cy="102" r="10" fill="#9333EA"/>
      <circle cx="100" cy="48" r="10" fill="#C084FC"/>
    `),
  },
  {
    id: 'bamboo_forest',
    label: 'Jungle Vines',
    category: 'Nature & Sky',
    keywords: ['vines', 'jungle', 'forest', 'nature'],
    imageUrl: makeSvg('#DCFCE7', `
      <path d="M44 26 Q72 86 58 148" stroke="#15803D" stroke-width="8" stroke-linecap="round" fill="none"/>
      <path d="M104 26 Q132 92 114 156" stroke="#16A34A" stroke-width="8" stroke-linecap="round" fill="none"/>
      <ellipse cx="76" cy="76" rx="16" ry="7" fill="#22C55E" transform="rotate(-20 76 76)"/>
      <ellipse cx="134" cy="96" rx="16" ry="7" fill="#4ADE80" transform="rotate(20 134 96)"/>
    `),
  },
  {
    id: 'coral_reef',
    label: 'Coral Reef',
    category: 'Nature & Sky',
    keywords: ['reef', 'coral', 'sea', 'ocean', 'underwater'],
    imageUrl: makeSvg('#E0F2FE', `
      <path d="M62 162 L62 88 M62 118 L42 98 M62 108 L82 88" stroke="#FB7185" stroke-width="14" stroke-linecap="round"/>
      <path d="M126 162 L126 76 M126 112 L106 94 M126 102 L148 84" stroke="#F97316" stroke-width="14" stroke-linecap="round"/>
      <rect x="24" y="156" width="152" height="18" rx="9" fill="#FDE68A"/>
    `),
  },
  {
    id: 'seedling',
    label: 'Sprout / Seedling',
    category: 'Nature & Sky',
    keywords: ['sprout', 'seedling', 'grow', 'plant', 'spring'],
    imageUrl: makeSvg('#ECFCCB', `
      <ellipse cx="100" cy="156" rx="56" ry="16" fill="#78350F"/>
      <path d="M100 150 L100 84" stroke="#16A34A" stroke-width="7" stroke-linecap="round"/>
      <path d="M100 96 C64 90 54 60 80 56 C94 54 100 78 100 96 Z" fill="#22C55E"/>
      <path d="M100 104 C136 98 146 68 120 64 C106 62 100 86 100 104 Z" fill="#4ADE80"/>
    `),
  },
];
