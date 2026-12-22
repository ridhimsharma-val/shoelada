import { RefreshCcw, RotateCw } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import type { Sneaker, SneakerColorway } from '../../data/sneakers';

interface Sneaker360ViewerProps {
  sneaker: Sneaker;
  colorway: SneakerColorway;
}

// Slight elevated 3/4 side-profile angle so depth, collar cavity & laces read immediately
const DEFAULT_CAMERA_POS = new THREE.Vector3(0.42, 0.56, 3.25);
const DEFAULT_TARGET = new THREE.Vector3(0, 0.06, 0);

interface ProceduralHandles {
  root: THREE.Group;
  upperMaterials: THREE.MeshStandardMaterial[];
  accentMaterials: THREE.MeshStandardMaterial[];
  laceMaterials: THREE.MeshStandardMaterial[];
}

function isDarkColor(color: THREE.Color): boolean {
  return 0.2126 * color.r + 0.7152 * color.g + 0.0722 * color.b < 0.14;
}

function getSoleColorHex(sneakerId: Sneaker['id']): string {
  switch (sneakerId) {
    case '03':
      return '#c49664';
    case '02':
      return '#e1d7c6';
    case '04':
    case '05':
      return '#ece5d6';
    default:
      return '#e6e6e3';
  }
}

/**
 * Generates an organic anatomical sneaker plan-view footprint (heel at -X, rounded toe at +X).
 */
function createFootprintShape(scaleX = 1, scaleZ = 1): THREE.Shape {
  const s = new THREE.Shape();
  s.moveTo(-0.96 * scaleX, 0);
  s.bezierCurveTo(
    -0.96 * scaleX,
    0.31 * scaleZ,
    -0.66 * scaleX,
    0.33 * scaleZ,
    -0.28 * scaleX,
    0.29 * scaleZ
  );
  s.bezierCurveTo(
    0.04 * scaleX,
    0.26 * scaleZ,
    0.48 * scaleX,
    0.37 * scaleZ,
    0.86 * scaleX,
    0.27 * scaleZ
  );
  s.bezierCurveTo(
    1.12 * scaleX,
    0.2 * scaleZ,
    1.12 * scaleX,
    -0.2 * scaleZ,
    0.86 * scaleX,
    -0.27 * scaleZ
  );
  s.bezierCurveTo(
    0.48 * scaleX,
    -0.37 * scaleZ,
    0.04 * scaleX,
    -0.26 * scaleZ,
    -0.28 * scaleX,
    -0.29 * scaleZ
  );
  s.bezierCurveTo(
    -0.66 * scaleX,
    -0.33 * scaleZ,
    -0.96 * scaleX,
    -0.31 * scaleZ,
    -0.96 * scaleX,
    0
  );
  return s;
}

/**
 * Sculpts extruded footprint geometry (rotated into XZ plane with Y up) to apply heel taper,
 * midsole rocker curve, or contoured sneaker vamp/collar profile without boxy edges.
 */
function sculptGeometry(
  geo: THREE.BufferGeometry,
  transform: (x: number, y: number, z: number) => [number, number, number]
) {
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const [nx, ny, nz] = transform(pos.getX(i), pos.getY(i), pos.getZ(i));
    pos.setXYZ(i, nx, ny, nz);
  }
  pos.needsUpdate = true;
  geo.computeVertexNormals();
}

function buildProceduralSneaker(
  sneaker: Sneaker,
  colorway: SneakerColorway
): ProceduralHandles {
  const root = new THREE.Group();
  // Frame cleanly inside viewport across desktop & mobile
  root.scale.setScalar(0.84);
  root.position.set(0, -0.02, 0);

  const upperMaterials: THREE.MeshStandardMaterial[] = [];
  const accentMaterials: THREE.MeshStandardMaterial[] = [];
  const laceMaterials: THREE.MeshStandardMaterial[] = [];

  const isSmoothLeather = sneaker.id === '01' || sneaker.id === '06';
  const isChunkyRunner = sneaker.id === '02' || sneaker.id === '05';
  const baseColor = new THREE.Color(colorway.hex);
  const accentColor = baseColor.clone().multiplyScalar(0.82);

  const upperMat = new THREE.MeshStandardMaterial({
    color: baseColor,
    roughness: isSmoothLeather ? 0.44 : 0.82,
    metalness: 0.04,
  });
  upperMaterials.push(upperMat);

  const accentMat = new THREE.MeshStandardMaterial({
    color: accentColor,
    roughness: isSmoothLeather ? 0.5 : 0.86,
    metalness: 0.03,
  });
  accentMaterials.push(accentMat);

  const midsoleMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color(sneaker.id === '06' ? '#f6f6f4' : '#f3eee3'),
    roughness: 0.56,
    metalness: 0.02,
  });

  const outsoleMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color(getSoleColorHex(sneaker.id)),
    roughness: 0.74,
    metalness: 0.02,
  });

  const liningMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#1c1c1e'),
    roughness: 0.9,
    metalness: 0.02,
  });

  const laceMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color(isDarkColor(baseColor) ? '#3a3a3e' : '#f8f6f1'),
    roughness: 0.72,
    metalness: 0.02,
  });
  laceMaterials.push(laceMat);

  // Toe-spring curve shared across sole layers
  const toeLift = (x: number) => Math.max(0, x - 0.52) * Math.max(0, x - 0.52) * 0.22;

  // 1. Outsole Rubber Base (organic footprint, tapered toe rocker, sculpted tread lugs)
  const outsoleGeo = new THREE.ExtrudeGeometry(createFootprintShape(1.0, 1.0), {
    depth: 0.045,
    bevelEnabled: true,
    bevelThickness: 0.014,
    bevelSize: 0.012,
    bevelSegments: 4,
    curveSegments: 28,
  });
  outsoleGeo.rotateX(-Math.PI / 2);
  sculptGeometry(outsoleGeo, (x, y, z) => [x, y - 0.34 + toeLift(x), z]);

  const outsoleMesh = new THREE.Mesh(outsoleGeo, outsoleMat);
  outsoleMesh.castShadow = true;
  outsoleMesh.receiveShadow = true;
  root.add(outsoleMesh);

  // Tread cross-bars following footprint width
  [
    { x: -0.72, w: 0.44 },
    { x: -0.52, w: 0.48 },
    { x: 0.24, w: 0.48 },
    { x: 0.46, w: 0.54 },
    { x: 0.68, w: 0.48 },
  ].forEach((bar) => {
    const lug = new THREE.Mesh(
      new THREE.BoxGeometry(0.055, 0.018, bar.w),
      outsoleMat
    );
    lug.position.set(bar.x, -0.35 + toeLift(bar.x), 0);
    root.add(lug);
  });

  // 2. Contoured Architectural Midsole (extruded from the SAME organic footprint -> ZERO boxy corners!)
  const soleThickness = isChunkyRunner ? 0.21 : 0.16;
  const midsoleGeo = new THREE.ExtrudeGeometry(createFootprintShape(1.01, 1.01), {
    depth: soleThickness,
    bevelEnabled: true,
    bevelThickness: 0.038,
    bevelSize: 0.025,
    bevelSegments: 6,
    curveSegments: 28,
  });
  midsoleGeo.rotateX(-Math.PI / 2);
  sculptGeometry(midsoleGeo, (x, y, z) => {
    const t = Math.max(0, Math.min(1, y / soleThickness));
    // Heel tapers taller at rear & slopes gently down toward forefoot + toe spring
    const wedge = t * (0.045 - x * 0.035);
    const waveBump =
      isChunkyRunner && t > 0.35
        ? Math.sin((x + 0.5) * 3.1) * 0.018 * (Math.abs(z) / 0.34)
        : 0;
    const sidewallTaper = 1 - t * 0.045;
    return [x * (1 - t * 0.012), y - 0.3 + toeLift(x) + wedge + waveBump, z * sidewallTaper];
  });

  const midsoleMesh = new THREE.Mesh(midsoleGeo, midsoleMat);
  midsoleMesh.castShadow = true;
  midsoleMesh.receiveShadow = true;
  root.add(midsoleMesh);

  // Subtle lateral midsole wave accent stripe for runner silhouettes
  if (isChunkyRunner) {
    [-1, 1].forEach((side) => {
      const waveCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(-0.82, -0.17, side * 0.3),
        new THREE.Vector3(-0.34, -0.12, side * 0.295),
        new THREE.Vector3(0.22, -0.19, side * 0.32),
        new THREE.Vector3(0.72, -0.19, side * 0.295),
      ]);
      const waveGeo = new THREE.TubeGeometry(waveCurve, 24, 0.016, 8, false);
      const waveMesh = new THREE.Mesh(waveGeo, accentMat);
      waveMesh.scale.y = 0.65;
      root.add(waveMesh);
    });
  }

  // 3. Sculpted Upper Shell (organic footprint extruded & contoured to slope smoothly into toe box & ankle throat!)
  const upperHeight = 0.44;
  const upperGeo = new THREE.ExtrudeGeometry(
    createFootprintShape(0.95, 0.94),
    {
      depth: upperHeight,
      bevelEnabled: true,
      bevelThickness: 0.045,
      bevelSize: 0.025,
      bevelSegments: 6,
      curveSegments: 28,
      steps: 2,
    }
  );
  upperGeo.rotateX(-Math.PI / 2);

  sculptGeometry(upperGeo, (x, y, z) => {
    const t = Math.max(0, Math.min(1, y / upperHeight));
    // Smooth toe-box ramp: forefoot height drops cleanly toward +X
    const toeRamp =
      x > 0.05
        ? Math.pow(Math.min(1, (x - 0.05) / 1.02), 1.32) * 0.31
        : 0;
    // Dip ankle saddle cleanly between heel (-0.75) and tongue throat (-0.12)
    const collarDip =
      x < -0.1 && x > -0.78
        ? Math.sin(((x + 0.78) / 0.68) * Math.PI) * 0.075
        : 0;
    // Slight inward pinch near top for ergonomic collar hug
    const topPinchZ = 1 - Math.pow(t, 1.45) * (x > 0 ? 0.26 : 0.2);
    const baseY = -0.11 + toeLift(x);
    const localHeight = Math.max(0.05, upperHeight - toeRamp - collarDip);
    return [
      x * (1 - t * 0.04),
      baseY + t * localHeight,
      z * topPinchZ,
    ];
  });

  const upperMesh = new THREE.Mesh(upperGeo, upperMat);
  upperMesh.castShadow = true;
  upperMesh.receiveShadow = true;
  root.add(upperMesh);

  // 4. Layered Heel Stabilizer Counter (wraps flush around rear heel footprint)
  const heelShape = new THREE.Shape();
  heelShape.moveTo(-0.96, 0);
  heelShape.bezierCurveTo(-0.96, 0.3, -0.72, 0.31, -0.52, 0.285);
  heelShape.lineTo(-0.56, -0.285);
  heelShape.bezierCurveTo(-0.72, -0.31, -0.96, -0.3, -0.96, 0);

  const heelGeo = new THREE.ExtrudeGeometry(heelShape, {
    depth: 0.25,
    bevelEnabled: true,
    bevelThickness: 0.032,
    bevelSize: 0.02,
    bevelSegments: 5,
    curveSegments: 24,
  });
  heelGeo.rotateX(-Math.PI / 2);
  sculptGeometry(heelGeo, (x, y, z) => {
    const t = Math.max(0, Math.min(1, y / 0.25));
    return [x * (0.975 - t * 0.02), y - 0.12, z * (0.965 - t * 0.14)];
  });
  const heelMesh = new THREE.Mesh(heelGeo, accentMat);
  heelMesh.castShadow = true;
  root.add(heelMesh);

  // Side Quarter Panel Overlays hugging side flanks cleanly
  [-1, 1].forEach((side) => {
    const quarterCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.46, -0.06, side * 0.275),
      new THREE.Vector3(-0.24, 0.06, side * 0.26),
      new THREE.Vector3(0.05, 0.14, side * 0.245),
      new THREE.Vector3(0.32, 0.02, side * 0.295),
      new THREE.Vector3(0.56, -0.07, side * 0.31),
    ]);
    const quarterGeo = new THREE.TubeGeometry(quarterCurve, 22, 0.026, 8, false);
    const quarterMesh = new THREE.Mesh(quarterGeo, accentMat);
    quarterMesh.scale.z = 0.42;
    root.add(quarterMesh);
  });

  // 5. Padded Ankle Collar Rim & Recessed Dark Interior Sockliner
  const collarPoints: THREE.Vector3[] = [];
  const collarSteps = 32;
  for (let i = 0; i < collarSteps; i++) {
    const ang = (i / collarSteps) * Math.PI * 2;
    const cx = -0.45 + Math.cos(ang) * 0.33;
    const cz = Math.sin(ang) * 0.195;
    const cy = 0.29 + Math.pow(Math.max(0, -Math.cos(ang)), 1.5) * 0.065;
    collarPoints.push(new THREE.Vector3(cx, cy, cz));
  }
  const collarCurve = new THREE.CatmullRomCurve3(collarPoints, true);
  const collarGeo = new THREE.TubeGeometry(collarCurve, 44, 0.06, 12, true);
  const collarMesh = new THREE.Mesh(collarGeo, upperMat);
  collarMesh.castShadow = true;
  root.add(collarMesh);

  // Dark Interior Ankle Lining cleanly recessed inside collar rim
  const cavityGeo = new THREE.CylinderGeometry(0.155, 0.135, 0.22, 24);
  const cavityMesh = new THREE.Mesh(cavityGeo, liningMat);
  cavityMesh.scale.set(1.42, 1, 0.78);
  cavityMesh.position.set(-0.46, 0.18, 0);
  root.add(cavityMesh);

  // 6. Sculpted Tongue Emerging cleanly above Throat Valley
  const tongueGeo = new THREE.CapsuleGeometry(0.15, 0.34, 8, 16);
  const tongueMesh = new THREE.Mesh(tongueGeo, upperMat);
  tongueMesh.scale.set(0.32, 1.0, 1.15);
  tongueMesh.rotation.z = -0.68;
  tongueMesh.position.set(-0.1, 0.33, 0);
  tongueMesh.castShadow = true;
  root.add(tongueMesh);

  // Subtle dark woven tongue label patch
  const tagMesh = new THREE.Mesh(
    new THREE.BoxGeometry(0.025, 0.085, 0.13),
    liningMat
  );
  tagMesh.rotation.z = -0.68;
  tagMesh.position.set(-0.04, 0.43, 0);
  root.add(tagMesh);

  // 7. Crisp Elevated Criss-Cross Laces Seated Clearly Across Vamp Slope
  for (let i = 0; i < 5; i++) {
    const t = i / 4;
    const lx = THREE.MathUtils.lerp(-0.04, 0.42, t);
    const ly = THREE.MathUtils.lerp(0.395, 0.23, t);
    const halfW = THREE.MathUtils.lerp(0.165, 0.195, t);

    const curveA = new THREE.CatmullRomCurve3([
      new THREE.Vector3(lx - 0.02, ly - 0.018, -halfW),
      new THREE.Vector3(lx + 0.025, ly + 0.028, 0),
      new THREE.Vector3(lx + 0.075, ly - 0.032, halfW),
    ]);
    const curveB = new THREE.CatmullRomCurve3([
      new THREE.Vector3(lx - 0.02, ly - 0.018, halfW),
      new THREE.Vector3(lx + 0.025, ly + 0.028, 0),
      new THREE.Vector3(lx + 0.075, ly - 0.032, -halfW),
    ]);

    root.add(
      new THREE.Mesh(new THREE.TubeGeometry(curveA, 14, 0.016, 8, false), laceMat)
    );
    root.add(
      new THREE.Mesh(new THREE.TubeGeometry(curveB, 14, 0.016, 8, false), laceMat)
    );
  }

  return {
    root,
    upperMaterials,
    accentMaterials,
    laceMaterials,
  };
}

function disposeObject3D(obj: THREE.Object3D) {
  obj.traverse((child) => {
    const mesh = child as THREE.Mesh;
    if (mesh.geometry) {
      mesh.geometry.dispose();
    }
    if (mesh.material) {
      const mats = Array.isArray(mesh.material)
        ? mesh.material
        : [mesh.material];
      mats.forEach((m) => m.dispose());
    }
  });
}

export function Sneaker360Viewer({
  sneaker,
  colorway,
}: Sneaker360ViewerProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const [hasDragged, setHasDragged] = useState(false);
  const [isAutoRotate, setIsAutoRotate] = useState(false);
  const [webglError, setWebglError] = useState(false);

  const handlesRef = useRef<ProceduralHandles | null>(null);
  const glbGroupRef = useRef<THREE.Object3D | null>(null);
  const controlsRef = useRef<OrbitControls | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const resetLerpRef = useRef(false);
  const autoRotateRef = useRef(isAutoRotate);
  autoRotateRef.current = isAutoRotate;

  const latestColorwayRef = useRef(colorway);
  latestColorwayRef.current = colorway;

  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        canvas,
        alpha: true,
        antialias: true,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglError(true);
      return;
    }

    setWebglError(false);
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
    camera.position.copy(DEFAULT_CAMERA_POS);
    cameraRef.current = camera;

    const controls = new OrbitControls(camera, canvas);
    controls.target.copy(DEFAULT_TARGET);
    controls.enableDamping = true;
    controls.dampingFactor = 0.06;
    controls.enablePan = false;
    controls.minDistance = 2.2;
    controls.maxDistance = 4.5;
    controls.minPolarAngle = 0.18;
    controls.maxPolarAngle = Math.PI * 0.68;
    controls.update();
    controlsRef.current = controls;

    const onControlStart = () => {
      resetLerpRef.current = false;
      setHasDragged(true);
    };
    controls.addEventListener('start', onControlStart);

    const hemiLight = new THREE.HemisphereLight('#ffffff', '#e6e6e6', 0.62);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight('#ffffff', 1.6);
    keyLight.position.set(2.4, 3.8, 2.8);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.camera.near = 0.5;
    keyLight.shadow.camera.far = 12;
    keyLight.shadow.camera.left = -2.2;
    keyLight.shadow.camera.right = 2.2;
    keyLight.shadow.camera.top = 2.2;
    keyLight.shadow.camera.bottom = -2.2;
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

    const procHandles = buildProceduralSneaker(
      sneaker,
      latestColorwayRef.current
    );
    handlesRef.current = procHandles;
    scene.add(procHandles.root);

    let disposed = false;
    const loader = new GLTFLoader();
    fetch(`/models/${sneaker.id}.glb`)
      .then(async (res) => {
        const ct = res.headers.get('content-type') || '';
        if (!res.ok || ct.includes('text/html')) {
          throw new Error('GLB not present');
        }
        const buffer = await res.arrayBuffer();
        if (disposed) return;

        loader.parse(
          buffer,
          '/models/',
          (gltf) => {
            if (disposed) return;
            const model = gltf.scene;
            const box = new THREE.Box3().setFromObject(model);
            const size = new THREE.Vector3();
            box.getSize(size);
            const maxDim = Math.max(size.x, size.y, size.z) || 1;
            const scale = 2.0 / maxDim;
            model.scale.setScalar(scale);

            const center = new THREE.Vector3();
            box.setFromObject(model);
            box.getCenter(center);
            model.position.sub(center);

            model.traverse((child) => {
              const mesh = child as THREE.Mesh;
              if (mesh.isMesh) {
                mesh.castShadow = true;
                mesh.receiveShadow = true;
              }
            });

            scene.remove(procHandles.root);
            disposeObject3D(procHandles.root);
            handlesRef.current = null;
            glbGroupRef.current = model;
            scene.add(model);
          },
          () => {
            // Keep procedural model silently
          }
        );
      })
      .catch(() => {
        // Keep procedural 3D sneaker cleanly
      });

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

    let rafId = 0;
    const renderLoop = () => {
      rafId = window.requestAnimationFrame(renderLoop);

      if (resetLerpRef.current) {
        camera.position.lerp(DEFAULT_CAMERA_POS, 0.12);
        controls.target.lerp(DEFAULT_TARGET, 0.12);
        if (
          camera.position.distanceTo(DEFAULT_CAMERA_POS) < 0.01 &&
          controls.target.distanceTo(DEFAULT_TARGET) < 0.01
        ) {
          camera.position.copy(DEFAULT_CAMERA_POS);
          controls.target.copy(DEFAULT_TARGET);
          resetLerpRef.current = false;
        }
      }

      controls.autoRotate = autoRotateRef.current && !resetLerpRef.current;
      controls.autoRotateSpeed = 1.8;
      controls.update();
      renderer.render(scene, camera);
    };
    renderLoop();

    return () => {
      disposed = true;
      window.cancelAnimationFrame(rafId);
      ro.disconnect();
      controls.removeEventListener('start', onControlStart);
      controls.dispose();
      if (handlesRef.current) {
        disposeObject3D(handlesRef.current.root);
        handlesRef.current = null;
      }
      if (glbGroupRef.current) {
        disposeObject3D(glbGroupRef.current);
        glbGroupRef.current = null;
      }
      shadowGeo.dispose();
      shadowMat.dispose();
      envTarget.dispose();
      pmrem.dispose();
      renderer.dispose();
    };
    // Rebuild scene only when sneaker model changes, preserving orbit on colorway swaps
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sneaker.id]);

  // Live colorway material update without resetting user camera orbit
  useEffect(() => {
    const handles = handlesRef.current;
    if (!handles) return;

    const nextBase = new THREE.Color(colorway.hex);
    const nextAccent = nextBase.clone().multiplyScalar(0.82);
    const nextLace = new THREE.Color(
      isDarkColor(nextBase) ? '#3a3a3e' : '#f8f6f1'
    );

    handles.upperMaterials.forEach((m) => m.color.copy(nextBase));
    handles.accentMaterials.forEach((m) => m.color.copy(nextAccent));
    handles.laceMaterials.forEach((m) => m.color.copy(nextLace));
  }, [colorway.hex, sneaker.id]);

  const handleResetView = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    setIsAutoRotate(false);
    resetLerpRef.current = true;
  };

  if (webglError) {
    return (
      <div
        data-testid="sneaker-360-fallback"
        className="w-full h-full flex items-center justify-center text-center px-6"
      >
        <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#737373]">
          Interactive 3D view requires WebGL acceleration. Switch to STUDIO mode.
        </p>
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      data-testid="sneaker-360-viewer"
      onClick={(e) => e.stopPropagation()}
      className="relative w-full h-full min-h-[230px] sm:min-h-[270px] lg:min-h-0 flex items-center justify-center"
    >
      <canvas
        ref={canvasRef}
        data-testid="sneaker-360-canvas"
        aria-label={`Interactive 360° 3D view of ${sneaker.name} in ${colorway.name}`}
        className="w-full h-full block cursor-grab active:cursor-grabbing outline-none"
      />

      {/* Bottom-center Drag Hint */}
      <div
        data-testid="drag-360-hint"
        className={`pointer-events-none absolute bottom-2 sm:bottom-3 left-[38%] sm:left-1/2 -translate-x-1/2 rounded-full bg-white/85 backdrop-blur-xs border border-black/[0.08] px-3 sm:px-3.5 py-1 font-mono text-[9.5px] sm:text-[10px] uppercase tracking-[0.12em] sm:tracking-[0.14em] text-[#555555] shadow-xs transition-opacity duration-500 whitespace-nowrap ${
          hasDragged ? 'opacity-0' : 'opacity-100'
        }`}
      >
        360° · Drag to inspect
      </div>

      {/* Bottom-right Floating 3D Controls */}
      <div className="absolute bottom-2 sm:bottom-3 right-0 sm:right-2 flex items-center gap-1.5 z-20">
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            setIsAutoRotate((prev) => !prev);
          }}
          aria-pressed={isAutoRotate}
          aria-label="Toggle 3D auto-rotate"
          data-testid="toggle-autorotate-btn"
          className={`w-8 h-8 rounded-full border flex items-center justify-center transition-all cursor-pointer active:scale-95 shadow-xs ${
            isAutoRotate
              ? 'bg-[#111111] text-white border-[#111111]'
              : 'bg-white/85 backdrop-blur-xs text-[#111111] border-black/[0.1] hover:border-black/30'
          }`}
        >
          <RotateCw
            className={`w-3.5 h-3.5 ${isAutoRotate ? 'animate-spin' : ''}`}
            style={isAutoRotate ? { animationDuration: '4s' } : undefined}
            strokeWidth={1.8}
          />
        </button>

        <button
          type="button"
          onClick={handleResetView}
          aria-label="Reset 3D camera view"
          data-testid="reset-360-view-btn"
          className="w-8 h-8 rounded-full bg-white/85 backdrop-blur-xs text-[#111111] border border-black/[0.1] hover:border-black/30 flex items-center justify-center transition-all cursor-pointer active:scale-95 shadow-xs"
        >
          <RefreshCcw className="w-3.5 h-3.5" strokeWidth={1.8} />
        </button>
      </div>
    </div>
  );
}
