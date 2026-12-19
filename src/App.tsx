import { useCallback, useEffect, useState } from 'react';
import { BagDrawer, type BagItem } from './components/BagDrawer';
import { BottomBar } from './components/BottomBar';
import { GridCatalogView } from './components/GridCatalogView';
import { MenuDrawer } from './components/MenuDrawer';
import { SearchOverlay } from './components/SearchOverlay';
import { ShopSheet } from './components/ShopSheet';
import { SizeModal } from './components/SizeModal';
import { SneakerStage } from './components/SneakerStage';
import { TopBar } from './components/TopBar';
import { SNEAKERS, type SizeOption, type Sneaker } from './data/sneakers';

const DEFAULT_SIZE: SizeOption = { eu: 42, us: 9, uk: 8, cm: 26.0 };

export function App() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isGridView, setIsGridView] = useState(false);
  const [selectedSize, setSelectedSize] = useState<SizeOption>(DEFAULT_SIZE);
  const [wishlist, setWishlist] = useState<Record<string, boolean>>({});
  const [bagItems, setBagItems] = useState<BagItem[]>([]);

  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [bagOpen, setBagOpen] = useState(false);
  const [sizeOpen, setSizeOpen] = useState(false);
  const [shopOpen, setShopOpen] = useState(false);

  const activeSneaker = SNEAKERS[activeIndex];
  const bagCount = bagItems.reduce((sum, item) => sum + item.quantity, 0);
  const wishlistCount = Object.values(wishlist).filter(Boolean).length;

  // Ensure selected EU size stays valid for sneakers with different ranges
  const resolvedEu =
    activeSneaker.sizes.some((s) => s.eu === selectedSize.eu)
      ? selectedSize.eu
      : activeSneaker.sizes.find((s) => s.eu === 42)?.eu ?? activeSneaker.sizes[0].eu;

  const formattedCm = Number.isInteger(selectedSize.cm)
    ? `${selectedSize.cm}`
    : `${selectedSize.cm}`;
  const rulerLabel = `US ${selectedSize.us} · ${formattedCm} cm`;

  const handleToggleWishlist = useCallback((id: Sneaker['id']) => {
    setWishlist((prev) => ({ ...prev, [id]: !prev[id] }));
  }, []);

  const handleAddToBag = useCallback((sneaker: Sneaker, euSize: number) => {
    const key = `${sneaker.id}-eu-${euSize}`;
    setBagItems((prev) => {
      const existing = prev.find((item) => item.key === key);
      if (existing) {
        return prev.map((item) =>
          item.key === key ? { ...item, quantity: item.quantity + 1 } : item
        );
      }
      return [...prev, { key, sneaker, euSize, quantity: 1 }];
    });
  }, []);

  const handleUpdateQty = useCallback((key: string, delta: number) => {
    setBagItems((prev) =>
      prev
        .map((item) =>
          item.key === key
            ? { ...item, quantity: item.quantity + delta }
            : item
        )
        .filter((item) => item.quantity > 0)
    );
  }, []);

  const handleRemoveItem = useCallback((key: string) => {
    setBagItems((prev) => prev.filter((item) => item.key !== key));
  }, []);

  const handlePrev = useCallback(() => {
    setIsGridView(false);
    setActiveIndex((idx) => Math.max(0, idx - 1));
  }, []);

  const handleNext = useCallback(() => {
    setIsGridView(false);
    setActiveIndex((idx) => Math.min(SNEAKERS.length - 1, idx + 1));
  }, []);

  useEffect(() => {
    const anyModal = menuOpen || searchOpen || bagOpen || sizeOpen || shopOpen;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMenuOpen(false);
        setSearchOpen(false);
        setBagOpen(false);
        setSizeOpen(false);
        setShopOpen(false);
        return;
      }
      if (anyModal || isGridView) return;
      if (e.key === 'ArrowRight') {
        setActiveIndex((idx) => Math.min(SNEAKERS.length - 1, idx + 1));
      } else if (e.key === 'ArrowLeft') {
        setActiveIndex((idx) => Math.max(0, idx - 1));
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [menuOpen, searchOpen, bagOpen, sizeOpen, shopOpen, isGridView]);

  return (
    <div className="min-h-[100dvh] lg:h-[100dvh] w-full studio-canvas-bg studio-hairline-grid flex flex-col justify-between overflow-x-hidden">
      <TopBar
        bagCount={bagCount}
        onOpenMenu={() => setMenuOpen(true)}
        onOpenSearch={() => setSearchOpen(true)}
        onOpenBag={() => setBagOpen(true)}
        onResetHome={() => {
          setIsGridView(false);
          setActiveIndex(0);
        }}
      />

      <main className="flex-1 flex flex-col min-h-0">
        {isGridView ? (
          <GridCatalogView
            sneakers={SNEAKERS}
            activeIndex={activeIndex}
            selectedEu={resolvedEu}
            wishlist={wishlist}
            onToggleWishlist={handleToggleWishlist}
            onSelectSneaker={(idx) => {
              setActiveIndex(idx);
              setIsGridView(false);
            }}
            onAddToBag={handleAddToBag}
          />
        ) : (
          <SneakerStage
            sneakers={SNEAKERS}
            activeIndex={activeIndex}
            onSelectIndex={setActiveIndex}
            selectedEu={resolvedEu}
            rulerLabel={rulerLabel}
            wishlist={wishlist}
            onToggleWishlist={handleToggleWishlist}
            onAddToBag={handleAddToBag}
          />
        )}
      </main>

      <BottomBar
        sneaker={activeSneaker}
        activeIndex={activeIndex}
        total={SNEAKERS.length}
        isGridView={isGridView}
        onToggleGridView={() => setIsGridView((v) => !v)}
        onPrev={handlePrev}
        onNext={handleNext}
        onOpenSizeFinder={() => setSizeOpen(true)}
        onOpenShop={() => setShopOpen(true)}
      />

      <MenuDrawer
        open={menuOpen}
        sneakers={SNEAKERS}
        activeIndex={activeIndex}
        wishlistCount={wishlistCount}
        onClose={() => setMenuOpen(false)}
        onSelectSneaker={(idx) => {
          setActiveIndex(idx);
          setIsGridView(false);
        }}
        onOpenGrid={() => setIsGridView(true)}
        onOpenSizeFinder={() => setSizeOpen(true)}
      />

      <SearchOverlay
        open={searchOpen}
        sneakers={SNEAKERS}
        onClose={() => setSearchOpen(false)}
        onSelectSneaker={(idx) => {
          setActiveIndex(idx);
          setIsGridView(false);
        }}
      />

      <BagDrawer
        open={bagOpen}
        items={bagItems}
        onClose={() => setBagOpen(false)}
        onUpdateQty={handleUpdateQty}
        onRemoveItem={handleRemoveItem}
      />

      <SizeModal
        open={sizeOpen}
        sneaker={activeSneaker}
        selectedEu={resolvedEu}
        onSelectSize={(size) => setSelectedSize(size)}
        onClose={() => setSizeOpen(false)}
      />

      <ShopSheet
        open={shopOpen}
        sneaker={activeSneaker}
        selectedEu={resolvedEu}
        isWishlisted={Boolean(wishlist[activeSneaker.id])}
        onSelectSize={(size) => setSelectedSize(size)}
        onToggleWishlist={handleToggleWishlist}
        onAddToBag={handleAddToBag}
        onClose={() => setShopOpen(false)}
      />
    </div>
  );
}

export default App;
