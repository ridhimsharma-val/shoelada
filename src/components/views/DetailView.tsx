import gsap from 'gsap';
import {
  ArrowLeft,
  ArrowLeftRight,
  Check,
  ChevronDown,
  Link2,
  Plus,
  RotateCcw,
} from 'lucide-react';
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import {
  formatINR,
  getSizeIndex,
  getSneakerSku,
  SIZE_TABLE,
  SNEAKERS,
  type SizeUnit,
} from '../../data/sneakers';
import { useStore } from '../../store/useStore';
import { Sneaker360Viewer } from '../stage/Sneaker360Viewer';
import { BagDropAnimation } from '../ui/BagDropAnimation';

const SIZE_UNITS: SizeUnit[] = ['UK', 'US', 'EU'];
type InspectMode = 'studio' | '360';

export function DetailView() {
  const activeIndex = useStore((s) => s.activeIndex);
  const activeColorwayIndex = useStore((s) => s.activeColorwayIndex);
  const sizeUnit = useStore((s) => s.selectedSizeUnit);
  const selectedSize = useStore((s) => s.selectedSize);
  const isAnimatingAdd = useStore((s) => s.isAnimatingAdd);

  const setActiveColorwayIndex = useStore((s) => s.setActiveColorwayIndex);
  const closeDetail = useStore((s) => s.closeDetail);
  const setSizeUnit = useStore((s) => s.setSizeUnit);
  const setSelectedSize = useStore((s) => s.setSelectedSize);
  const addToBag = useStore((s) => s.addToBag);
  const setAnimatingAdd = useStore((s) => s.setAnimatingAdd);
  const openCompare = useStore((s) => s.openCompare);

  const [addedFeedback, setAddedFeedback] = useState(false);
  const [linkCopied, setLinkCopied] = useState(false);
  const [inspectMode, setInspectMode] = useState<InspectMode>('studio');
  const [showHotspots, setShowHotspots] = useState(true);
  const [hoveredSpotId, setHoveredSpotId] = useState<string | null>(null);
  const [activeHotspotId, setActiveHotspotId] = useState<string | null>(null);
  const [isSpecsOpen, setIsSpecsOpen] = useState(false);

  const heroShoeRef = useRef<HTMLDivElement>(null);
  const zoomTargetRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLElement>(null);
  const firstMountRef = useRef(true);
  const wasZoomedRef = useRef(false);
  const prevIndexRef = useRef(activeIndex);
  const feedbackTimerRef = useRef<number | null>(null);
  const copyTimerRef = useRef<number | null>(null);

  const sneaker = SNEAKERS[activeIndex];
  const activeColorway =
    sneaker.colorways[activeColorwayIndex] ?? sneaker.colorways[0];
  const activeSku = getSneakerSku(sneaker, activeColorway.skuSuffix);
  const displayedSizes = SIZE_TABLE[sizeUnit];
  const selectedSizeIdx = getSizeIndex(selectedSize);

  const activeHotspot =
    sneaker.hotspots.find((h) => h.id === activeHotspotId) ?? null;
  const displayedSpotId = activeHotspotId ?? hoveredSpotId;
  const displayedSpotIndex = sneaker.hotspots.findIndex(
    (h) => h.id === displayedSpotId
  );
  const displayedSpot =
    displayedSpotIndex !== -1 ? sneaker.hotspots[displayedSpotIndex] : null;

  useEffect(() => {
    return () => {
      if (feedbackTimerRef.current !== null) {
        window.clearTimeout(feedbackTimerRef.current);
      }
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (!showHotspots || isAnimatingAdd || inspectMode === '360') {
      setHoveredSpotId(null);
      setActiveHotspotId(null);
    }
  }, [showHotspots, isAnimatingAdd, inspectMode]);

  useEffect(() => {
    setHoveredSpotId(null);
    setActiveHotspotId(null);
  }, [activeColorwayIndex]);

  useEffect(() => {
    const el = zoomTargetRef.current;
    if (!el) return;

    if (activeHotspot) {
      wasZoomedRef.current = true;
      gsap.to(el, {
        transformOrigin: `${activeHotspot.x}% ${activeHotspot.y}%`,
        scale: 1.75,
        duration: 0.65,
        ease: 'power3.inOut',
        overwrite: 'auto',
      });
    } else if (wasZoomedRef.current) {
      wasZoomedRef.current = false;
      gsap.to(el, {
        scale: 1,
        duration: 0.55,
        ease: 'power3.out',
        overwrite: 'auto',
      });
    }
  }, [activeHotspot]);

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
          { x: 0, opacity: 1, duration: 0.55, ease: 'power3.out', overwrite: 'auto' }
        );
      }
      return;
    }

    if (prevIndexRef.current !== activeIndex) {
      prevIndexRef.current = activeIndex;
      setInspectMode('studio');
      setHoveredSpotId(null);
      setActiveHotspotId(null);
      if (zoomTargetRef.current) {
        wasZoomedRef.current = false;
        gsap.set(zoomTargetRef.current, { scale: 1 });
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
    setInspectMode('studio');
    setAnimatingAdd(true);
    setAddedFeedback(true);

    if (zoomTargetRef.current) {
      wasZoomedRef.current = false;
      gsap.set(zoomTargetRef.current, { scale: 1 });
    }
    if (heroShoeRef.current) {
      gsap.set(heroShoeRef.current, { opacity: 0 });
    }
  };

  const handleCatch = useCallback(() => {
    addToBag(sneaker, selectedSize, activeColorway);
  }, [addToBag, sneaker, selectedSize, activeColorway]);

  const handleRevealHero = useCallback(() => {
    if (heroShoeRef.current) {
      gsap.fromTo(
        heroShoeRef.current,
        { opacity: 0, scale: 0.92 },
        { opacity: 1, scale: 1, duration: 0.35, ease: 'power3.out', overwrite: 'auto' }
      );
    }
  }, []);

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

  const handleBackToCollection = () => {
    setActiveHotspotId(null);
    setHoveredSpotId(null);
    setInspectMode('studio');
    closeDetail();
  };

  return (
    <section
      aria-label={`${sneaker.name} product detail view`}
      data-testid="split-detail-view"
      onClick={() => {
        if (activeHotspotId) setActiveHotspotId(null);
      }}
      className="h-full w-full grid grid-cols-1 lg:grid-cols-12 grid-rows-[max-content_max-content] lg:grid-rows-1 bg-[#f2f2f2] overflow-y-auto lg:overflow-hidden"
    >
      {/* Left Stage (lg:col-span-7) */}
      <div className="lg:col-span-7 relative flex flex-col justify-between px-5 sm:px-8 lg:px-14 pt-20 sm:pt-24 pb-5 sm:pb-8 min-h-[380px] sm:min-h-[460px] lg:min-h-0 lg:h-full lg:overflow-hidden">
        {/* Top Bar: Back to Collection + Compare + Copy Link + Hotspots Toggle + SKU */}
        <div className="relative z-30 flex items-center justify-between gap-1.5 sm:gap-2">
          <div className="flex items-center gap-1.5 sm:gap-2 min-w-0">
            <button
              type="button"
              onClick={handleBackToCollection}
              data-testid="back-to-collection-btn"
              className="inline-flex items-center gap-1.5 sm:gap-2 rounded-full bg-white/85 backdrop-blur-xs border border-black/[0.08] hover:border-black/30 px-2.5 sm:px-4 py-2 text-[11.5px] sm:text-[12.5px] font-medium text-[#111111] transition-all cursor-pointer active:scale-95 whitespace-nowrap shrink-0"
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
              className="inline-flex items-center gap-1.5 rounded-full bg-white/85 backdrop-blur-xs border border-black/[0.08] hover:border-black/30 px-2 sm:px-3.5 py-2 text-[11.5px] sm:text-[12.5px] font-medium text-[#111111] transition-all cursor-pointer active:scale-95 whitespace-nowrap shrink-0"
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
                  ? 'bg-[#111111] text-white border-[#111111] px-2.5 sm:px-3 py-2 text-[10px] sm:text-[11.5px] font-mono shadow-xs'
                  : 'bg-white/85 backdrop-blur-xs text-[#111111] border-black/[0.08] hover:border-black/30 p-2 sm:px-2.5 sm:py-2'
              }`}
            >
              {linkCopied ? (
                <>
                  <Check className="w-3 h-3 sm:w-3.5 sm:h-3.5 shrink-0" strokeWidth={2} />
                  <span>Link copied</span>
                </>
              ) : (
                <Link2 className="w-3.5 h-3.5 shrink-0" strokeWidth={1.8} />
              )}
            </button>
          </div>

          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            <span
              data-testid="detail-stage-sku"
              className="hidden sm:inline font-mono text-[10.5px] uppercase tracking-[0.14em] text-[#737373]"
            >
              {sneaker.id} / 06 · {activeSku}
            </span>

            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setShowHotspots((prev) => !prev);
              }}
              aria-pressed={showHotspots}
              data-testid="hotspots-toggle-btn"
              className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 sm:px-3 py-1.5 font-mono text-[9.5px] sm:text-[10px] uppercase tracking-[0.12em] sm:tracking-[0.14em] transition-all cursor-pointer active:scale-95 whitespace-nowrap shrink-0 ${
                isAnimatingAdd || inspectMode === '360'
                  ? 'opacity-0 pointer-events-none'
                  : showHotspots
                    ? 'bg-white/90 text-[#111111] border-black/15 shadow-xs'
                    : 'bg-white/45 text-[#737373] border-black/[0.07] hover:text-[#111111]'
              }`}
            >
              <span
                aria-hidden="true"
                className={`w-1.5 h-1.5 rounded-full transition-colors ${
                  showHotspots ? 'bg-[#111111]' : 'bg-[#a3a3a3]'
                }`}
              />
              <span>Hotspots</span>
            </button>
          </div>
        </div>

        {/* Top-Center Stage Segmented Pill Toggle: STUDIO | 360° */}
        <div className="relative z-30 flex justify-center mt-2 sm:mt-3">
          <div
            role="group"
            aria-label="Shoe inspection mode"
            data-testid="stage-mode-toggle"
            className={`inline-flex items-center rounded-full bg-white/80 backdrop-blur-xs border border-black/[0.08] p-0.5 shadow-xs transition-opacity duration-200 ${
              isAnimatingAdd ? 'opacity-0 pointer-events-none' : 'opacity-100'
            }`}
          >
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setInspectMode('studio');
              }}
              aria-pressed={inspectMode === 'studio'}
              data-testid="mode-btn-studio"
              className={`px-3.5 py-1 rounded-full font-mono text-[10px] uppercase tracking-[0.14em] transition-all cursor-pointer ${
                inspectMode === 'studio'
                  ? 'bg-[#111111] text-white font-medium shadow-xs'
                  : 'text-[#666666] hover:text-[#111111]'
              }`}
            >
              STUDIO
            </button>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setInspectMode('360');
              }}
              aria-pressed={inspectMode === '360'}
              data-testid="mode-btn-360"
              className={`px-3.5 py-1 rounded-full font-mono text-[10px] uppercase tracking-[0.14em] transition-all cursor-pointer ${
                inspectMode === '360'
                  ? 'bg-[#111111] text-white font-medium shadow-xs'
                  : 'text-[#666666] hover:text-[#111111]'
              }`}
            >
              360°
            </button>
          </div>
        </div>

        {/* Center Stage: Hero Sneaker + Synchronized Hotspot Zoom + Unscaled Callout + 360° Inspector + Bag Drop */}
        <div
          onClick={() => {
            if (activeHotspotId) setActiveHotspotId(null);
          }}
          className={`relative flex-1 flex items-center justify-center my-2 sm:my-3 min-h-[250px] sm:min-h-[280px] ${
            isAnimatingAdd ? 'z-[35]' : 'z-20'
          }`}
        >
          {/* Clipped Overflow-Hidden Stage Container so Sneaker & Pins Zoom in Sync */}
          <div
            data-testid="shoe-zoom-stage"
            className="absolute inset-0 flex items-center justify-center overflow-hidden rounded-2xl"
          >
            <div
              aria-hidden={inspectMode === '360'}
              className={`w-full flex items-center justify-center transition-all duration-300 ${
                inspectMode === '360'
                  ? 'opacity-0 scale-95 pointer-events-none'
                  : 'opacity-100 scale-100'
              }`}
            >
              <div
                ref={heroShoeRef}
                data-testid="detail-hero-shoe"
                className="relative z-10 w-full max-w-[600px] aspect-[1400/680] flex items-center justify-center no-select-drag"
              >
                {/* Synchronized Focal Zoom Target */}
                <div
                  ref={zoomTargetRef}
                  data-testid="shoe-zoom-target"
                  className="relative w-full h-full flex items-center justify-center"
                >
                  <div
                    aria-hidden="true"
                    className="absolute left-1/2 -translate-x-1/2 bottom-[6%] w-[78%] h-[24px] rounded-full bg-black/[0.22] blur-[16px] pointer-events-none"
                  />
                  <img
                    src={activeColorway.image ?? sneaker.image}
                    alt={`${sneaker.name} — ${activeColorway.name}`}
                    draggable={false}
                    style={{ filter: activeColorway.filter }}
                    onError={(e) => {
                      e.currentTarget.src = sneaker.fallbackSvg;
                    }}
                    className="relative z-10 w-full h-full object-contain no-select-drag transition-[filter] duration-500 ease-out"
                  />

                  {/* 3 Minimal Pulsing + Tech Hotspot Pins (zoom cleanly inside shoe stage) */}
                  {showHotspots && inspectMode === 'studio' && !isAnimatingAdd && (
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
                            } ${isDimmed ? 'opacity-35 hover:opacity-80' : 'opacity-100'}`}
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
          </div>

          {/* Floating Unscaled Detail Callout Card rendered outside the scaled wrapper */}
          {displayedSpot &&
            showHotspots &&
            inspectMode === 'studio' &&
            !isAnimatingAdd && (
              <div className="pointer-events-none absolute inset-0 z-30 flex items-center justify-center">
                <div className="relative w-full max-w-[600px] aspect-[1400/680]">
                  <div
                    style={{
                      left: `${displayedSpot.x}%`,
                      top: `${displayedSpot.y}%`,
                    }}
                    className="absolute -translate-x-1/2 -translate-y-1/2"
                  >
                    <div
                      role="tooltip"
                      data-testid={`hotspot-callout-${displayedSpotIndex + 1}`}
                      onClick={(e) => e.stopPropagation()}
                      className={`absolute bottom-full mb-5 ${
                        displayedSpot.x < 34
                          ? 'left-0 translate-x-0'
                          : displayedSpot.x > 66
                            ? 'right-0 translate-x-0'
                            : 'left-1/2 -translate-x-1/2'
                      } w-[215px] sm:w-[240px] rounded-xl bg-white/95 backdrop-blur-sm border border-black/[0.09] shadow-[0_14px_30px_rgba(0,0,0,0.12)] px-3.5 py-2.5 text-left pointer-events-auto`}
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
            )}

          {/* Subtle Reset Zoom Pill (bottom-left of stage ONLY while zoomed in) */}
          {activeHotspotId && inspectMode === 'studio' && !isAnimatingAdd && (
            <button
              type="button"
              data-testid="reset-zoom-btn"
              onClick={(e) => {
                e.stopPropagation();
                setActiveHotspotId(null);
              }}
              className="absolute bottom-2 left-0 z-30 inline-flex items-center gap-1.5 rounded-full bg-white/90 backdrop-blur-xs border border-black/[0.12] hover:border-black/35 px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.14em] text-[#111111] shadow-xs transition-all cursor-pointer active:scale-95"
            >
              <RotateCcw className="w-3 h-3" strokeWidth={1.8} />
              <span>Reset Zoom</span>
            </button>
          )}

          {inspectMode === '360' && !isAnimatingAdd && (
            <div className="absolute inset-0 z-20 flex items-center justify-center">
              <Sneaker360Viewer sneaker={sneaker} colorway={activeColorway} />
            </div>
          )}

          <BagDropAnimation
            sneaker={sneaker}
            colorway={activeColorway}
            isActive={isAnimatingAdd}
            onCatch={handleCatch}
            onRevealHero={handleRevealHero}
            onComplete={handleDropComplete}
          />
        </div>

        {/* Bottom-left: Colorway Thumbnail Strip for Active Sneaker */}
        <div
          aria-label={`Select colorway for ${sneaker.name}`}
          data-testid="colorway-strip"
          className={`relative z-30 grid gap-2 w-full ${
            sneaker.colorways.length === 4
              ? 'grid-cols-4 max-w-[460px]'
              : 'grid-cols-5 max-w-[560px]'
          }`}
        >
          {sneaker.colorways.map((cw, idx) => {
            const isCurrent = idx === activeColorwayIndex;
            return (
              <button
                key={cw.id}
                type="button"
                onClick={() => {
                  if (!isAnimatingAdd && idx !== activeColorwayIndex) {
                    setActiveColorwayIndex(idx);
                  }
                }}
                data-testid={`detail-colorway-${cw.id}`}
                aria-label={`${sneaker.name} — ${cw.name} colorway`}
                aria-current={isCurrent ? 'true' : undefined}
                className={`group rounded-lg sm:rounded-xl px-1.5 py-2 sm:p-2 border-x border-t border-black/[0.08] border-b-2 transition-all text-left cursor-pointer ${
                  isCurrent
                    ? 'bg-white border-b-[#111111] shadow-sm opacity-100'
                    : 'bg-white/75 border-b-transparent hover:border-x-black/25 hover:border-t-black/25 hover:border-b-black/40 opacity-70 hover:opacity-100'
                }`}
              >
                <div className="aspect-[16/9] flex items-center justify-center">
                  <img
                    src={cw.image ?? sneaker.image}
                    alt={`${sneaker.name} in ${cw.name}`}
                    style={{ filter: cw.filter }}
                    onError={(e) => {
                      e.currentTarget.src = sneaker.fallbackSvg;
                    }}
                    className="w-full h-full object-contain transition-transform duration-200 group-hover:scale-105"
                  />
                </div>
                <div className="mt-1.5 flex items-center justify-between gap-1 font-mono text-[8.5px] sm:text-[9px] text-[#737373]">
                  <span className="truncate min-w-0">
                    {cw.id}{' '}
                    <span className="hidden sm:inline text-[#111111] font-medium">
                      {cw.name}
                    </span>
                  </span>
                  <span
                    className="w-2 h-2 rounded-full border border-black/20 shrink-0"
                    style={{ backgroundColor: cw.hex }}
                    aria-hidden="true"
                  />
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Right Info Panel (lg:col-span-5) */}
      <aside
        ref={panelRef}
        className="lg:col-span-5 bg-[#f2f2f2] border-t lg:border-t-0 lg:border-l border-black/[0.08] px-6 sm:px-10 lg:px-12 pb-8 sm:pb-10 lg:pb-10 pt-7 sm:pt-8 lg:pt-24 flex flex-col justify-between lg:h-full lg:overflow-y-auto"
      >
        <div>
          <div className="flex items-center justify-between">
            <span
              data-testid="detail-panel-sku"
              className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#737373]"
            >
              {activeSku} · EDITION {sneaker.id}
            </span>
            <span
              data-testid="detail-color-dot"
              className="w-3.5 h-3.5 rounded-full border border-black/15 transition-colors duration-300"
              style={{ backgroundColor: activeColorway.hex }}
              aria-hidden="true"
            />
          </div>

          <h1 className="font-display font-bold text-[32px] sm:text-[38px] tracking-[-0.03em] leading-[1.06] text-[#111111] mt-3">
            {sneaker.name}
          </h1>

          <p
            data-testid="detail-colorway-subtitle"
            className="font-mono text-[12px] text-[#737373] mt-1"
          >
            {activeColorway.subtitle}
          </p>

          <div
            data-testid="detail-inr-price"
            className="mt-4 font-mono text-[24px] font-semibold tracking-tight tabular-nums text-[#111111]"
          >
            {formatINR(sneaker.price)}
          </div>

          <p className="mt-4 text-[13.5px] leading-[1.6] text-[#555555]">
            {sneaker.description}
          </p>

          {/* Interactive 3×2 Size Selector with Live UK | US | EU Toggle */}
          <div className="mt-7">
            <div className="flex items-center justify-between mb-2.5 gap-3">
              <div className="flex items-center gap-2">
                <span className="font-mono text-[10.5px] uppercase tracking-[0.14em] text-[#737373]">
                  Select Size
                </span>
                <span
                  data-testid="selected-size-readout"
                  className="font-mono text-[11px] font-medium text-[#111111]"
                >
                  · {selectedSize}
                </span>
              </div>

              {/* Compact Segmented Toggle: UK | US | EU */}
              <div
                role="group"
                aria-label="Size unit selector"
                data-testid="size-unit-toggle"
                className="inline-flex items-center rounded-full bg-white/75 border border-black/[0.08] p-0.5"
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
                      className={`px-2.5 py-0.5 rounded-full font-mono text-[10px] tracking-[0.08em] transition-all cursor-pointer ${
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
            </div>

            <div
              className="grid grid-cols-3 gap-2.5"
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
                    className={`py-3 rounded-xl font-mono text-[13px] font-medium border transition-all cursor-pointer active:scale-[0.97] ${
                      isSelected
                        ? 'bg-[#111111] text-white border-[#111111] shadow-sm'
                        : 'bg-white/75 text-[#111111] border-[#d4d4d4] hover:border-[#737373] hover:bg-white'
                    }`}
                  >
                    {sizeLabel}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Bottom CTA & Collapsible Swiss-Grid Spec Strip */}
        <div className="mt-8 pt-4">
          <button
            type="button"
            disabled={isAnimatingAdd}
            onClick={handleAddToBag}
            data-testid="detail-add-to-bag-btn"
            className="w-full rounded-full py-4 px-7 text-[14px] font-medium tracking-[-0.01em] bg-[#111111] hover:bg-[#242424] text-white shadow-[0_12px_28px_rgba(17,17,17,0.18)] inline-flex items-center justify-center gap-2 transition-all cursor-pointer active:scale-[0.98] disabled:cursor-wait"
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

          {/* Collapsible Swiss-Grid Spec Strip */}
          <div className="mt-5">
            <button
              type="button"
              onClick={() => setIsSpecsOpen((prev) => !prev)}
              aria-expanded={isSpecsOpen}
              data-testid="specs-accordion-btn"
              className="w-full flex items-center justify-between pb-2 border-b border-black/[0.15] font-mono text-[10.5px] uppercase tracking-[0.16em] text-[#111111] hover:opacity-75 transition-opacity cursor-pointer"
            >
              <span>Specs & Care</span>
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
                  ? 'visible grid-rows-[1fr] opacity-100 mt-3'
                  : 'invisible grid-rows-[0fr] opacity-0 mt-0'
              }`}
            >
              <div className="overflow-hidden">
                <div className="grid grid-cols-2 border-t border-l border-black/[0.09] bg-white/60">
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
        </div>
      </aside>
    </section>
  );
}
