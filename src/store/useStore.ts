import { create } from 'zustand';
import { SNEAKERS, type SizeOption, type Sneaker } from '../data/sneakers';

export interface BagItem {
  key: string;
  sneaker: Sneaker;
  quantity: number;
  euSize: number;
}

export type ViewMode = 'stage' | 'grid';

const DEFAULT_SIZE: SizeOption = { eu: 42, us: 9, uk: 8, cm: 26.0 };

interface ShoeladaStore {
  activeIndex: number;
  bag: BagItem[];
  wishlist: string[];
  viewMode: ViewMode;
  selectedSize: SizeOption;
  isBagOpen: boolean;
  isSizeModalOpen: boolean;
  isShopOpen: boolean;
  isMenuOpen: boolean;
  isSearchOpen: boolean;
  dragDeltaX: number;

  setActiveIndex: (index: number) => void;
  setDragDeltaX: (dx: number) => void;
  nextSneaker: () => void;
  prevSneaker: () => void;
  addToBag: (sneaker: Sneaker, euSize?: number) => void;
  removeFromBag: (keyOrId: string) => void;
  updateBagQty: (key: string, delta: number) => void;
  toggleWishlist: (id: string) => void;
  setViewMode: (mode: ViewMode) => void;
  toggleViewMode: () => void;
  toggleBag: () => void;
  toggleSizeModal: () => void;
  setBagOpen: (open: boolean) => void;
  setSizeModalOpen: (open: boolean) => void;
  setShopOpen: (open: boolean) => void;
  setMenuOpen: (open: boolean) => void;
  setSearchOpen: (open: boolean) => void;
  setSelectedSize: (size: SizeOption) => void;
  closeAllOverlays: () => void;
}

export const useStore = create<ShoeladaStore>((set, get) => ({
  activeIndex: 0,
  bag: [],
  wishlist: [],
  viewMode: 'stage',
  selectedSize: DEFAULT_SIZE,
  isBagOpen: false,
  isSizeModalOpen: false,
  isShopOpen: false,
  isMenuOpen: false,
  isSearchOpen: false,
  dragDeltaX: 0,

  setActiveIndex: (index) =>
    set({
      activeIndex: Math.max(0, Math.min(SNEAKERS.length - 1, index)),
    }),

  setDragDeltaX: (dragDeltaX) => set({ dragDeltaX }),

  nextSneaker: () =>
    set((state) => ({
      viewMode: 'stage',
      activeIndex: Math.min(SNEAKERS.length - 1, state.activeIndex + 1),
    })),

  prevSneaker: () =>
    set((state) => ({
      viewMode: 'stage',
      activeIndex: Math.max(0, state.activeIndex - 1),
    })),

  addToBag: (sneaker, euSize) =>
    set((state) => {
      const resolvedEu =
        euSize ?? resolveEuForSneaker(sneaker, get().selectedSize.eu);
      const key = `${sneaker.id}-eu-${resolvedEu}`;
      const existing = state.bag.find((item) => item.key === key);
      if (existing) {
        return {
          bag: state.bag.map((item) =>
            item.key === key ? { ...item, quantity: item.quantity + 1 } : item
          ),
        };
      }
      return {
        bag: [...state.bag, { key, sneaker, euSize: resolvedEu, quantity: 1 }],
      };
    }),

  removeFromBag: (keyOrId) =>
    set((state) => ({
      bag: state.bag.filter(
        (item) => item.key !== keyOrId && item.sneaker.id !== keyOrId
      ),
    })),

  updateBagQty: (key, delta) =>
    set((state) => ({
      bag: state.bag
        .map((item) =>
          item.key === key ? { ...item, quantity: item.quantity + delta } : item
        )
        .filter((item) => item.quantity > 0),
    })),

  toggleWishlist: (id) =>
    set((state) => {
      const exists = state.wishlist.includes(id);
      return {
        wishlist: exists
          ? state.wishlist.filter((item) => item !== id)
          : [...state.wishlist, id],
      };
    }),

  setViewMode: (viewMode) => set({ viewMode }),

  toggleViewMode: () =>
    set((state) => ({
      viewMode: state.viewMode === 'stage' ? 'grid' : 'stage',
    })),

  toggleBag: () => set((state) => ({ isBagOpen: !state.isBagOpen })),

  toggleSizeModal: () =>
    set((state) => ({ isSizeModalOpen: !state.isSizeModalOpen })),

  setBagOpen: (isBagOpen) => set({ isBagOpen }),
  setSizeModalOpen: (isSizeModalOpen) => set({ isSizeModalOpen }),
  setShopOpen: (isShopOpen) => set({ isShopOpen }),
  setMenuOpen: (isMenuOpen) => set({ isMenuOpen }),
  setSearchOpen: (isSearchOpen) => set({ isSearchOpen }),
  setSelectedSize: (selectedSize) => set({ selectedSize }),

  closeAllOverlays: () =>
    set({
      isBagOpen: false,
      isSizeModalOpen: false,
      isShopOpen: false,
      isMenuOpen: false,
      isSearchOpen: false,
    }),
}));

export function resolveEuForSneaker(sneaker: Sneaker, preferredEu: number): number {
  if (sneaker.sizes.some((s) => s.eu === preferredEu)) {
    return preferredEu;
  }
  return sneaker.sizes.find((s) => s.eu === 42)?.eu ?? sneaker.sizes[0].eu;
}
