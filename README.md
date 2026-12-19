# shoelada

Minimalist luxury sneaker showcase built around an architectural light-studio aesthetic, oversized kinetic typography, precision measurement details (radial elevation dial + `0–25 cm` sole ruler), and a spring-animated floating quick-add product card.

## Tech Stack

- **Framework**: Vite + React 19 + TypeScript
- **Animations & Motion**: `motion` (Framer Motion) for drag spring inertia, kinetic transitions, floating card, and drawer animations
- **State Management**: `zustand` (`activeIndex`, `bag`, `wishlist`, `viewMode`, `selectedSize`, modal/drawer state)
- **Styling & Icons**: Tailwind CSS v4 + `lucide-react`

## Project Structure

```text
shoelada/
├── public/
│   └── sneakers/                   # Transparent side-profile PNGs (luxe, court, suede, racer)
├── src/
│   ├── data/
│   │   └── sneakers.ts             # 4 flagship sneakers (Luxe Low, Court High, Suede Classic, Racer Carbon)
│   ├── store/
│   │   └── useStore.ts             # Zustand store
│   ├── components/
│   │   ├── ui/
│   │   │   ├── Navbar.tsx          # Menu drawer, centered brand mark, search & bag badge
│   │   │   ├── BottomBar.tsx       # Editorial description, grid toggle, < 1/4 > pager, Find your size, Shop CTA
│   │   │   ├── FloatingCard.tsx    # Spring quick-add card (SKU, colorway, heart, price, Add to bag)
│   │   │   ├── CatalogGrid.tsx     # 2D archive grid view
│   │   │   ├── SizeFinderModal.tsx # Interactive size & cm converter modal
│   │   │   └── BagDrawer.tsx       # Slide-over shopping bag drawer
│   │   └── stage/
│   │       ├── SneakerStage.tsx    # Drag/swipe stage, giant kinetic typography, sneaker crossfade
│   │       ├── RadialDial.tsx      # Curved SVG tick-mark arc with red center indicator
│   │       └── SoleRuler.tsx       # 0–25 cm millimeter ruler + US/cm readout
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
