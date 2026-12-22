import gsap from 'gsap';
import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
  type RefObject,
} from 'react';
import type { Sneaker, SneakerColorway } from '../../data/sneakers';

interface SneakerTurntableProps {
  sneaker: Sneaker;
  colorway: SneakerColorway;
  heroShoeRef: RefObject<HTMLDivElement | null>;
  zoomTargetRef: RefObject<HTMLDivElement | null>;
  onStageClick?: () => void;
  onDragStateChange?: (isDragging: boolean) => void;
  hideHint?: boolean;
  children?: ReactNode;
}

const MAX_ROTATE_Y = 28;
const MAX_ROTATE_X = 10;
const DRAG_THRESHOLD_PX = 4;

const glbProbeCache = new Map<string, Promise<ArrayBuffer | null>>();

function probeRealGlb(sneakerId: string): Promise<ArrayBuffer | null> {
  const cached = glbProbeCache.get(sneakerId);
  if (cached) return cached;

  const pending = fetch(`/models/${sneakerId}.glb`)
    .then(async (res) => {
      const ct = (res.headers.get('content-type') || '').toLowerCase();
      if (!res.ok || ct.includes('text/html')) {
        return null;
      }
      const buffer = await res.arrayBuffer();
      if (buffer.byteLength < 12) return null;
      // Validate GLB binary magic 'glTF' (0x46546C67)
      const magic = new DataView(buffer).getUint32(0, true);
      if (magic !== 0x46546c67) return null;
      return buffer;
    })
    .catch(() => null);

  glbProbeCache.set(sneakerId, pending);
  return pending;
}

export function SneakerTurntable({
  sneaker,
  colorway,
  heroShoeRef,
  zoomTargetRef,
  onStageClick,
  onDragStateChange,
  hideHint = false,
  children,
}: SneakerTurntableProps) {
  const stageRef = useRef<HTMLDivElement>(null);
  const tiltRef = useRef<HTMLDivElement>(null);
  const shadowRef = useRef<HTMLDivElement>(null);
  const sheenRef = useRef<HTMLDivElement>(null);
  const glbContainerRef = useRef<HTMLDivElement>(null);
  const glbCanvasRef = useRef<HTMLCanvasElement>(null);

  const frames = useMemo(
    () => (sneaker.frames && sneaker.frames.length > 1 ? sneaker.frames : null),
    [sneaker.frames]
  );
  const hasFrames = frames !== null;

  const [frameIndex, setFrameIndex] = useState(0);
  const [hasDragged, setHasDragged] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [glbBuffer, setGlbBuffer] = useState<ArrayBuffer | null>(null);
  const [isGlbReady, setIsGlbReady] = useState(false);

  const dragStateRef = useRef<{
    active: boolean;
    moved: boolean;
    pointerId: number | null;
    startX: number;
    startY: number;
    lastX: number;
    lastTime: number;
    continuousFrame: number;
    velocity: number;
    inertiaRaf: number | null;
  }>({
    active: false,
    moved: false,
    pointerId: null,
    startX: 0,
    startY: 0,
    lastX: 0,
    lastTime: 0,
    continuousFrame: 0,
    velocity: 0,
    inertiaRaf: null,
  });

  const onDragStateChangeRef = useRef(onDragStateChange);
  onDragStateChangeRef.current = onDragStateChange;
  const suppressNextClickRef = useRef(false);

  const setDraggingState = (dragging: boolean) => {
    setIsDragging(dragging);
    onDragStateChangeRef.current?.(dragging);
  };

  // Stop any running frame inertia when switching sneakers
  useEffect(() => {
    if (dragStateRef.current.inertiaRaf !== null) {
      window.cancelAnimationFrame(dragStateRef.current.inertiaRaf);
      dragStateRef.current.inertiaRaf = null;
    }
    dragStateRef.current.continuousFrame = 0;
    dragStateRef.current.velocity = 0;
    setFrameIndex(0);
    setDraggingState(false);

    if (tiltRef.current) {
      gsap.set(tiltRef.current, { rotationY: 0, rotationX: 0, z: 0 });
    }
    if (shadowRef.current) {
      gsap.set(shadowRef.current, { x: 0, y: 0, scaleX: 1, opacity: 1 });
    }
    if (sheenRef.current) {
      gsap.set(sheenRef.current, { opacity: 0, xPercent: 0 });
    }
  }, [sneaker.id]);

  // Preload multi-angle frames if configured for current sneaker
  useEffect(() => {
    if (!frames) return;
    frames.forEach((src) => {
      const img = new Image();
      img.src = src;
    });
  }, [frames]);

  // Cleanup inertia animation loop on unmount
  useEffect(() => {
    return () => {
      if (dragStateRef.current.inertiaRaf !== null) {
        window.cancelAnimationFrame(dragStateRef.current.inertiaRaf);
      }
    };
  }, []);

  // Probe silently for a real binary .glb model at /models/${sneaker.id}.glb (never renders procedural fallback geometry)
  useEffect(() => {
    let cancelled = false;
    setGlbBuffer(null);
    setIsGlbReady(false);

    probeRealGlb(sneaker.id).then((buffer) => {
      if (!cancelled && buffer) {
        setGlbBuffer(buffer);
      }
    });

    return () => {
      cancelled = true;
    };
  }, [sneaker.id]);

  // Mount Three.js + OrbitControls ONLY when a genuine binary .glb exists
  useEffect(() => {
    const container = glbContainerRef.current;
    const canvas = glbCanvasRef.current;
    if (!glbBuffer || !container || !canvas) return;

    let disposed = false;
    let rafId = 0;
    let cleanupThree: (() => void) | null = null;

    Promise.all([
      import('three'),
      import('three/examples/jsm/controls/OrbitControls.js'),
      import('three/examples/jsm/environments/RoomEnvironment.js'),
      import('three/examples/jsm/loaders/GLTFLoader.js'),
    ])
      .then(([THREE, { OrbitControls }, { RoomEnvironment }, { GLTFLoader }]) => {
        if (disposed) return;

        let renderer: InstanceType<typeof THREE.WebGLRenderer>;
        try {
          renderer = new THREE.WebGLRenderer({
            canvas,
            alpha: true,
            antialias: true,
            powerPreference: 'high-performance',
          });
        } catch {
          return;
        }

        const width = container.clientWidth || 600;
        const height = container.clientHeight || 380;

        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
        renderer.setSize(width, height, false);
        renderer.toneMapping = THREE.ACESFilmicToneMapping;
        renderer.toneMappingExposure = 1.05;
        renderer.shadowMap.enabled = true;
        renderer.shadowMap.type = THREE.PCFSoftShadowMap;

        const scene = new THREE.Scene();
        const pmrem = new THREE.PMREMGenerator(renderer);
        const envTarget = pmrem.fromScene(new RoomEnvironment(), 0.04);
        scene.environment = envTarget.texture;
        scene.environmentIntensity = 0.72;

        const camera = new THREE.PerspectiveCamera(35, width / height, 0.1, 50);
        camera.position.set(0.42, 0.56, 3.25);

        const controls = new OrbitControls(camera, canvas);
        controls.target.set(0, 0.06, 0);
        controls.enableDamping = true;
        controls.dampingFactor = 0.06;
        controls.enablePan = false;
        controls.minDistance = 2.2;
        controls.maxDistance = 4.5;
        controls.minPolarAngle = 0.18;
        controls.maxPolarAngle = Math.PI * 0.68;
        controls.update();

        const onStart = () => {
          setHasDragged(true);
          setDraggingState(true);
        };
        const onEnd = () => {
          setDraggingState(false);
        };
        controls.addEventListener('start', onStart);
        controls.addEventListener('end', onEnd);

        scene.add(new THREE.HemisphereLight('#ffffff', '#e6e6e6', 0.62));
        const keyLight = new THREE.DirectionalLight('#ffffff', 1.6);
        keyLight.position.set(2.4, 3.8, 2.8);
        keyLight.castShadow = true;
        keyLight.shadow.mapSize.set(1024, 1024);
        keyLight.shadow.bias = -0.0005;
        scene.add(keyLight);

        const rimLight = new THREE.DirectionalLight('#eef2ff', 0.9);
        rimLight.position.set(-2.8, 1.8, -3.2);
        scene.add(rimLight);

        const shadowGeo = new THREE.PlaneGeometry(5.5, 5.5);
        shadowGeo.rotateX(-Math.PI / 2);
        const shadowMat = new THREE.ShadowMaterial({ opacity: 0.16 });
        const shadowPlane = new THREE.Mesh(shadowGeo, shadowMat);
        shadowPlane.position.y = -0.34;
        shadowPlane.receiveShadow = true;
        scene.add(shadowPlane);

        let loadedModel: InstanceType<typeof THREE.Group> | null = null;
        const loader = new GLTFLoader();
        loader.parse(
          glbBuffer,
          '/models/',
          (gltf) => {
            if (disposed) return;
            const model = gltf.scene;
            const box = new THREE.Box3().setFromObject(model);
            const size = new THREE.Vector3();
            box.getSize(size);
            const maxDim = Math.max(size.x, size.y, size.z) || 1;
            model.scale.setScalar(2.0 / maxDim);

            const center = new THREE.Vector3();
            box.setFromObject(model);
            box.getCenter(center);
            model.position.sub(center);

            model.traverse((child) => {
              const mesh = child as InstanceType<typeof THREE.Mesh>;
              if (mesh.isMesh) {
                mesh.castShadow = true;
                mesh.receiveShadow = true;
              }
            });

            loadedModel = model;
            scene.add(model);
            setIsGlbReady(true);
          },
          () => {
            if (!disposed) {
              setIsGlbReady(false);
            }
          }
        );

        const ro = new ResizeObserver((entries) => {
          if (disposed) return;
          const entry = entries[0];
          if (!entry) return;
          const w = entry.contentRect.width;
          const h = entry.contentRect.height;
          if (w <= 0 || h <= 0) return;
          camera.aspect = w / h;
          camera.updateProjectionMatrix();
          renderer.setSize(w, h, false);
        });
        ro.observe(container);

        const tick = () => {
          rafId = window.requestAnimationFrame(tick);
          controls.update();
          renderer.render(scene, camera);
        };
        tick();

        cleanupThree = () => {
          window.cancelAnimationFrame(rafId);
          ro.disconnect();
          controls.removeEventListener('start', onStart);
          controls.removeEventListener('end', onEnd);
          controls.dispose();
          if (loadedModel) {
            loadedModel.traverse((child) => {
              const mesh = child as InstanceType<typeof THREE.Mesh>;
              if (mesh.isMesh) {
                mesh.geometry?.dispose();
                if (Array.isArray(mesh.material)) {
                  mesh.material.forEach((m) => m.dispose());
                } else {
                  mesh.material?.dispose();
                }
              }
            });
          }
          shadowGeo.dispose();
          shadowMat.dispose();
          envTarget.dispose();
          pmrem.dispose();
          renderer.dispose();
        };
      })
      .catch(() => {
        if (!disposed) setIsGlbReady(false);
      });

    return () => {
      disposed = true;
      cleanupThree?.();
    };
  }, [glbBuffer]);

  const springTiltReset = () => {
    if (tiltRef.current) {
      gsap.to(tiltRef.current, {
        rotationY: 0,
        rotationX: 0,
        z: 0,
        duration: 0.72,
        ease: 'elastic.out(1, 0.55)',
        overwrite: 'auto',
      });
    }
    if (shadowRef.current) {
      gsap.to(shadowRef.current, {
        x: 0,
        y: 0,
        scaleX: 1,
        opacity: 1,
        duration: 0.65,
        ease: 'elastic.out(1, 0.6)',
        overwrite: 'auto',
      });
    }
    if (sheenRef.current) {
      gsap.to(sheenRef.current, {
        opacity: 0,
        xPercent: 0,
        duration: 0.45,
        ease: 'power3.out',
        overwrite: 'auto',
      });
    }
  };

  const handlePointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (isGlbReady) return;
    const target = e.target as HTMLElement | null;
    if (target?.closest('button, a, [role="tooltip"]')) return;

    if (dragStateRef.current.inertiaRaf !== null) {
      window.cancelAnimationFrame(dragStateRef.current.inertiaRaf);
      dragStateRef.current.inertiaRaf = null;
    }

    dragStateRef.current.active = true;
    dragStateRef.current.moved = false;
    dragStateRef.current.pointerId = e.pointerId;
    dragStateRef.current.startX = e.clientX;
    dragStateRef.current.startY = e.clientY;
    dragStateRef.current.lastX = e.clientX;
    dragStateRef.current.lastTime = performance.now();
    dragStateRef.current.velocity = 0;

    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    const state = dragStateRef.current;
    if (!state.active || isGlbReady) return;

    const totalDx = e.clientX - state.startX;
    const totalDy = e.clientY - state.startY;

    if (!state.moved && Math.hypot(totalDx, totalDy) > DRAG_THRESHOLD_PX) {
      state.moved = true;
      setHasDragged(true);
      setDraggingState(true);
    }

    if (!state.moved) return;

    const now = performance.now();
    const dt = Math.max(8, now - state.lastTime);
    const stepDx = e.clientX - state.lastX;
    state.lastX = e.clientX;
    state.lastTime = now;

    if (hasFrames && frames) {
      const frameCount = frames.length;
      const framesPerPixel = frameCount / 320;
      const deltaFrames = stepDx * framesPerPixel;
      state.continuousFrame += deltaFrames;
      state.velocity = (deltaFrames / dt) * 16.67;

      const wrappedIdx =
        ((Math.round(state.continuousFrame) % frameCount) + frameCount) %
        frameCount;
      setFrameIndex(wrappedIdx);
      return;
    }

    // Single-PNG 3D perspective drag-tilt fallback (rotateY ±28deg, rotateX ±10deg)
    const rotateY = Math.tanh(totalDx / 145) * MAX_ROTATE_Y;
    const rotateX = -Math.tanh(totalDy / 145) * MAX_ROTATE_X;

    if (tiltRef.current) {
      gsap.to(tiltRef.current, {
        rotationY: rotateY,
        rotationX: rotateX,
        z: 14,
        transformPerspective: 1000,
        duration: 0.14,
        ease: 'power2.out',
        overwrite: 'auto',
      });
    }

    if (shadowRef.current) {
      const shadowShiftX = -rotateY * 0.85;
      const shadowShiftY = rotateX * 0.35 + Math.abs(rotateY) * 0.08;
      const shadowScaleX = 1 - Math.abs(rotateY) * 0.004;
      const shadowOpacity = 1 - Math.abs(rotateY) * 0.006;

      gsap.to(shadowRef.current, {
        x: shadowShiftX,
        y: shadowShiftY,
        scaleX: shadowScaleX,
        opacity: shadowOpacity,
        duration: 0.14,
        ease: 'power2.out',
        overwrite: 'auto',
      });
    }

    if (sheenRef.current) {
      const tiltIntensity = Math.min(
        0.42,
        (Math.abs(rotateY) / MAX_ROTATE_Y) * 0.36 +
          (Math.abs(rotateX) / MAX_ROTATE_X) * 0.1
      );
      const sheenShift = (rotateY / MAX_ROTATE_Y) * 28;
      gsap.to(sheenRef.current, {
        opacity: tiltIntensity,
        xPercent: sheenShift,
        duration: 0.14,
        ease: 'power2.out',
        overwrite: 'auto',
      });
    }
  };

  const finishDrag = (e: ReactPointerEvent<HTMLDivElement>) => {
    const state = dragStateRef.current;
    if (!state.active) return;

    const wasMoved = state.moved;
    state.active = false;
    state.moved = false;

    if (
      state.pointerId !== null &&
      e.currentTarget.hasPointerCapture(state.pointerId)
    ) {
      e.currentTarget.releasePointerCapture(state.pointerId);
    }
    state.pointerId = null;

    if (!wasMoved) {
      suppressNextClickRef.current = false;
      const target = e.target as HTMLElement | null;
      if (!target?.closest('button, a, [role="tooltip"]')) {
        onStageClick?.();
      }
      return;
    }

    suppressNextClickRef.current = true;
    setDraggingState(false);

    if (hasFrames && frames) {
      const frameCount = frames.length;
      const runInertia = () => {
        if (Math.abs(state.velocity) < 0.015) {
          state.velocity = 0;
          state.inertiaRaf = null;
          return;
        }
        state.continuousFrame += state.velocity;
        state.velocity *= 0.92;
        const idx =
          ((Math.round(state.continuousFrame) % frameCount) + frameCount) %
          frameCount;
        setFrameIndex(idx);
        state.inertiaRaf = window.requestAnimationFrame(runInertia);
      };
      state.inertiaRaf = window.requestAnimationFrame(runInertia);
      return;
    }

    springTiltReset();
  };

  const activeImageSrc =
    hasFrames && frames
      ? frames[frameIndex] ?? colorway.image ?? sneaker.image
      : colorway.image ?? sneaker.image;

  return (
    <div
      ref={stageRef}
      data-testid="sneaker-turntable-stage"
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={finishDrag}
      onPointerCancel={finishDrag}
      onClick={(e) => {
        if (suppressNextClickRef.current) {
          suppressNextClickRef.current = false;
          e.stopPropagation();
        }
      }}
      className={`relative w-full h-full min-h-[220px] lg:min-h-0 flex items-center justify-center touch-pan-y select-none ${
        isGlbReady ? '' : 'cursor-grab active:cursor-grabbing'
      }`}
    >
      {/* Clipped Overflow-Hidden Stage Container so Sneaker & Pins Zoom in Sync */}
      <div
        data-testid="shoe-zoom-stage"
        className="absolute inset-0 flex items-center justify-center overflow-hidden rounded-2xl"
      >
        <div
          aria-hidden={isGlbReady}
          className={`w-full flex items-center justify-center transition-opacity duration-300 ${
            isGlbReady ? 'opacity-0 pointer-events-none' : 'opacity-100'
          }`}
        >
          <div
            ref={heroShoeRef}
            data-testid="detail-hero-shoe"
            style={{ perspective: '1000px' }}
            className="relative z-10 w-full max-w-[min(580px,calc(48vh*1400/680))] max-h-[48vh] aspect-[1400/680] flex items-center justify-center no-select-drag"
          >
            {/* Synchronized Focal Zoom Target (transformOrigin permanently locked to center) */}
            <div
              ref={zoomTargetRef}
              data-testid="shoe-zoom-target"
              style={{
                transformStyle: 'preserve-3d',
                transformOrigin: '50% 50%',
              }}
              className="relative w-full h-full flex items-center justify-center"
            >
              {/* Dynamic Ground-Shadow Shift */}
              <div
                ref={shadowRef}
                aria-hidden="true"
                data-testid="turntable-ground-shadow"
                className="absolute left-1/2 -translate-x-1/2 bottom-[6%] w-[78%] h-[22px] rounded-full bg-black/[0.22] blur-[16px] pointer-events-none"
              />

              {/* 3D Perspective Tilt Plane (Single-PNG Tilt Fallback & Multi-Angle Scrubber Frame) */}
              <div
                ref={tiltRef}
                data-testid="turntable-tilt-plane"
                style={{
                  transformStyle: 'preserve-3d',
                  willChange: 'transform',
                }}
                className="relative z-10 w-full h-full flex items-center justify-center"
              >
                <img
                  src={activeImageSrc}
                  alt={`${sneaker.name} — ${colorway.name}`}
                  draggable={false}
                  style={{ filter: colorway.filter }}
                  onError={(e) => {
                    e.currentTarget.src = sneaker.fallbackSvg;
                  }}
                  className="relative z-10 w-full h-full max-h-[48vh] object-contain no-select-drag transition-[filter] duration-500 ease-out pointer-events-none"
                />

                {/* Subtle Specular Studio Sheen Masked to Sneaker Silhouette */}
                {!hasFrames && (
                  <div
                    aria-hidden="true"
                    style={{
                      maskImage: `url(${activeImageSrc})`,
                      WebkitMaskImage: `url(${activeImageSrc})`,
                      maskSize: 'contain',
                      WebkitMaskSize: 'contain',
                      maskPosition: 'center',
                      WebkitMaskPosition: 'center',
                      maskRepeat: 'no-repeat',
                      WebkitMaskRepeat: 'no-repeat',
                    }}
                    className="absolute inset-0 z-20 overflow-hidden pointer-events-none"
                  >
                    <div
                      ref={sheenRef}
                      data-testid="turntable-specular-sheen"
                      style={{
                        opacity: 0,
                        background:
                          'linear-gradient(112deg, transparent 22%, rgba(255,255,255,0.65) 48%, rgba(255,255,255,0.2) 56%, transparent 76%)',
                      }}
                      className="absolute -inset-y-4 -inset-x-10 mix-blend-soft-light pointer-events-none"
                    />
                  </div>
                )}

                {/* Seamlessly Synchronized Hotspot Pins Layer (Fades Out During Active Drag) */}
                {!isGlbReady && (
                  <div
                    data-testid="turntable-hotspots-fade"
                    className={`absolute inset-0 z-30 pointer-events-none transition-opacity duration-200 ${
                      isDragging ? 'opacity-0' : 'opacity-100'
                    }`}
                  >
                    {children}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Real Binary .glb Interactive Stage (Mounted Silently ONLY When Genuine .glb Exists) */}
      {glbBuffer && (
        <div
          ref={glbContainerRef}
          data-testid="turntable-glb-stage"
          className={`absolute inset-0 z-20 transition-opacity duration-300 ${
            isGlbReady ? 'opacity-100' : 'opacity-0 pointer-events-none'
          }`}
        >
          <canvas
            ref={glbCanvasRef}
            data-testid="turntable-glb-canvas"
            aria-label={`Interactive 3D view of ${sneaker.name} in ${colorway.name}`}
            className="w-full h-full block cursor-grab active:cursor-grabbing outline-none"
          />
        </div>
      )}

      {/* Subtle Bottom Drag Hint (Fades Out Once Dragged or Zoomed In) */}
      <div
        data-testid="turntable-drag-hint"
        className={`pointer-events-none absolute bottom-1.5 left-1/2 -translate-x-1/2 z-30 rounded-full bg-white/80 backdrop-blur-xs border border-black/[0.07] px-3 py-1 font-mono text-[9.5px] sm:text-[10px] tracking-[0.12em] text-[#666666] shadow-xs whitespace-nowrap transition-opacity duration-500 ${
          hasDragged || hideHint ? 'opacity-0' : 'opacity-100'
        }`}
      >
        ← Drag to rotate 360° →
      </div>
    </div>
  );
}
