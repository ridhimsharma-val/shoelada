import gsap from 'gsap';
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { BagDrawer } from './components/ui/BagDrawer';
import { CheckoutModal } from './components/ui/CheckoutModal';
import { CollectionOverlay } from './components/ui/CollectionOverlay';
import { CompareModal } from './components/ui/CompareModal';
import { Navbar } from './components/ui/Navbar';
import { Preloader } from './components/ui/Preloader';
import { CarouselView } from './components/views/CarouselView';
import { DetailView } from './components/views/DetailView';
import { SNEAKERS } from './data/sneakers';
import { useStore, type ViewMode } from './store/useStore';

export function App() {
  const activeIndex = useStore((s) => s.activeIndex);
  const activeColorwayIndex = useStore((s) => s.activeColorwayIndex);
  const viewMode = useStore((s) => s.viewMode);
  const isBagOpen = useStore((s) => s.isBagOpen);
  const isCollectionOpen = useStore((s) => s.isCollectionOpen);
  const isCompareOpen = useStore((s) => s.isCompareOpen);
  const isCheckoutOpen = useStore((s) => s.isCheckoutOpen);

  const nextSneaker = useStore((s) => s.nextSneaker);
  const prevSneaker = useStore((s) => s.prevSneaker);
  const closeDetail = useStore((s) => s.closeDetail);
  const toggleBag = useStore((s) => s.toggleBag);
  const toggleCollection = useStore((s) => s.toggleCollection);
  const closeCompare = useStore((s) => s.closeCompare);
  const closeCheckout = useStore((s) => s.closeCheckout);

  const [displayedView, setDisplayedView] = useState<ViewMode>(viewMode);
  const viewStageRef = useRef<HTMLDivElement>(null);
  const hasInteractedViewRef = useRef(false);

  // Sync activeIndex, activeColorwayIndex, and detail view state to browser URL
  useEffect(() => {
    const sneaker = SNEAKERS[activeIndex];
    if (!sneaker) return;
    const colorway =
      sneaker.colorways[activeColorwayIndex] ?? sneaker.colorways[0];

    const url = new URL(window.location.href);
    url.searchParams.set('shoe', sneaker.id);
    url.searchParams.set('color', colorway.id);
    if (viewMode === 'detail') {
      url.searchParams.set('view', 'detail');
    } else {
      url.searchParams.delete('view');
    }

    const nextUrl = `${url.pathname}${url.search}${url.hash}`;
    const currentUrl = `${window.location.pathname}${window.location.search}${window.location.hash}`;
    if (nextUrl !== currentUrl) {
      window.history.replaceState(null, '', nextUrl);
    }
  }, [activeIndex, activeColorwayIndex, viewMode]);

  // Sync structured ColorTheme CSS variables globally whenever active sneaker/colorway changes
  useEffect(() => {
    const activeSneaker = SNEAKERS[activeIndex] ?? SNEAKERS[0];
    const activeColorway =
      activeSneaker.colorways[activeColorwayIndex] ?? activeSneaker.colorways[0];
    const theme = activeColorway.theme;
    const rootStyle = document.documentElement.style;

    rootStyle.setProperty('--bg-canvas', theme.canvas);
    rootStyle.setProperty('--bg-surface', theme.surface);
    rootStyle.setProperty('--accent', theme.accent);
    rootStyle.setProperty('--accent-soft', theme.accentSoft);
    rootStyle.setProperty('--accent-ink', theme.accentInk);
    rootStyle.setProperty('--stage-glow', theme.glow);
  }, [activeIndex, activeColorwayIndex]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (isCheckoutOpen) {
          closeCheckout();
        } else if (isCompareOpen) {
          closeCompare();
        } else if (isCollectionOpen) {
          toggleCollection();
        } else if (isBagOpen) {
          toggleBag();
        } else if (viewMode === 'detail') {
          if (document.querySelector('[role="dialog"]')) {
            return;
          }
          closeDetail();
        }
        return;
      }

      if (isBagOpen || isCollectionOpen || isCompareOpen || isCheckoutOpen) {
        return;
      }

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
  }, [
    viewMode,
    isBagOpen,
    isCollectionOpen,
    isCompareOpen,
    isCheckoutOpen,
    nextSneaker,
    prevSneaker,
    closeDetail,
    toggleBag,
    toggleCollection,
    closeCompare,
    closeCheckout,
  ]);

  useEffect(() => {
    const el = viewStageRef.current;
    if (viewMode === displayedView) {
      if (el && hasInteractedViewRef.current) {
        gsap.to(el, {
          opacity: 1,
          x: 0,
          duration: 0.25,
          ease: 'power2.out',
          overwrite: 'auto',
        });
      }
      return;
    }

    hasInteractedViewRef.current = true;
    if (!el) {
      setDisplayedView(viewMode);
      return;
    }

    const tween = gsap.to(el, {
      opacity: 0,
      x: viewMode === 'detail' ? -24 : 24,
      duration: 0.22,
      ease: 'power2.inOut',
      overwrite: 'auto',
      onComplete: () => {
        setDisplayedView(viewMode);
      },
    });

    return () => {
      tween.kill();
    };
  }, [viewMode, displayedView]);

  useLayoutEffect(() => {
    if (!hasInteractedViewRef.current || !viewStageRef.current) return;

    gsap.fromTo(
      viewStageRef.current,
      {
        opacity: 0,
        x: displayedView === 'detail' ? 24 : -24,
      },
      {
        opacity: 1,
        x: 0,
        duration: 0.38,
        ease: 'power3.out',
        clearProps: 'transform',
        overwrite: 'auto',
      }
    );
  }, [displayedView]);

  return (
    <div className="h-[100dvh] w-full overflow-hidden bg-[var(--bg-canvas)] studio-backdrop theme-transition flex flex-col justify-between">
      <Preloader />
      <Navbar />

      <main className="flex-1 flex flex-col min-h-0 overflow-hidden">
        <div
          ref={viewStageRef}
          className="flex-1 flex flex-col min-h-0 w-full h-full overflow-hidden"
        >
          {displayedView === 'detail' ? <DetailView /> : <CarouselView />}
        </div>
      </main>

      <BagDrawer />
      <CollectionOverlay />
      <CompareModal />
      <CheckoutModal />
    </div>
  );
}

export default App;
