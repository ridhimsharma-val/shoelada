export type UkSize = 'UK 6' | 'UK 7' | 'UK 8' | 'UK 9' | 'UK 10' | 'UK 11';

export const UK_SIZES: UkSize[] = [
  'UK 6',
  'UK 7',
  'UK 8',
  'UK 9',
  'UK 10',
  'UK 11',
];

export interface SneakerColorway {
  id: string;
  name: string;
  subtitle: string;
  skuSuffix: string;
  hex: string;
  filter: string;
  image?: string;
}

export interface Sneaker {
  id: '01' | '02' | '03' | '04' | '05' | '06';
  name: string;
  sku: string;
  colorway: string;
  description: string;
  price: number;
  sizes: UkSize[];
  image: string;
  fallbackSvg: string;
  accentHex: string;
  colorways: SneakerColorway[];
  specs: {
    origin: string;
    upper: string;
    midsole: string;
    outsole: string;
  };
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
    sku: 'SLD-01-VLT',
    colorway: 'Cyber Yellow / Chalk / Obsidian',
    description:
      'High-visibility cyber yellow leather low-top with exposed contrast stitching and cushioned air sole.',
    price: 8999,
    sizes: UK_SIZES,
    image: '/sneakers/volt.png',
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
    specs: {
      origin: 'Civitanova Marche, Italy',
      upper: 'Cyber Yellow & Matte Chalk Leather',
      midsole: 'Cushioned Air-Chamber Midsole',
      outsole: 'Exposed Contrast-Stitched Cupsole',
    },
  },
  {
    id: '02',
    name: 'Sand Wave',
    sku: 'SLD-02-SND',
    colorway: 'Neutral Suede / Oatmeal Mesh',
    description:
      'Sculpted neutral suede and breathable mesh runner built on an ergonomic wave midsole.',
    price: 11499,
    sizes: UK_SIZES,
    image: '/sneakers/sand.png',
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
    specs: {
      origin: 'Porto, Portugal',
      upper: 'Sculpted Neutral Suede & Breathable Mesh',
      midsole: 'Ergonomic Wave EVA Cushioning',
      outsole: 'Micro-Lug Sand Rubber Tread',
    },
  },
  {
    id: '03',
    name: 'Rose Runner',
    sku: 'SLD-03-RSE',
    colorway: 'Tonal Pink / Bone / Gum',
    description:
      'Lightweight tonal pink knit trainer with reinforced heel cage and responsive foam cushioning.',
    price: 9499,
    sizes: UK_SIZES,
    image: '/sneakers/rose.png',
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
    specs: {
      origin: 'Civitanova Marche, Italy',
      upper: 'Tonal Pink Knit & Reinforced Heel Cage',
      midsole: 'Responsive Nitrogen Foam Stack',
      outsole: 'Natural Honey-Gum Waffle Tread',
    },
  },
  {
    id: '04',
    name: 'Navy Classic',
    sku: 'SLD-04-NVY',
    colorway: 'Washed Navy / Cream',
    description:
      'Everyday washed-navy canvas and suede court silhouette with vulcanized rubber foxing.',
    price: 7999,
    sizes: UK_SIZES,
    image: '/sneakers/navy.png',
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
    specs: {
      origin: 'Porto, Portugal',
      upper: 'Washed-Navy Canvas & Brushed Suede',
      midsole: 'Cork-Lined Court Insole',
      outsole: 'Vulcanized Cream Rubber Foxing',
    },
  },
  {
    id: '05',
    name: 'Lilac Glide',
    sku: 'SLD-05-LLC',
    colorway: 'Pastel Lilac / Cream',
    description:
      'Soft pastel lilac nubuck low-top finished with tonal laces and a chunky cream cupsole.',
    price: 8499,
    sizes: UK_SIZES,
    image: '/sneakers/lilac.png',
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
    specs: {
      origin: 'Montebelluna, Italy',
      upper: 'Pastel Lilac Nubuck & Tonal Laces',
      midsole: 'Chunky Cream Cushioned Wedge',
      outsole: 'High-Abrasion Cream Cupsole',
    },
  },
  {
    id: '06',
    name: 'Cloud White',
    sku: 'SLD-06-CLD',
    colorway: 'Triple White',
    description:
      'Crisp triple-white full-grain leather icon with perforated toe box and minimalist paneling.',
    price: 10999,
    sizes: UK_SIZES,
    image: '/sneakers/cloud.png',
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
    specs: {
      origin: 'Civitanova Marche, Italy',
      upper: 'Triple-White Full-Grain Calfskin Leather',
      midsole: 'Perforated Toe-Box Comfort Footbed',
      outsole: 'Monochrome White Margom Cupsole',
    },
  },
];
