export interface Sneaker {
  id:
    | 'volt-low'
    | 'sand-wave'
    | 'rose-runner'
    | 'navy-classic'
    | 'lilac-glide'
    | 'cloud-white';
  indexLabel: string;
  modelName: string;
  sku: string;
  colorway: string;
  priceInr: number;
  description: string;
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

export const UK_SIZES = [6, 7, 8, 9, 10, 11] as const;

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
    id: 'volt-low',
    indexLabel: '01',
    modelName: 'Volt Low',
    sku: 'SLD-01-VLT',
    colorway: 'Volt Lime / Chalk / Obsidian',
    priceInr: 14990,
    description:
      'Matte chalk calfskin energized with electric volt paneling, obsidian heel counter, and a stitched architectural cupsole.',
    image: '/sneakers/volt-low.png',
    fallbackSvg: makeFallbackSvg('#F5F5F2', '#B7FF2A', '#FFFFFF'),
    accentHex: '#B7FF2A',
    specs: {
      origin: 'Civitanova Marche, Italy',
      upper: 'Matte Chalk Calfskin & Volt Technical Leather',
      midsole: 'Dual-Density Cushioned Footbed',
      outsole: '360° Stitched Natural Rubber Cupsole',
    },
  },
  {
    id: 'sand-wave',
    indexLabel: '02',
    modelName: 'Sand Wave',
    sku: 'SLD-02-SND',
    colorway: 'Desert Sand / Oatmeal',
    priceInr: 16490,
    description:
      'Breathable desert sand knit mesh and brushed suede overlays suspended over an organic sculpted wave midsole.',
    image: '/sneakers/sand-wave.png',
    fallbackSvg: makeFallbackSvg('#D8C8B4', '#A89074', '#F3ECE1'),
    accentHex: '#D8C8B4',
    specs: {
      origin: 'Porto, Portugal',
      upper: 'Engineered Oatmeal Knit & Desert Suede',
      midsole: 'Sculpted Organic Wave EVA Stack',
      outsole: 'Micro-Lug Sand Rubber Tread',
    },
  },
  {
    id: 'rose-runner',
    indexLabel: '03',
    modelName: 'Rose Runner',
    sku: 'SLD-03-RSE',
    colorway: 'Dusty Rose / Bone / Gum',
    priceInr: 15290,
    description:
      'Dusty rose brushed suede paired with open-cell mauve mesh, tapered bone foam geometry, and natural gum grip.',
    image: '/sneakers/rose-runner.png',
    fallbackSvg: makeFallbackSvg('#D9A5A7', '#F2E7E5', '#C28E58'),
    accentHex: '#D9A5A7',
    specs: {
      origin: 'Civitanova Marche, Italy',
      upper: 'Dusty Rose Italian Suede & Mauve Mesh',
      midsole: 'Tapered Nitrogen-Infused Bone Foam',
      outsole: 'Natural Honey-Gum Waffle Tread',
    },
  },
  {
    id: 'navy-classic',
    indexLabel: '04',
    modelName: 'Navy Classic',
    sku: 'SLD-04-NVY',
    colorway: 'Midnight Navy / Vintage Cream',
    priceInr: 13990,
    description:
      'Timeless court proportion cut from deep midnight navy Tuscan leather with a tonal suede toe cap and vintage cream sole.',
    image: '/sneakers/navy-classic.png',
    fallbackSvg: makeFallbackSvg('#1C2A44', '#394D72', '#F3EFE6'),
    accentHex: '#1C2A44',
    specs: {
      origin: 'Porto, Portugal',
      upper: 'Midnight Navy Full-Grain Leather & Suede',
      midsole: 'Cork-Lined Anatomical Insole',
      outsole: 'Vintage Cream Herringbone Cupsole',
    },
  },
  {
    id: 'lilac-glide',
    indexLabel: '05',
    modelName: 'Lilac Glide',
    sku: 'SLD-05-LLC',
    colorway: 'Pastel Lilac / Pearl',
    priceInr: 17490,
    description:
      'Soft pastel lilac nubuck and seamless engineered mesh contoured onto a curved pearl rocker sole for zero-drag stride.',
    image: '/sneakers/lilac-glide.png',
    fallbackSvg: makeFallbackSvg('#C8B4DC', '#E8E1F2', '#F7F5FA'),
    accentHex: '#C8B4DC',
    specs: {
      origin: 'Montebelluna, Italy',
      upper: 'Pastel Lilac Nubuck & Seamless Mesh',
      midsole: 'Curved Pearl Rocker Glide Foam',
      outsole: 'High-Abrasion Translucent Rubber',
    },
  },
  {
    id: 'cloud-white',
    indexLabel: '06',
    modelName: 'Cloud White',
    sku: 'SLD-06-CLD',
    colorway: 'Monochrome Cloud White',
    priceInr: 14490,
    description:
      'Pure architectural minimalism in matte cloud-white full-grain calfskin with concealed seams and waxed cotton laces.',
    image: '/sneakers/cloud-white.png',
    fallbackSvg: makeFallbackSvg('#F7F7F7', '#DEDEDE', '#FFFFFF'),
    accentHex: '#E5E5E5',
    specs: {
      origin: 'Civitanova Marche, Italy',
      upper: 'Monochrome Matte Cloud-White Calfskin',
      midsole: 'Full Leather-Wrapped Strobel Cushion',
      outsole: 'Tonal Cloud-White Margom Cupsole',
    },
  },
];
