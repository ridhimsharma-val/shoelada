export interface SizeOption {
  eu: number;
  us: number;
  uk: number;
  cm: number;
}

export interface Sneaker {
  id: 'luxe' | 'court' | 'suede' | 'racer';
  number: string;
  bigWord: string;
  wordmark: string;
  modelName: string;
  sku: string;
  colorway: string;
  sizeRange: string;
  price: number;
  description: string;
  image: string;
  fallbackSvg: string;
  swatch: string;
  specs: {
    origin: string;
    upper: string;
    sole: string;
    construction: string;
    weight: string;
  };
  sizes: SizeOption[];
}

function makeFallbackSvg(
  primary: string,
  secondary: string,
  sole: string,
  isHighTop = false
): string {
  const collarPath = isHighTop
    ? 'M64 132 L78 52 L145 78 L215 112 L338 148 C362 156 368 176 364 190 L58 190 Z'
    : 'M62 146 L78 106 L142 114 L208 110 L338 148 C362 156 368 176 364 190 L58 190 Z';
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 420 220" fill="none">
    <path d="${collarPath}" fill="${primary}" stroke="#111111" stroke-width="2" stroke-linejoin="round"/>
    <path d="M56 188 L368 188 C370 198 362 206 346 206 L64 206 C56 206 54 196 56 188 Z" fill="${sole}" stroke="#111111" stroke-width="2"/>
    <path d="M160 120 L218 145 M172 114 L232 139" stroke="${secondary}" stroke-width="6" stroke-linecap="round"/>
    <circle cx="96" cy="142" r="10" fill="${secondary}" opacity="0.85"/>
  </svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

export const STANDARD_SIZES: SizeOption[] = [
  { eu: 38, us: 5.5, uk: 5, cm: 23.5 },
  { eu: 39, us: 6.5, uk: 5.5, cm: 24.5 },
  { eu: 40, us: 7, uk: 6.5, cm: 25.0 },
  { eu: 41, us: 8, uk: 7, cm: 25.5 },
  { eu: 42, us: 9, uk: 8, cm: 26.0 },
  { eu: 43, us: 10, uk: 9, cm: 27.0 },
  { eu: 44, us: 11, uk: 10, cm: 27.5 },
  { eu: 45, us: 12, uk: 11, cm: 28.5 },
  { eu: 46, us: 13, uk: 12, cm: 29.0 },
];

export const SNEAKERS: Sneaker[] = [
  {
    id: 'luxe',
    number: '01',
    bigWord: 'LUXE',
    wordmark: 'LUXE',
    modelName: 'Luxe Low',
    sku: 'SKU 04',
    colorway: 'Ivory / Gold',
    sizeRange: 'EU 38–46',
    price: 220,
    description:
      'A minimal Italian leather low-top, hand-finished with a stitched cupsole and gold accents.',
    image: '/sneakers/luxe.png',
    fallbackSvg: makeFallbackSvg('#F3EFE6', '#C9A45C', '#EAE4D7'),
    swatch: '#D8BE82',
    specs: {
      origin: 'Civitanova Marche, Italy',
      upper: 'Full-Grain Ivory Calfskin + Brushed Gold Heel Tab',
      sole: 'Stitched Ivory Natural Rubber Cupsole',
      construction: '360° Blake Sidewall Stitch + Calfskin Lining',
      weight: '380 g (US 9)',
    },
    sizes: STANDARD_SIZES,
  },
  {
    id: 'court',
    number: '02',
    bigWord: 'COURT',
    wordmark: 'COURT',
    modelName: 'Court High',
    sku: 'SKU 01',
    colorway: 'Varsity Red / Black',
    sizeRange: 'EU 39–46',
    price: 185,
    description:
      'A tumbled leather high-top with a padded ankle collar and a pivot-point cupsole.',
    image: '/sneakers/court.png',
    fallbackSvg: makeFallbackSvg('#1C1C1C', '#C81E2B', '#F4F1EA', true),
    swatch: '#C81E2B',
    specs: {
      origin: 'Porto, Portugal',
      upper: 'Tumbled Varsity Red & Matte Black Leather',
      sole: 'Pivot-Point Stitched Rubber Cupsole',
      construction: 'Padded High-Top Collar + Reinforced Toe Box',
      weight: '430 g (US 9)',
    },
    sizes: STANDARD_SIZES.slice(1),
  },
  {
    id: 'suede',
    number: '03',
    bigWord: 'SUEDE',
    wordmark: 'SUEDE',
    modelName: 'Suede Classic',
    sku: 'SKU 02',
    colorway: 'Forest / Gum',
    sizeRange: 'EU 38–45',
    price: 150,
    description:
      'A low-profile terrace sneaker in velvet nubuck suede with leather caps and twin stripes.',
    image: '/sneakers/suede.png',
    fallbackSvg: makeFallbackSvg('#1F4633', '#F2EDE2', '#BD8A52'),
    swatch: '#1F4633',
    specs: {
      origin: 'Civitanova Marche, Italy',
      upper: 'Forest Velvet Nubuck Suede & Leather T-Toe Cap',
      sole: 'Low-Profile Natural Honey-Gum Terrace Sole',
      construction: 'Strobel Flex Last + Twin Leather Side Stripes',
      weight: '355 g (US 9)',
    },
    sizes: STANDARD_SIZES.slice(0, -1),
  },
  {
    id: 'racer',
    number: '04',
    bigWord: 'RACER',
    wordmark: 'RACER',
    modelName: 'Racer Carbon',
    sku: 'SKU 03',
    colorway: 'Plasma / Violet',
    sizeRange: 'EU 39–46',
    price: 250,
    description:
      'A featherlight race shoe with a full carbon plate in a high-rebound foam stack.',
    image: '/sneakers/racer.png',
    fallbackSvg: makeFallbackSvg('#6D28D9', '#111111', '#F5F3FF'),
    swatch: '#6D28D9',
    specs: {
      origin: 'Montebelluna, Italy',
      upper: 'Translucent Plasma Violet Technical Monomesh',
      sole: 'High-Rebound Nitrogen Foam + Full Carbon Plate',
      construction: 'Seamless Featherweight Race Last',
      weight: '215 g (US 9)',
    },
    sizes: STANDARD_SIZES.slice(1),
  },
];
