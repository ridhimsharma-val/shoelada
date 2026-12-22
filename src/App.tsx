import { useEffect } from 'react';
import { BagDrawer } from './components/BagDrawer';
import { DiagonalCarousel } from './components/DiagonalCarousel';
import { Navbar } from './components/Navbar';
import { Preloader } from './components/Preloader';
import { SplitDetailView } from './components/SplitDetailView';
import { useStore } from './store/useStore';

export function App() {
  const viewMode = useStore((s) => s.viewMode);
  const isBagOpen = useStore((s) => s.isBagOpen);
  const nextSneaker = useStore((s) => s.nextSneaker);
  const prevSneaker = useStore((s) => s.prevSneaker);
  const backToCollection = useStore((s) => s.backToCollection);
  const setBagOpen = useStore((s) => s.setBagOpen);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (isBagOpen) {
          setBagOpen(false);
        } else if (viewMode === 'detail') {
          backToCollection();
        }
        return;
      }

      if (isBagOpen) return;

      if (viewMode === 'carousel') {
        if (e.key === 'ArrowRight' || e.key === 'ArrowUp') {
          nextSneaker();
        } else if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') {
          prevSneaker();
        }
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [viewMode, isBagOpen, nextSneaker, prevSneaker, backToCollection, setBagOpen]);

  return (
    <div className="min-h-[100dvh] lg:h-[100dvh] w-full studio-backdrop flex flex-col justify-between overflow-x-hidden">
      <Preloader />
      <Navbar />

      <main className="flex-1 flex flex-col min-h-0">
        {viewMode === 'detail' ? <SplitDetailView /> : <DiagonalCarousel />}
      </main>

      <BagDrawer />
    </div>
  );
}

export default App;
