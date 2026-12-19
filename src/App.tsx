import { AnimatePresence, motion } from 'motion/react';
import { useEffect } from 'react';
import { RadialDial } from './components/stage/RadialDial';
import { SneakerStage } from './components/stage/SneakerStage';
import { SoleRuler } from './components/stage/SoleRuler';
import { BagDrawer } from './components/ui/BagDrawer';
import { BottomBar } from './components/ui/BottomBar';
import { CatalogGrid } from './components/ui/CatalogGrid';
import { Navbar } from './components/ui/Navbar';
import { SizeFinderModal } from './components/ui/SizeFinderModal';
import { useStore } from './store/useStore';

export function App() {
  const viewMode = useStore((s) => s.viewMode);
  const prevSneaker = useStore((s) => s.prevSneaker);
  const nextSneaker = useStore((s) => s.nextSneaker);
  const closeAllOverlays = useStore((s) => s.closeAllOverlays);

  const isAnyOverlayOpen = useStore(
    (s) =>
      s.isSizeModalOpen ||
      s.isBagOpen ||
      s.isShopOpen ||
      s.isMenuOpen ||
      s.isSearchOpen
  );

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        closeAllOverlays();
        return;
      }
      if (isAnyOverlayOpen || viewMode === 'grid') return;
      if (e.key === 'ArrowRight') {
        nextSneaker();
      } else if (e.key === 'ArrowLeft') {
        prevSneaker();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isAnyOverlayOpen, viewMode, nextSneaker, prevSneaker, closeAllOverlays]);

  return (
    <div className="min-h-[100dvh] w-full studio-canvas-bg studio-hairline-grid flex flex-col justify-between overflow-x-hidden">
      <Navbar />

      <main className="flex-1 flex flex-col min-h-0">
        <AnimatePresence mode="wait">
          {viewMode === 'grid' ? (
            <CatalogGrid key="catalog-grid" />
          ) : (
            <motion.section
              key="sneaker-stage"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.22 }}
              className="flex-1 w-full flex flex-col items-center justify-center px-4 sm:px-8 lg:px-12 py-2 sm:py-3 overflow-x-clip overflow-y-visible"
            >
              <RadialDial />
              <SneakerStage />
              <SoleRuler />
              <div className="mt-3 sm:mt-4 flex flex-wrap items-center justify-center gap-x-2 gap-y-0.5 text-center text-[10px] sm:text-[10.5px] font-mono tracking-[0.11em] uppercase text-[#737373] select-none pointer-events-none">
                <span className="whitespace-nowrap">Drag to rotate</span>
                <span className="text-[#111111]/25">·</span>
                <span className="whitespace-nowrap">
                  Hover or tap shoe for quick add
                </span>
              </div>
            </motion.section>
          )}
        </AnimatePresence>
      </main>

      <BottomBar />

      <BagDrawer />
      <SizeFinderModal />
    </div>
  );
}

export default App;
