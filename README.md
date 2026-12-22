# SHOELADA

Minimalist architectural sneaker showcase featuring a matte-dark `#121212` preloader, a 6-sneaker diagonal 3D-depth carousel, split-screen product detail view, UK sizing matrix, and a matte-black `SHOELADA` shopping bag drop-in animation.

## Tech Stack

- **Framework**: Vite + React 19 + TypeScript
- **Animations**: `gsap` + `motion` for the preloader curtain, 3D diagonal perspective depth, split-screen transition, and matte-black shopping bag drop-in bounce
- **State**: `zustand` (`activeIndex`, `viewMode`, `selectedUkSize`, `bag`, `isBagOpen`, `isDropAnimating`)
- **Styling & Icons**: Tailwind CSS v4 + `lucide-react`

## Flagship Collection (6 Silhouettes)

- `01` **Volt Low** (`₹14,990`)
- `02` **Sand Wave** (`₹16,490`)
- `03` **Rose Runner** (`₹15,290`)
- `04` **Navy Classic** (`₹13,990`)
- `05` **Lilac Glide** (`₹17,490`)
- `06` **Cloud White** (`₹14,490`)

## Development

```bash
npm install
npm run dev
```

Build for production:

```bash
npm run build
```
