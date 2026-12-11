import { UiThemeId } from '../types';

export interface UiThemeDefinition {
  id: UiThemeId;
  name: string;
  subtitle: string;
  description: string;
  swatches: Array<{ label: string; hex: string }>;
  supportsLightAndDark: boolean;
}

export const DEFAULT_UI_THEME_ID: UiThemeId = 'simple_to';

export const UI_THEMES: readonly UiThemeDefinition[] = [
  {
    id: 'simple_to',
    name: 'Simple T&O',
    subtitle: 'Pencil Sketch Strokes, Flat Colors & Minimalist Windows',
    description:
      'Hand-drawn ink-stroke borders, minimalist flat windows, sky-blue panels, vibrant coral-orange action buttons, and clean paper-white card design.',
    swatches: [
      { label: 'Ink Outline', hex: '#1C1C1C' },
      { label: 'Sky Blue Panel', hex: '#61C6FF' },
      { label: 'Coral Orange', hex: '#FF6B35' },
      { label: 'Paper White', hex: '#FFFFFF' },
    ],
    supportsLightAndDark: true,
  },
  {
    id: 'cute_pink',
    name: 'Cute Pink',
    subtitle: 'Pastel Blush, Soft Lavender & Kawaii Rounded Cards',
    description:
      'Dreamy kawaii pastel styling with soft blush-rose frames, lavender-lilac gradients, mint and cream highlights, strawberry-pink buttons, and warm cocoa typography.',
    swatches: [
      { label: 'Strawberry Pink', hex: '#F27D9D' },
      { label: 'Lavender Lilac', hex: '#E8D5FA' },
      { label: 'Mint Sage', hex: '#E1F4E7' },
      { label: 'Cocoa Plum', hex: '#4A313D' },
    ],
    supportsLightAndDark: true,
  },
  {
    id: 'water_color_blue',
    name: 'Water Color (Blue)',
    subtitle: 'Cerulean Sketchbook, Sunlit Clouds & Ruled Paper Cards',
    description:
      'Airy anime watercolor aesthetic inspired by summer station sketchbooks with cerulean-blue binding headers, ruled cream-paper cards, sky-blue CTAs, and sunlit gold accents.',
    swatches: [
      { label: 'Cerulean Blue', hex: '#4994E5' },
      { label: 'Sky Watercolor', hex: '#9ED7FF' },
      { label: 'Sunlit Butter', hex: '#FCEEA8' },
      { label: 'Navy Ink', hex: '#1B3554' },
    ],
    supportsLightAndDark: true,
  },
  {
    id: 'window_pixels',
    name: 'Window Pixels',
    subtitle: 'Retro OS Windows, Periwinkle Grid & Cream Dialogs',
    description:
      'Playful 90s desktop window aesthetic featuring periwinkle pixel-grid backdrops, cream dialog cards with crisp espresso borders, cyan-teal titlebars, and butter-gold buttons.',
    swatches: [
      { label: 'Periwinkle Grid', hex: '#C6C4FC' },
      { label: 'Window Cream', hex: '#FAF3E3' },
      { label: 'Teal Titlebar', hex: '#10A7BD' },
      { label: 'Pixel Orange', hex: '#F69B24' },
    ],
    supportsLightAndDark: true,
  },
];

export function isValidUiThemeId(value: unknown): value is UiThemeId {
  return (
    value === 'simple_to' ||
    value === 'cute_pink' ||
    value === 'water_color_blue' ||
    value === 'window_pixels'
  );
}

export function getUiThemeDefinition(id: UiThemeId): UiThemeDefinition {
  const found = UI_THEMES.find(theme => theme.id === id);
  if (!found) {
    throw new Error(`Theme division violation: "${String(id)}" is not an active UI theme.`);
  }
  return found;
}
