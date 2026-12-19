import { useEffect } from 'react';
import { SneakerStage } from './components/stage/SneakerStage';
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
    <div className="min-h-[100dvh] lg:h-[100dvh] w-full studio-canvas-bg studio-hairline-grid flex flex-col justify-between overflow-x-hidden">
      <Navbar />

      <main className="flex-1 flex flex-col min-h-0">
        {viewMode === 'grid' ? <CatalogGrid /> : <SneakerStage />}
      </main>

      <BottomBar />

      <BagDrawer />
      <SizeFinderModal />
    </div>
  );
}

export default App;
