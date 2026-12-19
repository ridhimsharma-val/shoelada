export interface SizeOption {
  eu: number;
  us: number;
  uk: number;
  cm: number;
}

export interface Sneaker {
  id: 'luxe' | 'court' | 'suede' | 'racer';
  number: string;
  wordmark: string;
  modelName: string;
  sku: string;
  colorway: string;
  sizeRange: string;
  price: number;
  description: string;
  image: string;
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

export const STANDARD_SIZES: SizeOption[] = [
  { eu: 38, us: 5.5, uk: 5, cm: 23.5 },
  { eu: 39, us: 6.5, uk: 5.5, cm: 24.5 },
  { eu: 40, us: 7, uk: 6.5, cm: 25.0 },
  { eu: 41, us: 8, uk: 7, cm: 25.5 },
  { eu: 42, us: 9, uk: 8, cm: 26.0 },
  { eu: 43, us: 10, uk: 9, cm: 27.0 },
  { eu: 44, us: 11, uk: 10, cm: 27.5 },
  { eu: 45, us: 12, uk: 11, cm: 28.5 },
];

export const SNEAKERS: Sneaker[] = [
  {
    id: 'luxe',
    number: '01',
    wordmark: 'LUXE',
    modelName: 'Luxe Low',
    sku: 'SLD-01-LUX',
    colorway: 'Chalk Calfskin / Bone',
    sizeRange: 'EU 38–45',
    price: 420,
    description:
      'Hand-lasted in Marche from full-grain Tuscan calfskin with a Blake-stitched Margom cupsole.',
    image: '/sneakers/luxe.png',
    swatch: '#E7E1D6',
    specs: {
      origin: 'Civitanova Marche, Italy',
      upper: '1.4 mm Full-Grain Tuscan Calfskin',
      sole: 'Stitched Bone Natural Rubber Cupsole',
      construction: '360° Blake Sidewall Stitch + Calfskin Lining',
      weight: '385 g (US 9)',
    },
    sizes: STANDARD_SIZES,
  },
  {
    id: 'court',
    number: '02',
    wordmark: 'COURT',
    modelName: 'Court High',
    sku: 'SLD-02-CRT',
    colorway: 'Optic Ivory / Obsidian',
    sizeRange: 'EU 38–46',
    price: 365,
    description:
      'Architectural 1980s court proportion in matte nappa leather with an obsidian suede heel tab.',
    image: '/sneakers/court.png',
    swatch: '#1F1F1F',
    specs: {
      origin: 'Porto, Portugal',
      upper: 'Matte Drum-Dyed Nappa & Suede Collar',
      sole: 'Vintage Ivory Herringbone Cupsole',
      construction: 'Reinforced Toe-Box Last + Cork Footbed',
      weight: '398 g (US 9)',
    },
    sizes: [
      ...STANDARD_SIZES,
      { eu: 46, us: 13, uk: 12, cm: 29.0 },
    ],
  },
  {
    id: 'suede',
    number: '03',
    wordmark: 'SUEDE',
    modelName: 'Suede Classic',
    sku: 'SLD-03-SDE',
    colorway: 'Sandstone Nubuck / Gum',
    sizeRange: 'EU 37–45',
    price: 385,
    description:
      'Supple water-repellent sandstone suede paired with a raw-edge tongue and honey-gum tread.',
    image: '/sneakers/suede.png',
    swatch: '#C5B096',
    specs: {
      origin: 'Civitanova Marche, Italy',
      upper: 'Charles F. Stead Sandstone Suede',
      sole: 'Natural Honey Crepe-Textured Gum Rubber',
      construction: 'Strobel Flex Last + Vegetable-Tanned Collar',
      weight: '360 g (US 9)',
    },
    sizes: [
      { eu: 37, us: 5, uk: 4, cm: 23.0 },
      ...STANDARD_SIZES,
    ],
  },
  {
    id: 'racer',
    number: '04',
    wordmark: 'RACER',
    modelName: 'Racer Carbon',
    sku: 'SLD-04-RCR',
    colorway: 'Graphite Ripstop / Bone',
    sizeRange: 'EU 39–46',
    price: 450,
    description:
      'Engineered graphite ripstop and slate nubuck layered atop a beveled dual-density bone midsole.',
    image: '/sneakers/racer.png',
    swatch: '#3B3D42',
    specs: {
      origin: 'Montebelluna, Italy',
      upper: 'Japanese Ballistic Ripstop & Slate Nubuck',
      sole: 'Dual-Density EVA Wedge + Carbon Tread',
      construction: 'Seamless Thermowelded Quarter + Speed Lace',
      weight: '310 g (US 9)',
    },
    sizes: [
      ...STANDARD_SIZES.slice(1),
      { eu: 46, us: 13, uk: 12, cm: 29.0 },
    ],
  },
];
