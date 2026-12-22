import { create } from 'zustand';
import { SNEAKERS, type Sneaker } from '../data/sneakers';

export interface BagItem {
  key: string;
  sneaker: Sneaker;
  size: string;
  quantity: number;
}

export type ViewMode = 'carousel' | 'detail';

interface ShoeladaStore {
  activeIndex: number;
  viewMode: ViewMode;
  selectedSize: string;
  bag: BagItem[];
  isBagOpen: boolean;
  isAnimatingAdd: boolean;

  setActiveIndex: (index: number) => void;
  nextSneaker: () => void;
  prevSneaker: () => void;
  openDetail: (index?: number) => void;
  closeDetail: () => void;
  setSelectedSize: (size: string) => void;
  addToBag: (sneaker: Sneaker, size: string) => void;
  removeFromBag: (keyOrId: string) => void;
  updateBagQty: (key: string, delta: number) => void;
  clearBag: () => void;
  toggleBag: () => void;
  setAnimatingAdd: (animating: boolean) => void;
}

export const useStore = create<ShoeladaStore>((set) => ({
  activeIndex: 0,
  viewMode: 'carousel',
  selectedSize: 'UK 8',
  bag: [],
  isBagOpen: false,
  isAnimatingAdd: false,

  setActiveIndex: (index) =>
    set({
      activeIndex: ((index % SNEAKERS.length) + SNEAKERS.length) % SNEAKERS.length,
    }),

  nextSneaker: () =>
    set((state) => ({
      activeIndex: (state.activeIndex + 1) % SNEAKERS.length,
    })),

  prevSneaker: () =>
    set((state) => ({
      activeIndex:
        (state.activeIndex - 1 + SNEAKERS.length) % SNEAKERS.length,
    })),

  openDetail: (index) =>
    set((state) => ({
      activeIndex:
        typeof index === 'number'
          ? ((index % SNEAKERS.length) + SNEAKERS.length) % SNEAKERS.length
          : state.activeIndex,
      viewMode: 'detail',
    })),

  closeDetail: () =>
    set({
      viewMode: 'carousel',
      isAnimatingAdd: false,
    }),

  setSelectedSize: (selectedSize) => set({ selectedSize }),

  addToBag: (sneaker, size) =>
    set((state) => {
      const key = `${sneaker.id}-${size}`;
      const existing = state.bag.find((item) => item.key === key);
      if (existing) {
        return {
          bag: state.bag.map((item) =>
            item.key === key ? { ...item, quantity: item.quantity + 1 } : item
          ),
        };
      }
      return {
        bag: [...state.bag, { key, sneaker, size, quantity: 1 }],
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

  clearBag: () => set({ bag: [] }),

  toggleBag: () => set((state) => ({ isBagOpen: !state.isBagOpen })),

  setAnimatingAdd: (isAnimatingAdd) => set({ isAnimatingAdd }),
}));
