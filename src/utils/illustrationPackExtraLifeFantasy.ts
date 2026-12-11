import { IllustrationPreset } from '../types';
import { makeSvg } from './svgHelper';

export const EXTRA_LIFE_AND_FANTASY_ILLUSTRATIONS: IllustrationPreset[] = [
  // EXTRA VEHICLES & SPACE (32)
  {
    id: 'spaceship',
    label: 'Spaceship',
    category: 'Vehicles & Space',
    keywords: ['spaceship', 'starship', 'space', 'galaxy'],
    imageUrl: makeSvg('#0F172A', `
      <polygon points="100,32 138,128 100,112 62,128" fill="#E2E8F0"/>
      <polygon points="100,32 114,84 86,84" fill="#EF4444"/>
      <circle cx="100" cy="96" r="14" fill="#38BDF8"/>
      <polygon points="88,122 100,164 112,122" fill="#F59E0B"/>
    `),
  },
  {
    id: 'space_station',
    label: 'Space Station',
    category: 'Vehicles & Space',
    keywords: ['space station', 'orbit', 'satellite', 'astronaut'],
    imageUrl: makeSvg('#1E1B4B', `
      <rect x="40" y="92" width="120" height="16" rx="8" fill="#CBD5E1"/>
      <rect x="52" y="54" width="22" height="92" rx="4" fill="#2563EB"/>
      <rect x="126" y="54" width="22" height="92" rx="4" fill="#2563EB"/>
      <circle cx="100" cy="100" r="18" fill="#F8FAFC"/>
      <circle cx="100" cy="100" r="8" fill="#38BDF8"/>
    `),
  },
  {
    id: 'mars_rover',
    label: 'Mars Rover',
    category: 'Vehicles & Space',
    keywords: ['rover', 'mars', 'robot', 'space'],
    imageUrl: makeSvg('#FFF7ED', `
      <rect x="58" y="96" width="84" height="30" rx="8" fill="#E2E8F0" stroke="#64748B" stroke-width="3"/>
      <line x1="120" y1="96" x2="120" y2="62" stroke="#475569" stroke-width="6"/>
      <rect x="106" y="52" width="28" height="18" rx="4" fill="#38BDF8"/>
      <circle cx="68" cy="138" r="14" fill="#1E293B"/><circle cx="100" cy="138" r="14" fill="#1E293B"/><circle cx="132" cy="138" r="14" fill="#1E293B"/>
    `),
  },
  {
    id: 'lunar_lander',
    label: 'Moon Lander',
    category: 'Vehicles & Space',
    keywords: ['lander', 'moon', 'apollo', 'space'],
    imageUrl: makeSvg('#0F172A', `
      <line x1="76" y1="114" x2="54" y2="152" stroke="#94A3B8" stroke-width="6" stroke-linecap="round"/>
      <line x1="124" y1="114" x2="146" y2="152" stroke="#94A3B8" stroke-width="6" stroke-linecap="round"/>
      <rect x="70" y="92" width="60" height="26" rx="6" fill="#F59E0B"/>
      <circle cx="100" cy="74" r="24" fill="#E2E8F0"/>
      <circle cx="100" cy="74" r="10" fill="#1E293B"/>
    `),
  },
  {
    id: 'constellation',
    label: 'Constellation',
    category: 'Vehicles & Space',
    keywords: ['constellation', 'stars', 'night sky', 'dipper'],
    imageUrl: makeSvg('#1E1B4B', `
      <polyline points="44,82 78,74 102,94 128,92 156,112 146,136 116,124 102,94" fill="none" stroke="#818CF8" stroke-width="3" stroke-dasharray="5 5"/>
      <circle cx="44" cy="82" r="6" fill="#FDE047"/><circle cx="78" cy="74" r="6" fill="#FDE047"/>
      <circle cx="102" cy="94" r="6" fill="#FDE047"/><circle cx="128" cy="92" r="6" fill="#FDE047"/>
      <circle cx="156" cy="112" r="6" fill="#FDE047"/><circle cx="146" cy="136" r="6" fill="#FDE047"/>
      <circle cx="116" cy="124" r="6" fill="#FDE047"/>
    `),
  },
  {
    id: 'black_hole',
    label: 'Black Hole',
    category: 'Vehicles & Space',
    keywords: ['black hole', 'gravity', 'space', 'cosmos'],
    imageUrl: makeSvg('#0F172A', `
      <ellipse cx="100" cy="100" rx="68" ry="24" fill="none" stroke="#F97316" stroke-width="10" transform="rotate(-18 100 100)"/>
      <circle cx="100" cy="100" r="34" fill="#000" stroke="#FACC15" stroke-width="4"/>
    `),
  },
  {
    id: 'asteroid',
    label: 'Asteroid',
    category: 'Vehicles & Space',
    keywords: ['asteroid', 'meteor', 'rock', 'space'],
    imageUrl: makeSvg('#1E1B4B', `
      <polygon points="62,68 112,50 150,82 142,134 94,152 52,126" fill="#78716C"/>
      <circle cx="88" cy="88" r="10" fill="#57534E"/><circle cx="120" cy="112" r="12" fill="#57534E"/><circle cx="96" cy="126" r="7" fill="#57534E"/>
    `),
  },
  {
    id: 'subway',
    label: 'Subway',
    category: 'Vehicles & Space',
    keywords: ['subway', 'metro', 'underground', 'train'],
    imageUrl: makeSvg('#E2E8F0', `
      <rect x="42" y="64" width="116" height="68" rx="14" fill="#3B82F6"/>
      <rect x="54" y="76" width="38" height="26" rx="5" fill="#BAE6FD"/>
      <rect x="108" y="76" width="38" height="26" rx="5" fill="#BAE6FD"/>
      <rect x="42" y="112" width="116" height="10" fill="#FACC15"/>
      <circle cx="70" cy="138" r="10" fill="#1E293B"/><circle cx="130" cy="138" r="10" fill="#1E293B"/>
    `),
  },
  {
    id: 'tram',
    label: 'Tram / Trolley',
    category: 'Vehicles & Space',
    keywords: ['tram', 'trolley', 'streetcar', 'city'],
    imageUrl: makeSvg('#FEF2F2', `
      <polyline points="82,42 100,64 118,42" fill="none" stroke="#475569" stroke-width="5"/>
      <rect x="46" y="64" width="108" height="72" rx="12" fill="#EF4444"/>
      <rect x="58" y="76" width="24" height="26" rx="4" fill="#FEF9C3"/>
      <rect x="88" y="76" width="24" height="26" rx="4" fill="#FEF9C3"/>
      <rect x="118" y="76" width="24" height="26" rx="4" fill="#FEF9C3"/>
      <circle cx="70" cy="144" r="10" fill="#1E293B"/><circle cx="130" cy="144" r="10" fill="#1E293B"/>
    `),
  },
  {
    id: 'bullet_train',
    label: 'Bullet Train',
    category: 'Vehicles & Space',
    keywords: ['bullet train', 'express', 'fast', 'rail'],
    imageUrl: makeSvg('#EFF6FF', `
      <path d="M36 122 C44 82 84 74 162 74 V122 Z" fill="#F8FAFC" stroke="#0284C7" stroke-width="4"/>
      <rect x="44" y="102" width="118" height="10" fill="#0284C7"/>
      <rect x="92" y="84" width="56" height="12" rx="4" fill="#0F172A"/>
    `),
  },
  {
    id: 'ferry',
    label: 'Ferry Boat',
    category: 'Vehicles & Space',
    keywords: ['ferry', 'boat', 'ocean', 'travel'],
    imageUrl: makeSvg('#E0F2FE', `
      <rect x="64" y="72" width="72" height="36" rx="6" fill="#FFF" stroke="#0284C7" stroke-width="3"/>
      <rect x="74" y="82" width="16" height="12" fill="#38BDF8"/><rect x="110" y="82" width="16" height="12" fill="#38BDF8"/>
      <polygon points="36,108 164,108 148,142 52,142" fill="#EF4444"/>
    `),
  },
  {
    id: 'canoe',
    label: 'Canoe',
    category: 'Vehicles & Space',
    keywords: ['canoe', 'paddle', 'river', 'lake'],
    imageUrl: makeSvg('#ECFDF5', `
      <path d="M32 104 Q100 152 168 104 Q100 116 32 104 Z" fill="#D97706"/>
      <line x1="72" y1="68" x2="128" y2="144" stroke="#92400E" stroke-width="6" stroke-linecap="round"/>
      <ellipse cx="128" cy="144" rx="14" ry="8" fill="#F59E0B" transform="rotate(48 128 144)"/>
    `),
  },
  {
    id: 'kayak',
    label: 'Kayak',
    category: 'Vehicles & Space',
    keywords: ['kayak', 'paddle', 'water', 'sport'],
    imageUrl: makeSvg('#E0F2FE', `
      <path d="M28 108 Q100 138 172 108 Q100 94 28 108 Z" fill="#F97316"/>
      <ellipse cx="100" cy="108" rx="18" ry="8" fill="#1E293B"/>
      <line x1="56" y1="80" x2="144" y2="132" stroke="#334155" stroke-width="5"/>
    `),
  },
  {
    id: 'yacht',
    label: 'Yacht',
    category: 'Vehicles & Space',
    keywords: ['yacht', 'luxury', 'boat', 'sea'],
    imageUrl: makeSvg('#EFF6FF', `
      <polygon points="36,112 164,112 146,140 48,140" fill="#1E293B"/>
      <polygon points="62,90 134,90 144,112 52,112" fill="#FFF"/>
      <rect x="86" y="72" width="38" height="18" rx="4" fill="#38BDF8"/>
    `),
  },
  {
    id: 'speedboat',
    label: 'Speedboat',
    category: 'Vehicles & Space',
    keywords: ['speedboat', 'fast', 'boat', 'lake'],
    imageUrl: makeSvg('#E0F2FE', `
      <polygon points="38,112 166,102 150,136 52,136" fill="#EF4444"/>
      <polygon points="78,92 124,92 134,108 68,108" fill="#BAE6FD"/>
    `),
  },
  {
    id: 'jet_ski',
    label: 'Jet Ski',
    category: 'Vehicles & Space',
    keywords: ['jet ski', 'water', 'ocean', 'fun'],
    imageUrl: makeSvg('#ECFEFF', `
      <path d="M44 122 L156 112 L138 140 H54 Z" fill="#06B6D4"/>
      <path d="M90 116 L124 84 L138 92" stroke="#1E293B" stroke-width="8" fill="none" stroke-linecap="round"/>
    `),
  },
  {
    id: 'cable_car',
    label: 'Cable Car',
    category: 'Vehicles & Space',
    keywords: ['cable car', 'gondola', 'mountain', 'ride'],
    imageUrl: makeSvg('#EFF6FF', `
      <line x1="24" y1="48" x2="176" y2="34" stroke="#334155" stroke-width="5"/>
      <line x1="100" y1="42" x2="100" y2="74" stroke="#475569" stroke-width="6"/>
      <rect x="60" y="74" width="80" height="68" rx="14" fill="#F59E0B"/>
      <rect x="70" y="86" width="26" height="24" rx="4" fill="#BAE6FD"/>
      <rect x="104" y="86" width="26" height="24" rx="4" fill="#BAE6FD"/>
    `),
  },
  {
    id: 'van',
    label: 'Van / Minivan',
    category: 'Vehicles & Space',
    keywords: ['van', 'minivan', 'family', 'trip'],
    imageUrl: makeSvg('#ECFDF5', `
      <path d="M36 96 L54 68 H148 Q162 68 162 84 V128 H36 Z" fill="#10B981"/>
      <rect x="58" y="76" width="28" height="24" rx="4" fill="#BAE6FD"/>
      <rect x="94" y="76" width="28" height="24" rx="4" fill="#BAE6FD"/>
      <rect x="130" y="76" width="24" height="24" rx="4" fill="#BAE6FD"/>
      <circle cx="66" cy="134" r="16" fill="#1E293B"/><circle cx="134" cy="134" r="16" fill="#1E293B"/>
    `),
  },
  {
    id: 'pickup_truck',
    label: 'Pickup Truck',
    category: 'Vehicles & Space',
    keywords: ['pickup', 'truck', 'farm', 'drive'],
    imageUrl: makeSvg('#EFF6FF', `
      <rect x="34" y="96" width="60" height="34" fill="#2563EB"/>
      <path d="M94 68 H134 L152 96 H166 V130 H94 Z" fill="#3B82F6"/>
      <rect x="104" y="76" width="28" height="22" rx="4" fill="#BAE6FD"/>
      <circle cx="64" cy="134" r="16" fill="#1E293B"/><circle cx="136" cy="134" r="16" fill="#1E293B"/>
    `),
  },
  {
    id: 'dump_truck',
    label: 'Dump Truck',
    category: 'Vehicles & Space',
    keywords: ['dump truck', 'construction', 'yellow', 'sand'],
    imageUrl: makeSvg('#FEFCE8', `
      <polygon points="36,68 106,68 96,120 44,120" fill="#F59E0B"/>
      <rect x="108" y="82" width="48" height="44" rx="8" fill="#EAB308"/>
      <rect x="118" y="90" width="26" height="18" rx="3" fill="#BAE6FD"/>
      <circle cx="66" cy="134" r="16" fill="#1E293B"/><circle cx="134" cy="134" r="16" fill="#1E293B"/>
    `),
  },
  {
    id: 'excavator',
    label: 'Excavator',
    category: 'Vehicles & Space',
    keywords: ['excavator', 'digger', 'construction', 'dig'],
    imageUrl: makeSvg('#FEF9C3', `
      <rect x="42" y="130" width="76" height="24" rx="12" fill="#334155"/>
      <rect x="54" y="84" width="52" height="46" rx="8" fill="#F59E0B"/>
      <polyline points="104,96 138,56 158,112" fill="none" stroke="#D97706" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M148 112 L168 124 L152 138 Z" fill="#475569"/>
    `),
  },
  {
    id: 'bulldozer',
    label: 'Bulldozer',
    category: 'Vehicles & Space',
    keywords: ['bulldozer', 'construction', 'push', 'dirt'],
    imageUrl: makeSvg('#FFF7ED', `
      <rect x="42" y="128" width="84" height="26" rx="13" fill="#1E293B"/>
      <rect x="54" y="78" width="56" height="50" rx="8" fill="#FACC15"/>
      <path d="M148 92 Q166 122 146 152 H136 V92 Z" fill="#64748B"/>
    `),
  },
  {
    id: 'crane_truck',
    label: 'Crane',
    category: 'Vehicles & Space',
    keywords: ['crane', 'build', 'tower', 'construction'],
    imageUrl: makeSvg('#FEFCE8', `
      <rect x="52" y="42" width="18" height="122" fill="#F59E0B"/>
      <rect x="34" y="42" width="128" height="16" fill="#FBBF24"/>
      <line x1="142" y1="58" x2="142" y2="108" stroke="#475569" stroke-width="4"/>
      <path d="M142 108 A10 10 0 1 1 132 118" stroke="#475569" stroke-width="5" fill="none"/>
    `),
  },
  {
    id: 'forklift',
    label: 'Forklift',
    category: 'Vehicles & Space',
    keywords: ['forklift', 'warehouse', 'lift', 'box'],
    imageUrl: makeSvg('#FFF7ED', `
      <rect x="48" y="88" width="60" height="44" rx="8" fill="#F97316"/>
      <rect x="112" y="48" width="10" height="92" fill="#334155"/>
      <rect x="122" y="128" width="38" height="8" rx="3" fill="#475569"/>
      <rect x="126" y="96" width="30" height="30" rx="4" fill="#D97706"/>
      <circle cx="64" cy="140" r="14" fill="#1E293B"/><circle cx="96" cy="140" r="14" fill="#1E293B"/>
    `),
  },
  {
    id: 'tow_truck',
    label: 'Tow Truck',
    category: 'Vehicles & Space',
    keywords: ['tow truck', 'rescue', 'car', 'help'],
    imageUrl: makeSvg('#FEE2E2', `
      <rect x="44" y="84" width="64" height="46" rx="8" fill="#EF4444"/>
      <rect x="108" y="108" width="50" height="22" fill="#DC2626"/>
      <line x1="118" y1="108" x2="154" y2="68" stroke="#475569" stroke-width="8" stroke-linecap="round"/>
      <circle cx="66" cy="136" r="14" fill="#1E293B"/><circle cx="138" cy="136" r="14" fill="#1E293B"/>
    `),
  },
  {
    id: 'race_car',
    label: 'Race Car',
    category: 'Vehicles & Space',
    keywords: ['race car', 'fast', 'racing', 'speed'],
    imageUrl: makeSvg('#FEF2F2', `
      <path d="M32 118 L54 96 H128 L166 112 L166 128 H32 Z" fill="#EF4444"/>
      <polygon points="36,98 52,82 60,98" fill="#1E293B"/>
      <ellipse cx="96" cy="96" rx="18" ry="12" fill="#38BDF8"/>
      <circle cx="60" cy="132" r="16" fill="#0F172A"/><circle cx="136" cy="132" r="16" fill="#0F172A"/>
    `),
  },
  {
    id: 'monster_truck',
    label: 'Monster Truck',
    category: 'Vehicles & Space',
    keywords: ['monster truck', 'big wheels', 'stunt', 'truck'],
    imageUrl: makeSvg('#FAF5FF', `
      <rect x="44" y="64" width="112" height="42" rx="10" fill="#8B5CF6"/>
      <rect x="114" y="72" width="32" height="20" rx="4" fill="#BAE6FD"/>
      <circle cx="68" cy="130" r="28" fill="#1E293B"/><circle cx="68" cy="130" r="12" fill="#FACC15"/>
      <circle cx="132" cy="130" r="28" fill="#1E293B"/><circle cx="132" cy="130" r="12" fill="#FACC15"/>
    `),
  },
  {
    id: 'unicycle',
    label: 'Unicycle',
    category: 'Vehicles & Space',
    keywords: ['unicycle', 'circus', 'balance', 'wheel'],
    imageUrl: makeSvg('#FDF2F8', `
      <rect x="82" y="42" width="36" height="14" rx="7" fill="#EF4444"/>
      <line x1="100" y1="56" x2="100" y2="128" stroke="#475569" stroke-width="8"/>
      <circle cx="100" cy="128" r="34" fill="none" stroke="#1E293B" stroke-width="8"/>
      <circle cx="100" cy="128" r="8" fill="#F59E0B"/>
    `),
  },
  {
    id: 'parachute',
    label: 'Parachute',
    category: 'Vehicles & Space',
    keywords: ['parachute', 'sky', 'glide', 'float'],
    imageUrl: makeSvg('#E0F2FE', `
      <path d="M36 96 A64 64 0 0 1 164 96 Z" fill="#F43F5E"/>
      <path d="M74 96 A26 64 0 0 1 126 96 Z" fill="#FACC15"/>
      <line x1="42" y1="96" x2="94" y2="146" stroke="#475569" stroke-width="2.5"/>
      <line x1="158" y1="96" x2="106" y2="146" stroke="#475569" stroke-width="2.5"/>
      <rect x="88" y="144" width="24" height="20" rx="4" fill="#92400E"/>
    `),
  },
  {
    id: 'glider',
    label: 'Hang Glider',
    category: 'Vehicles & Space',
    keywords: ['glider', 'fly', 'sky', 'wing'],
    imageUrl: makeSvg('#EFF6FF', `
      <polygon points="100,48 172,114 100,96 28,114" fill="#F97316"/>
      <circle cx="100" cy="126" r="10" fill="#1E293B"/>
      <line x1="84" y1="96" x2="100" y2="126" stroke="#334155" stroke-width="3"/>
      <line x1="116" y1="96" x2="100" y2="126" stroke="#334155" stroke-width="3"/>
    `),
  },
  {
    id: 'anchor_ship',
    label: 'Anchor',
    category: 'Vehicles & Space',
    keywords: ['anchor', 'ship', 'sea', 'sailor'],
    imageUrl: makeSvg('#EFF6FF', `
      <circle cx="100" cy="48" r="12" fill="none" stroke="#1E3A8A" stroke-width="8"/>
      <line x1="100" y1="60" x2="100" y2="152" stroke="#1E3A8A" stroke-width="10" stroke-linecap="round"/>
      <line x1="72" y1="82" x2="128" y2="82" stroke="#1E3A8A" stroke-width="10" stroke-linecap="round"/>
      <path d="M52 122 A48 44 0 0 0 148 122" fill="none" stroke="#1E3A8A" stroke-width="10" stroke-linecap="round"/>
    `),
  },
  {
    id: 'steering_wheel',
    label: 'Steering Wheel',
    category: 'Vehicles & Space',
    keywords: ['steering wheel', 'drive', 'car', 'captain'],
    imageUrl: makeSvg('#F1F5F9', `
      <circle cx="100" cy="100" r="54" fill="none" stroke="#1E293B" stroke-width="14"/>
      <line x1="48" y1="100" x2="152" y2="100" stroke="#334155" stroke-width="10"/>
      <line x1="100" y1="100" x2="100" y2="152" stroke="#334155" stroke-width="10"/>
      <circle cx="100" cy="100" r="16" fill="#EF4444"/>
    `),
  },

  // EXTRA TOYS & MUSIC (18)
  {
    id: 'xylophone',
    label: 'Xylophone',
    category: 'Toys & Music',
    keywords: ['xylophone', 'music', 'rainbow', 'play'],
    imageUrl: makeSvg('#FFFBEB', `
      <rect x="40" y="66" width="16" height="86" rx="6" fill="#EF4444"/>
      <rect x="62" y="72" width="16" height="76" rx="6" fill="#F97316"/>
      <rect x="84" y="78" width="16" height="66" rx="6" fill="#FACC15"/>
      <rect x="106" y="84" width="16" height="56" rx="6" fill="#22C55E"/>
      <rect x="128" y="90" width="16" height="46" rx="6" fill="#3B82F6"/>
      <rect x="150" y="96" width="16" height="36" rx="6" fill="#A855F7"/>
    `),
  },
  {
    id: 'accordion',
    label: 'Accordion',
    category: 'Toys & Music',
    keywords: ['accordion', 'music', 'instrument', 'band'],
    imageUrl: makeSvg('#FEF2F2', `
      <rect x="44" y="60" width="24" height="80" rx="6" fill="#EF4444"/>
      <rect x="132" y="60" width="24" height="80" rx="6" fill="#EF4444"/>
      <rect x="68" y="64" width="64" height="72" fill="#F8FAFC" stroke="#334155" stroke-width="3"/>
      <line x1="82" y1="64" x2="82" y2="136" stroke="#334155" stroke-width="3"/>
      <line x1="100" y1="64" x2="100" y2="136" stroke="#334155" stroke-width="3"/>
      <line x1="118" y1="64" x2="118" y2="136" stroke="#334155" stroke-width="3"/>
    `),
  },
  {
    id: 'banjo',
    label: 'Banjo',
    category: 'Toys & Music',
    keywords: ['banjo', 'music', 'guitar', 'country'],
    imageUrl: makeSvg('#FFF7ED', `
      <rect x="93" y="34" width="14" height="72" rx="4" fill="#92400E"/>
      <circle cx="100" cy="126" r="42" fill="#FEF3C7" stroke="#B45309" stroke-width="8"/>
      <circle cx="100" cy="126" r="10" fill="#78350F"/>
    `),
  },
  {
    id: 'cello',
    label: 'Cello',
    category: 'Toys & Music',
    keywords: ['cello', 'orchestra', 'music', 'strings'],
    imageUrl: makeSvg('#FEF3C7', `
      <rect x="94" y="30" width="12" height="58" fill="#78350F"/>
      <circle cx="100" cy="100" r="28" fill="#B45309"/>
      <circle cx="100" cy="134" r="36" fill="#B45309"/>
      <line x1="100" y1="36" x2="100" y2="168" stroke="#451A03" stroke-width="4"/>
    `),
  },
  {
    id: 'harp',
    label: 'Harp',
    category: 'Toys & Music',
    keywords: ['harp', 'music', 'angel', 'strings'],
    imageUrl: makeSvg('#FFFBEB', `
      <path d="M62 152 V44 Q112 34 148 76 L92 152 Z" fill="none" stroke="#D97706" stroke-width="10" stroke-linejoin="round"/>
      <line x1="80" y1="52" x2="80" y2="148" stroke="#FBBF24" stroke-width="3"/>
      <line x1="98" y1="52" x2="98" y2="142" stroke="#FBBF24" stroke-width="3"/>
      <line x1="116" y1="60" x2="116" y2="120" stroke="#FBBF24" stroke-width="3"/>
    `),
  },
  {
    id: 'maracas',
    label: 'Maracas',
    category: 'Toys & Music',
    keywords: ['maracas', 'shaker', 'music', 'rhythm'],
    imageUrl: makeSvg('#FDF2F8', `
      <line x1="76" y1="106" x2="54" y2="156" stroke="#92400E" stroke-width="10" stroke-linecap="round"/>
      <ellipse cx="82" cy="86" rx="22" ry="28" fill="#EF4444" transform="rotate(20 82 86)"/>
      <line x1="124" y1="106" x2="146" y2="156" stroke="#92400E" stroke-width="10" stroke-linecap="round"/>
      <ellipse cx="118" cy="86" rx="22" ry="28" fill="#10B981" transform="rotate(-20 118 86)"/>
    `),
  },
  {
    id: 'tambourine',
    label: 'Tambourine',
    category: 'Toys & Music',
    keywords: ['tambourine', 'music', 'shake', 'beat'],
    imageUrl: makeSvg('#FEF9C3', `
      <circle cx="100" cy="100" r="52" fill="#FEF3C7" stroke="#D97706" stroke-width="10"/>
      <circle cx="100" cy="48" r="7" fill="#94A3B8"/><circle cx="152" cy="100" r="7" fill="#94A3B8"/>
      <circle cx="100" cy="152" r="7" fill="#94A3B8"/><circle cx="48" cy="100" r="7" fill="#94A3B8"/>
    `),
  },
  {
    id: 'triangle_inst',
    label: 'Triangle Instrument',
    category: 'Toys & Music',
    keywords: ['triangle', 'music', 'ding', 'bell'],
    imageUrl: makeSvg('#E0F2FE', `
      <polyline points="100,44 150,144 50,144 92,58" fill="none" stroke="#64748B" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/>
      <line x1="126" y1="68" x2="162" y2="104" stroke="#94A3B8" stroke-width="6" stroke-linecap="round"/>
    `),
  },
  {
    id: 'ukulele',
    label: 'Ukulele',
    category: 'Toys & Music',
    keywords: ['ukulele', 'island', 'music', 'guitar'],
    imageUrl: makeSvg('#FFF7ED', `
      <rect x="94" y="38" width="12" height="54" rx="4" fill="#92400E"/>
      <circle cx="100" cy="102" r="22" fill="#F59E0B"/>
      <circle cx="100" cy="132" r="30" fill="#F59E0B"/>
      <circle cx="100" cy="112" r="9" fill="#451A03"/>
    `),
  },
  {
    id: 'harmonica',
    label: 'Harmonica',
    category: 'Toys & Music',
    keywords: ['harmonica', 'music', 'blues', 'instrument'],
    imageUrl: makeSvg('#F1F5F9', `
      <rect x="38" y="80" width="124" height="40" rx="8" fill="#94A3B8" stroke="#334155" stroke-width="4"/>
      <rect x="52" y="92" width="12" height="16" fill="#1E293B"/><rect x="72" y="92" width="12" height="16" fill="#1E293B"/>
      <rect x="92" y="92" width="12" height="16" fill="#1E293B"/><rect x="112" y="92" width="12" height="16" fill="#1E293B"/>
      <rect x="132" y="92" width="12" height="16" fill="#1E293B"/>
    `),
  },
  {
    id: 'saxophone',
    label: 'Saxophone',
    category: 'Toys & Music',
    keywords: ['saxophone', 'jazz', 'music', 'horn'],
    imageUrl: makeSvg('#FEFCE8', `
      <path d="M74 44 H94 V134 A22 22 0 0 0 138 134 V104" fill="none" stroke="#F59E0B" stroke-width="14" stroke-linecap="round"/>
      <polygon points="122,104 154,104 146,84 130,84" fill="#FBBF24"/>
    `),
  },
  {
    id: 'speaker',
    label: 'Speaker',
    category: 'Toys & Music',
    keywords: ['speaker', 'music', 'loud', 'sound'],
    imageUrl: makeSvg('#EFF6FF', `
      <rect x="58" y="38" width="84" height="124" rx="14" fill="#1E293B"/>
      <circle cx="100" cy="70" r="14" fill="#475569"/><circle cx="100" cy="70" r="6" fill="#38BDF8"/>
      <circle cx="100" cy="122" r="28" fill="#475569"/><circle cx="100" cy="122" r="12" fill="#0F172A"/>
    `),
  },
  {
    id: 'metronome',
    label: 'Metronome',
    category: 'Toys & Music',
    keywords: ['metronome', 'beat', 'tempo', 'music'],
    imageUrl: makeSvg('#FEF3C7', `
      <polygon points="82,42 118,42 140,158 60,158" fill="#B45309"/>
      <line x1="100" y1="138" x2="128" y2="54" stroke="#E2E8F0" stroke-width="6" stroke-linecap="round"/>
      <circle cx="116" cy="90" r="8" fill="#FACC15"/>
    `),
  },
  {
    id: 'rocking_horse',
    label: 'Rocking Horse',
    category: 'Toys & Music',
    keywords: ['rocking horse', 'toy', 'horse', 'play'],
    imageUrl: makeSvg('#FDF2F8', `
      <path d="M44 138 Q100 168 156 138" fill="none" stroke="#92400E" stroke-width="10" stroke-linecap="round"/>
      <rect x="64" y="88" width="66" height="30" rx="12" fill="#EF4444"/>
      <path d="M118 92 L134 56 L154 68 L138 96 Z" fill="#F59E0B"/>
      <line x1="74" y1="118" x2="66" y2="146" stroke="#78350F" stroke-width="8"/>
      <line x1="120" y1="118" x2="128" y2="146" stroke="#78350F" stroke-width="8"/>
    `),
  },
  {
    id: 'dollhouse',
    label: 'Dollhouse',
    category: 'Toys & Music',
    keywords: ['dollhouse', 'toy', 'house', 'play'],
    imageUrl: makeSvg('#FCE7F3', `
      <polygon points="100,34 40,84 160,84" fill="#EC4899"/>
      <rect x="48" y="84" width="104" height="76" fill="#FBCFE8"/>
      <rect x="62" y="96" width="32" height="24" fill="#FFF"/><rect x="106" y="96" width="32" height="24" fill="#FFF"/>
      <rect x="86" y="130" width="28" height="30" fill="#F43F5E"/>
    `),
  },
  {
    id: 'toy_train',
    label: 'Toy Train',
    category: 'Toys & Music',
    keywords: ['toy train', 'blocks', 'wooden', 'play'],
    imageUrl: makeSvg('#ECFDF5', `
      <rect x="44" y="90" width="68" height="40" rx="6" fill="#3B82F6"/>
      <rect x="112" y="68" width="40" height="62" rx="6" fill="#FACC15"/>
      <rect x="54" y="68" width="16" height="22" fill="#EF4444"/>
      <circle cx="64" cy="138" r="14" fill="#10B981"/><circle cx="132" cy="138" r="14" fill="#10B981"/>
    `),
  },
  {
    id: 'spinning_top',
    label: 'Spinning Top',
    category: 'Toys & Music',
    keywords: ['spinning top', 'toy', 'spin', 'play'],
    imageUrl: makeSvg('#EFF6FF', `
      <rect x="94" y="42" width="12" height="28" rx="4" fill="#EF4444"/>
      <ellipse cx="100" cy="86" rx="48" ry="18" fill="#38BDF8"/>
      <polygon points="56,92 144,92 100,158" fill="#FACC15"/>
    `),
  },
  {
    id: 'jack_in_box',
    label: 'Jack in the Box',
    category: 'Toys & Music',
    keywords: ['jack in the box', 'surprise', 'toy', 'clown'],
    imageUrl: makeSvg('#FAF5FF', `
      <rect x="60" y="96" width="80" height="66" rx="8" fill="#A855F7"/>
      <circle cx="100" cy="54" r="20" fill="#FDE68A"/>
      <polygon points="84,42 100,22 116,42" fill="#EF4444"/>
      <circle cx="100" cy="58" r="5" fill="#EF4444"/>
    `),
  },

  // EXTRA SPORTS & OUTDOOR (20)
  {
    id: 'marbles',
    label: 'Marbles',
    category: 'Sports & Outdoor',
    keywords: ['marbles', 'glass', 'toy', 'game'],
    imageUrl: makeSvg('#E0F2FE', `
      <circle cx="72" cy="116" r="26" fill="#3B82F6"/>
      <circle cx="128" cy="116" r="26" fill="#10B981"/>
      <circle cx="100" cy="76" r="26" fill="#F43F5E"/>
      <circle cx="92" cy="68" r="6" fill="#FFF" opacity="0.6"/>
      <circle cx="64" cy="108" r="6" fill="#FFF" opacity="0.6"/>
    `),
  },
  {
    id: 'jump_rope',
    label: 'Jump Rope',
    category: 'Sports & Outdoor',
    keywords: ['jump rope', 'skip', 'exercise', 'play'],
    imageUrl: makeSvg('#FFF1F2', `
      <path d="M56 76 C44 164 156 164 144 76" fill="none" stroke="#F43F5E" stroke-width="8" stroke-linecap="round"/>
      <rect x="46" y="42" width="18" height="38" rx="6" fill="#3B82F6"/>
      <rect x="136" y="42" width="18" height="38" rx="6" fill="#3B82F6"/>
    `),
  },
  {
    id: 'hula_hoop',
    label: 'Hula Hoop',
    category: 'Sports & Outdoor',
    keywords: ['hula hoop', 'spin', 'ring', 'outdoor'],
    imageUrl: makeSvg('#FDF4FF', `
      <circle cx="100" cy="100" r="56" fill="none" stroke="#EC4899" stroke-width="14"/>
      <circle cx="100" cy="100" r="56" fill="none" stroke="#FACC15" stroke-width="14" stroke-dasharray="24 24"/>
    `),
  },
  {
    id: 'frisbee',
    label: 'Frisbee',
    category: 'Sports & Outdoor',
    keywords: ['frisbee', 'throw', 'catch', 'park'],
    imageUrl: makeSvg('#ECFDF5', `
      <ellipse cx="100" cy="100" rx="66" ry="28" fill="#10B981" transform="rotate(-18 100 100)"/>
      <ellipse cx="100" cy="100" rx="46" ry="18" fill="#34D399" transform="rotate(-18 100 100)"/>
    `),
  },
  {
    id: 'bowling',
    label: 'Bowling',
    category: 'Sports & Outdoor',
    keywords: ['bowling', 'pins', 'strike', 'ball'],
    imageUrl: makeSvg('#EFF6FF', `
      <ellipse cx="116" cy="112" rx="18" ry="44" fill="#FFF" stroke="#CBD5E1" stroke-width="3"/>
      <rect x="104" y="80" width="24" height="8" fill="#EF4444"/>
      <circle cx="76" cy="126" r="32" fill="#2563EB"/>
      <circle cx="68" cy="112" r="4" fill="#0F172A"/><circle cx="80" cy="112" r="4" fill="#0F172A"/><circle cx="74" cy="124" r="4" fill="#0F172A"/>
    `),
  },
  {
    id: 'golf',
    label: 'Golf',
    category: 'Sports & Outdoor',
    keywords: ['golf', 'flag', 'ball', 'hole'],
    imageUrl: makeSvg('#ECFDF5', `
      <line x1="100" y1="38" x2="100" y2="144" stroke="#64748B" stroke-width="5"/>
      <polygon points="100,40 146,56 100,72" fill="#EF4444"/>
      <ellipse cx="100" cy="148" rx="48" ry="14" fill="#16A34A"/>
      <circle cx="72" cy="144" r="10" fill="#FFF"/>
    `),
  },
  {
    id: 'hockey',
    label: 'Hockey',
    category: 'Sports & Outdoor',
    keywords: ['hockey', 'ice', 'puck', 'stick'],
    imageUrl: makeSvg('#E0F2FE', `
      <path d="M128 38 L82 146 H48" fill="none" stroke="#92400E" stroke-width="12" stroke-linecap="round" stroke-linejoin="round"/>
      <ellipse cx="132" cy="144" rx="18" ry="10" fill="#1E293B"/>
    `),
  },
  {
    id: 'volleyball',
    label: 'Volleyball',
    category: 'Sports & Outdoor',
    keywords: ['volleyball', 'beach', 'net', 'sport'],
    imageUrl: makeSvg('#FEFCE8', `
      <circle cx="100" cy="100" r="54" fill="#F8FAFC" stroke="#334155" stroke-width="4"/>
      <path d="M52 76 Q100 100 148 76" fill="none" stroke="#F59E0B" stroke-width="6"/>
      <path d="M52 124 Q100 100 148 124" fill="none" stroke="#3B82F6" stroke-width="6"/>
    `),
  },
  {
    id: 'rugby',
    label: 'Football / Rugby',
    category: 'Sports & Outdoor',
    keywords: ['rugby', 'football', 'kick', 'sport'],
    imageUrl: makeSvg('#ECFDF5', `
      <ellipse cx="100" cy="100" rx="58" ry="34" fill="#B45309" transform="rotate(-24 100 100)"/>
      <line x1="80" y1="108" x2="120" y2="92" stroke="#FFF" stroke-width="4" stroke-linecap="round"/>
    `),
  },
  {
    id: 'archery',
    label: 'Archery Target',
    category: 'Sports & Outdoor',
    keywords: ['archery', 'target', 'arrow', 'bullseye'],
    imageUrl: makeSvg('#FEF2F2', `
      <circle cx="100" cy="100" r="54" fill="#EF4444"/>
      <circle cx="100" cy="100" r="38" fill="#FFF"/>
      <circle cx="100" cy="100" r="22" fill="#3B82F6"/>
      <circle cx="100" cy="100" r="10" fill="#FACC15"/>
    `),
  },
  {
    id: 'karate',
    label: 'Karate Belt',
    category: 'Sports & Outdoor',
    keywords: ['karate', 'martial arts', 'belt', 'sport'],
    imageUrl: makeSvg('#FFF7ED', `
      <rect x="44" y="84" width="112" height="22" rx="6" fill="#1E293B"/>
      <polygon points="94,104 72,152 88,158 106,108" fill="#1E293B"/>
      <polygon points="106,104 128,152 112,158 94,108" fill="#0F172A"/>
    `),
  },
  {
    id: 'surfboard',
    label: 'Surfboard',
    category: 'Sports & Outdoor',
    keywords: ['surfboard', 'surf', 'ocean', 'waves'],
    imageUrl: makeSvg('#E0F2FE', `
      <ellipse cx="100" cy="100" rx="26" ry="64" fill="#38BDF8" transform="rotate(20 100 100)"/>
      <rect x="94" y="42" width="12" height="116" fill="#FACC15" transform="rotate(20 100 100)"/>
    `),
  },
  {
    id: 'snowboard',
    label: 'Snowboard',
    category: 'Sports & Outdoor',
    keywords: ['snowboard', 'winter', 'snow', 'mountain'],
    imageUrl: makeSvg('#EFF6FF', `
      <rect x="74" y="34" width="52" height="132" rx="26" fill="#8B5CF6" transform="rotate(-24 100 100)"/>
      <circle cx="100" cy="100" r="16" fill="#FACC15"/>
    `),
  },
  {
    id: 'ski',
    label: 'Skis',
    category: 'Sports & Outdoor',
    keywords: ['ski', 'skiing', 'snow', 'winter'],
    imageUrl: makeSvg('#E0F2FE', `
      <rect x="74" y="34" width="16" height="132" rx="8" fill="#EF4444"/>
      <rect x="110" y="34" width="16" height="132" rx="8" fill="#3B82F6"/>
    `),
  },
  {
    id: 'ice_skate',
    label: 'Ice Skate',
    category: 'Sports & Outdoor',
    keywords: ['ice skate', 'skate', 'winter', 'ice'],
    imageUrl: makeSvg('#EFF6FF', `
      <path d="M68 54 H104 V102 L144 114 V134 H68 Z" fill="#F8FAFC" stroke="#94A3B8" stroke-width="3"/>
      <line x1="60" y1="148" x2="152" y2="148" stroke="#64748B" stroke-width="6" stroke-linecap="round"/>
      <line x1="80" y1="134" x2="80" y2="148" stroke="#64748B" stroke-width="5"/>
      <line x1="130" y1="134" x2="130" y2="148" stroke="#64748B" stroke-width="5"/>
    `),
  },
  {
    id: 'swim_ring',
    label: 'Swim Ring',
    category: 'Sports & Outdoor',
    keywords: ['swim ring', 'pool', 'float', 'summer'],
    imageUrl: makeSvg('#E0F2FE', `
      <circle cx="100" cy="100" r="52" fill="none" stroke="#FB7185" stroke-width="26"/>
      <circle cx="100" cy="100" r="52" fill="none" stroke="#FFF" stroke-width="26" stroke-dasharray="28 54"/>
    `),
  },
  {
    id: 'snorkel',
    label: 'Snorkel Mask',
    category: 'Sports & Outdoor',
    keywords: ['snorkel', 'diving', 'swim', 'ocean'],
    imageUrl: makeSvg('#ECFEFF', `
      <path d="M148 44 V116 Q148 134 128 134" fill="none" stroke="#F59E0B" stroke-width="10" stroke-linecap="round"/>
      <rect x="46" y="76" width="88" height="44" rx="16" fill="#38BDF8" stroke="#0284C7" stroke-width="5"/>
    `),
  },
  {
    id: 'dumbbell',
    label: 'Dumbbell',
    category: 'Sports & Outdoor',
    keywords: ['dumbbell', 'weight', 'gym', 'strong'],
    imageUrl: makeSvg('#F1F5F9', `
      <rect x="64" y="92" width="72" height="16" fill="#64748B"/>
      <rect x="40" y="68" width="24" height="64" rx="6" fill="#1E293B"/>
      <rect x="136" y="68" width="24" height="64" rx="6" fill="#1E293B"/>
    `),
  },
  {
    id: 'stopwatch',
    label: 'Stopwatch',
    category: 'Sports & Outdoor',
    keywords: ['stopwatch', 'timer', 'race', 'fast'],
    imageUrl: makeSvg('#FEF2F2', `
      <rect x="92" y="34" width="16" height="16" rx="3" fill="#475569"/>
      <circle cx="100" cy="108" r="50" fill="#FFF" stroke="#EF4444" stroke-width="8"/>
      <line x1="100" y1="108" x2="124" y2="84" stroke="#1E293B" stroke-width="5" stroke-linecap="round"/>
      <circle cx="100" cy="108" r="6" fill="#EF4444"/>
    `),
  },
  {
    id: 'scoreboard',
    label: 'Scoreboard',
    category: 'Sports & Outdoor',
    keywords: ['scoreboard', 'game', 'points', 'match'],
    imageUrl: makeSvg('#EEF2FF', `
      <rect x="38" y="60" width="124" height="80" rx="10" fill="#1E293B"/>
      <rect x="52" y="76" width="40" height="48" rx="6" fill="#0F172A"/>
      <rect x="108" y="76" width="40" height="48" rx="6" fill="#0F172A"/>
      <text x="72" y="112" text-anchor="middle" font-size="30" font-weight="900" fill="#FACC15">03</text>
      <text x="128" y="112" text-anchor="middle" font-size="30" font-weight="900" fill="#38BDF8">02</text>
    `),
  },

  // EXTRA CLOTHES & BODY (30)
  {
    id: 'royal_crown',
    label: 'Royal Crown',
    category: 'Clothes & Body',
    keywords: ['crown', 'king', 'queen', 'royal'],
    imageUrl: makeSvg('#FEF9C3', `
      <polygon points="42,138 36,68 74,98 100,50 126,98 164,68 158,138" fill="#FBBF24" stroke="#B45309" stroke-width="4"/>
      <circle cx="100" cy="112" r="9" fill="#EF4444"/><circle cx="66" cy="116" r="7" fill="#3B82F6"/><circle cx="134" cy="116" r="7" fill="#10B981"/>
    `),
  },
  {
    id: 'tiara',
    label: 'Tiara',
    category: 'Clothes & Body',
    keywords: ['tiara', 'princess', 'sparkle', 'crown'],
    imageUrl: makeSvg('#FDF2F8', `
      <path d="M44 128 Q100 106 156 128 L140 84 L116 106 L100 64 L84 106 L60 84 Z" fill="#EC4899"/>
      <circle cx="100" cy="84" r="7" fill="#FDE047"/>
    `),
  },
  {
    id: 'wizard_hat',
    label: 'Wizard Hat',
    category: 'Clothes & Body',
    keywords: ['wizard hat', 'magic', 'witch', 'hat'],
    imageUrl: makeSvg('#EDE9FE', `
      <ellipse cx="100" cy="144" rx="66" ry="14" fill="#6D28D9"/>
      <polygon points="56,144 108,36 144,144" fill="#7C3AED"/>
      <polygon points="100,90 105,102 118,104 108,112 110,124 100,118 90,124 92,112 82,104 95,102" fill="#FACC15"/>
    `),
  },
  {
    id: 'cowboy_hat',
    label: 'Cowboy Hat',
    category: 'Clothes & Body',
    keywords: ['cowboy hat', 'western', 'hat', 'ranch'],
    imageUrl: makeSvg('#FEF3C7', `
      <ellipse cx="100" cy="124" rx="70" ry="20" fill="#B45309"/>
      <path d="M62 116 L76 62 Q100 74 124 62 L138 116 Z" fill="#D97706"/>
      <rect x="64" y="106" width="72" height="10" fill="#451A03"/>
    `),
  },
  {
    id: 'beanie',
    label: 'Beanie',
    category: 'Clothes & Body',
    keywords: ['beanie', 'winter hat', 'warm', 'snow'],
    imageUrl: makeSvg('#EFF6FF', `
      <circle cx="100" cy="46" r="14" fill="#F43F5E"/>
      <path d="M52 120 A48 52 0 0 1 148 120 Z" fill="#3B82F6"/>
      <rect x="46" y="114" width="108" height="24" rx="10" fill="#1D4ED8"/>
    `),
  },
  {
    id: 'beret',
    label: 'Beret',
    category: 'Clothes & Body',
    keywords: ['beret', 'artist', 'french', 'hat'],
    imageUrl: makeSvg('#FFF1F2', `
      <rect x="97" y="54" width="6" height="14" rx="3" fill="#881337"/>
      <ellipse cx="100" cy="102" rx="64" ry="34" fill="#E11D48"/>
      <ellipse cx="100" cy="130" rx="44" ry="10" fill="#9F1239"/>
    `),
  },
  {
    id: 'earmuffs',
    label: 'Earmuffs',
    category: 'Clothes & Body',
    keywords: ['earmuffs', 'winter', 'warm', 'ears'],
    imageUrl: makeSvg('#FDF2F8', `
      <path d="M56 106 A44 52 0 0 1 144 106" fill="none" stroke="#64748B" stroke-width="10"/>
      <circle cx="54" cy="116" r="24" fill="#F472B6"/>
      <circle cx="146" cy="116" r="24" fill="#F472B6"/>
    `),
  },
  {
    id: 'mittens',
    label: 'Mittens',
    category: 'Clothes & Body',
    keywords: ['mittens', 'winter', 'gloves', 'warm'],
    imageUrl: makeSvg('#FEF2F2', `
      <rect x="46" y="64" width="44" height="72" rx="22" fill="#EF4444"/>
      <ellipse cx="88" cy="108" rx="14" ry="10" fill="#EF4444" transform="rotate(-24 88 108)"/>
      <rect x="110" y="64" width="44" height="72" rx="22" fill="#EF4444"/>
      <ellipse cx="112" cy="108" rx="14" ry="10" fill="#EF4444" transform="rotate(24 112 108)"/>
      <rect x="46" y="124" width="44" height="16" rx="6" fill="#FFF"/>
      <rect x="110" y="124" width="44" height="16" rx="6" fill="#FFF"/>
    `),
  },
  {
    id: 'raincoat',
    label: 'Raincoat',
    category: 'Clothes & Body',
    keywords: ['raincoat', 'rain', 'coat', 'yellow'],
    imageUrl: makeSvg('#FEFCE8', `
      <polygon points="74,56 126,56 154,110 134,120 124,94 124,158 76,158 76,94 66,120 46,110" fill="#FACC15"/>
      <circle cx="100" cy="46" r="18" fill="#EAB308"/>
      <line x1="100" y1="64" x2="100" y2="158" stroke="#CA8A04" stroke-width="4"/>
    `),
  },
  {
    id: 'sweater',
    label: 'Sweater',
    category: 'Clothes & Body',
    keywords: ['sweater', 'winter', 'warm', 'clothes'],
    imageUrl: makeSvg('#ECFDF5', `
      <polygon points="68,54 132,54 160,98 138,112 126,86 126,154 74,154 74,86 62,112 40,98" fill="#10B981"/>
      <rect x="74" y="92" width="52" height="18" fill="#FACC15"/>
    `),
  },
  {
    id: 'hoodie',
    label: 'Hoodie',
    category: 'Clothes & Body',
    keywords: ['hoodie', 'sweatshirt', 'casual', 'clothes'],
    imageUrl: makeSvg('#EEF2FF', `
      <polygon points="68,58 132,58 160,104 138,116 126,88 126,156 74,156 74,88 62,116 40,104" fill="#6366F1"/>
      <circle cx="100" cy="52" r="22" fill="#4F46E5"/>
      <rect x="82" y="114" width="36" height="24" rx="6" fill="#4338CA"/>
    `),
  },
  {
    id: 'shorts',
    label: 'Shorts',
    category: 'Clothes & Body',
    keywords: ['shorts', 'summer', 'clothes', 'wear'],
    imageUrl: makeSvg('#E0F2FE', `
      <polygon points="56,58 144,58 152,142 108,142 100,104 92,142 48,142" fill="#0EA5E9"/>
      <rect x="56" y="54" width="88" height="12" rx="4" fill="#0284C7"/>
    `),
  },
  {
    id: 'skirt',
    label: 'Skirt',
    category: 'Clothes & Body',
    keywords: ['skirt', 'clothes', 'pink', 'wear'],
    imageUrl: makeSvg('#FDF2F8', `
      <polygon points="70,62 130,62 154,146 46,146" fill="#EC4899"/>
      <rect x="70" y="54" width="60" height="12" rx="4" fill="#BE185D"/>
    `),
  },
  {
    id: 'overalls',
    label: 'Overalls',
    category: 'Clothes & Body',
    keywords: ['overalls', 'denim', 'farm', 'clothes'],
    imageUrl: makeSvg('#EFF6FF', `
      <rect x="66" y="48" width="14" height="32" fill="#2563EB"/>
      <rect x="120" y="48" width="14" height="32" fill="#2563EB"/>
      <polygon points="62,78 138,78 144,156 106,156 100,122 94,156 56,156" fill="#3B82F6"/>
      <rect x="82" y="88" width="36" height="24" rx="4" fill="#1D4ED8"/>
    `),
  },
  {
    id: 'belt',
    label: 'Belt',
    category: 'Clothes & Body',
    keywords: ['belt', 'buckle', 'clothes', 'waist'],
    imageUrl: makeSvg('#FEF3C7', `
      <rect x="34" y="84" width="132" height="32" rx="6" fill="#78350F"/>
      <rect x="82" y="76" width="36" height="48" rx="8" fill="none" stroke="#F59E0B" stroke-width="8"/>
    `),
  },
  {
    id: 'necktie',
    label: 'Necktie',
    category: 'Clothes & Body',
    keywords: ['tie', 'necktie', 'suit', 'formal'],
    imageUrl: makeSvg('#EFF6FF', `
      <polygon points="84,40 116,40 108,66 92,66" fill="#DC2626"/>
      <polygon points="92,66 108,66 120,136 100,164 80,136" fill="#EF4444"/>
    `),
  },
  {
    id: 'bowtie',
    label: 'Bow Tie',
    category: 'Clothes & Body',
    keywords: ['bowtie', 'bow', 'fancy', 'clothes'],
    imageUrl: makeSvg('#FFF1F2', `
      <polygon points="44,68 96,100 44,132" fill="#E11D48"/>
      <polygon points="156,68 104,100 156,132" fill="#E11D48"/>
      <circle cx="100" cy="100" r="14" fill="#BE123C"/>
    `),
  },
  {
    id: 'wristwatch',
    label: 'Watch',
    category: 'Clothes & Body',
    keywords: ['watch', 'wristwatch', 'time', 'clock'],
    imageUrl: makeSvg('#F1F5F9', `
      <rect x="82" y="34" width="36" height="132" rx="8" fill="#334155"/>
      <circle cx="100" cy="100" r="34" fill="#FFF" stroke="#0EA5E9" stroke-width="6"/>
      <line x1="100" y1="100" x2="100" y2="80" stroke="#1E293B" stroke-width="4" stroke-linecap="round"/>
      <line x1="100" y1="100" x2="116" y2="108" stroke="#EF4444" stroke-width="4" stroke-linecap="round"/>
    `),
  },
  {
    id: 'ring_jewel',
    label: 'Ring',
    category: 'Clothes & Body',
    keywords: ['ring', 'diamond', 'jewelry', 'gold'],
    imageUrl: makeSvg('#EFF6FF', `
      <circle cx="100" cy="112" r="38" fill="none" stroke="#F59E0B" stroke-width="12"/>
      <polygon points="82,68 100,44 118,68 100,82" fill="#38BDF8"/>
    `),
  },
  {
    id: 'necklace',
    label: 'Necklace',
    category: 'Clothes & Body',
    keywords: ['necklace', 'pearls', 'jewelry', 'gem'],
    imageUrl: makeSvg('#FDF2F8', `
      <path d="M56 56 Q100 144 144 56" fill="none" stroke="#CBD5E1" stroke-width="6"/>
      <circle cx="100" cy="116" r="16" fill="#F43F5E"/>
    `),
  },
  {
    id: 'handbag',
    label: 'Handbag / Purse',
    category: 'Clothes & Body',
    keywords: ['handbag', 'purse', 'bag', 'carry'],
    imageUrl: makeSvg('#FFF1F2', `
      <path d="M76 74 A24 24 0 0 1 124 74" fill="none" stroke="#9F1239" stroke-width="8"/>
      <rect x="52" y="74" width="96" height="76" rx="14" fill="#F43F5E"/>
      <rect x="88" y="96" width="24" height="16" rx="4" fill="#FACC15"/>
    `),
  },
  {
    id: 'suitcase',
    label: 'Suitcase',
    category: 'Clothes & Body',
    keywords: ['suitcase', 'luggage', 'travel', 'vacation'],
    imageUrl: makeSvg('#E0F2FE', `
      <path d="M84 62 V44 H116 V62" fill="none" stroke="#334155" stroke-width="8"/>
      <rect x="46" y="62" width="108" height="86" rx="14" fill="#0EA5E9"/>
      <line x1="76" y1="62" x2="76" y2="148" stroke="#FACC15" stroke-width="8"/>
      <line x1="124" y1="62" x2="124" y2="148" stroke="#FACC15" stroke-width="8"/>
    `),
  },
  {
    id: 'wallet',
    label: 'Wallet',
    category: 'Clothes & Body',
    keywords: ['wallet', 'money', 'pocket', 'leather'],
    imageUrl: makeSvg('#FEF3C7', `
      <rect x="46" y="66" width="108" height="72" rx="12" fill="#92400E"/>
      <rect x="116" y="88" width="42" height="28" rx="6" fill="#B45309"/>
      <circle cx="130" cy="102" r="5" fill="#FACC15"/>
    `),
  },
  {
    id: 'eye_body',
    label: 'Eye',
    category: 'Clothes & Body',
    keywords: ['eye', 'see', 'look', 'sight'],
    imageUrl: makeSvg('#EFF6FF', `
      <path d="M36 100 Q100 44 164 100 Q100 156 36 100 Z" fill="#FFF" stroke="#334155" stroke-width="5"/>
      <circle cx="100" cy="100" r="28" fill="#0EA5E9"/>
      <circle cx="100" cy="100" r="14" fill="#0F172A"/>
      <circle cx="92" cy="92" r="5" fill="#FFF"/>
    `),
  },
  {
    id: 'ear_body',
    label: 'Ear',
    category: 'Clothes & Body',
    keywords: ['ear', 'hear', 'listen', 'sound'],
    imageUrl: makeSvg('#FFF7ED', `
      <path d="M84 44 C126 44 142 84 128 118 C118 140 112 158 90 158 C70 158 64 136 74 122" fill="#FDBA74" stroke="#EA580C" stroke-width="5" stroke-linecap="round"/>
      <path d="M88 68 C112 68 118 96 102 114" fill="none" stroke="#EA580C" stroke-width="5" stroke-linecap="round"/>
    `),
  },
  {
    id: 'nose_body',
    label: 'Nose',
    category: 'Clothes & Body',
    keywords: ['nose', 'smell', 'face', 'sniff'],
    imageUrl: makeSvg('#FFF7ED', `
      <path d="M98 46 L118 114 C124 132 104 146 84 136 C74 130 74 116 84 112" fill="#FDBA74" stroke="#EA580C" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>
    `),
  },
  {
    id: 'mouth_smile',
    label: 'Smile / Lips',
    category: 'Clothes & Body',
    keywords: ['mouth', 'smile', 'lips', 'happy'],
    imageUrl: makeSvg('#FFF1F2', `
      <path d="M44 96 Q74 68 100 84 Q126 68 156 96 Q100 144 44 96 Z" fill="#F43F5E"/>
      <path d="M54 96 Q100 120 146 96 Z" fill="#FFF"/>
    `),
  },
  {
    id: 'foot_print',
    label: 'Footprint',
    category: 'Clothes & Body',
    keywords: ['foot', 'footprint', 'walk', 'step'],
    imageUrl: makeSvg('#FEF3C7', `
      <ellipse cx="102" cy="116" rx="28" ry="42" fill="#F59E0B"/>
      <circle cx="78" cy="60" r="11" fill="#F59E0B"/>
      <circle cx="96" cy="52" r="9" fill="#F59E0B"/>
      <circle cx="112" cy="54" r="8" fill="#F59E0B"/>
      <circle cx="126" cy="62" r="7" fill="#F59E0B"/>
    `),
  },
  {
    id: 'brain',
    label: 'Brain',
    category: 'Clothes & Body',
    keywords: ['brain', 'think', 'smart', 'mind'],
    imageUrl: makeSvg('#FDF2F8', `
      <circle cx="80" cy="96" r="34" fill="#F472B6"/><circle cx="120" cy="96" r="34" fill="#F472B6"/>
      <circle cx="84" cy="122" r="26" fill="#F9A8D4"/><circle cx="116" cy="122" r="26" fill="#F9A8D4"/>
      <line x1="100" y1="62" x2="100" y2="146" stroke="#BE185D" stroke-width="4"/>
    `),
  },
  {
    id: 'tooth',
    label: 'Tooth',
    category: 'Clothes & Body',
    keywords: ['tooth', 'teeth', 'dentist', 'smile'],
    imageUrl: makeSvg('#EFF6FF', `
      <path d="M60 66 Q100 48 140 66 Q150 98 134 148 Q122 162 110 130 Q100 118 90 130 Q78 162 66 148 Q50 98 60 66 Z" fill="#FFF" stroke="#38BDF8" stroke-width="5"/>
      <circle cx="88" cy="88" r="4" fill="#0F172A"/><circle cx="112" cy="88" r="4" fill="#0F172A"/>
      <path d="M92 98 Q100 106 108 98" stroke="#F43F5E" stroke-width="3" fill="none" stroke-linecap="round"/>
    `),
  },

  // EXTRA PEOPLE, PLACES, HOLIDAYS & FANTASY (16)
  {
    id: 'police_officer',
    label: 'Police Officer',
    category: 'People & Places',
    keywords: ['police', 'officer', 'badge', 'help'],
    imageUrl: makeSvg('#EFF6FF', `
      <circle cx="100" cy="108" r="36" fill="#FDBA74"/>
      <rect x="64" y="54" width="72" height="28" rx="8" fill="#1E3A8A"/>
      <rect x="58" y="76" width="84" height="10" rx="4" fill="#0F172A"/>
      <circle cx="100" cy="66" r="7" fill="#FACC15"/>
      <circle cx="88" cy="104" r="4" fill="#1E293B"/><circle cx="112" cy="104" r="4" fill="#1E293B"/>
      <path d="M90 120 Q100 128 110 120" stroke="#78350F" stroke-width="3" fill="none" stroke-linecap="round"/>
    `),
  },
  {
    id: 'pilot',
    label: 'Pilot',
    category: 'People & Places',
    keywords: ['pilot', 'airplane', 'fly', 'captain'],
    imageUrl: makeSvg('#E0F2FE', `
      <circle cx="100" cy="112" r="34" fill="#FDBA74"/>
      <path d="M64 82 Q100 54 136 82 Z" fill="#1E293B"/>
      <rect x="70" y="96" width="26" height="14" rx="4" fill="#0EA5E9"/>
      <rect x="104" y="96" width="26" height="14" rx="4" fill="#0EA5E9"/>
    `),
  },
  {
    id: 'teacher',
    label: 'Teacher',
    category: 'People & Places',
    keywords: ['teacher', 'school', 'class', 'learn'],
    imageUrl: makeSvg('#ECFDF5', `
      <rect x="44" y="46" width="112" height="72" rx="8" fill="#14532D" stroke="#92400E" stroke-width="6"/>
      <text x="100" y="92" text-anchor="middle" font-size="30" font-weight="900" fill="#FFF">A B C</text>
      <circle cx="100" cy="140" r="22" fill="#FDBA74"/>
    `),
  },
  {
    id: 'nurse',
    label: 'Nurse',
    category: 'People & Places',
    keywords: ['nurse', 'doctor', 'care', 'hospital'],
    imageUrl: makeSvg('#FFF1F2', `
      <circle cx="100" cy="112" r="34" fill="#FDBA74"/>
      <rect x="70" y="54" width="60" height="24" rx="6" fill="#FFF" stroke="#CBD5E1" stroke-width="2"/>
      <rect x="96" y="58" width="8" height="16" fill="#EF4444"/><rect x="92" y="62" width="16" height="8" fill="#EF4444"/>
      <circle cx="88" cy="108" r="4" fill="#1E293B"/><circle cx="112" cy="108" r="4" fill="#1E293B"/>
    `),
  },
  {
    id: 'farmer',
    label: 'Farmer',
    category: 'People & Places',
    keywords: ['farmer', 'farm', 'hat', 'garden'],
    imageUrl: makeSvg('#FEFCE8', `
      <circle cx="100" cy="112" r="34" fill="#FDBA74"/>
      <ellipse cx="100" cy="78" rx="64" ry="14" fill="#FACC15"/>
      <path d="M68 76 L78 46 H122 L132 76 Z" fill="#F59E0B"/>
      <circle cx="88" cy="108" r="4" fill="#1E293B"/><circle cx="112" cy="108" r="4" fill="#1E293B"/>
    `),
  },
  {
    id: 'baker',
    label: 'Baker',
    category: 'People & Places',
    keywords: ['baker', 'bakery', 'bread', 'chef'],
    imageUrl: makeSvg('#FFF7ED', `
      <circle cx="100" cy="118" r="32" fill="#FDBA74"/>
      <circle cx="76" cy="64" r="18" fill="#FFF"/><circle cx="100" cy="56" r="20" fill="#FFF"/><circle cx="124" cy="64" r="18" fill="#FFF"/>
      <rect x="72" y="72" width="56" height="20" fill="#FFF"/>
      <circle cx="88" cy="114" r="4" fill="#1E293B"/><circle cx="112" cy="114" r="4" fill="#1E293B"/>
    `),
  },
  {
    id: 'artist',
    label: 'Artist',
    category: 'People & Places',
    keywords: ['artist', 'paint', 'draw', 'art'],
    imageUrl: makeSvg('#FAF5FF', `
      <circle cx="100" cy="114" r="34" fill="#FDBA74"/>
      <ellipse cx="100" cy="76" rx="46" ry="20" fill="#7C3AED"/>
      <circle cx="88" cy="112" r="4" fill="#1E293B"/><circle cx="112" cy="112" r="4" fill="#1E293B"/>
      <circle cx="144" cy="140" r="20" fill="#FDE68A"/>
      <circle cx="138" cy="134" r="5" fill="#EF4444"/><circle cx="150" cy="136" r="5" fill="#3B82F6"/>
    `),
  },
  {
    id: 'windmill',
    label: 'Windmill',
    category: 'People & Places',
    keywords: ['windmill', 'farm', 'wind', 'holland'],
    imageUrl: makeSvg('#ECFDF5', `
      <polygon points="74,158 84,78 116,78 126,158" fill="#EF4444"/>
      <polygon points="80,78 100,52 120,78" fill="#78350F"/>
      <line x1="60" y1="40" x2="140" y2="120" stroke="#F8FAFC" stroke-width="10" stroke-linecap="round"/>
      <line x1="140" y1="40" x2="60" y2="120" stroke="#F8FAFC" stroke-width="10" stroke-linecap="round"/>
    `),
  },
  {
    id: 'bridge',
    label: 'Bridge',
    category: 'People & Places',
    keywords: ['bridge', 'river', 'cross', 'city'],
    imageUrl: makeSvg('#EFF6FF', `
      <rect x="28" y="114" width="144" height="14" rx="4" fill="#EF4444"/>
      <rect x="58" y="54" width="12" height="92" fill="#DC2626"/>
      <rect x="130" y="54" width="12" height="92" fill="#DC2626"/>
      <path d="M28 114 Q64 56 64 56 Q100 114 136 56 Q172 114 172 114" fill="none" stroke="#EF4444" stroke-width="5"/>
    `),
  },
  {
    id: 'barn',
    label: 'Barn',
    category: 'People & Places',
    keywords: ['barn', 'farm', 'animals', 'red'],
    imageUrl: makeSvg('#FEF2F2', `
      <polygon points="44,96 72,56 100,40 128,56 156,96 156,158 44,158" fill="#DC2626"/>
      <rect x="78" y="108" width="44" height="50" fill="#78350F"/>
      <line x1="78" y1="108" x2="122" y2="158" stroke="#FFF" stroke-width="4"/>
      <line x1="122" y1="108" x2="78" y2="158" stroke="#FFF" stroke-width="4"/>
    `),
  },
  {
    id: 'igloo',
    label: 'Igloo',
    category: 'People & Places',
    keywords: ['igloo', 'snow', 'ice', 'winter'],
    imageUrl: makeSvg('#E0F2FE', `
      <path d="M36 144 A64 64 0 0 1 164 144 Z" fill="#F8FAFC" stroke="#93C5FD" stroke-width="4"/>
      <path d="M78 144 A22 28 0 0 1 122 144 Z" fill="#0284C7"/>
      <line x1="48" y1="112" x2="152" y2="112" stroke="#BAE6FD" stroke-width="3"/>
    `),
  },
  {
    id: 'knight',
    label: 'Knight Helmet',
    category: 'Holidays & Magic',
    keywords: ['knight', 'castle', 'armor', 'medieval'],
    imageUrl: makeSvg('#F1F5F9', `
      <path d="M84 36 Q100 22 116 44" stroke="#EF4444" stroke-width="12" fill="none" stroke-linecap="round"/>
      <path d="M60 144 V88 A40 40 0 0 1 140 88 V144 Z" fill="#94A3B8"/>
      <rect x="70" y="92" width="60" height="14" rx="4" fill="#1E293B"/>
    `),
  },
  {
    id: 'wizard',
    label: 'Wizard',
    category: 'Holidays & Magic',
    keywords: ['wizard', 'magic', 'spell', 'fantasy'],
    imageUrl: makeSvg('#EDE9FE', `
      <polygon points="56,88 100,26 144,88" fill="#6D28D9"/>
      <circle cx="100" cy="108" r="28" fill="#FDBA74"/>
      <polygon points="74,120 100,168 126,120" fill="#F8FAFC"/>
      <circle cx="90" cy="104" r="4" fill="#1E293B"/><circle cx="110" cy="104" r="4" fill="#1E293B"/>
    `),
  },
  {
    id: 'fairy',
    label: 'Fairy',
    category: 'Holidays & Magic',
    keywords: ['fairy', 'wings', 'magic', 'sparkle'],
    imageUrl: makeSvg('#FDF2F8', `
      <ellipse cx="66" cy="96" rx="28" ry="18" fill="#A5F3FC" transform="rotate(-24 66 96)"/>
      <ellipse cx="134" cy="96" rx="28" ry="18" fill="#A5F3FC" transform="rotate(24 134 96)"/>
      <circle cx="100" cy="76" r="20" fill="#FDBA74"/>
      <polygon points="100,96 76,154 124,154" fill="#EC4899"/>
    `),
  },
  {
    id: 'mermaid',
    label: 'Mermaid Tail',
    category: 'Holidays & Magic',
    keywords: ['mermaid', 'ocean', 'sea', 'fantasy'],
    imageUrl: makeSvg('#ECFEFF', `
      <path d="M84 44 Q100 96 108 136 Q92 128 84 44 Z" fill="#10B981"/>
      <path d="M108 134 C128 120 144 136 134 156 C118 152 108 144 108 134 Z" fill="#06B6D4"/>
      <path d="M108 134 C94 148 92 164 112 168 C118 154 114 142 108 134 Z" fill="#14B8A6"/>
    `),
  },
  {
    id: 'pirate',
    label: 'Pirate Flag',
    category: 'Adventure',
    keywords: ['pirate', 'ship', 'treasure', 'adventure'],
    imageUrl: makeSvg('#FEF2F2', `
      <rect x="44" y="42" width="10" height="124" rx="4" fill="#78350F"/>
      <rect x="54" y="48" width="106" height="68" rx="6" fill="#0F172A"/>
      <circle cx="107" cy="76" r="18" fill="#FFF"/>
      <circle cx="100" cy="74" r="4" fill="#0F172A"/><circle cx="114" cy="74" r="4" fill="#0F172A"/>
    `),
  },
];
