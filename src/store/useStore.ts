import { create } from 'zustand';
import { SNEAKERS, type Sneaker } from '../data/sneakers';

export interface BagItem {
  key: string;
  sneaker: Sneaker;
  ukSize: number;
  quantity: number;
}

export type ViewMode = 'carousel' | 'detail';

interface ShoeladaStore {
  activeIndex: number;
  viewMode: ViewMode;
  selectedUkSize: number;
  bag: BagItem[];
  isBagOpen: boolean;
  isDropAnimating: boolean;

  setActiveIndex: (index: number) => void;
  nextSneaker: () => void;
  prevSneaker: () => void;
  openDetail: (index?: number) => void;
  backToCollection: () => void;
  setSelectedUkSize: (ukSize: number) => void;
  addToBag: (sneaker: Sneaker, ukSize: number) => void;
  updateBagQty: (key: string, delta: number) => void;
  removeFromBag: (key: string) => void;
  setBagOpen: (open: boolean) => void;
  setIsDropAnimating: (animating: boolean) => void;
}

export const useStore = create<ShoeladaStore>((set) => ({
  activeIndex: 0,
  viewMode: 'carousel',
  selectedUkSize: 8,
  bag: [],
  isBagOpen: false,
  isDropAnimating: false,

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

  backToCollection: () =>
    set({
      viewMode: 'carousel',
      isDropAnimating: false,
    }),

  setSelectedUkSize: (selectedUkSize) => set({ selectedUkSize }),

  addToBag: (sneaker, ukSize) =>
    set((state) => {
      const key = `${sneaker.id}-uk-${ukSize}`;
      const existing = state.bag.find((item) => item.key === key);
      if (existing) {
        return {
          bag: state.bag.map((item) =>
            item.key === key ? { ...item, quantity: item.quantity + 1 } : item
          ),
        };
      }
      return {
        bag: [...state.bag, { key, sneaker, ukSize, quantity: 1 }],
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

  setBagOpen: (isBagOpen) => set({ isBagOpen }),
  setIsDropAnimating: (isDropAnimating) => set({ isDropAnimating }),
}));
