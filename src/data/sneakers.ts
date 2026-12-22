export type UkSize = 'UK 6' | 'UK 7' | 'UK 8' | 'UK 9' | 'UK 10' | 'UK 11';
export type SizeUnit = 'UK' | 'US' | 'EU';
export type SneakerCategory = 'RUNNERS' | 'LOW-TOPS' | 'CLASSICS';

export const UK_SIZES: UkSize[] = [
  'UK 6',
  'UK 7',
  'UK 8',
  'UK 9',
  'UK 10',
  'UK 11',
];

export const SIZE_TABLE: Record<SizeUnit, string[]> = {
  UK: ['UK 6', 'UK 7', 'UK 8', 'UK 9', 'UK 10', 'UK 11'],
  US: ['US 7', 'US 8', 'US 9', 'US 10', 'US 11', 'US 12'],
  EU: ['EU 40', 'EU 41', 'EU 42', 'EU 43', 'EU 44', 'EU 45'],
};

export function getSizeIndex(size: string): number {
  for (const unit of ['UK', 'US', 'EU'] as SizeUnit[]) {
    const idx = SIZE_TABLE[unit].indexOf(size);
    if (idx !== -1) return idx;
  }
  return 2; // default UK 8 / US 9 / EU 42
}

export function formatSizeInUnit(index: number, unit: SizeUnit): string {
  return SIZE_TABLE[unit][index] ?? SIZE_TABLE[unit][2];
}

export interface SneakerColorway {
  id: string;
  name: string;
  subtitle: string;
  skuSuffix: string;
  hex: string;
  filter: string;
  image?: string;
}

export interface SneakerHotspot {
  id: string;
  x: number;
  y: number;
  title: string;
  detail: string;
}

export interface SneakerSpecs {
  weight: string;
  drop: string;
  sole: string;
  upper: string;
  care: string;
}

export type SneakerAngleId =
  | 'lateral'
  | 'sole'
  | 'medial'
  | 'top-pair'
  | 'front-pair'
  | 'heel-pair'
  | 'macro-upper'
  | 'macro-heel';

export interface SneakerViewAngle {
  id: SneakerAngleId;
  label: string;
  shortLabel: string;
  image: string;
  fallbackImage: string;
  studioTag: string;
}

export interface Sneaker {
  id: '01' | '02' | '03' | '04' | '05' | '06';
  name: string;
  category: SneakerCategory;
  sku: string;
  colorway: string;
  description: string;
  price: number;
  sizes: UkSize[];
  image: string;
  views: SneakerViewAngle[];
  fallbackSvg: string;
  accentHex: string;
  colorways: SneakerColorway[];
  hotspots: SneakerHotspot[];
  specs: SneakerSpecs;
}

function createSneakerViews(
  id: Sneaker['id'],
  mainImage: string
): SneakerViewAngle[] {
  return [
    {
      id: 'lateral',
      label: 'Side',
      shortLabel: 'Side',
      image: `/sneakers/${id}/lateral.png`,
      fallbackImage: mainImage,
      studioTag: 'Lateral · Side Profile',
    },
    {
      id: 'sole',
      label: 'Outsole',
      shortLabel: 'Sole',
      image: `/sneakers/${id}/sole.png`,
      fallbackImage: mainImage,
      studioTag: 'Outsole · Traction Tread',
    },
    {
      id: 'medial',
      label: 'Inner Side',
      shortLabel: 'Medial',
      image: `/sneakers/${id}/medial.png`,
      fallbackImage: mainImage,
      studioTag: 'Medial · Inner Profile',
    },
    {
      id: 'top-pair',
      label: 'Top Pair',
      shortLabel: 'Top Pair',
      image: `/sneakers/${id}/top-pair.png`,
      fallbackImage: mainImage,
      studioTag: 'Top Pair · Lacing & Vamp',
    },
    {
      id: 'front-pair',
      label: '3/4 Pair',
      shortLabel: '3/4 Pair',
      image: `/sneakers/${id}/front-pair.png`,
      fallbackImage: mainImage,
      studioTag: '3/4 Pair · Forefoot Angle',
    },
    {
      id: 'heel-pair',
      label: 'Heel Pair',
      shortLabel: 'Heel Pair',
      image: `/sneakers/${id}/heel-pair.png`,
      fallbackImage: mainImage,
      studioTag: 'Heel Pair · Counter Support',
    },
    {
      id: 'macro-upper',
      label: 'Upper Detail',
      shortLabel: 'Upper',
      image: `/sneakers/${id}/macro-upper.png`,
      fallbackImage: mainImage,
      studioTag: 'Macro · Upper Craftsmanship',
    },
    {
      id: 'macro-heel',
      label: 'Heel Detail',
      shortLabel: 'Heel',
      image: `/sneakers/${id}/macro-heel.png`,
      fallbackImage: mainImage,
      studioTag: 'Macro · Heel Architecture',
    },
  ];
}

export function formatINR(amount: number): string {
  return `₹${new Intl.NumberFormat('en-IN').format(amount)}`;
}

export function getSneakerSku(
  sneaker: Pick<Sneaker, 'id' | 'sku'>,
  skuSuffix?: string
): string {
  if (!skuSuffix) return sneaker.sku;
  return `SLD-${sneaker.id}-${skuSuffix}`;
}

function makeFallbackSvg(primary: string, accent: string, sole: string): string {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 420 220" fill="none">
    <path d="M62 146 L78 106 L142 114 L208 110 L338 148 C362 156 368 176 364 190 L58 190 Z" fill="${primary}" stroke="#111111" stroke-width="2" stroke-linejoin="round"/>
    <path d="M56 188 L368 188 C370 198 362 206 346 206 L64 206 C56 206 54 196 56 188 Z" fill="${sole}" stroke="#111111" stroke-width="2"/>
    <path d="M160 120 L218 145 M172 114 L232 139" stroke="${accent}" stroke-width="6" stroke-linecap="round"/>
    <circle cx="96" cy="142" r="10" fill="${accent}" opacity="0.85"/>
  </svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

export const SNEAKERS: Sneaker[] = [
  {
    id: '01',
    name: 'Volt Low',
    category: 'LOW-TOPS',
    sku: 'SLD-01-VLT',
    colorway: 'Cyber Yellow / Chalk / Obsidian',
    description:
      'High-visibility cyber yellow leather low-top with exposed contrast stitching and cushioned air sole.',
    price: 8999,
    sizes: UK_SIZES,
    image: '/sneakers/volt.png',
    views: createSneakerViews('01', '/sneakers/volt.png'),
    fallbackSvg: makeFallbackSvg('#F5F5F2', '#B7FF2A', '#FFFFFF'),
    accentHex: '#B7FF2A',
    colorways: [
      {
        id: '01',
        name: 'Volt',
        subtitle: 'Cyber Yellow / Chalk / Obsidian',
        skuSuffix: 'VLT',
        hex: '#B7FF2A',
        filter: 'none',
      },
      {
        id: '02',
        name: 'Solar',
        subtitle: 'Solar Amber / Chalk / Noir',
        skuSuffix: 'SLR',
        hex: '#F59E0B',
        filter: 'hue-rotate(-44deg) saturate(1.2) brightness(0.96)',
      },
      {
        id: '03',
        name: 'Cobalt',
        subtitle: 'Electric Cobalt / Chalk / Onyx',
        skuSuffix: 'CBL',
        hex: '#2563EB',
        filter: 'hue-rotate(142deg) saturate(1.08) brightness(0.96)',
      },
      {
        id: '04',
        name: 'Crimson',
        subtitle: 'Infrared Red / Chalk / Ink',
        skuSuffix: 'CRM',
        hex: '#DC2626',
        filter: 'hue-rotate(-76deg) saturate(1.28) brightness(0.95)',
      },
      {
        id: '05',
        name: 'Slate',
        subtitle: 'Monochrome Slate / Chalk Leather',
        skuSuffix: 'SLT',
        hex: '#6B7280',
        filter: 'saturate(0.12) contrast(1.06) brightness(0.94)',
      },
    ],
    hotspots: [
      {
        id: 'vlt-heel',
        x: 24,
        y: 45,
        title: 'Obsidian Heel Lock',
        detail: 'Molded leather heel tab with padded internal collar retention.',
      },
      {
        id: 'vlt-upper',
        x: 50,
        y: 49,
        title: 'Calibrated Leather Quarter',
        detail: 'Chalk full-grain leather cut with high-vis volt saddle overlays.',
      },
      {
        id: 'vlt-sole',
        x: 57,
        y: 71,
        title: 'Air-Chamber Cupsole',
        detail: 'Exposed contrast-stitched cupsole housing internal air damping.',
      },
    ],
    specs: {
      weight: '345 g (UK 8)',
      drop: '7 mm',
      sole: 'Air-Chamber Cupsole',
      upper: 'Full-Grain Italian Calfskin',
      care: 'Wipe with damp microfiber cloth',
    },
  },
  {
    id: '02',
    name: 'Sand Wave',
    category: 'RUNNERS',
    sku: 'SLD-02-SND',
    colorway: 'Neutral Suede / Oatmeal Mesh',
    description:
      'Sculpted neutral suede and breathable mesh runner built on an ergonomic wave midsole.',
    price: 11499,
    sizes: UK_SIZES,
    image: '/sneakers/sand.png',
    views: createSneakerViews('02', '/sneakers/sand.png'),
    fallbackSvg: makeFallbackSvg('#D8C8B4', '#A89074', '#F3ECE1'),
    accentHex: '#D8C8B4',
    colorways: [
      {
        id: '01',
        name: 'Oatmeal',
        subtitle: 'Neutral Suede / Oatmeal Mesh',
        skuSuffix: 'SND',
        hex: '#D8C8B4',
        filter: 'none',
      },
      {
        id: '02',
        name: 'Obsidian',
        subtitle: 'Charcoal Suede / Ash Mesh',
        skuSuffix: 'OBS',
        hex: '#27272A',
        filter: 'brightness(0.42) contrast(1.15) saturate(0.2)',
      },
      {
        id: '03',
        name: 'Sage',
        subtitle: 'Sage Suede / Stone Mesh',
        skuSuffix: 'SGE',
        hex: '#8C9B82',
        filter: 'hue-rotate(65deg) saturate(0.65) brightness(0.92)',
      },
      {
        id: '04',
        name: 'Terracotta',
        subtitle: 'Terracotta Suede / Clay Mesh',
        skuSuffix: 'TER',
        hex: '#B86B52',
        filter: 'hue-rotate(-25deg) saturate(1.25) brightness(0.88)',
      },
    ],
    hotspots: [
      {
        id: 'snd-heel',
        x: 25,
        y: 46,
        title: 'Heel Lock Cradle',
        detail: 'Structured collar bolster secures the heel through dynamic strides.',
      },
      {
        id: 'snd-mesh',
        x: 52,
        y: 46,
        title: 'Breathable Mesh',
        detail: 'Open-cell woven textile paneled inside soft brushed suede overlays.',
      },
      {
        id: 'snd-wave',
        x: 49,
        y: 69,
        title: 'Wave Midsole',
        detail: 'Dual-density sculpted wave EVA engineered for responsive roll.',
      },
    ],
    specs: {
      weight: '318 g (UK 8)',
      drop: '9 mm',
      sole: 'Ergonomic Wave EVA',
      upper: 'Portuguese Suede & Mesh',
      care: 'Dry brush suede; avoid soaking',
    },
  },
  {
    id: '03',
    name: 'Rose Runner',
    category: 'RUNNERS',
    sku: 'SLD-03-RSE',
    colorway: 'Tonal Pink / Bone / Gum',
    description:
      'Lightweight tonal pink knit trainer with reinforced heel cage and responsive foam cushioning.',
    price: 9499,
    sizes: UK_SIZES,
    image: '/sneakers/rose.png',
    views: createSneakerViews('03', '/sneakers/rose.png'),
    fallbackSvg: makeFallbackSvg('#D9A5A7', '#F2E7E5', '#C28E58'),
    accentHex: '#D9A5A7',
    colorways: [
      {
        id: '01',
        name: 'Blush',
        subtitle: 'Tonal Pink / Bone / Gum',
        skuSuffix: 'RSE',
        hex: '#D9A5A7',
        filter: 'none',
      },
      {
        id: '02',
        name: 'Pistachio',
        subtitle: 'Pistachio Knit / Bone / Gum',
        skuSuffix: 'PST',
        hex: '#9DB89F',
        filter: 'hue-rotate(110deg) saturate(0.82) brightness(0.96)',
      },
      {
        id: '03',
        name: 'Espresso',
        subtitle: 'Roasted Umber / Espresso / Gum',
        skuSuffix: 'ESP',
        hex: '#5E463B',
        filter: 'brightness(0.62) contrast(1.12) sepia(0.22)',
      },
      {
        id: '04',
        name: 'Glacier',
        subtitle: 'Cool Ice / Mist Knit / Gum',
        skuSuffix: 'GLC',
        hex: '#9FBAD1',
        filter: 'hue-rotate(185deg) saturate(0.85) brightness(0.98)',
      },
      {
        id: '05',
        name: 'Noir',
        subtitle: 'Matte Graphite / Bone / Gum',
        skuSuffix: 'NOR',
        hex: '#27272A',
        filter: 'brightness(0.45) contrast(1.14) saturate(0.18)',
      },
    ],
    hotspots: [
      {
        id: 'rse-heel',
        x: 24,
        y: 48,
        title: 'Reinforced Heel Cage',
        detail: 'Velour suede counter locks stability without collar bulk.',
      },
      {
        id: 'rse-knit',
        x: 53,
        y: 47,
        title: 'Aero-Weave Knit',
        detail: 'Micro-vented knit quarter circulates heat under sustained tempo.',
      },
      {
        id: 'rse-sole',
        x: 55,
        y: 72,
        title: 'Nitrogen Foam + Gum',
        detail: 'High-rebound foam paired with natural honey-gum waffle tread.',
      },
    ],
    specs: {
      weight: '286 g (UK 8)',
      drop: '8 mm',
      sole: 'Nitrogen Foam Stack',
      upper: 'Tonal Knit & Velour Suede',
      care: 'Soft dry brush + mild foam',
    },
  },
  {
    id: '04',
    name: 'Navy Classic',
    category: 'CLASSICS',
    sku: 'SLD-04-NVY',
    colorway: 'Washed Navy / Cream',
    description:
      'Everyday washed-navy canvas and suede court silhouette with vulcanized rubber foxing.',
    price: 7999,
    sizes: UK_SIZES,
    image: '/sneakers/navy.png',
    views: createSneakerViews('04', '/sneakers/navy.png'),
    fallbackSvg: makeFallbackSvg('#1C2A44', '#394D72', '#F3EFE6'),
    accentHex: '#1C2A44',
    colorways: [
      {
        id: '01',
        name: 'Navy',
        subtitle: 'Washed Navy / Cream',
        skuSuffix: 'NVY',
        hex: '#1C2A44',
        filter: 'none',
      },
      {
        id: '02',
        name: 'Forest',
        subtitle: 'Deep Cypress / Cream Foxing',
        skuSuffix: 'FOR',
        hex: '#254238',
        filter: 'hue-rotate(-55deg) saturate(0.95) brightness(0.94)',
      },
      {
        id: '03',
        name: 'Burgundy',
        subtitle: 'Oxblood Suede / Cream Foxing',
        skuSuffix: 'BRG',
        hex: '#5A2431',
        filter: 'hue-rotate(120deg) saturate(1.08) brightness(0.94)',
      },
      {
        id: '04',
        name: 'Charcoal',
        subtitle: 'Washed Onyx / Cream Foxing',
        skuSuffix: 'CHR',
        hex: '#262626',
        filter: 'saturate(0.12) brightness(0.88) contrast(1.08)',
      },
    ],
    hotspots: [
      {
        id: 'nvy-collar',
        x: 24,
        y: 46,
        title: 'Supple Court Collar',
        detail: 'Low-cut leather lining molds cleanly to the ankle bone.',
      },
      {
        id: 'nvy-upper',
        x: 52,
        y: 50,
        title: 'Suede & Washed Canvas',
        detail: 'Tightly loomed indigo quarter reinforced by a suede toe cap.',
      },
      {
        id: 'nvy-sole',
        x: 55,
        y: 72,
        title: 'Vulcanized Foxing',
        detail: 'Cork-cushioned court footbed wrapped in cured cream rubber.',
      },
    ],
    specs: {
      weight: '332 g (UK 8)',
      drop: '4 mm',
      sole: 'Vulcanized Cream Foxing',
      upper: 'Washed Canvas & Brushed Suede',
      care: 'Eraser block on foxing trim',
    },
  },
  {
    id: '05',
    name: 'Lilac Glide',
    category: 'LOW-TOPS',
    sku: 'SLD-05-LLC',
    colorway: 'Pastel Lilac / Cream',
    description:
      'Soft pastel lilac nubuck low-top finished with tonal laces and a chunky cream cupsole.',
    price: 8499,
    sizes: UK_SIZES,
    image: '/sneakers/lilac.png',
    views: createSneakerViews('05', '/sneakers/lilac.png'),
    fallbackSvg: makeFallbackSvg('#C8B4DC', '#E8E1F2', '#F7F5FA'),
    accentHex: '#C8B4DC',
    colorways: [
      {
        id: '01',
        name: 'Lilac',
        subtitle: 'Pastel Lilac / Cream',
        skuSuffix: 'LLC',
        hex: '#C8B4DC',
        filter: 'none',
      },
      {
        id: '02',
        name: 'Matcha',
        subtitle: 'Soft Matcha Nubuck / Cream',
        skuSuffix: 'MTC',
        hex: '#A7BD9F',
        filter: 'hue-rotate(-145deg) saturate(0.95) brightness(0.97)',
      },
      {
        id: '03',
        name: 'Peach',
        subtitle: 'Warm Apricot Nubuck / Cream',
        skuSuffix: 'PCH',
        hex: '#DFB09B',
        filter: 'hue-rotate(92deg) saturate(1.15) brightness(0.97)',
      },
      {
        id: '04',
        name: 'Sky',
        subtitle: 'Powder Blue Nubuck / Cream',
        skuSuffix: 'SKY',
        hex: '#9FC2E0',
        filter: 'hue-rotate(-55deg) saturate(1.08) brightness(0.98)',
      },
    ],
    hotspots: [
      {
        id: 'llc-heel',
        x: 23,
        y: 48,
        title: 'Achilles Nubuck Wrap',
        detail: 'Plush velvet-finish nubuck counter cushions heel contact.',
      },
      {
        id: 'llc-upper',
        x: 51,
        y: 47,
        title: 'Milled Lilac Nubuck',
        detail: 'Tumbled matte Italian hides paired with waxed tonal flat laces.',
      },
      {
        id: 'llc-sole',
        x: 49,
        y: 70,
        title: 'Chunky Wedge Cupsole',
        detail: 'Elevated high-abrasion cream sole concealing soft EVA foam.',
      },
    ],
    specs: {
      weight: '340 g (UK 8)',
      drop: '10 mm',
      sole: 'Cream Wedge Cupsole',
      upper: 'Tumbled Italian Nubuck',
      care: 'Protect with water-repellent mist',
    },
  },
  {
    id: '06',
    name: 'Cloud White',
    category: 'CLASSICS',
    sku: 'SLD-06-CLD',
    colorway: 'Triple White',
    description:
      'Crisp triple-white full-grain leather icon with perforated toe box and minimalist paneling.',
    price: 10999,
    sizes: UK_SIZES,
    image: '/sneakers/cloud.png',
    views: createSneakerViews('06', '/sneakers/cloud.png'),
    fallbackSvg: makeFallbackSvg('#F7F7F7', '#DEDEDE', '#FFFFFF'),
    accentHex: '#E5E5E5',
    colorways: [
      {
        id: '01',
        name: 'Triple White',
        subtitle: 'Triple White Calfskin',
        skuSuffix: 'CLD',
        hex: '#EAEAEA',
        filter: 'none',
      },
      {
        id: '02',
        name: 'Parchment',
        subtitle: 'Warm Alabaster / Ecru Leather',
        skuSuffix: 'PRC',
        hex: '#DDD4C3',
        filter: 'sepia(0.18) brightness(0.96) contrast(1.02)',
      },
      {
        id: '03',
        name: 'Fog',
        subtitle: 'Light Dove / Ash Calfskin',
        skuSuffix: 'FOG',
        hex: '#BFC4CA',
        filter: 'brightness(0.84) contrast(1.06) saturate(0.35)',
      },
      {
        id: '04',
        name: 'Stealth',
        subtitle: 'Obsidian Matte Leather',
        skuSuffix: 'STL',
        hex: '#222224',
        filter: 'brightness(0.38) contrast(1.18) saturate(0.12)',
      },
    ],
    hotspots: [
      {
        id: 'cld-heel',
        x: 24,
        y: 47,
        title: 'Seamless Counter Arc',
        detail: 'Zero-stitch interior calfskin lining eliminates heel chafing.',
      },
      {
        id: 'cld-toe',
        x: 58,
        y: 50,
        title: 'Perforated Toe Box',
        detail: 'Geometric micro-perforations ventilate the forefoot leather.',
      },
      {
        id: 'cld-sole',
        x: 50,
        y: 73,
        title: 'Margom Cupsole',
        detail: 'Sidewall-stitched Italian natural rubber sole with contoured bed.',
      },
    ],
    specs: {
      weight: '355 g (UK 8)',
      drop: '5 mm',
      sole: 'Italian Margom Cupsole',
      upper: 'Full-Grain Aniline Calfskin',
      care: 'Clean with neutral leather balm',
    },
  },
];
