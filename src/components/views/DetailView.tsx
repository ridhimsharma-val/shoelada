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
  X,
} from 'lucide-react';
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  formatINR,
  getSizeIndex,
  getSneakerSku,
  SIZE_TABLE,
  SNEAKERS,
  type SizeUnit,
  type SneakerCategory,
  type SneakerAngleId,
} from '../../data/sneakers';
import { useStore } from '../../store/useStore';
import { BagDropAnimation } from '../ui/BagDropAnimation';

const SIZE_UNITS: SizeUnit[] = ['UK', 'US', 'EU'];

const CATEGORY_SUBTITLES: Record<SneakerCategory, string> = {
  RUNNERS: "Men's / Unisex Running Shoes",
  'LOW-TOPS': "Men's / Unisex Low-Top Shoes",
  CLASSICS: "Men's / Unisex Court Classics",
};

const SIZE_GUIDE_ROWS = [
  { uk: 'UK 6', us: 'US 7', eu: 'EU 40', cm: '25.0 cm' },
  { uk: 'UK 7', us: 'US 8', eu: 'EU 41', cm: '25.8 cm' },
  { uk: 'UK 8', us: 'US 9', eu: 'EU 42', cm: '26.7 cm' },
  { uk: 'UK 9', us: 'US 10', eu: 'EU 43', cm: '27.5 cm' },
  { uk: 'UK 10', us: 'US 11', eu: 'EU 44', cm: '28.3 cm' },
  { uk: 'UK 11', us: 'US 12', eu: 'EU 45', cm: '29.2 cm' },
];

const INDIAN_PINCODE_RE = /^[1-9]\d{5}$/;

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
  side: undefined,
  threeQuarter: 'perspective(900px) rotateY(-18deg) scale(1.16) translateX(-4%)',
  top: 'scale(1.42) rotate(-14deg) translateY(9%)',
  heel: 'scale(1.56) translateX(22%) translateY(-4%)',
  sole: 'scale(1.52) rotate(5deg) translateY(-14%)',
};

const FALLBACK_THUMB_TRANSFORMS: Record<SneakerAngleId, string | undefined> = {
  side: undefined,
  threeQuarter: 'perspective(260px) rotateY(-18deg) scale(1.24) translateX(-4%)',
  top: 'scale(1.48) rotate(-15deg) translateY(8%)',
  heel: 'scale(1.62) translateX(22%)',
  sole: 'scale(1.58) rotate(5deg) translateY(-15%)',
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
  const feedbackTimerRef = useRef<number | null>(null);
  const copyTimerRef = useRef<number | null>(null);
  const swatchTimerRef = useRef<number | null>(null);

  const sneaker = SNEAKERS[activeIndex];
  const activeColorway =
    sneaker.colorways[activeColorwayIndex] ?? sneaker.colorways[0];
  const activeSku = getSneakerSku(sneaker, activeColorway.skuSuffix);
  const activeView = sneaker.views[activeViewIndex] ?? sneaker.views[0];
  const isSideView = activeView.id === 'side';
  const hasRealAngleAsset = Boolean(verifiedAngles[activeView.image]);
  const isFallbackMacro = !hasRealAngleAsset && !isSideView;
  const activeStageSrc = hasRealAngleAsset
    ? activeView.image
    : activeColorway.image ?? sneaker.image;

  const displayedSizes = SIZE_TABLE[sizeUnit];
  const selectedSizeIdx = getSizeIndex(selectedSize);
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

  useEffect(() => {
    if (!isSizeGuideOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsSizeGuideOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isSizeGuideOpen]);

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
    if (sneaker.views[normalized]?.id !== 'side') {
      setHoveredSpotId(null);
      setActiveHotspotId(null);
    }
    setActiveViewIndex(normalized);
  };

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
      className="h-full w-full overflow-y-auto bg-white"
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
                className="inline-flex items-center gap-1.5 rounded-full bg-[#f5f5f5] hover:bg-[#ebebeb] border border-black/[0.06] px-3 py-1.5 text-[12px] font-medium text-[#111111] transition-all cursor-pointer active:scale-95 whitespace-nowrap shrink-0"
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
                className="inline-flex items-center gap-1.5 rounded-full bg-[#f5f5f5] hover:bg-[#ebebeb] border border-black/[0.06] p-1.5 sm:px-3 sm:py-1.5 text-[12px] font-medium text-[#111111] transition-all cursor-pointer active:scale-95 whitespace-nowrap shrink-0"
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
                className={`inline-flex items-center gap-1.5 rounded-full border transition-all cursor-pointer active:scale-95 whitespace-nowrap shrink-0 ${
                  linkCopied
                    ? 'bg-[#111111] text-white border-[#111111] px-2.5 py-1.5 text-[10.5px] font-mono shadow-xs'
                    : 'bg-[#f5f5f5] hover:bg-[#ebebeb] text-[#111111] border-black/[0.06] p-1.5 sm:px-2.5 sm:py-1.5'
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
              className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1.5 font-mono text-[9.5px] uppercase tracking-[0.12em] transition-all cursor-pointer active:scale-95 whitespace-nowrap shrink-0 ${
                !isSideView
                  ? 'bg-[#f5f5f5]/70 text-[#888888] border-black/[0.05] hover:text-[#111111]'
                  : showHotspots
                    ? 'bg-white text-[#111111] border-black/20 shadow-xs'
                    : 'bg-[#f5f5f5] text-[#737373] border-black/[0.06] hover:text-[#111111]'
              }`}
            >
              <span
                aria-hidden="true"
                className={`w-1.5 h-1.5 rounded-full transition-colors ${
                  isSideView && showHotspots ? 'bg-[#111111]' : 'bg-[#a3a3a3]'
                }`}
              />
              <span>Hotspots</span>
            </button>
          </div>

          {/* Nike-Style Gallery Row: Left Vertical Thumbnail Rail + Square Main Studio Box + Desktop Flyout */}
          <div className="relative flex items-start gap-2.5 sm:gap-3.5 w-full">
            {/* Vertical Angle Thumbnail Rail (Hover-to-Switch & Click, 1.5px Active Border) */}
            <nav
              aria-label={`${sneaker.name} camera angles`}
              data-testid="angle-rail"
              onClick={(e) => e.stopPropagation()}
              className="w-14 sm:w-16 flex flex-col gap-2.5 shrink-0 z-20"
            >
              {sneaker.views.map((view, idx) => {
                const isActiveAngle = idx === activeViewIndex;
                const hasRealThumb = Boolean(verifiedAngles[view.image]);
                const thumbSrc = hasRealThumb
                  ? view.image
                  : activeColorway.image ?? sneaker.image;

                return (
                  <button
                    key={view.id}
                    type="button"
                    data-testid={`angle-thumb-${view.id}`}
                    aria-label={`${sneaker.name} — ${view.label}`}
                    aria-current={isActiveAngle ? 'true' : undefined}
                    onMouseEnter={() => handleSelectView(idx)}
                    onClick={() => handleSelectView(idx)}
                    className={`group relative w-full aspect-square rounded-lg bg-[#f5f5f5] flex flex-col items-center justify-between p-1.5 overflow-hidden transition-all cursor-pointer shrink-0 ${
                      isActiveAngle
                        ? 'border-[1.5px] border-[#111111] shadow-xs opacity-100'
                        : 'border border-transparent hover:border-black/25 opacity-80 hover:opacity-100'
                    }`}
                  >
                    <div className="w-full flex-1 min-h-0 flex items-center justify-center overflow-hidden">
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
                        onError={(e) => {
                          e.currentTarget.src = sneaker.fallbackSvg;
                        }}
                        className="w-full h-full object-contain pointer-events-none transition-transform duration-300 group-hover:scale-105"
                      />
                    </div>
                    <span className="font-mono text-[8px] leading-none tracking-[0.05em] uppercase text-[#555555] shrink-0">
                      {view.shortLabel}
                    </span>
                  </button>
                );
              })}
            </nav>

            {/* Main Studio Box: flex-1 aspect-square bg-[#f5f5f5] rounded-xl */}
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
              className={`flex-1 aspect-square bg-[#f5f5f5] rounded-xl relative overflow-hidden flex items-center justify-center ${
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
                  className="relative z-10 w-[88%] max-w-[540px] aspect-[1400/680] flex items-center justify-center no-select-drag"
                >
                  {/* Synchronized Focal Zoom Target (transformOrigin permanently locked to center) */}
                  <div
                    ref={zoomTargetRef}
                    data-testid="shoe-zoom-target"
                    style={{ transformOrigin: '50% 50%' }}
                    className="relative w-full h-full flex items-center justify-center"
                  >
                    {/* Studio Floor Shadow */}
                    <div
                      aria-hidden="true"
                      className={`absolute left-1/2 -translate-x-1/2 bottom-[6%] w-[78%] h-[22px] rounded-full bg-black/[0.2] blur-[16px] pointer-events-none transition-opacity duration-300 ${
                        activeView.id === 'top' || activeView.id === 'sole'
                          ? 'opacity-35'
                          : 'opacity-100'
                      }`}
                    />

                    {/* Crossfading Hero Angle Frame */}
                    <div
                      ref={heroImageRef}
                      data-testid="gallery-hero-frame"
                      className={`relative z-10 w-full h-full flex items-center justify-center transition-all duration-[180ms] ease-out ${
                        isColorwayTransitioning
                          ? 'opacity-30 scale-[0.985]'
                          : 'opacity-100 scale-100'
                      } ${isFallbackMacro ? 'overflow-hidden rounded-2xl' : ''}`}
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
                        onError={(e) => {
                          e.currentTarget.src = sneaker.fallbackSvg;
                        }}
                        className="w-full h-full object-contain no-select-drag transition-[filter] duration-500 ease-out pointer-events-none"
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
                                className={`relative w-6 h-6 rounded-full border shadow-sm flex items-center justify-center transition-all cursor-pointer active:scale-95 ${
                                  isActiveZoom
                                    ? 'bg-[#111111] text-white border-[#111111] shadow-md'
                                    : isPreviewing
                                      ? 'bg-white text-[#111111] border-black/30 ring-2 ring-[#111111]/15 hover:scale-110'
                                      : 'bg-white/90 text-[#111111] border-black/15 hover:scale-110'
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
                          className="w-[215px] sm:w-[240px] rounded-xl bg-white/95 backdrop-blur-sm border border-black/[0.09] shadow-[0_14px_30px_rgba(0,0,0,0.12)] px-3.5 py-2.5 text-left pointer-events-auto"
                        >
                          <span className="font-mono text-[9.5px] uppercase tracking-[0.14em] text-[#737373] block">
                            SPEC 0{displayedSpotIndex + 1}
                          </span>
                          <h3 className="font-display font-semibold text-[12.5px] text-[#111111] leading-snug mt-0.5">
                            {displayedSpot.title}
                          </h3>
                          <p className="text-[11px] leading-snug text-[#555555] mt-1">
                            {displayedSpot.detail}
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Bottom-Left Camera Angle Tag or Reset Zoom Pill */}
              {activeHotspotId && isSideView ? (
                <button
                  type="button"
                  data-testid="reset-zoom-btn"
                  onClick={(e) => {
                    e.stopPropagation();
                    setActiveHotspotId(null);
                  }}
                  className="absolute bottom-4 left-4 z-30 inline-flex items-center gap-1.5 rounded-full bg-white/95 backdrop-blur-xs border border-black/[0.12] hover:border-black/35 px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.14em] text-[#111111] shadow-xs transition-all cursor-pointer active:scale-95"
                >
                  <RotateCcw className="w-3 h-3" strokeWidth={1.8} />
                  <span>Reset Zoom</span>
                </button>
              ) : (
                <div
                  data-testid="angle-studio-badge"
                  className="pointer-events-none absolute bottom-4 left-4 z-30 max-w-[calc(100%-7.5rem)] truncate rounded-full bg-white/90 backdrop-blur-xs border border-black/[0.06] px-3 py-1.5 font-mono text-[9px] sm:text-[10px] uppercase tracking-[0.12em] text-[#555555] shadow-xs"
                >
                  <span className="sm:hidden">
                    0{activeViewIndex + 1} / 0{sneaker.views.length} ·{' '}
                    {activeView.shortLabel}
                    {isFallbackMacro ? ' · Macro' : ''}
                  </span>
                  <span className="hidden sm:inline">
                    0{activeViewIndex + 1} / 0{sneaker.views.length} ·{' '}
                    {activeView.studioTag}
                    {isFallbackMacro ? ' · Studio Macro' : ''}
                  </span>
                </div>
              )}

              {/* Bottom-Right Subtle Circular < and > Navigation Buttons */}
              <div className="absolute bottom-4 right-4 z-30 flex items-center gap-2">
                <button
                  type="button"
                  data-testid="angle-prev-btn"
                  aria-label="Previous camera angle"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleSelectView(activeViewIndex - 1);
                  }}
                  className="w-9 h-9 rounded-full bg-white/90 hover:bg-white border border-black/[0.08] hover:border-black/25 shadow-xs flex items-center justify-center text-[#111111] transition-all cursor-pointer active:scale-95"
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
                  className="w-9 h-9 rounded-full bg-white/90 hover:bg-white border border-black/[0.08] hover:border-black/25 shadow-xs flex items-center justify-center text-[#111111] transition-all cursor-pointer active:scale-95"
                >
                  <ChevronRight className="w-4 h-4" strokeWidth={1.8} />
                </button>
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
          <div className="space-y-1.5">
            <div className="flex items-center justify-between gap-2">
              <span
                data-testid="detail-eyebrow"
                className="font-mono text-[11px] font-medium uppercase tracking-[0.14em] text-[#9e472a]"
              >
                Just In · Edition {sneaker.id}
              </span>
              <div className="flex items-center gap-2 shrink-0">
                <span
                  data-testid="detail-panel-sku"
                  className="font-mono text-[10.5px] uppercase tracking-[0.14em] text-[#737373]"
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

            <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-[-0.03em] leading-[1.06] text-[#111111]">
              {sneaker.name}
            </h1>

            <p
              data-testid="detail-category-subtitle"
              className="text-[14px] font-medium text-[#525252]"
            >
              {CATEGORY_SUBTITLES[sneaker.category]}
            </p>

            <div className="pt-2.5">
              <div
                data-testid="detail-inr-price"
                className="font-mono text-[22px] font-semibold tracking-tight tabular-nums text-[#111111]"
              >
                MRP : {formatINR(sneaker.price)}
              </div>
              <p
                data-testid="detail-tax-caption"
                className="font-mono text-[11px] text-[#737373] mt-0.5 leading-relaxed"
              >
                Inclusive of all taxes
              </p>
            </div>
          </div>

          {/* Colorway Thumbnail Swatches (w-16 h-16 rounded-md bg-[#f5f5f5]) */}
          <div>
            <div className="flex items-center justify-between mb-2.5">
              <span
                data-testid="detail-colorway-subtitle"
                className="font-mono text-[10.5px] uppercase tracking-[0.14em] text-[#737373]"
              >
                Colour · {activeColorway.name}
              </span>
              <span className="font-mono text-[10.5px] text-[#737373]">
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
                return (
                  <button
                    key={cw.id}
                    type="button"
                    onClick={() => handleSelectColorway(idx)}
                    data-testid={`detail-colorway-${cw.id}`}
                    aria-label={`${sneaker.name} — ${cw.name} colorway`}
                    aria-current={isCurrent ? 'true' : undefined}
                    title={cw.name}
                    className={`group relative w-16 h-16 rounded-md bg-[#f5f5f5] p-1.5 flex items-center justify-center overflow-hidden transition-all cursor-pointer shrink-0 ${
                      isCurrent
                        ? 'border-[1.5px] border-[#111111] shadow-xs opacity-100'
                        : 'border border-transparent hover:border-black/25 opacity-85 hover:opacity-100'
                    }`}
                  >
                    <img
                      src={cw.image ?? sneaker.image}
                      alt={`${sneaker.name} in ${cw.name}`}
                      style={{ filter: cw.filter }}
                      onError={(e) => {
                        e.currentTarget.src = sneaker.fallbackSvg;
                      }}
                      className="max-h-full max-w-full object-contain transition-transform duration-200 group-hover:scale-105"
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
            <div className="flex items-center justify-between mb-2.5 gap-2">
              <div className="flex items-center gap-1.5 min-w-0">
                <span className="font-mono text-[10.5px] uppercase tracking-[0.14em] text-[#737373] truncate">
                  Select Size
                </span>
                <span
                  data-testid="selected-size-readout"
                  className="font-mono text-[11px] font-medium text-[#111111] shrink-0"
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
                  className="inline-flex items-center rounded-full bg-[#f5f5f5] border border-black/[0.06] p-0.5"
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
                        className={`px-2 py-0.5 rounded-full font-mono text-[10px] tracking-[0.08em] transition-all cursor-pointer ${
                          isActiveUnit
                            ? 'bg-[#111111] text-white font-medium shadow-xs'
                            : 'text-[#737373] hover:text-[#111111]'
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
                  className="inline-flex items-center gap-1 font-mono text-[10.5px] text-[#525252] hover:text-[#111111] transition-colors cursor-pointer"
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
                const isSelected = idx === selectedSizeIdx;
                const slug = sizeLabel.toLowerCase().replace(/\s+/g, '-');
                return (
                  <button
                    key={idx}
                    type="button"
                    role="radio"
                    aria-checked={isSelected}
                    data-testid={`size-option-${slug}`}
                    onClick={() => setSelectedSize(sizeLabel)}
                    className={`py-3 rounded-lg font-mono text-[13px] font-medium border transition-all cursor-pointer active:scale-[0.98] ${
                      isSelected
                        ? 'bg-[#111111] text-white border-[#111111] shadow-xs'
                        : 'bg-white text-[#111111] border-black/15 hover:border-[#111111]'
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
              className="w-full rounded-full py-4 px-6 text-[14px] font-medium tracking-[-0.01em] bg-[#111111] hover:bg-[#242424] text-white shadow-[0_12px_28px_rgba(17,17,17,0.18)] inline-flex items-center justify-center gap-2 transition-all cursor-pointer active:scale-[0.98] disabled:cursor-wait"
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
              className="w-full rounded-full py-3.5 px-6 text-[14px] font-medium tracking-[-0.01em] bg-white border border-black/20 hover:border-[#111111] text-[#111111] inline-flex items-center justify-center gap-2 transition-all cursor-pointer active:scale-[0.98]"
            >
              <span>{isWishlisted ? 'Favourited' : 'Favourite'}</span>
              <Heart
                className={`w-4 h-4 transition-colors ${
                  isWishlisted
                    ? 'fill-[#ef4444] text-[#ef4444]'
                    : 'text-[#111111]'
                }`}
                strokeWidth={1.8}
              />
            </button>
          </div>

          {/* Editorial Description + 2 Nike-Style Bullet Highlights */}
          <div className="pt-2 border-t border-black/[0.08] space-y-3.5">
            <p className="text-[14px] leading-[1.65] text-[#333333]">
              {sneaker.description}
            </p>

            <ul
              data-testid="detail-bullets"
              className="space-y-1.5 text-[13px] text-[#111111]"
            >
              <li>• Colour Shown: {activeColorway.subtitle}</li>
              <li>• Style: {activeSku}</li>
            </ul>
          </div>

          {/* Pincode Delivery Checker */}
          <div
            data-testid="pincode-checker-box"
            className="rounded-xl border border-black/[0.1] bg-[#fafafa] p-4 space-y-3"
          >
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Truck className="w-4 h-4 text-[#111111]" strokeWidth={1.7} />
                <span className="font-mono text-[10.5px] uppercase tracking-[0.14em] text-[#111111] font-medium">
                  Delivery &amp; Returns
                </span>
              </div>
              <span className="font-mono text-[10px] text-[#737373]">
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
                className="flex-1 min-w-0 rounded-lg bg-white border border-black/15 focus:border-[#111111] focus:outline-none px-3 py-2 font-mono text-[12.5px] text-[#111111] placeholder:text-[#999999] transition-colors"
              />
              <button
                type="submit"
                data-testid="pincode-check-btn"
                className="shrink-0 rounded-lg bg-[#111111] hover:bg-[#2a2a2a] text-white px-4 py-2 font-mono text-[11px] uppercase tracking-[0.12em] transition-colors cursor-pointer"
              >
                Check
              </button>
            </form>

            {pincodeResult && (
              <div
                data-testid="pincode-result"
                className={`text-[12px] leading-relaxed ${
                  pincodeResult.valid ? 'text-[#111111]' : 'text-[#b91c1c]'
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
                        {pincodeResult.message} ({pincodeResult.pincode})
                      </span>
                    </p>
                    <p className="font-mono text-[11px] text-[#525252] pl-5">
                      14-day return and size exchange
                    </p>
                  </div>
                ) : (
                  <p className="font-mono text-[11.5px]">
                    {pincodeResult.message}
                  </p>
                )}
              </div>
            )}
          </div>

          {/* Collapsible Accordions: Specs & Care + Return & Exchange Policy */}
          <div className="divide-y divide-black/[0.12] border-t border-b border-black/[0.12]">
            <div>
              <button
                type="button"
                onClick={() => setIsSpecsOpen((prev) => !prev)}
                aria-expanded={isSpecsOpen}
                data-testid="specs-accordion-btn"
                className="w-full flex items-center justify-between py-3.5 font-mono text-[10.5px] uppercase tracking-[0.16em] text-[#111111] hover:opacity-75 transition-opacity cursor-pointer"
              >
                <span>Specs &amp; Care</span>
                <ChevronDown
                  className={`w-3.5 h-3.5 transition-transform duration-300 ${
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
                  <div className="grid grid-cols-2 border-t border-l border-black/[0.09] bg-[#f5f5f5]">
                    <div className="p-3 border-r border-b border-black/[0.09]">
                      <span className="block font-mono text-[9.5px] uppercase tracking-[0.14em] text-[#737373]">
                        WEIGHT
                      </span>
                      <span className="block text-[12px] font-medium text-[#111111] mt-1">
                        {sneaker.specs.weight}
                      </span>
                    </div>
                    <div className="p-3 border-r border-b border-black/[0.09]">
                      <span className="block font-mono text-[9.5px] uppercase tracking-[0.14em] text-[#737373]">
                        HEEL DROP
                      </span>
                      <span className="block text-[12px] font-medium text-[#111111] mt-1">
                        {sneaker.specs.drop}
                      </span>
                    </div>
                    <div className="p-3 border-r border-b border-black/[0.09]">
                      <span className="block font-mono text-[9.5px] uppercase tracking-[0.14em] text-[#737373]">
                        MIDSOLE
                      </span>
                      <span className="block text-[12px] font-medium text-[#111111] mt-1">
                        {sneaker.specs.sole}
                      </span>
                    </div>
                    <div className="p-3 border-r border-b border-black/[0.09]">
                      <span className="block font-mono text-[9.5px] uppercase tracking-[0.14em] text-[#737373]">
                        CARE
                      </span>
                      <span className="block text-[12px] font-medium text-[#111111] mt-1">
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
                className="w-full flex items-center justify-between py-3.5 font-mono text-[10.5px] uppercase tracking-[0.16em] text-[#111111] hover:opacity-75 transition-opacity cursor-pointer"
              >
                <span>Return &amp; Exchange Policy</span>
                <ChevronDown
                  className={`w-3.5 h-3.5 transition-transform duration-300 ${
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
                  <div className="rounded-lg bg-[#f5f5f5] p-3.5 space-y-2 text-[12px] leading-relaxed text-[#444444]">
                    <p>
                      Enjoy complimentary 14-day return and size exchange on all
                      unworn studio pairs returned in their original Shoelada box
                      with shoebox certificate intact.
                    </p>
                    <p className="font-mono text-[10.5px] text-[#737373]">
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
            className={`hidden lg:block absolute -inset-2 z-50 bg-[#f2f2f2] pointer-events-none transition-[opacity,visibility] duration-150 ease-out ${
              showZoomOverlay ? 'opacity-100 visible' : 'opacity-0 invisible'
            }`}
          >
            <div
              data-testid="hover-zoom-flyout"
              className="sticky top-24 w-full h-[calc(100vh-7.5rem)] bg-[#f5f5f5] rounded-xl border border-black/10 shadow-xl overflow-hidden"
            >
              <div
                data-testid="hover-zoom-flyout-content"
                style={{
                  transformOrigin: `${loupeCoords.xPercent}% ${loupeCoords.yPercent}%`,
                  transform: 'scale(2.5)',
                }}
                className="w-full h-full flex items-center justify-center will-change-transform"
              >
                <div className="w-[88%] aspect-[1400/680] flex items-center justify-center">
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
                    className="w-full h-full object-contain pointer-events-none"
                  />
                </div>
              </div>

              <div
                data-testid="loupe-badge"
                className="pointer-events-none absolute bottom-3 left-3 rounded-full bg-white/90 backdrop-blur-xs border border-black/[0.07] px-2.5 py-1 font-mono text-[9px] uppercase tracking-[0.12em] text-[#555555] shadow-xs"
              >
                2.5× STUDIO LOUPE · {activeView.shortLabel}
              </div>
            </div>
          </div>
        </aside>
      </div>

      {/* Phase 4: "More From Shoelada" Related Sneakers Shelf */}
      <section
        aria-label="More From Shoelada"
        data-testid="more-from-shoelada"
        className="max-w-[1280px] mx-auto px-6 mt-16 border-t border-black/10 pt-10 pb-16"
      >
        <div className="flex items-end justify-between gap-4 mb-7">
          <div>
            <span className="block font-mono text-[10.5px] uppercase tracking-[0.16em] text-[#737373] mb-1">
              Studio Archive · {relatedSneakers.length} Silhouettes
            </span>
            <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-[-0.025em] text-[#111111]">
              More From Shoelada
            </h2>
          </div>

          <span className="hidden sm:inline-block font-mono text-[10.5px] uppercase tracking-[0.14em] text-[#737373]">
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
                <div className="relative aspect-[4/3] w-full rounded-xl bg-[#f5f5f5] overflow-hidden transition-colors duration-200 group-hover:bg-[#efefef]">
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleSelectRelated(targetIndex);
                    }}
                    aria-label={`View ${item.name} product details`}
                    data-testid={`related-select-${item.id}`}
                    className="w-full h-full p-6 flex items-center justify-center cursor-pointer text-left"
                  >
                    <img
                      src={item.image}
                      alt={item.name}
                      draggable={false}
                      onError={(e) => {
                        e.currentTarget.src = item.fallbackSvg;
                      }}
                      className="max-h-full max-w-full object-contain transition-transform duration-300 ease-out group-hover:scale-105"
                    />
                  </button>

                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute top-3.5 left-3.5 font-mono text-[10px] uppercase tracking-[0.14em] text-[#737373]"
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
                    className="absolute top-3 right-3 z-10 w-8 h-8 rounded-full bg-white/95 hover:bg-white border border-black/10 shadow-xs flex items-center justify-center transition-all cursor-pointer active:scale-90"
                  >
                    <Heart
                      className={`w-4 h-4 transition-colors ${
                        isItemWishlisted
                          ? 'fill-[#ef4444] text-[#ef4444]'
                          : 'text-[#111111]'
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
                  className="mt-3 text-left space-y-0.5 cursor-pointer"
                >
                  <div className="flex items-baseline justify-between gap-2">
                    <h3 className="font-display text-[16px] font-semibold tracking-[-0.02em] text-[#111111] group-hover:underline underline-offset-4">
                      {item.name}
                    </h3>
                    <span className="font-mono text-[14px] font-medium tabular-nums text-[#111111] shrink-0">
                      {formatINR(item.price)}
                    </span>
                  </div>
                  <p className="text-[12.5px] text-[#737373]">
                    {CATEGORY_SUBTITLES[item.category]}
                  </p>
                </button>
              </article>
            );
          })}
        </div>
      </section>

      {/* Size Guide Modal */}
      {isSizeGuideOpen &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Shoelada Size Guide"
            data-testid="size-guide-modal"
            onClick={() => setIsSizeGuideOpen(false)}
            className="fixed inset-0 z-[80] flex items-center justify-center bg-black/40 backdrop-blur-xs p-4"
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-md rounded-2xl bg-white shadow-2xl border border-black/10 p-6 space-y-4"
            >
              <div className="flex items-start justify-between gap-4">
                <div>
                  <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#737373]">
                    Shoelada Studio Fit
                  </span>
                  <h2 className="font-display text-xl font-semibold tracking-tight text-[#111111] mt-0.5">
                    Size &amp; Length Conversion
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => setIsSizeGuideOpen(false)}
                  aria-label="Close Size Guide"
                  data-testid="close-size-guide-btn"
                  className="w-8 h-8 rounded-full border border-black/10 hover:border-black flex items-center justify-center text-[#111111] transition-colors cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <p className="text-[12.5px] text-[#525252]">
                Select any row to apply that size directly in your current{' '}
                <span className="font-mono font-medium text-[#111111]">
                  {sizeUnit}
                </span>{' '}
                selector.
              </p>

              <div className="overflow-hidden rounded-xl border border-black/10">
                <table className="w-full text-left border-collapse font-mono text-[12px]">
                  <thead>
                    <tr className="bg-[#f5f5f5] border-b border-black/10 text-[10px] uppercase tracking-[0.12em] text-[#737373]">
                      <th className="py-2.5 px-3">UK</th>
                      <th className="py-2.5 px-3">US</th>
                      <th className="py-2.5 px-3">EU</th>
                      <th className="py-2.5 px-3">Foot CM</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-black/[0.06]">
                    {SIZE_GUIDE_ROWS.map((row, idx) => {
                      const isCurrentRow = idx === selectedSizeIdx;
                      const unitValue =
                        sizeUnit === 'UK'
                          ? row.uk
                          : sizeUnit === 'US'
                          ? row.us
                          : row.eu;
                      return (
                        <tr
                          key={row.uk}
                          onClick={() => {
                            setSelectedSize(unitValue);
                            setIsSizeGuideOpen(false);
                          }}
                          className={`cursor-pointer transition-colors ${
                            isCurrentRow
                              ? 'bg-[#111111] text-white'
                              : 'hover:bg-[#f5f5f5] text-[#111111]'
                          }`}
                        >
                          <td className="py-2.5 px-3 font-medium">{row.uk}</td>
                          <td className="py-2.5 px-3">{row.us}</td>
                          <td className="py-2.5 px-3">{row.eu}</td>
                          <td className="py-2.5 px-3">{row.cm}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </div>,
          document.body
        )}
    </section>
  );
}
