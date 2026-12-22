import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import {
  formatSizeInUnit,
  getSizeIndex,
  SNEAKERS,
  type SizeUnit,
  type Sneaker,
  type SneakerColorway,
} from '../data/sneakers';

export interface BagItemColorway {
  name: string;
  hex: string;
  filter: string;
  skuSuffix?: string;
  image?: string;
}

export interface BagItem {
  key: string;
  sneaker: Sneaker;
  colorway: BagItemColorway;
  size: string;
  quantity: number;
}

export type ViewMode = 'carousel' | 'detail';

interface ShoeladaStore {
  activeIndex: number;
  activeColorwayIndex: number;
  viewMode: ViewMode;
  selectedSizeUnit: SizeUnit;
  selectedSize: string;
  bag: BagItem[];
  wishlist: string[];
  isBagOpen: boolean;
  isAnimatingAdd: boolean;
  isCollectionOpen: boolean;
  isCompareOpen: boolean;
  isCheckoutOpen: boolean;
  compareIds: [number, number];

  setActiveIndex: (index: number) => void;
  setActiveColorwayIndex: (index: number) => void;
  nextSneaker: () => void;
  prevSneaker: () => void;
  openDetail: (index?: number) => void;
  closeDetail: () => void;
  setSizeUnit: (unit: SizeUnit) => void;
  setSelectedSize: (size: string) => void;
  addToBag: (sneaker: Sneaker, size: string, colorway?: SneakerColorway) => void;
  removeFromBag: (keyOrId: string) => void;
  updateBagQty: (key: string, delta: number) => void;
  clearBag: () => void;
  toggleWishlist: (id: string) => void;
  toggleBag: () => void;
  setAnimatingAdd: (animating: boolean) => void;
  toggleCollection: () => void;
  openCompare: (baseIndex: number) => void;
  closeCompare: () => void;
  setCompareSlot: (slot: 0 | 1, index: number) => void;
  openCheckout: () => void;
  closeCheckout: () => void;
}

function normalizeSneakerIndex(index: number): number {
  return ((index % SNEAKERS.length) + SNEAKERS.length) % SNEAKERS.length;
}

function parseInitialDeepLink() {
  if (typeof window === 'undefined') return null;

  const params = new URLSearchParams(window.location.search);
  const rawShoe = params.get('shoe');
  const rawColor = params.get('color');
  const rawView = params.get('view');

  if (!rawShoe && !rawColor && rawView !== 'detail') {
    return null;
  }

  let shoeIndex: number | null = null;
  if (rawShoe) {
    const trimmed = rawShoe.trim();
    const padded = trimmed.padStart(2, '0');
    const foundShoe = SNEAKERS.findIndex(
      (item) => item.id === trimmed || item.id === padded
    );
    if (foundShoe !== -1) shoeIndex = foundShoe;
  }

  let colorIndex: number | null = null;
  if (rawColor) {
    const targetSneaker = SNEAKERS[shoeIndex ?? 0];
    const trimmed = rawColor.trim();
    const padded = trimmed.padStart(2, '0');
    const foundColor = targetSneaker.colorways.findIndex(
      (cw) => cw.id === trimmed || cw.id === padded
    );
    if (foundColor !== -1) colorIndex = foundColor;
  }

  return {
    shoeIndex,
    colorIndex,
    openDetailView: rawView === 'detail',
  };
}

const INITIAL_DEEP_LINK = parseInitialDeepLink();

export const useStore = create<ShoeladaStore>()(
  persist(
    (set) => ({
      activeIndex: INITIAL_DEEP_LINK?.shoeIndex ?? 0,
      activeColorwayIndex: INITIAL_DEEP_LINK?.colorIndex ?? 0,
      viewMode: INITIAL_DEEP_LINK?.openDetailView ? 'detail' : 'carousel',
      selectedSizeUnit: 'UK',
      selectedSize: 'UK 8',
      bag: [],
      wishlist: [],
      isBagOpen: false,
      isAnimatingAdd: false,
      isCollectionOpen: false,
      isCompareOpen: false,
      isCheckoutOpen: false,
      compareIds: [0, 1],

      setActiveIndex: (index) =>
        set({
          activeIndex: normalizeSneakerIndex(index),
          activeColorwayIndex: 0,
        }),

      setActiveColorwayIndex: (index) =>
        set((state) => {
          const total = SNEAKERS[state.activeIndex]?.colorways.length || 1;
          return {
            activeColorwayIndex: ((index % total) + total) % total,
          };
        }),

      nextSneaker: () =>
        set((state) => ({
          activeIndex: (state.activeIndex + 1) % SNEAKERS.length,
          activeColorwayIndex: 0,
        })),

      prevSneaker: () =>
        set((state) => ({
          activeIndex:
            (state.activeIndex - 1 + SNEAKERS.length) % SNEAKERS.length,
          activeColorwayIndex: 0,
        })),

      openDetail: (index) =>
        set((state) => {
          const targetIndex =
            typeof index === 'number'
              ? normalizeSneakerIndex(index)
              : state.activeIndex;
          const keepColorway = targetIndex === state.activeIndex;
          return {
            activeIndex: targetIndex,
            activeColorwayIndex: keepColorway ? state.activeColorwayIndex : 0,
            viewMode: 'detail',
            isCollectionOpen: false,
            isCompareOpen: false,
            isCheckoutOpen: false,
          };
        }),

      closeDetail: () =>
        set({
          viewMode: 'carousel',
          isAnimatingAdd: false,
        }),

      setSizeUnit: (unit) =>
        set((state) => {
          if (['UK 12', 'US 13', 'EU 47.5'].includes(state.selectedSize)) {
            const extendedMap: Record<SizeUnit, string> = {
              UK: 'UK 12',
              US: 'US 13',
              EU: 'EU 47.5',
            };
            return {
              selectedSizeUnit: unit,
              selectedSize: extendedMap[unit],
            };
          }
          const idx = getSizeIndex(state.selectedSize);
          return {
            selectedSizeUnit: unit,
            selectedSize: formatSizeInUnit(idx, unit),
          };
        }),

      setSelectedSize: (selectedSize) => set({ selectedSize }),

      addToBag: (sneaker, size, colorway) =>
        set((state) => {
          const resolved = colorway ?? sneaker.colorways[0];
          const cw: BagItemColorway = {
            name: resolved.name,
            hex: resolved.hex,
            filter: resolved.filter,
            skuSuffix: resolved.skuSuffix,
            image: resolved.image,
          };
          const key = `${sneaker.id}-${cw.name}-${size}`;
          const existing = state.bag.find((item) => item.key === key);
          if (existing) {
            return {
              bag: state.bag.map((item) =>
                item.key === key
                  ? { ...item, quantity: item.quantity + 1 }
                  : item
              ),
            };
          }
          return {
            bag: [
              ...state.bag,
              { key, sneaker, colorway: cw, size, quantity: 1 },
            ],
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
              item.key === key
                ? { ...item, quantity: item.quantity + delta }
                : item
            )
            .filter((item) => item.quantity > 0),
        })),

      clearBag: () => set({ bag: [] }),

      toggleWishlist: (id) =>
        set((state) => ({
          wishlist: state.wishlist.includes(id)
            ? state.wishlist.filter((item) => item !== id)
            : [...state.wishlist, id],
        })),

      toggleBag: () =>
        set((state) => {
          const opening = !state.isBagOpen;
          return {
            isBagOpen: opening,
            ...(opening
              ? {
                  isCollectionOpen: false,
                  isCompareOpen: false,
                  isCheckoutOpen: false,
                }
              : {}),
          };
        }),

      setAnimatingAdd: (isAnimatingAdd) => set({ isAnimatingAdd }),

      toggleCollection: () =>
        set((state) => {
          const opening = !state.isCollectionOpen;
          return {
            isCollectionOpen: opening,
            ...(opening
              ? {
                  isBagOpen: false,
                  isCompareOpen: false,
                  isCheckoutOpen: false,
                }
              : {}),
          };
        }),

      openCompare: (baseIndex) => {
        const primary = normalizeSneakerIndex(baseIndex);
        const secondary = (primary + 1) % SNEAKERS.length;
        set({
          isCompareOpen: true,
          isCollectionOpen: false,
          isBagOpen: false,
          isCheckoutOpen: false,
          compareIds: [primary, secondary],
        });
      },

      closeCompare: () => set({ isCompareOpen: false }),

      setCompareSlot: (slot, index) =>
        set((state) => {
          const normalized = normalizeSneakerIndex(index);
          const nextIds: [number, number] = [...state.compareIds];
          nextIds[slot] = normalized;
          return { compareIds: nextIds };
        }),

      openCheckout: () =>
        set({
          isBagOpen: false,
          isCollectionOpen: false,
          isCompareOpen: false,
          isCheckoutOpen: true,
        }),

      closeCheckout: () => set({ isCheckoutOpen: false }),
    }),
    {
      name: 'shoelada-bag-storage',
      partialize: (state) => ({
        bag: state.bag,
        wishlist: state.wishlist,
        selectedSizeUnit: state.selectedSizeUnit,
      }),
      onRehydrateStorage: () => (state) => {
        if (state) {
          state.setSelectedSize(
            formatSizeInUnit(
              getSizeIndex(state.selectedSize),
              state.selectedSizeUnit
            )
          );
        }
      },
    }
  )
);
