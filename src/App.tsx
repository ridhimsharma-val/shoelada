import { useEffect } from 'react';
import { BagDrawer } from './components/ui/BagDrawer';
import { Navbar } from './components/ui/Navbar';
import { Preloader } from './components/ui/Preloader';
import { CarouselView } from './components/views/CarouselView';
import { DetailView } from './components/views/DetailView';
import { useStore } from './store/useStore';

export function App() {
  const viewMode = useStore((s) => s.viewMode);
  const isBagOpen = useStore((s) => s.isBagOpen);
  const nextSneaker = useStore((s) => s.nextSneaker);
  const prevSneaker = useStore((s) => s.prevSneaker);
  const closeDetail = useStore((s) => s.closeDetail);
  const toggleBag = useStore((s) => s.toggleBag);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (isBagOpen) {
          toggleBag();
        } else if (viewMode === 'detail') {
          closeDetail();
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
  }, [viewMode, isBagOpen, nextSneaker, prevSneaker, closeDetail, toggleBag]);

  return (
    <div className="h-[100dvh] w-full overflow-hidden studio-backdrop flex flex-col justify-between">
      <Preloader />
      <Navbar />

      <main className="flex-1 flex flex-col min-h-0 overflow-hidden">
        {viewMode === 'detail' ? <DetailView /> : <CarouselView />}
      </main>

      <BagDrawer />
    </div>
  );
}

export default App;
