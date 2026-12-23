import gsap from 'gsap';
import {
  ArrowLeft,
  ArrowLeftRight,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Heart,
  Link2,
  Plus,
  RotateCcw,
  Ruler,
  Truck,
} from 'lucide-react';
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import {
  formatINR,
  getSneakerSku,
  SIZE_TABLE,
  SNEAKERS,
  type SizeUnit,
  type SneakerCategory,
  type SneakerAngleId,
} from '../../data/sneakers';
import { useStore } from '../../store/useStore';
import { BagDropAnimation } from '../ui/BagDropAnimation';
import { SizeGuideModal } from '../ui/SizeGuideModal';

const SIZE_UNITS: SizeUnit[] = ['UK', 'US', 'EU'];

const CATEGORY_SUBTITLES: Record<SneakerCategory, string> = {
  RUNNERS: "Men's / Unisex Running Shoes",
  'LOW-TOPS': "Men's / Unisex Low-Top Shoes",
  CLASSICS: "Men's / Unisex Court Classics",
};

const INDIAN_PINCODE_RE = /^[1-9]\d{5}$/;

const opaqueBgCache = new Map<string, boolean>();

function detectOpaqueNeutralBackground(
  imgEl: HTMLImageElement,
  src: string
): boolean {
  if (!src || src.startsWith('data:')) return false;
  const cached = opaqueBgCache.get(src);
  if (cached !== undefined) return cached;

  try {
    const canvas = document.createElement('canvas');
    canvas.width = 4;
    canvas.height = 4;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    if (!ctx) return false;
    ctx.drawImage(imgEl, 0, 0, 4, 4);
    const data = ctx.getImageData(0, 0, 4, 4).data;
    const corners = [0, 3 * 4, (3 * 4) * 4, (4 * 4 - 1) * 4];
    const isOpaqueLight = corners.every((offset) => {
      const r = data[offset];
      const g = data[offset + 1];
      const b = data[offset + 2];
      const a = data[offset + 3];
      const max = Math.max(r, g, b);
      const min = Math.min(r, g, b);
      return a >= 220 && min >= 205 && max - min <= 28;
    });
    opaqueBgCache.set(src, isOpaqueLight);
    return isOpaqueLight;
  } catch {
    return false;
  }
}

const angleAssetCache = new Map<string, Promise<boolean>>();

function checkAngleImageExists(url: string): Promise<boolean> {
  const cached = angleAssetCache.get(url);
  if (cached) return cached;

  const probe = fetch(url)
    .then((res) => {
      const ct = (res.headers.get('content-type') || '').toLowerCase();
      return res.ok && ct.startsWith('image/');
    })
    .catch(() => false);

  angleAssetCache.set(url, probe);
  return probe;
}

const FALLBACK_HERO_TRANSFORMS: Record<SneakerAngleId, string | undefined> = {
  lateral: undefined,
  sole: 'scale(2.45) rotate(6deg) translateY(-16%)',
  medial: 'scaleX(-1)',
  'top-pair': 'scale(2.5) rotate(-14deg) translateY(4%)',
  'front-pair': 'perspective(900px) rotateY(-16deg) scale(2.35) translateX(-12%) translateY(-4%)',
  'heel-pair': 'perspective(900px) rotateY(15deg) scale(2.55) translateX(22%) translateY(-5%)',
  'macro-upper': 'scale(2.75) translateX(-4%) translateY(-2%)',
  'macro-heel': 'scale(2.85) translateX(22%) translateY(-6%)',
};

const FALLBACK_THUMB_TRANSFORMS: Record<SneakerAngleId, string | undefined> = {
  lateral: undefined,
  sole: 'scale(2.35) rotate(6deg) translateY(-15%)',
  medial: 'scaleX(-1)',
  'top-pair': 'scale(2.4) rotate(-14deg) translateY(4%)',
  'front-pair': 'perspective(260px) rotateY(-16deg) scale(2.25) translateX(-12%)',
  'heel-pair': 'perspective(260px) rotateY(15deg) scale(2.45) translateX(22%)',
  'macro-upper': 'scale(2.65) translateX(-4%) translateY(-2%)',
  'macro-heel': 'scale(2.75) translateX(22%) translateY(-5%)',
};

const LENS_SIZE_PX = 144;
const LENS_HALF_PX = LENS_SIZE_PX / 2;

interface LoupeState {
  cx: number;
  cy: number;
  xPercent: number;
  yPercent: number;
}

export function DetailView() {
  const activeIndex = useStore((s) => s.activeIndex);
  const activeColorwayIndex = useStore((s) => s.activeColorwayIndex);
  const sizeUnit = useStore((s) => s.selectedSizeUnit);
  const selectedSize = useStore((s) => s.selectedSize);
  const isAnimatingAdd = useStore((s) => s.isAnimatingAdd);
  const wishlist = useStore((s) => s.wishlist);

  const setActiveIndex = useStore((s) => s.setActiveIndex);
  const setActiveColorwayIndex = useStore((s) => s.setActiveColorwayIndex);
  const closeDetail = useStore((s) => s.closeDetail);
  const setSizeUnit = useStore((s) => s.setSizeUnit);
  const setSelectedSize = useStore((s) => s.setSelectedSize);
  const addToBag = useStore((s) => s.addToBag);
  const toggleWishlist = useStore((s) => s.toggleWishlist);
  const setAnimatingAdd = useStore((s) => s.setAnimatingAdd);
  const openCompare = useStore((s) => s.openCompare);

  const sectionRef = useRef<HTMLElement>(null);

  const [addedFeedback, setAddedFeedback] = useState(false);
  const [linkCopied, setLinkCopied] = useState(false);
  const [activeViewIndex, setActiveViewIndex] = useState(0);
  const [verifiedAngles, setVerifiedAngles] = useState<Record<string, boolean>>(
    {}
  );
  const [opaqueBgMap, setOpaqueBgMap] = useState<Record<string, boolean>>({});
  const handleProbeOpaqueBg = useCallback(
    (imgEl: HTMLImageElement, src: string) => {
      if (!src || src.startsWith('data:') || opaqueBgMap[src] !== undefined) {
        return;
      }
      const isOpaque = detectOpaqueNeutralBackground(imgEl, src);
      setOpaqueBgMap((prev) =>
        prev[src] === isOpaque ? prev : { ...prev, [src]: isOpaque }
      );
    },
    [opaqueBgMap]
  );
  const [showHotspots, setShowHotspots] = useState(true);
  const [hoveredSpotId, setHoveredSpotId] = useState<string | null>(null);
  const [activeHotspotId, setActiveHotspotId] = useState<string | null>(null);
  const [isColorwayTransitioning, setIsColorwayTransitioning] = useState(false);
  const [isSizeGuideOpen, setIsSizeGuideOpen] = useState(false);
  const [isSpecsOpen, setIsSpecsOpen] = useState(false);
  const [isReturnsOpen, setIsReturnsOpen] = useState(false);
  const [pincodeInput, setPincodeInput] = useState('');
  const [pincodeResult, setPincodeResult] = useState<{
    valid: boolean;
    pincode?: string;
    message: string;
  } | null>(null);
  const [isZooming, setIsZooming] = useState(false);
  const [loupeCoords, setLoupeCoords] = useState<LoupeState>({
    cx: LENS_HALF_PX,
    cy: LENS_HALF_PX,
    xPercent: 50,
    yPercent: 50,
  });
  const showZoomOverlay = isZooming && !activeHotspotId && !isAnimatingAdd;

  const heroShoeRef = useRef<HTMLDivElement>(null);
  const heroImageRef = useRef<HTMLDivElement>(null);
  const galleryStageRef = useRef<HTMLDivElement>(null);
  const zoomTargetRef = useRef<HTMLDivElement>(null);
  const calloutCardRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLElement>(null);
  const firstMountRef = useRef(true);
  const wasZoomedRef = useRef(false);
  const prevIndexRef = useRef(activeIndex);
  const prevViewIndexRef = useRef(activeViewIndex);
  const angleRailRef = useRef<HTMLElement>(null);
  const feedbackTimerRef = useRef<number | null>(null);
  const copyTimerRef = useRef<number | null>(null);
  const swatchTimerRef = useRef<number | null>(null);

  const sneaker = SNEAKERS[activeIndex];
  const activeColorway =
    sneaker.colorways[activeColorwayIndex] ?? sneaker.colorways[0];
  const activeSku = getSneakerSku(sneaker, activeColorway.skuSuffix);
  const activeView = sneaker.views[activeViewIndex] ?? sneaker.views[0];
  const isSideView = activeView.id === 'lateral';
  const hasRealAngleAsset = Boolean(verifiedAngles[activeView.image]);
  const isFullBleedShot =
    hasRealAngleAsset ||
    (activeView.id !== 'lateral' && activeView.id !== 'medial');
  const activeStageSrc = hasRealAngleAsset
    ? activeView.image
    : activeColorway.image ?? sneaker.image;

  const displayedSizes = SIZE_TABLE[sizeUnit];
  const isWishlisted = wishlist.includes(activeSku);

  const activeHotspot =
    sneaker.hotspots.find((h) => h.id === activeHotspotId) ?? null;
  const displayedSpotId = activeHotspotId ?? hoveredSpotId;
  const displayedSpotIndex = sneaker.hotspots.findIndex(
    (h) => h.id === displayedSpotId
  );
  const displayedSpot =
    displayedSpotIndex !== -1 ? sneaker.hotspots[displayedSpotIndex] : null;
  const calloutX = displayedSpot
    ? activeHotspot
      ? 50 + (displayedSpot.x - activeHotspot.x) * 1.75
      : displayedSpot.x
    : 50;
  const calloutY = displayedSpot
    ? activeHotspot
      ? 50 + (displayedSpot.y - activeHotspot.y) * 1.75
      : displayedSpot.y
    : 50;

  useEffect(() => {
    return () => {
      if (feedbackTimerRef.current !== null) {
        window.clearTimeout(feedbackTimerRef.current);
      }
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
      if (swatchTimerRef.current !== null) {
        window.clearTimeout(swatchTimerRef.current);
      }
    };
  }, []);

  // Probe silently for dedicated camera angle PNGs (/sneakers/${id}/side|front|top|heel|sole.png)
  useEffect(() => {
    let cancelled = false;
    Promise.all(
      sneaker.views.map(async (view) => {
        const exists = await checkAngleImageExists(view.image);
        return [view.image, exists] as const;
      })
    ).then((entries) => {
      if (cancelled) return;
      setVerifiedAngles((prev) => ({
        ...prev,
        ...Object.fromEntries(entries),
      }));
    });

    return () => {
      cancelled = true;
    };
  }, [sneaker.id, sneaker.views]);

  useEffect(() => {
    if (!showHotspots || isAnimatingAdd || !isSideView) {
      setHoveredSpotId(null);
      setActiveHotspotId(null);
    }
  }, [showHotspots, isAnimatingAdd, isSideView]);

  useEffect(() => {
    setHoveredSpotId(null);
    setActiveHotspotId(null);
  }, [activeColorwayIndex]);

  useEffect(() => {
    const el = zoomTargetRef.current;
    if (!el) return;

    gsap.set(el, { transformOrigin: '50% 50%' });

    if (activeHotspot && isSideView) {
      wasZoomedRef.current = true;
      gsap.to(el, {
        scale: 1.75,
        xPercent: (50 - activeHotspot.x) * 1.75,
        yPercent: (50 - activeHotspot.y) * 1.75,
        duration: 0.85,
        ease: 'power3.inOut',
        overwrite: 'auto',
      });
    } else if (wasZoomedRef.current) {
      wasZoomedRef.current = false;
      gsap.to(el, {
        scale: 1,
        xPercent: 0,
        yPercent: 0,
        duration: 0.65,
        ease: 'power3.out',
        overwrite: 'auto',
      });
    }
  }, [activeHotspot, isSideView]);

  useLayoutEffect(() => {
    if (
      !displayedSpot ||
      !showHotspots ||
      !isSideView ||
      !calloutCardRef.current
    ) {
      return;
    }

    gsap.fromTo(
      calloutCardRef.current,
      { opacity: 0, y: 8 },
      {
        opacity: 1,
        y: 0,
        duration: 0.35,
        ease: 'power2.out',
        overwrite: 'auto',
      }
    );
  }, [displayedSpot?.id, showHotspots, isSideView]);

  useLayoutEffect(() => {
    if (!heroImageRef.current) return;

    if (prevViewIndexRef.current !== activeViewIndex) {
      prevViewIndexRef.current = activeViewIndex;
      gsap.fromTo(
        heroImageRef.current,
        { opacity: 0.15, scale: 0.98 },
        {
          opacity: 1,
          scale: 1,
          duration: 0.28,
          ease: 'power2.out',
          overwrite: 'auto',
        }
      );
    }
  }, [activeViewIndex]);

  useLayoutEffect(() => {
    if (!heroShoeRef.current) return;

    if (firstMountRef.current) {
      firstMountRef.current = false;
      prevIndexRef.current = activeIndex;

      gsap.fromTo(
        heroShoeRef.current,
        { x: 140, scale: 0.94, opacity: 0 },
        {
          x: 0,
          scale: 1,
          opacity: 1,
          duration: 0.55,
          ease: 'power3.out',
          overwrite: 'auto',
        }
      );

      if (panelRef.current) {
        gsap.fromTo(
          panelRef.current,
          { x: 36, opacity: 0 },
          {
            x: 0,
            opacity: 1,
            duration: 0.55,
            ease: 'power3.out',
            overwrite: 'auto',
            clearProps: 'transform',
          }
        );
      }
      return;
    }

    if (prevIndexRef.current !== activeIndex) {
      prevIndexRef.current = activeIndex;
      prevViewIndexRef.current = 0;
      setActiveViewIndex(0);
      setHoveredSpotId(null);
      setActiveHotspotId(null);
      if (swatchTimerRef.current !== null) {
        window.clearTimeout(swatchTimerRef.current);
        swatchTimerRef.current = null;
      }
      setIsColorwayTransitioning(false);
      setIsSizeGuideOpen(false);
      if (zoomTargetRef.current) {
        wasZoomedRef.current = false;
        gsap.set(zoomTargetRef.current, {
          scale: 1,
          xPercent: 0,
          yPercent: 0,
          transformOrigin: '50% 50%',
        });
      }
      if (feedbackTimerRef.current !== null) {
        window.clearTimeout(feedbackTimerRef.current);
        feedbackTimerRef.current = null;
      }
      setAddedFeedback(false);

      gsap.fromTo(
        heroShoeRef.current,
        { x: 28, scale: 0.96, opacity: 0 },
        {
          x: 0,
          scale: 1,
          opacity: 1,
          duration: 0.45,
          ease: 'power3.out',
          overwrite: 'auto',
        }
      );
    }
  }, [activeIndex]);

  const handleAddToBag = () => {
    if (isAnimatingAdd) return;
    if (feedbackTimerRef.current !== null) {
      window.clearTimeout(feedbackTimerRef.current);
      feedbackTimerRef.current = null;
    }
    setActiveHotspotId(null);
    setHoveredSpotId(null);
    setAnimatingAdd(true);
    setAddedFeedback(true);
  };

  const handleSelectColorway = (idx: number) => {
    if (isAnimatingAdd || idx === activeColorwayIndex) return;
    setActiveHotspotId(null);
    setHoveredSpotId(null);
    if (swatchTimerRef.current !== null) {
      window.clearTimeout(swatchTimerRef.current);
    }
    setIsColorwayTransitioning(true);
    setActiveColorwayIndex(idx);
    swatchTimerRef.current = window.setTimeout(() => {
      setIsColorwayTransitioning(false);
      swatchTimerRef.current = null;
    }, 180);
  };

  const handleCheckPincode = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const cleaned = pincodeInput.replace(/\s+/g, '');
    if (!INDIAN_PINCODE_RE.test(cleaned)) {
      setPincodeResult({
        valid: false,
        message: 'Enter a valid 6-digit Indian pincode (e.g. 400001).',
      });
      return;
    }
    setPincodeResult({
      valid: true,
      pincode: cleaned,
      message: 'Free delivery available · Est. 3–5 days',
    });
  };

  const handleCatch = useCallback(() => {
    addToBag(sneaker, selectedSize, activeColorway);
  }, [addToBag, sneaker, selectedSize, activeColorway]);

  const handleDropComplete = useCallback(() => {
    setAnimatingAdd(false);
    feedbackTimerRef.current = window.setTimeout(() => {
      setAddedFeedback(false);
      feedbackTimerRef.current = null;
    }, 650);
  }, [setAnimatingAdd]);

  const handleCopyDeepLink = async (e: React.MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    const shareUrl = `${window.location.origin}${window.location.pathname}?shoe=${sneaker.id}&color=${activeColorway.id}&view=detail`;
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(shareUrl);
      } else {
        throw new Error('Clipboard API unavailable');
      }
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = shareUrl;
      textarea.setAttribute('readonly', '');
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
    }

    setLinkCopied(true);
    if (copyTimerRef.current !== null) {
      window.clearTimeout(copyTimerRef.current);
    }
    copyTimerRef.current = window.setTimeout(() => {
      setLinkCopied(false);
      copyTimerRef.current = null;
    }, 1800);
  };

  const handleSelectView = (nextIndex: number) => {
    const normalized =
      ((nextIndex % sneaker.views.length) + sneaker.views.length) %
      sneaker.views.length;
    if (normalized === activeViewIndex) return;
    if (sneaker.views[normalized]?.id !== 'lateral') {
      setHoveredSpotId(null);
      setActiveHotspotId(null);
    }
    setActiveViewIndex(normalized);
  };

  useEffect(() => {
    const rail = angleRailRef.current;
    const activeBtn = rail?.querySelector<HTMLElement>(
      '[aria-current="true"]'
    );
    if (!rail || !activeBtn) return;

    const railTop = rail.scrollTop;
    const railBottom = railTop + rail.clientHeight;
    const btnTop = activeBtn.offsetTop;
    const btnBottom = btnTop + activeBtn.offsetHeight;

    if (btnTop < railTop) {
      rail.scrollTo({ top: btnTop, behavior: 'smooth' });
    } else if (btnBottom > railBottom) {
      rail.scrollTo({
        top: btnBottom - rail.clientHeight,
        behavior: 'smooth',
      });
    }
  }, [activeViewIndex]);

  const updateLoupeFromMouse = (e: React.MouseEvent<HTMLDivElement>) => {
    if (typeof window === 'undefined' || window.innerWidth < 1024) {
      if (isZooming) setIsZooming(false);
      return;
    }
    if (activeHotspotId || isAnimatingAdd) {
      if (isZooming) setIsZooming(false);
      return;
    }
    const target = e.target as HTMLElement | null;
    if (target?.closest('button, a, [role="tooltip"]')) {
      if (isZooming) setIsZooming(false);
      return;
    }
    const stageEl = galleryStageRef.current;
    if (!stageEl) return;

    const rect = stageEl.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;

    const rawX = e.clientX - rect.left;
    const rawY = e.clientY - rect.top;

    const clampedX = Math.max(
      LENS_HALF_PX,
      Math.min(rect.width - LENS_HALF_PX, rawX)
    );
    const clampedY = Math.max(
      LENS_HALF_PX,
      Math.min(rect.height - LENS_HALF_PX, rawY)
    );

    const travelX = Math.max(1, rect.width - LENS_SIZE_PX);
    const travelY = Math.max(1, rect.height - LENS_SIZE_PX);
    const xPercent = ((clampedX - LENS_HALF_PX) / travelX) * 100;
    const yPercent = ((clampedY - LENS_HALF_PX) / travelY) * 100;

    setLoupeCoords({
      cx: clampedX,
      cy: clampedY,
      xPercent,
      yPercent,
    });
    if (!isZooming) setIsZooming(true);
  };

  const clearLoupe = () => {
    if (isZooming) setIsZooming(false);
  };

  const handleBackToCollection = () => {
    setIsZooming(false);
    setActiveHotspotId(null);
    setHoveredSpotId(null);
    closeDetail();
  };

  const handleSelectRelated = (targetIndex: number) => {
    setIsZooming(false);
    setActiveHotspotId(null);
    setHoveredSpotId(null);
    setIsSizeGuideOpen(false);
    setActiveIndex(targetIndex);
    sectionRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const relatedSneakers = SNEAKERS.map((item, idx) => ({
    sneaker: item,
    index: idx,
  })).filter(({ index }) => index !== activeIndex);

  return (
    <section
      ref={sectionRef}
      aria-label={`${sneaker.name} product detail view`}
      data-testid="split-detail-view"
      onClick={() => {
        if (activeHotspotId) setActiveHotspotId(null);
      }}
      className="h-full w-full overflow-y-auto bg-[var(--bg-canvas)] theme-transition"
    >
      <div className="max-w-[1280px] mx-auto px-6 pt-24 pb-4 grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        {/* Left Sticky Gallery Column (lg:col-span-7 lg:sticky lg:top-24 lg:z-30 so hover flyout floats cleanly above right column) */}
        <div
          data-testid="sticky-gallery-column"
          className="lg:col-span-7 lg:sticky lg:top-24 lg:z-30 w-full"
        >
          {/* Compact Top Controls Bar */}
          <div className="flex items-center justify-between gap-2 mb-3.5">
            <div className="flex items-center gap-1.5 min-w-0">
              <button
                type="button"
                onClick={handleBackToCollection}
                data-testid="back-to-collection-btn"
                className="inline-flex items-center gap-1.5 rounded-full bg-[var(--bg-surface)] hover:bg-[var(--accent-soft)] border border-black/[0.08] shadow-[0_4px_20px_-4px_rgba(0,0,0,0.06)] px-3.5 py-1.5 font-sans text-[12px] font-medium text-[#141414] theme-transition transition-all duration-150 cursor-pointer active:scale-[0.985] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] whitespace-nowrap shrink-0"
              >
                <ArrowLeft className="w-3.5 h-3.5 shrink-0" strokeWidth={1.8} />
                <span className="sm:hidden">Back</span>
                <span className="hidden sm:inline">Back to Collection</span>
              </button>

              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  openCompare(activeIndex);
                }}
                aria-label={`Compare ${sneaker.name}`}
                data-testid="open-compare-btn"
                className="inline-flex items-center gap-1.5 rounded-full bg-[var(--bg-surface)] hover:bg-[var(--accent-soft)] border border-black/[0.08] shadow-[0_4px_20px_-4px_rgba(0,0,0,0.06)] p-1.5 sm:px-3.5 sm:py-1.5 font-sans text-[12px] font-medium text-[#141414] theme-transition transition-all duration-150 cursor-pointer active:scale-[0.985] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] whitespace-nowrap shrink-0"
              >
                <ArrowLeftRight className="w-3.5 h-3.5 shrink-0" strokeWidth={1.8} />
                <span className="hidden sm:inline">Compare</span>
              </button>

              <button
                type="button"
                onClick={handleCopyDeepLink}
                aria-label={
                  linkCopied
                    ? 'Link copied'
                    : `Copy share link for ${sneaker.name}`
                }
                data-testid="copy-link-btn"
                className={`inline-flex items-center gap-1.5 rounded-full border shadow-[0_4px_20px_-4px_rgba(0,0,0,0.06)] theme-transition transition-all duration-150 cursor-pointer active:scale-[0.985] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] whitespace-nowrap shrink-0 ${
                  linkCopied
                    ? 'bg-[var(--accent)] text-[var(--accent-ink)] border-[var(--accent)] px-3 py-1.5 font-sans text-[11px] font-medium'
                    : 'bg-[var(--bg-surface)] hover:bg-[var(--accent-soft)] text-[#141414] border-black/[0.08] p-1.5 sm:px-2.5 sm:py-1.5'
                }`}
              >
                {linkCopied ? (
                  <>
                    <Check className="w-3 h-3 shrink-0" strokeWidth={2} />
                    <span>Link copied</span>
                  </>
                ) : (
                  <Link2 className="w-3.5 h-3.5 shrink-0" strokeWidth={1.8} />
                )}
              </button>
            </div>

            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                if (!isSideView) {
                  setActiveViewIndex(0);
                  setShowHotspots(true);
                } else {
                  setShowHotspots((prev) => !prev);
                }
              }}
              aria-pressed={isSideView && showHotspots}
              data-testid="hotspots-toggle-btn"
              title={
                isSideView
                  ? 'Toggle tech hotspots'
                  : 'Return to Side Profile for hotspots'
              }
              className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 font-sans text-[11px] font-medium uppercase tracking-[0.08em] theme-transition transition-all duration-150 cursor-pointer active:scale-[0.985] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] whitespace-nowrap shrink-0 ${
                !isSideView
                  ? 'bg-[color-mix(in_srgb,var(--bg-surface)_75%,transparent)] text-black/50 border-black/[0.06] hover:text-[#141414]'
                  : showHotspots
                    ? 'bg-white text-[#141414] border-[var(--accent)] shadow-[0_4px_20px_-4px_rgba(0,0,0,0.08)]'
                    : 'bg-[var(--bg-surface)] text-black/60 border-black/[0.08] hover:text-[#141414]'
              }`}
            >
              <span
                aria-hidden="true"
                className={`w-1.5 h-1.5 rounded-full theme-transition ${
                  isSideView && showHotspots ? 'bg-[var(--accent)]' : 'bg-[#a3a3a3]'
                }`}
              />
              <span>Hotspots</span>
            </button>
          </div>

          {/* Nike-Style Gallery Row: Left Vertical Thumbnail Rail + Square Main Studio Box + Desktop Flyout */}
          <div className="relative flex items-start gap-2.5 sm:gap-3.5 w-full">
            {/* Scrollable Vertical Angle Thumbnail Rail (Clean Nike-Style Rounded Image Tiles) */}
            <nav
              ref={angleRailRef}
              aria-label={`${sneaker.name} camera angles`}
              data-testid="angle-rail"
              onClick={(e) => e.stopPropagation()}
              className="relative w-16 max-h-[280px] sm:max-h-[420px] md:max-h-[480px] overflow-y-auto no-scrollbar flex flex-col gap-2 shrink-0 z-20 p-0.5 -m-0.5"
            >
              {sneaker.views.map((view, idx) => {
                const isActiveAngle = idx === activeViewIndex;
                const hasRealThumb = Boolean(verifiedAngles[view.image]);
                const isFullBleedThumb =
                  hasRealThumb ||
                  (view.id !== 'lateral' && view.id !== 'medial');
                const thumbSrc = hasRealThumb
                  ? view.image
                  : activeColorway.image ?? sneaker.image;

                return (
                  <button
                    key={view.id}
                    type="button"
                    data-testid={`angle-thumb-${view.id}`}
                    title={view.label}
                    aria-label={`${sneaker.name} — ${view.label}`}
                    aria-current={isActiveAngle ? 'true' : undefined}
                    onMouseEnter={() => handleSelectView(idx)}
                    onClick={() => handleSelectView(idx)}
                    className={`group relative w-full aspect-square rounded-lg bg-[var(--bg-surface)] flex items-center justify-center overflow-hidden theme-transition transition-all duration-150 cursor-pointer shrink-0 active:scale-[0.985] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] ${
                      isFullBleedThumb ? 'p-0' : 'p-1.5'
                    } ${
                      isActiveAngle
                        ? 'border-[1.5px] border-[var(--accent)] ring-1 ring-[var(--accent-soft)] shadow-xs opacity-100'
                        : 'border border-black/[0.06] hover:border-black/25 opacity-80 hover:opacity-100'
                    }`}
                  >
                    <img
                      src={thumbSrc}
                      alt={view.label}
                      draggable={false}
                      style={{
                        filter: activeColorway.filter,
                        transform: hasRealThumb
                          ? undefined
                          : FALLBACK_THUMB_TRANSFORMS[view.id],
                      }}
                      onLoad={(e) => handleProbeOpaqueBg(e.currentTarget, thumbSrc)}
                      onError={(e) => {
                        e.currentTarget.src = sneaker.fallbackSvg;
                      }}
                      className={`w-full h-full pointer-events-none transition-transform duration-300 group-hover:scale-105 ${
                        isFullBleedThumb ? 'object-cover' : 'object-contain'
                      } ${
                        !isFullBleedThumb && opaqueBgMap[thumbSrc]
                          ? 'mix-blend-multiply'
                          : ''
                      }`}
                    />
                    {isActiveAngle && (
                      <span
                        aria-hidden="true"
                        className="absolute top-1.5 right-1.5 w-1.5 h-1.5 rounded-full bg-[var(--accent)] shadow-xs theme-transition"
                      />
                    )}
                  </button>
                );
              })}
            </nav>

            {/* Main Showcase Box: Full-Bleed for Outsole/Macro/Detail, Studio Contain for Full Profile */}
            <div
              ref={galleryStageRef}
              data-testid="gallery-main-stage"
              onMouseEnter={updateLoupeFromMouse}
              onMouseMove={updateLoupeFromMouse}
              onMouseLeave={clearLoupe}
              onTouchStart={clearLoupe}
              onClick={() => {
                if (activeHotspotId) setActiveHotspotId(null);
              }}
              className={`relative w-full aspect-[4/3] md:aspect-square bg-[var(--bg-surface)] theme-transition rounded-xl overflow-hidden flex items-center justify-center min-h-0 flex-1 ${
                !activeHotspotId && !isAnimatingAdd ? 'lg:cursor-crosshair' : ''
              }`}
            >
              {/* Clipped Overflow-Hidden Stage Container so Sneaker & Pins Zoom in Sync */}
              <div
                data-testid="shoe-zoom-stage"
                className="w-full h-full flex items-center justify-center overflow-hidden"
              >
                <div
                  ref={heroShoeRef}
                  data-testid="detail-hero-shoe"
                  className={
                    isFullBleedShot
                      ? 'relative z-10 w-full h-full flex items-center justify-center no-select-drag'
                      : 'relative z-10 w-[88%] max-w-[540px] aspect-[1400/680] flex items-center justify-center no-select-drag'
                  }
                >
                  {/* Synchronized Focal Zoom Target (transformOrigin permanently locked to center) */}
                  <div
                    ref={zoomTargetRef}
                    data-testid="shoe-zoom-target"
                    style={{ transformOrigin: '50% 50%' }}
                    className="relative w-full h-full flex items-center justify-center"
                  >
                    {/* Studio Floor Shadow (for full-profile silhouettes only) */}
                    {!isFullBleedShot && (
                      <div
                        aria-hidden="true"
                        className="absolute left-1/2 -translate-x-1/2 bottom-[6%] w-[78%] h-[22px] rounded-full bg-black/[0.2] blur-[16px] pointer-events-none transition-opacity duration-300 opacity-100"
                      />
                    )}

                    {/* Crossfading Hero Angle Frame */}
                    <div
                      ref={heroImageRef}
                      data-testid="gallery-hero-frame"
                      className={`relative z-10 w-full h-full flex items-center justify-center transition-all duration-[180ms] ease-out ${
                        isColorwayTransitioning
                          ? 'opacity-30 scale-[0.985]'
                          : 'opacity-100 scale-100'
                      }`}
                    >
                      <img
                        src={activeStageSrc}
                        alt={`${sneaker.name} — ${activeColorway.name} (${activeView.label})`}
                        draggable={false}
                        style={{
                          filter: activeColorway.filter,
                          transform: hasRealAngleAsset
                            ? undefined
                            : FALLBACK_HERO_TRANSFORMS[activeView.id],
                        }}
                        onLoad={(e) =>
                          handleProbeOpaqueBg(e.currentTarget, activeStageSrc)
                        }
                        onError={(e) => {
                          e.currentTarget.src = sneaker.fallbackSvg;
                        }}
                        className={`w-full h-full block select-none rounded-xl transition-all duration-300 ease-out no-select-drag pointer-events-none ${
                          isFullBleedShot ? 'object-cover' : 'object-contain'
                        } ${
                          !isFullBleedShot && opaqueBgMap[activeStageSrc]
                            ? 'mix-blend-multiply'
                            : ''
                        }`}
                      />
                    </div>

                    {isColorwayTransitioning && (
                      <div
                        data-testid="gallery-colorway-skeleton"
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-6 z-20 rounded-2xl bg-[#e9e9e9]/70 animate-pulse"
                      />
                    )}

                    {/* 3 Minimal Pulsing + Tech Hotspot Pins (ONLY on Side View) */}
                    {showHotspots && isSideView && (
                      <div
                        data-testid="hotspot-pins-layer"
                        className="absolute inset-0 z-20 pointer-events-none"
                      >
                        {sneaker.hotspots.map((spot, idx) => {
                          const isActiveZoom = activeHotspotId === spot.id;
                          const isPreviewing = displayedSpot?.id === spot.id;
                          const isDimmed =
                            activeHotspotId !== null && !isActiveZoom;

                          return (
                            <div
                              key={spot.id}
                              style={{ left: `${spot.x}%`, top: `${spot.y}%` }}
                              onMouseEnter={() => {
                                if (!activeHotspotId) setHoveredSpotId(spot.id);
                              }}
                              onMouseLeave={() =>
                                setHoveredSpotId((curr) =>
                                  curr === spot.id ? null : curr
                                )
                              }
                              className={`absolute -translate-x-1/2 -translate-y-1/2 pointer-events-auto transition-opacity duration-300 ${
                                isActiveZoom ? 'z-30' : 'z-10'
                              } ${
                                isDimmed
                                  ? 'opacity-35 hover:opacity-80'
                                  : 'opacity-100'
                              }`}
                            >
                              {!isActiveZoom && !activeHotspotId && (
                                <span
                                  aria-hidden="true"
                                  className="absolute inset-0 rounded-full bg-black/15 animate-ping pointer-events-none"
                                />
                              )}

                              <button
                                type="button"
                                data-testid={`hotspot-pin-${idx + 1}`}
                                aria-label={`${spot.title}: ${spot.detail}`}
                                aria-expanded={isActiveZoom}
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setHoveredSpotId(null);
                                  setActiveHotspotId((curr) =>
                                    curr === spot.id ? null : spot.id
                                  );
                                }}
                                className={`relative w-6 h-6 rounded-full border shadow-sm flex items-center justify-center theme-transition cursor-pointer active:scale-95 ${
                                  isActiveZoom
                                    ? 'bg-[var(--accent)] text-[var(--accent-ink)] border-[var(--accent)] shadow-md'
                                    : isPreviewing
                                      ? 'bg-white text-[var(--accent)] border-[var(--accent)] ring-2 ring-[var(--accent-soft)] hover:scale-110'
                                      : 'bg-white/90 text-[#141414] border-black/15 hover:scale-110'
                                }`}
                              >
                                <Plus
                                  className={`w-3 h-3 transition-transform duration-200 ${
                                    isActiveZoom ? 'rotate-45' : ''
                                  }`}
                                  strokeWidth={2}
                                />
                              </button>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Floating Unscaled Detail Callout Card matching sneaker frame */}
              {displayedSpot && showHotspots && isSideView && (
                <div className="pointer-events-none absolute inset-0 z-30 flex items-center justify-center">
                  <div className="relative w-[88%] max-w-[540px] aspect-[1400/680]">
                    <div
                      style={{
                        left: `${calloutX}%`,
                        top: `${calloutY}%`,
                      }}
                      className="absolute -translate-x-1/2 -translate-y-1/2"
                    >
                      <div
                        className={`absolute bottom-full mb-5 ${
                          calloutX < 34
                            ? 'left-0'
                            : calloutX > 66
                              ? 'right-0'
                              : 'left-1/2 -translate-x-1/2'
                        }`}
                      >
                        <div
                          ref={calloutCardRef}
                          role="tooltip"
                          data-testid={`hotspot-callout-${displayedSpotIndex + 1}`}
                          onClick={(e) => e.stopPropagation()}
                          className="w-[215px] sm:w-[240px] rounded-xl bg-white/95 backdrop-blur-md border border-black/[0.08] shadow-[0_14px_30px_rgba(0,0,0,0.12)] px-3.5 py-2.5 text-left pointer-events-auto"
                        >
                          <span className="font-mono-tech text-[11px] uppercase tracking-[0.1em] text-black/55 tabular-nums block">
                            SPEC 0{displayedSpotIndex + 1}
                          </span>
                          <h3 className="font-display font-semibold text-[13px] text-[#141414] leading-snug mt-0.5">
                            {displayedSpot.title}
                          </h3>
                          <p className="font-sans text-[12px] leading-snug text-black/65 text-pretty mt-1">
                            {displayedSpot.detail}
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Bottom Floating Controls Over Full-Bleed Image */}
              <div
                data-testid="gallery-bottom-controls"
                className="absolute bottom-4 left-4 right-4 z-30 flex justify-between items-center gap-3 pointer-events-none"
              >
                {activeHotspotId && isSideView ? (
                  <button
                    type="button"
                    data-testid="reset-zoom-btn"
                    onClick={(e) => {
                      e.stopPropagation();
                      setActiveHotspotId(null);
                    }}
                    className="inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 bg-white/80 hover:bg-white backdrop-blur-md border border-black/[0.08] shadow-[0_4px_20px_-4px_rgba(0,0,0,0.08)] text-[#141414] font-sans text-[12px] font-medium pointer-events-auto transition-all duration-150 cursor-pointer active:scale-[0.985] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
                  >
                    <RotateCcw className="w-3 h-3" strokeWidth={1.8} />
                    <span>Reset Zoom</span>
                  </button>
                ) : (
                  <div
                    data-testid="angle-studio-badge"
                    className="max-w-[calc(100%-5rem)] truncate rounded-full px-3.5 py-1.5 bg-white/70 backdrop-blur-md border border-black/[0.08] shadow-[0_4px_20px_-4px_rgba(0,0,0,0.08)] text-[#141414] text-[11px] font-mono-tech font-medium uppercase tracking-[0.06em] tabular-nums pointer-events-auto"
                  >
                    <span className="sm:hidden">
                      0{activeViewIndex + 1} / 0{sneaker.views.length} ·{' '}
                      {activeView.shortLabel}
                    </span>
                    <span className="hidden sm:inline">
                      0{activeViewIndex + 1} / 0{sneaker.views.length} ·{' '}
                      {activeView.label}
                    </span>
                  </div>
                )}

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    data-testid="angle-prev-btn"
                    aria-label="Previous camera angle"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleSelectView(activeViewIndex - 1);
                    }}
                    className="bg-white/75 hover:bg-white backdrop-blur-md text-[#141414] w-8 h-8 rounded-full border border-black/[0.08] shadow-[0_4px_20px_-4px_rgba(0,0,0,0.08)] flex items-center justify-center pointer-events-auto transition-all duration-150 cursor-pointer active:scale-[0.985] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
                  >
                    <ChevronLeft className="w-4 h-4" strokeWidth={1.8} />
                  </button>

                  <button
                    type="button"
                    data-testid="angle-next-btn"
                    aria-label="Next camera angle"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleSelectView(activeViewIndex + 1);
                    }}
                    className="bg-white/75 hover:bg-white backdrop-blur-md text-[#141414] w-8 h-8 rounded-full border border-black/[0.08] shadow-[0_4px_20px_-4px_rgba(0,0,0,0.08)] flex items-center justify-center pointer-events-auto transition-all duration-150 cursor-pointer active:scale-[0.985] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
                  >
                    <ChevronRight className="w-4 h-4" strokeWidth={1.8} />
                  </button>
                </div>
              </div>

              {/* Translucent Square Hover Zoom Lens Box (Desktop Only, Clamped Within Bounds) */}
              <div
                aria-hidden="true"
                data-testid="hover-zoom-lens"
                style={{
                  left: `${loupeCoords.cx}px`,
                  top: `${loupeCoords.cy}px`,
                  transform: 'translate(-50%, -50%)',
                }}
                className={`hidden lg:block absolute w-36 h-36 bg-white/35 border border-black/15 backdrop-blur-[1px] pointer-events-none z-[25] shadow-xs transition-[opacity,visibility] duration-150 ease-out ${
                  showZoomOverlay ? 'opacity-100 visible' : 'opacity-0 invisible'
                }`}
              />
            </div>
          </div>

          <BagDropAnimation
            image={activeColorway.image ?? sneaker.image}
            fallbackImage={sneaker.fallbackSvg}
            filter={activeColorway.filter}
            isActive={isAnimatingAdd}
            onCatch={handleCatch}
            onComplete={handleDropComplete}
          />
        </div>

        {/* Right Naturally-Scrolling Product Info Column (lg:col-span-5 relative) */}
        <aside
          ref={panelRef}
          data-testid="detail-info-column"
          className="lg:col-span-5 relative lg:z-20 w-full"
        >
          <div className="space-y-6">
          {/* Product Header */}
          <div
            className={`space-y-1.5 transition-opacity duration-200 ${
              isColorwayTransitioning ? 'opacity-80' : 'opacity-100'
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <span
                data-testid="detail-eyebrow"
                className="font-sans text-[11px] font-semibold uppercase tracking-[0.12em] text-[var(--accent)] theme-transition"
              >
                Just In · Edition <span className="font-mono-tech tabular-nums">{sneaker.id}</span>
              </span>
              <div className="flex items-center gap-2 shrink-0">
                <span
                  data-testid="detail-panel-sku"
                  className="font-mono-tech text-[11px] uppercase tracking-[0.08em] text-black/55 tabular-nums"
                >
                  {activeSku}
                </span>
                <span
                  data-testid="detail-color-dot"
                  className="w-3 h-3 rounded-full border border-black/15 transition-colors duration-300"
                  style={{ backgroundColor: activeColorway.hex }}
                  aria-hidden="true"
                />
              </div>
            </div>

            <h1 className="font-display text-3xl md:text-4xl font-bold tracking-[-0.03em] leading-[1.08] text-[#141414] text-balance">
              {sneaker.name}
            </h1>

            <p
              data-testid="detail-category-subtitle"
              className="font-sans text-[14px] font-medium text-black/60"
            >
              {CATEGORY_SUBTITLES[sneaker.category]}
            </p>

            <div className="pt-2.5">
              <div
                data-testid="detail-inr-price"
                className="font-display text-[24px] font-semibold tracking-[-0.02em] tabular-nums text-[#141414]"
              >
                MRP {formatINR(sneaker.price)}
              </div>
              <p
                data-testid="detail-tax-caption"
                className="font-sans text-[12px] text-black/55 mt-0.5 leading-snug"
              >
                Inclusive of all taxes
              </p>
            </div>
          </div>

          {/* Colorway Thumbnail Swatches (w-16 h-16 rounded-md bg-[var(--bg-surface)]) */}
          <div>
            <div className="flex items-center justify-between mb-2.5">
              <span
                data-testid="detail-colorway-subtitle"
                className="font-sans text-[12px] font-medium text-[#141414]"
              >
                Colour · <span className="text-black/65">{activeColorway.name}</span>
              </span>
              <span className="font-mono-tech text-[11px] text-black/55 tabular-nums">
                {sneaker.colorways.length} Editions
              </span>
            </div>

            <div
              aria-label={`Select colorway for ${sneaker.name}`}
              data-testid="colorway-strip"
              className="flex flex-wrap gap-2.5"
            >
              {sneaker.colorways.map((cw, idx) => {
                const isCurrent = idx === activeColorwayIndex;
                const cwSrc = cw.image ?? sneaker.image;
                return (
                  <button
                    key={cw.id}
                    type="button"
                    onClick={() => handleSelectColorway(idx)}
                    data-testid={`detail-colorway-${cw.id}`}
                    aria-label={`${sneaker.name} — ${cw.name} colorway`}
                    aria-current={isCurrent ? 'true' : undefined}
                    title={cw.name}
                    className={`group relative w-16 h-16 rounded-md bg-[var(--bg-surface)] p-1.5 flex items-center justify-center overflow-hidden theme-transition transition-all duration-150 active:scale-[0.985] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] cursor-pointer shrink-0 ${
                      isCurrent
                        ? 'border-[1.5px] border-[var(--accent)] ring-2 ring-[var(--accent-soft)] shadow-xs opacity-100'
                        : 'border border-black/[0.06] hover:border-black/25 opacity-85 hover:opacity-100'
                    }`}
                  >
                    <img
                      src={cwSrc}
                      alt={`${sneaker.name} in ${cw.name}`}
                      style={{ filter: cw.filter }}
                      onLoad={(e) => handleProbeOpaqueBg(e.currentTarget, cwSrc)}
                      onError={(e) => {
                        e.currentTarget.src = sneaker.fallbackSvg;
                      }}
                      className={`max-h-full max-w-full object-contain transition-transform duration-200 group-hover:scale-105 ${
                        opaqueBgMap[cwSrc] ? 'mix-blend-multiply' : ''
                      }`}
                    />
                    <span
                      className="absolute bottom-1 right-1 w-2 h-2 rounded-full border border-black/20"
                      style={{ backgroundColor: cw.hex }}
                      aria-hidden="true"
                    />
                  </button>
                );
              })}
            </div>
          </div>

          {/* Interactive 2-Column Size Selector with Live UK | US | EU Switcher + Size Guide */}
          <div>
            <div className="flex flex-wrap items-center justify-between mb-2.5 gap-x-3 gap-y-2">
              <div className="flex items-center gap-1.5 shrink-0">
                <span className="font-sans text-[12px] font-semibold uppercase tracking-[0.06em] text-[#141414] whitespace-nowrap">
                  Select Size
                </span>
                <span
                  data-testid="selected-size-readout"
                  className="font-sans text-[12.5px] font-medium tabular-nums text-black/70 whitespace-nowrap"
                >
                  · {selectedSize}
                </span>
              </div>

              <div className="flex items-center gap-2.5 shrink-0">
                {/* Compact Segmented Toggle: UK | US | EU */}
                <div
                  role="group"
                  aria-label="Size unit selector"
                  data-testid="size-unit-toggle"
                  className="inline-flex items-center rounded-full bg-[var(--bg-surface)] theme-transition border border-black/[0.08] p-0.5"
                >
                  {SIZE_UNITS.map((unit) => {
                    const isActiveUnit = sizeUnit === unit;
                    return (
                      <button
                        key={unit}
                        type="button"
                        onClick={() => setSizeUnit(unit)}
                        aria-pressed={isActiveUnit}
                        data-testid={`unit-btn-${unit.toLowerCase()}`}
                        className={`px-2.5 py-0.5 rounded-full font-sans text-[11px] font-medium tracking-[0.04em] theme-transition transition-all duration-150 active:scale-[0.985] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] cursor-pointer ${
                          isActiveUnit
                            ? 'bg-[var(--accent)] text-[var(--accent-ink)] shadow-xs'
                            : 'text-black/55 hover:text-[#141414]'
                        }`}
                      >
                        {unit}
                      </button>
                    );
                  })}
                </div>

                <button
                  type="button"
                  onClick={() => setIsSizeGuideOpen(true)}
                  data-testid="size-guide-btn"
                  className="inline-flex items-center gap-1 font-sans text-[12px] font-medium text-[var(--accent)] hover:opacity-80 theme-transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] rounded cursor-pointer"
                >
                  <Ruler className="w-3.5 h-3.5" strokeWidth={1.7} />
                  <span className="underline underline-offset-4">Size Guide</span>
                </button>
              </div>
            </div>

            <div
              data-testid="size-grid-2col"
              className="grid grid-cols-2 gap-2"
              role="radiogroup"
              aria-label={`${sizeUnit} Shoe Size`}
            >
              {displayedSizes.map((sizeLabel, idx) => {
                const isSelected = sizeLabel === selectedSize;
                const slug = sizeLabel.toLowerCase().replace(/\s+/g, '-');
                return (
                  <button
                    key={idx}
                    type="button"
                    role="radio"
                    aria-checked={isSelected}
                    data-testid={`size-option-${slug}`}
                    onClick={() => setSelectedSize(sizeLabel)}
                    className={`py-3 rounded-lg font-sans text-[13.5px] font-medium tabular-nums border theme-transition transition-all duration-150 cursor-pointer active:scale-[0.985] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] ${
                      isSelected
                        ? 'bg-[var(--accent)] text-[var(--accent-ink)] border-[var(--accent)] shadow-xs'
                        : 'bg-white/80 text-[#141414] border-black/[0.08] hover:border-[var(--accent)] hover:bg-[var(--accent-soft)]'
                    }`}
                  >
                    {sizeLabel}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Dual CTAs: Full-Width Add to Bag + Full-Width Outlined Favourite */}
          <div className="space-y-2.5">
            <button
              type="button"
              disabled={isAnimatingAdd}
              onClick={handleAddToBag}
              data-testid="detail-add-to-bag-btn"
              className="w-full rounded-full py-4 px-6 font-sans text-[14.5px] font-semibold tracking-[-0.01em] bg-[#141414] hover:bg-[var(--accent)] hover:text-[var(--accent-ink)] text-white shadow-[0_12px_28px_rgba(17,17,17,0.16)] inline-flex items-center justify-center gap-2 theme-transition transition-all duration-150 cursor-pointer active:scale-[0.985] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] disabled:cursor-wait"
            >
              {addedFeedback ? (
                <>
                  <span>Added</span>
                  <Check className="w-4 h-4" strokeWidth={2.3} />
                </>
              ) : (
                <span>Add to Bag</span>
              )}
            </button>

            <button
              type="button"
              onClick={() => toggleWishlist(activeSku)}
              aria-pressed={isWishlisted}
              data-testid="detail-favourite-btn"
              className="w-full rounded-full py-3.5 px-6 font-sans text-[14.5px] font-medium tracking-[-0.01em] bg-white/85 border border-black/[0.08] shadow-[0_4px_20px_-4px_rgba(0,0,0,0.06)] hover:border-[var(--accent)] hover:bg-[var(--accent-soft)] text-[#141414] inline-flex items-center justify-center gap-2 theme-transition transition-all duration-150 cursor-pointer active:scale-[0.985] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
            >
              <span>{isWishlisted ? 'Favourited' : 'Favourite'}</span>
              <Heart
                className={`w-4 h-4 transition-colors ${
                  isWishlisted
                    ? 'fill-[#ef4444] text-[#ef4444]'
                    : 'text-[#141414]'
                }`}
                strokeWidth={1.8}
              />
            </button>
          </div>

          {/* Editorial Description + 2 Nike-Style Bullet Highlights */}
          <div
            className={`pt-2 border-t border-black/[0.08] space-y-3.5 transition-opacity duration-200 ${
              isColorwayTransitioning ? 'opacity-80' : 'opacity-100'
            }`}
          >
            <p className="font-sans text-[14px] leading-[1.6] text-black/65 max-w-[44ch] text-pretty">
              {sneaker.description}
            </p>

            <ul
              data-testid="detail-bullets"
              className="space-y-1.5 font-sans text-[13px] leading-snug text-[#141414]"
            >
              <li>• Colour Shown: {activeColorway.subtitle}</li>
              <li>
                • Style:{' '}
                <span className="font-mono-tech text-[12px] tabular-nums text-black/75">
                  {activeSku}
                </span>
              </li>
            </ul>
          </div>

          {/* Pincode Delivery Checker */}
          <div
            data-testid="pincode-checker-box"
            className="rounded-xl border border-black/[0.08] bg-[var(--bg-surface)] theme-transition p-4 space-y-3"
          >
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Truck className="w-4 h-4 text-[#141414]" strokeWidth={1.7} />
                <span className="font-sans text-[12px] font-semibold text-[#141414]">
                  Delivery &amp; Returns
                </span>
              </div>
              <span className="font-sans text-[11px] font-medium text-black/55">
                India Studio Dispatch
              </span>
            </div>

            <form
              onSubmit={handleCheckPincode}
              className="flex items-center gap-2"
            >
              <input
                type="text"
                inputMode="numeric"
                maxLength={6}
                value={pincodeInput}
                onChange={(e) => {
                  const digitsOnly = e.target.value.replace(/[^\d\s]/g, '');
                  setPincodeInput(digitsOnly);
                  if (pincodeResult) setPincodeResult(null);
                }}
                placeholder="Enter Pincode"
                aria-label="Enter 6-digit Indian pincode"
                data-testid="pincode-input"
                className="flex-1 min-w-0 rounded-lg bg-white/90 border border-black/[0.08] focus:border-[var(--accent)] focus:outline-none px-3 py-2 font-sans text-[13px] tabular-nums text-[#141414] placeholder:text-black/40 theme-transition"
              />
              <button
                type="submit"
                data-testid="pincode-check-btn"
                className="shrink-0 rounded-lg bg-[#141414] hover:bg-[var(--accent)] hover:text-[var(--accent-ink)] text-white px-4 py-2 font-sans text-[12px] font-semibold theme-transition transition-all duration-150 active:scale-[0.985] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] cursor-pointer"
              >
                Check
              </button>
            </form>

            {pincodeResult && (
              <div
                data-testid="pincode-result"
                className={`font-sans text-[12.5px] leading-snug ${
                  pincodeResult.valid ? 'text-[#141414]' : 'text-[#b91c1c]'
                }`}
              >
                {pincodeResult.valid ? (
                  <div className="space-y-1">
                    <p className="font-medium flex items-center gap-1.5">
                      <Check
                        className="w-3.5 h-3.5 text-[#15803d] shrink-0"
                        strokeWidth={2.4}
                      />
                      <span>
                        {pincodeResult.message} (
                        <span className="font-mono-tech text-[11.5px] tabular-nums">
                          {pincodeResult.pincode}
                        </span>
                        )
                      </span>
                    </p>
                    <p className="text-[12px] text-black/60 pl-5">
                      14-day return and size exchange
                    </p>
                  </div>
                ) : (
                  <p className="text-[12px]">{pincodeResult.message}</p>
                )}
              </div>
            )}
          </div>

          {/* Collapsible Accordions: Specs & Care + Return & Exchange Policy */}
          <div className="divide-y divide-black/[0.08] border-t border-b border-black/[0.08]">
            <div>
              <button
                type="button"
                onClick={() => setIsSpecsOpen((prev) => !prev)}
                aria-expanded={isSpecsOpen}
                data-testid="specs-accordion-btn"
                className="w-full flex items-center justify-between py-3.5 font-sans text-[13px] font-semibold text-[#141414] hover:opacity-75 transition-opacity focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] rounded cursor-pointer"
              >
                <span>Specs &amp; Care</span>
                <ChevronDown
                  className={`w-4 h-4 transition-transform duration-300 ${
                    isSpecsOpen ? 'rotate-180' : ''
                  }`}
                  strokeWidth={1.8}
                />
              </button>

              <div
                data-testid="specs-grid-panel"
                className={`grid transition-all duration-300 ease-out ${
                  isSpecsOpen
                    ? 'visible grid-rows-[1fr] opacity-100 pb-4'
                    : 'invisible grid-rows-[0fr] opacity-0'
                }`}
              >
                <div className="overflow-hidden">
                  <div className="grid grid-cols-2 rounded-lg overflow-hidden border border-black/[0.08] bg-[var(--bg-surface)] theme-transition">
                    <div className="p-3 border-r border-b border-black/[0.08]">
                      <span className="block font-mono-tech text-[11px] uppercase tracking-[0.08em] text-black/55">
                        WEIGHT
                      </span>
                      <span className="block font-sans text-[13px] font-medium tabular-nums text-[#141414] mt-1">
                        {sneaker.specs.weight}
                      </span>
                    </div>
                    <div className="p-3 border-b border-black/[0.08]">
                      <span className="block font-mono-tech text-[11px] uppercase tracking-[0.08em] text-black/55">
                        HEEL DROP
                      </span>
                      <span className="block font-sans text-[13px] font-medium tabular-nums text-[#141414] mt-1">
                        {sneaker.specs.drop}
                      </span>
                    </div>
                    <div className="p-3 border-r border-black/[0.08]">
                      <span className="block font-mono-tech text-[11px] uppercase tracking-[0.08em] text-black/55">
                        MIDSOLE
                      </span>
                      <span className="block font-sans text-[13px] font-medium text-[#141414] mt-1">
                        {sneaker.specs.sole}
                      </span>
                    </div>
                    <div className="p-3">
                      <span className="block font-mono-tech text-[11px] uppercase tracking-[0.08em] text-black/55">
                        CARE
                      </span>
                      <span className="block font-sans text-[13px] font-medium text-[#141414] mt-1">
                        {sneaker.specs.care}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div>
              <button
                type="button"
                onClick={() => setIsReturnsOpen((prev) => !prev)}
                aria-expanded={isReturnsOpen}
                data-testid="returns-accordion-btn"
                className="w-full flex items-center justify-between py-3.5 font-sans text-[13px] font-semibold text-[#141414] hover:opacity-75 transition-opacity focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] rounded cursor-pointer"
              >
                <span>Return &amp; Exchange Policy</span>
                <ChevronDown
                  className={`w-4 h-4 transition-transform duration-300 ${
                    isReturnsOpen ? 'rotate-180' : ''
                  }`}
                  strokeWidth={1.8}
                />
              </button>

              <div
                data-testid="returns-policy-panel"
                className={`grid transition-all duration-300 ease-out ${
                  isReturnsOpen
                    ? 'visible grid-rows-[1fr] opacity-100 pb-4'
                    : 'invisible grid-rows-[0fr] opacity-0'
                }`}
              >
                <div className="overflow-hidden">
                  <div className="rounded-lg bg-[var(--bg-surface)] theme-transition border border-black/[0.06] p-3.5 space-y-2 font-sans text-[13px] leading-relaxed text-black/70 text-pretty">
                    <p>
                      Enjoy complimentary 14-day return and size exchange on all
                      unworn studio pairs returned in their original शू box
                      with shoebox certificate intact.
                    </p>
                    <p className="text-[12px] text-black/55">
                      Doorstep reverse pickup scheduled within 24 hours across
                      serviceable Indian pincodes.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
          </div>

          {/* Full-Coverage Right-Column 2.5× Magnified Zoom Overlay */}
          <div
            aria-hidden="true"
            data-testid="hover-zoom-overlay"
            className={`hidden lg:block absolute -inset-2 z-50 bg-[var(--bg-canvas)] pointer-events-none transition-[opacity,visibility] duration-150 ease-out ${
              showZoomOverlay ? 'opacity-100 visible' : 'opacity-0 invisible'
            }`}
          >
            <div
              data-testid="hover-zoom-flyout"
              className="sticky top-24 w-full h-[calc(100vh-7.5rem)] bg-[var(--bg-surface)] theme-transition rounded-xl border border-black/[0.08] shadow-[0_20px_50px_-12px_rgba(0,0,0,0.18)] overflow-hidden"
            >
              <div
                data-testid="hover-zoom-flyout-content"
                style={{
                  transformOrigin: `${loupeCoords.xPercent}% ${loupeCoords.yPercent}%`,
                  transform: 'scale(2.5)',
                }}
                className="w-full h-full flex items-center justify-center will-change-transform"
              >
                <div
                  className={
                    isFullBleedShot
                      ? 'w-full h-full flex items-center justify-center'
                      : 'w-[88%] aspect-[1400/680] flex items-center justify-center'
                  }
                >
                  <img
                    src={activeStageSrc}
                    alt=""
                    draggable={false}
                    style={{
                      filter: activeColorway.filter,
                      transform: hasRealAngleAsset
                        ? undefined
                        : FALLBACK_HERO_TRANSFORMS[activeView.id],
                    }}
                    onError={(e) => {
                      e.currentTarget.src = sneaker.fallbackSvg;
                    }}
                    className={`w-full h-full pointer-events-none ${
                      isFullBleedShot ? 'object-cover' : 'object-contain'
                    } ${
                      !isFullBleedShot && opaqueBgMap[activeStageSrc]
                        ? 'mix-blend-multiply'
                        : ''
                    }`}
                  />
                </div>
              </div>

              <div
                data-testid="loupe-badge"
                className="pointer-events-none absolute bottom-3.5 left-3.5 rounded-full bg-white/75 backdrop-blur-md border border-black/[0.08] px-3.5 py-1.5 font-mono-tech text-[11px] font-medium uppercase tracking-[0.06em] text-[#141414] shadow-[0_4px_20px_-4px_rgba(0,0,0,0.08)]"
              >
                2.5× STUDIO LOUPE · {activeView.shortLabel}
              </div>
            </div>
          </div>
        </aside>
      </div>

      {/* Phase 4: "More From शू" Related Sneakers Shelf */}
      <section
        aria-label="More From शू"
        data-testid="more-from-shoelada"
        className="max-w-[1280px] mx-auto px-6 mt-16 border-t border-black/[0.08] pt-10 pb-16"
      >
        <div className="flex items-end justify-between gap-4 mb-7">
          <div>
            <span className="block font-sans text-[12px] font-medium text-black/55 tabular-nums mb-1">
              Studio Archive · {relatedSneakers.length} Silhouettes
            </span>
            <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-[-0.03em] text-[#141414] text-balance">
              More From शू
            </h2>
          </div>

          <span className="hidden sm:inline-block font-sans text-[12px] font-medium text-black/55">
            Select to inspect
          </span>
        </div>

        <div
          data-testid="related-sneakers-grid"
          className="flex gap-4 overflow-x-auto snap-x snap-mandatory pb-3 md:grid md:grid-cols-3 md:gap-6 md:overflow-visible md:pb-0"
        >
          {relatedSneakers.map(({ sneaker: item, index: targetIndex }) => {
            const defaultSku = getSneakerSku(
              item,
              item.colorways[0]?.skuSuffix
            );
            const isItemWishlisted = wishlist.includes(defaultSku);

            return (
              <article
                key={item.id}
                data-testid={`related-card-${item.id}`}
                className="group min-w-[240px] sm:min-w-[260px] md:min-w-0 snap-start flex flex-col"
              >
                <div className="relative aspect-[4/3] w-full rounded-xl bg-[var(--bg-surface)] overflow-hidden theme-transition group-hover:bg-[var(--accent-soft)]">
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleSelectRelated(targetIndex);
                    }}
                    aria-label={`View ${item.name} product details`}
                    data-testid={`related-select-${item.id}`}
                    className="w-full h-full p-6 flex items-center justify-center cursor-pointer text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
                  >
                    <img
                      src={item.image}
                      alt={item.name}
                      draggable={false}
                      onLoad={(e) => handleProbeOpaqueBg(e.currentTarget, item.image)}
                      onError={(e) => {
                        e.currentTarget.src = item.fallbackSvg;
                      }}
                      className={`max-h-full max-w-full object-contain transition-transform duration-300 ease-out group-hover:scale-105 ${
                        opaqueBgMap[item.image] ? 'mix-blend-multiply' : ''
                      }`}
                    />
                  </button>

                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute top-3.5 left-3.5 font-mono-tech text-[11px] uppercase tracking-[0.08em] text-black/50 tabular-nums"
                  >
                    {item.id}
                  </span>

                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      toggleWishlist(defaultSku);
                    }}
                    aria-pressed={isItemWishlisted}
                    aria-label={
                      isItemWishlisted
                        ? `Remove ${item.name} from wishlist`
                        : `Save ${item.name} to wishlist`
                    }
                    data-testid={`related-heart-${item.id}`}
                    className="absolute top-3 right-3 z-10 w-8 h-8 rounded-full bg-white/95 hover:bg-white border border-black/[0.08] shadow-[0_4px_20px_-4px_rgba(0,0,0,0.08)] flex items-center justify-center transition-all duration-150 cursor-pointer active:scale-[0.985] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
                  >
                    <Heart
                      className={`w-4 h-4 transition-colors ${
                        isItemWishlisted
                          ? 'fill-[#ef4444] text-[#ef4444]'
                          : 'text-[#141414]'
                      }`}
                      strokeWidth={1.8}
                    />
                  </button>
                </div>

                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleSelectRelated(targetIndex);
                  }}
                  className="mt-3 text-left space-y-0.5 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] rounded"
                >
                  <div className="flex items-baseline justify-between gap-2">
                    <h3 className="font-display text-[16px] font-semibold tracking-[-0.02em] text-[#141414] group-hover:underline underline-offset-4">
                      {item.name}
                    </h3>
                    <span className="font-display text-[15px] font-semibold tabular-nums text-[#141414] shrink-0">
                      {formatINR(item.price)}
                    </span>
                  </div>
                  <p className="font-sans text-[13px] text-black/60">
                    {CATEGORY_SUBTITLES[item.category]}
                  </p>
                </button>
              </article>
            );
          })}
        </div>
      </section>

      <SizeGuideModal
        isOpen={isSizeGuideOpen}
        sneakerName={sneaker.name}
        sizeUnit={sizeUnit}
        selectedSize={selectedSize}
        onSelectSize={(nextSize) => setSelectedSize(nextSize)}
        onClose={() => setIsSizeGuideOpen(false)}
      />
    </section>
  );
}
