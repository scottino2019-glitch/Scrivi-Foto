import type { FontOption, SamplePhoto, TextLayer } from '../types/editor';

export const FONT_OPTIONS: FontOption[] = [
  {
    id: 'outfit',
    label: 'Outfit',
    family: 'Outfit, sans-serif',
    previewText: 'Moderno',
  },
  {
    id: 'playfair',
    label: 'Playfair Display',
    family: '"Playfair Display", serif',
    previewText: 'Editoriale',
  },
  {
    id: 'oswald',
    label: 'Oswald',
    family: 'Oswald, sans-serif',
    previewText: 'Titolo',
  },
  {
    id: 'fraunces',
    label: 'Fraunces',
    family: 'Fraunces, serif',
    previewText: 'Classico',
  },
  {
    id: 'caveat',
    label: 'Caveat',
    family: 'Caveat, cursive',
    previewText: 'A mano',
  },
  {
    id: 'mono',
    label: 'JetBrains Mono',
    family: '"JetBrains Mono", monospace',
    previewText: 'Tecnico',
  },
];

export const COLOR_SWATCHES: { label: string; value: string }[] = [
  { label: 'Bianco', value: '#FFFFFF' },
  { label: 'Nero', value: '#111111' },
  { label: 'Crema', value: '#FAF3E0' },
  { label: 'Oro', value: '#F5B700' },
  { label: 'Rosso', value: '#E11D48' },
  { label: 'Cobalto', value: '#2563EB' },
  { label: 'Salvia', value: '#10B981' },
];

export const SAMPLE_PHOTOS: SamplePhoto[] = [
  {
    id: 'amalfi',
    title: 'Terrazza sul mare',
    src: '/src/assets/images/sample_amalfi_sunset_1796987727292.jpg',
    defaultLayers: [
      {
        text: 'Estate sul Mediterraneo',
        x: 50,
        y: 22,
        fontSize: 64,
        fontFamily: '"Playfair Display", serif',
        color: '#FFFFFF',
        fontWeight: 'bold',
        fontStyle: 'italic',
        uppercase: false,
        align: 'center',
        rotation: 0,
        opacity: 1,
        effect: 'shadow',
        boxColor: '#111111',
        boxOpacity: 0.72,
        letterSpacing: 0,
      },
    ],
  },
  {
    id: 'espresso',
    title: 'Buongiorno espresso',
    src: '/src/assets/images/sample_espresso_morning_1796987727680.jpg',
    defaultLayers: [
      {
        text: 'Prima il caffè,\npoi il resto.',
        x: 68,
        y: 78,
        fontSize: 54,
        fontFamily: 'Fraunces, serif',
        color: '#111111',
        fontWeight: 'normal',
        fontStyle: 'normal',
        uppercase: false,
        align: 'left',
        rotation: 0,
        opacity: 0.92,
        effect: 'none',
        boxColor: '#FFFFFF',
        boxOpacity: 0.85,
        letterSpacing: -0.01,
      },
    ],
  },
  {
    id: 'dolomiti',
    title: 'Alba sulle Dolomiti',
    src: '/src/assets/images/sample_alpine_peak_1796987727124.jpg',
    defaultLayers: [
      {
        text: 'DOLOMITI',
        x: 50,
        y: 18,
        fontSize: 82,
        fontFamily: 'Oswald, sans-serif',
        color: '#FFFFFF',
        fontWeight: 'bold',
        fontStyle: 'normal',
        uppercase: true,
        align: 'center',
        rotation: 0,
        opacity: 0.95,
        effect: 'shadow',
        boxColor: '#111111',
        boxOpacity: 0.7,
        letterSpacing: 0.08,
      },
    ],
  },
];

export function createNewTextLayer(overrides: Partial<TextLayer> = {}): TextLayer {
  return {
    id: `layer_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    text: 'Scrivi qui il tuo testo',
    x: 50,
    y: 50,
    fontSize: 58,
    fontFamily: 'Outfit, sans-serif',
    color: '#FFFFFF',
    fontWeight: 'bold',
    fontStyle: 'normal',
    uppercase: false,
    align: 'center',
    rotation: 0,
    opacity: 1,
    effect: 'shadow',
    boxColor: '#111111',
    boxOpacity: 0.75,
    letterSpacing: 0,
    ...overrides,
  };
}
