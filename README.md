# shoelada

Minimalist architectural sneaker showcase featuring a matte-dark `#121212` preloader, a 6-sneaker diagonal 3D-depth carousel, split-screen detail view, UK sizing matrix, and a GSAP matte-black `SHOELADA` shopping bag drop-in animation.

## Tech Stack

- **Framework**: Vite + React 19 + TypeScript
- **Animations**: `gsap` (preloader curtain, diagonal carousel glide, detail view transition, sneaker-into-bag choreography)
- **State**: `zustand` (`activeIndex`, `viewMode`, `selectedSize`, `bag`, `isBagOpen`, `isAnimatingAdd`)
- **Styling & Icons**: Tailwind CSS v4 + `lucide-react`

## Project Structure

```text
shoelada/
├── public/
│   └── sneakers/                   # Transparent side-profile PNGs (volt, sand, rose, navy, lilac, cloud)
├── src/
│   ├── data/
│   │   └── sneakers.ts             # 6 flagship sneakers (id, name, desc, price in ₹, sizes, image)
│   ├── store/
│   │   └── useStore.ts             # Zustand store
│   ├── components/
│   │   ├── ui/
│   │   │   ├── Preloader.tsx       # Dark intro screen with SHOELADA wordmark
│   │   │   ├── Navbar.tsx          # Minimal SHOELADA logo + shopping bag icon with badge
│   │   │   ├── BagDropAnimation.tsx # Matte-black SHOELADA bag + shoe drop-in GSAP sequence
│   │   │   └── BagDrawer.tsx       # Slide-over shopping bag drawer
│   │   └── views/
│   │       ├── CarouselView.tsx    # Diagonal depth sneaker carousel + left editorial block + right index
│   │       └── DetailView.tsx      # Split-pane detail view (shoe + thumbnails left, UK sizes + Add to Bag right)
│   ├── App.tsx
│   ├── main.tsx
│   └── index.css
├── package.json
└── vite.config.ts
```

## Development

```bash
npm install
npm run dev
```

Build for production:

```bash
npm run build
```
