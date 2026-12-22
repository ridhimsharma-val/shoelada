export type UkSize = 'UK 6' | 'UK 7' | 'UK 8' | 'UK 9' | 'UK 10' | 'UK 11';

export const UK_SIZES: UkSize[] = [
  'UK 6',
  'UK 7',
  'UK 8',
  'UK 9',
  'UK 10',
  'UK 11',
];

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
    specs: {
      origin: 'Civitanova Marche, Italy',
      upper: 'Triple-White Full-Grain Calfskin Leather',
      midsole: 'Perforated Toe-Box Comfort Footbed',
      outsole: 'Monochrome White Margom Cupsole',
    },
  },
];
