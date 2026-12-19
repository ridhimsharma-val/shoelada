import { create } from 'zustand';
import { SNEAKERS, type SizeOption, type Sneaker } from '../data/sneakers';

export interface BagItem {
  key: string;
  sneaker: Sneaker;
  euSize: number;
  quantity: number;
}

export type ViewMode = 'stage' | 'grid';

const DEFAULT_SIZE: SizeOption = { eu: 42, us: 9, uk: 8, cm: 26.0 };

interface ShoeladaStore {
  activeIndex: number;
  viewMode: ViewMode;
  selectedSize: SizeOption;
  bag: BagItem[];
  wishlist: Record<string, boolean>;
  isSizeModalOpen: boolean;
  isBagOpen: boolean;
  isShopOpen: boolean;
  isMenuOpen: boolean;
  isSearchOpen: boolean;

  setActiveIndex: (index: number) => void;
  prevSneaker: () => void;
  nextSneaker: () => void;
  setViewMode: (mode: ViewMode) => void;
  toggleViewMode: () => void;
  setSelectedSize: (size: SizeOption) => void;
  toggleWishlist: (id: Sneaker['id']) => void;
  addToBag: (sneaker: Sneaker, euSize: number) => void;
  updateBagQty: (key: string, delta: number) => void;
  removeFromBag: (key: string) => void;
  setSizeModalOpen: (open: boolean) => void;
  setBagOpen: (open: boolean) => void;
  setShopOpen: (open: boolean) => void;
  setMenuOpen: (open: boolean) => void;
  setSearchOpen: (open: boolean) => void;
  closeAllOverlays: () => void;
}

export const useStore = create<ShoeladaStore>((set) => ({
  activeIndex: 0,
  viewMode: 'stage',
  selectedSize: DEFAULT_SIZE,
  bag: [],
  wishlist: {},
  isSizeModalOpen: false,
  isBagOpen: false,
  isShopOpen: false,
  isMenuOpen: false,
  isSearchOpen: false,

  setActiveIndex: (index) =>
    set({
      activeIndex: Math.max(0, Math.min(SNEAKERS.length - 1, index)),
    }),

  prevSneaker: () =>
    set((state) => ({
      viewMode: 'stage',
      activeIndex: Math.max(0, state.activeIndex - 1),
    })),

  nextSneaker: () =>
    set((state) => ({
      viewMode: 'stage',
      activeIndex: Math.min(SNEAKERS.length - 1, state.activeIndex + 1),
    })),

  setViewMode: (viewMode) => set({ viewMode }),

  toggleViewMode: () =>
    set((state) => ({
      viewMode: state.viewMode === 'stage' ? 'grid' : 'stage',
    })),

  setSelectedSize: (selectedSize) => set({ selectedSize }),

  toggleWishlist: (id) =>
    set((state) => ({
      wishlist: {
        ...state.wishlist,
        [id]: !state.wishlist[id],
      },
    })),

  addToBag: (sneaker, euSize) =>
    set((state) => {
      const key = `${sneaker.id}-eu-${euSize}`;
      const existing = state.bag.find((item) => item.key === key);
      if (existing) {
        return {
          bag: state.bag.map((item) =>
            item.key === key ? { ...item, quantity: item.quantity + 1 } : item
          ),
        };
      }
      return {
        bag: [...state.bag, { key, sneaker, euSize, quantity: 1 }],
      };
    }),

  updateBagQty: (key, delta) =>
    set((state) => ({
      bag: state.bag
        .map((item) =>
          item.key === key ? { ...item, quantity: item.quantity + delta } : item
        )
        .filter((item) => item.quantity > 0),
    })),

  removeFromBag: (key) =>
    set((state) => ({
      bag: state.bag.filter((item) => item.key !== key),
    })),

  setSizeModalOpen: (isSizeModalOpen) => set({ isSizeModalOpen }),
  setBagOpen: (isBagOpen) => set({ isBagOpen }),
  setShopOpen: (isShopOpen) => set({ isShopOpen }),
  setMenuOpen: (isMenuOpen) => set({ isMenuOpen }),
  setSearchOpen: (isSearchOpen) => set({ isSearchOpen }),

  closeAllOverlays: () =>
    set({
      isSizeModalOpen: false,
      isBagOpen: false,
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
