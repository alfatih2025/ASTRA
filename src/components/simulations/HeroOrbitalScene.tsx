import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { RotateCcw } from 'lucide-react';
import { SOLAR_SYSTEM_PLANETS, type SolarPlanetSpec } from '../../utils/solarSystemData';
import { buildMilkyWayAssembly, createSoftGlowTexture } from '../../utils/buildMilkyWayScene';
import type { SolarSystemLiveResponse } from '../../types/solarSystem';

export type SceneMode = 'solar' | 'milkyway';
export type TimeMode = 'live' | 'fast';

interface HeroOrbitalSceneProps {
  liveData?: SolarSystemLiveResponse | null;
  isLoadingLive?: boolean;
}

function detectSoftwareWebGl(): boolean {
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2') ?? canvas.getContext('webgl');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param));
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

function createStarSurfaceTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createLinearGradient(0, 0, 256, 128);
    grad.addColorStop(0, '#ffae42');
    grad.addColorStop(0.5, '#ffe8b8');
    grad.addColorStop(1, '#ff9d2e');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 256, 128);

    for (let i = 0; i < 240; i++) {
      const px = Math.abs((Math.sin(i * 12.9898) * 43758.5453) % 1) * 256;
      const py = Math.abs((Math.sin(i * 78.233) * 19837.31) % 1) * 128;
      const r = 1.5 + (i % 5);
      ctx.fillStyle = i % 2 === 0 ? 'rgba(255, 252, 224, 0.28)' : 'rgba(205, 95, 20, 0.24)';
      ctx.beginPath();
      ctx.arc(px, py, r, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  return tex;
}

function createProceduralPlanetTexture(spec: SolarPlanetSpec): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    const fallback = new THREE.CanvasTexture(canvas);
    fallback.colorSpace = THREE.SRGBColorSpace;
    return fallback;
  }

  ctx.fillStyle = spec.color;
  ctx.fillRect(0, 0, 256, 128);

  if (spec.textureKind === 'mercury') {
    for (let i = 0; i < 65; i++) {
      const x = Math.abs((Math.sin(i * 17.3) * 43758.5) % 1) * 256;
      const y = Math.abs((Math.sin(i * 41.9) * 19837.3) % 1) * 128;
      const r = 2 + (i % 7);
      ctx.fillStyle = i % 2 === 0 ? 'rgba(90, 86, 82, 0.42)' : 'rgba(195, 190, 184, 0.28)';
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (spec.textureKind === 'venus') {
    for (let i = 0; i < 18; i++) {
      ctx.fillStyle = i % 2 === 0 ? 'rgba(246, 224, 178, 0.34)' : 'rgba(182, 126, 58, 0.28)';
      ctx.fillRect(0, (i / 18) * 128, 256, 5 + (i % 4));
    }
  } else if (spec.textureKind === 'earth') {
    const ocean = ctx.createLinearGradient(0, 0, 0, 128);
    ocean.addColorStop(0, '#cfe8ff');
    ocean.addColorStop(0.14, '#1d4ed8');
    ocean.addColorStop(0.5, '#0284c7');
    ocean.addColorStop(0.86, '#1e40af');
    ocean.addColorStop(1, '#dbeafe');
    ctx.fillStyle = ocean;
    ctx.fillRect(0, 0, 256, 128);
    // Stylized continents
    ctx.fillStyle = '#2d9354';
    const blobs = [
      [58, 42, 22, 15],
      [75, 68, 16, 20],
      [135, 38, 28, 16],
      [148, 66, 18, 22],
      [196, 52, 26, 14],
      [212, 86, 14, 10],
    ];
    for (const [bx, by, rx, ry] of blobs) {
      ctx.beginPath();
      ctx.ellipse(bx, by, rx, ry, 0.25, 0, Math.PI * 2);
      ctx.fill();
    }
    // Thin white cloud wisps
    ctx.fillStyle = 'rgba(255,255,255,0.28)';
    for (let i = 0; i < 14; i++) {
      const cx = Math.abs((Math.sin(i * 23.1) * 43758.5) % 1) * 256;
      const cy = 18 + Math.abs((Math.sin(i * 11.7) * 19837.3) % 1) * 92;
      ctx.beginPath();
      ctx.ellipse(cx, cy, 16 + (i % 8), 3, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (spec.textureKind === 'mars') {
    ctx.fillStyle = '#c85a32';
    ctx.fillRect(0, 0, 256, 128);
    for (let i = 0; i < 32; i++) {
      const x = Math.abs((Math.sin(i * 27.3) * 43758.5) % 1) * 256;
      const y = Math.abs((Math.sin(i * 51.9) * 19837.3) % 1) * 128;
      ctx.fillStyle = i % 3 === 0 ? 'rgba(92, 34, 18, 0.35)' : 'rgba(232, 134, 86, 0.3)';
      ctx.beginPath();
      ctx.ellipse(x, y, 8 + (i % 12), 5 + (i % 5), 0.1, 0, Math.PI * 2);
      ctx.fill();
    }
    // Polar caps
    ctx.fillStyle = 'rgba(244, 240, 236, 0.72)';
    ctx.fillRect(0, 0, 256, 8);
    ctx.fillRect(0, 121, 256, 7);
  } else if (spec.textureKind === 'jupiter') {
    const bandColors = [
      '#c9a27e',
      '#a86844',
      '#e2c9a6',
      '#8f4f32',
      '#d9b58d',
      '#b87b53',
      '#ead5b7',
      '#9c5e3f',
      '#d4ad86',
      '#7f4b32',
    ];
    for (let i = 0; i < 20; i++) {
      ctx.fillStyle = bandColors[i % bandColors.length];
      ctx.fillRect(0, (i / 20) * 128, 256, 7);
    }
    // Great Red Spot
    ctx.fillStyle = '#a83c26';
    ctx.beginPath();
    ctx.ellipse(158, 78, 18, 10, 0.08, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(240, 200, 165, 0.5)';
    ctx.lineWidth = 2;
    ctx.stroke();
  } else if (spec.textureKind === 'saturn') {
    const bands = ['#dec791', '#c7af76', '#ead8a8', '#b89f69', '#e3cea0'];
    for (let i = 0; i < 16; i++) {
      ctx.fillStyle = bands[i % bands.length];
      ctx.fillRect(0, (i / 16) * 128, 256, 9);
    }
  } else if (spec.textureKind === 'uranus') {
    const grad = ctx.createLinearGradient(0, 0, 0, 128);
    grad.addColorStop(0, '#9ae6f5');
    grad.addColorStop(0.5, '#6ecbe0');
    grad.addColorStop(1, '#4ca8bf');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 256, 128);
  } else if (spec.textureKind === 'neptune') {
    const grad = ctx.createLinearGradient(0, 0, 0, 128);
    grad.addColorStop(0, '#2c5ce0');
    grad.addColorStop(0.45, '#1e42b8');
    grad.addColorStop(1, '#172e8a');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 256, 128);
    ctx.fillStyle = 'rgba(135, 195, 255, 0.25)';
    for (let i = 0; i < 8; i++) {
      ctx.fillRect(0, 14 + i * 13, 256, 3);
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createSaturnRingTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 16;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createLinearGradient(0, 0, 256, 0);
    grad.addColorStop(0.0, 'rgba(180,160,120,0.0)');
    grad.addColorStop(0.12, 'rgba(218,196,150,0.72)');
    grad.addColorStop(0.36, 'rgba(235,216,174,0.92)');
    grad.addColorStop(0.48, 'rgba(40,34,26,0.12)'); // Cassini division
    grad.addColorStop(0.54, 'rgba(210,188,142,0.75)');
    grad.addColorStop(0.84, 'rgba(195,175,134,0.48)');
    grad.addColorStop(1.0, 'rgba(160,145,115,0.0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 256, 16);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function buildOrbitRingLine(radius: number, color: string, opacity: number): THREE.LineLoop {
  const segments = 128;
  const points: THREE.Vector3[] = [];
  for (let i = 0; i < segments; i++) {
    const a = (i / segments) * Math.PI * 2;
    points.push(new THREE.Vector3(Math.cos(a) * radius, 0, Math.sin(a) * radius));
  }
  const geo = new THREE.BufferGeometry().setFromPoints(points);
  const mat = new THREE.LineBasicMaterial({ color, transparent: true, opacity });
  return new THREE.LineLoop(geo, mat);
}

export function HeroOrbitalScene({ liveData = null, isLoadingLive = false }: HeroOrbitalSceneProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [mode, setMode] = useState<SceneMode>('solar');
  const [timeMode, setTimeMode] = useState<TimeMode>('live');
  const modeRef = useRef<SceneMode>('solar');
  const timeModeRef = useRef<TimeMode>('live');
  const liveDataRef = useRef<SolarSystemLiveResponse | null>(liveData);
  const applyLiveAnglesRef = useRef<(() => void) | null>(null);
  const resetCameraFnRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    modeRef.current = mode;
    if (resetCameraFnRef.current) {
      resetCameraFnRef.current();
    }
  }, [mode]);

  useEffect(() => {
    timeModeRef.current = timeMode;
    if (timeMode === 'live' && applyLiveAnglesRef.current) {
      applyLiveAnglesRef.current();
    }
  }, [timeMode]);

  useEffect(() => {
    liveDataRef.current = liveData;
    if (liveData && applyLiveAnglesRef.current) {
      applyLiveAnglesRef.current();
    }
  }, [liveData]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = detectSoftwareWebGl();
    const width = container.clientWidth || 540;
    const height = container.clientHeight || 380;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#070C1B');

    const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 160);
    camera.position.set(0, 11.2, 18.8);

    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      powerPreference: 'high-performance',
    });
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.setSize(width, height);
    renderer.shadowMap.enabled = false;
    container.appendChild(renderer.domElement);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.06;
    controls.enablePan = false;
    controls.minDistance = 6.5;
    controls.maxDistance = 38;
    controls.target.set(0, 0, 0);
    controls.update();

    const applyModeCamera = () => {
      if (modeRef.current === 'solar') {
        camera.position.set(0, 11.2, 18.8);
      } else {
        camera.position.set(0, 13.8, 17.5);
      }
      controls.target.set(0, 0, 0);
      controls.update();
    };
    resetCameraFnRef.current = applyModeCamera;

    // Studio environment reflection
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envTarget = pmremGenerator.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envTarget.texture;
    pmremGenerator.dispose();

    // Background deep starfield shared by both modes
    const bgCount = 650;
    const bgPos = new Float32Array(bgCount * 3);
    for (let i = 0; i < bgCount; i++) {
      const theta = Math.abs((Math.sin(i * 19.19) * 43758.5453) % 1) * Math.PI * 2;
      const phi = Math.acos(2 * Math.abs((Math.sin(i * 73.7) * 19837.3) % 1) - 1);
      const radius = 38 + (i % 32);
      bgPos[i * 3] = radius * Math.sin(phi) * Math.cos(theta);
      bgPos[i * 3 + 1] = radius * Math.cos(phi);
      bgPos[i * 3 + 2] = radius * Math.sin(phi) * Math.sin(theta);
    }
    const bgGeo = new THREE.BufferGeometry();
    bgGeo.setAttribute('position', new THREE.BufferAttribute(bgPos, 3));
    const bgMat = new THREE.PointsMaterial({
      color: '#dce9ff',
      size: 0.14,
      transparent: true,
      opacity: 0.65,
    });
    scene.add(new THREE.Points(bgGeo, bgMat));

    // Lighting rig
    const hemiLight = new THREE.HemisphereLight('#78a6ff', '#0b142c', 0.72);
    scene.add(hemiLight);

    const sunPointLight = new THREE.PointLight('#ffdfad', 28, 42, 1.15);
    sunPointLight.position.set(0, 0, 0);
    scene.add(sunPointLight);

    const rimLight = new THREE.DirectionalLight('#42d9ff', 0.9);
    rimLight.position.set(-10, 8, -10);
    scene.add(rimLight);

    // ====================
    // GROUP 1: SOLAR SYSTEM (ALL 8 PLANETS + MOON + ASTEROID BELT)
    // ====================
    const solarGroup = new THREE.Group();
    scene.add(solarGroup);

    const disposableTextures: THREE.Texture[] = [];

    // Multi-layer Sun
    const sunTex = createStarSurfaceTexture();
    disposableTextures.push(sunTex);
    const sunMesh = new THREE.Mesh(
      new THREE.SphereGeometry(1.18, 32, 24),
      new THREE.MeshStandardMaterial({
        color: 0xffffff,
        map: sunTex,
        emissive: new THREE.Color('#ffa834'),
        emissiveIntensity: 1.05,
        roughness: 0.7,
        metalness: 0.05,
      })
    );
    solarGroup.add(sunMesh);

    const sunCoronaTex = createSoftGlowTexture(
      'rgba(255,220,145,0.72)',
      'rgba(255,140,40,0.22)'
    );
    disposableTextures.push(sunCoronaTex);
    const sunCorona = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: sunCoronaTex,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      })
    );
    sunCorona.scale.set(4.5, 4.5, 1);
    solarGroup.add(sunCorona);

    // Asteroid belt between Mars (4.05) and Jupiter (5.45)
    const asteroidCount = 340;
    const asteroidPositions = new Float32Array(asteroidCount * 3);
    for (let i = 0; i < asteroidCount; i++) {
      const a = Math.abs((Math.sin(i * 41.3) * 43758.54) % 1) * Math.PI * 2;
      const r = 4.48 + Math.abs((Math.sin(i * 19.7) * 19837.3) % 1) * 0.56;
      const y = (Math.abs((Math.sin(i * 73.1) * 91823.2) % 1) - 0.5) * 0.22;
      asteroidPositions[i * 3] = Math.cos(a) * r;
      asteroidPositions[i * 3 + 1] = y;
      asteroidPositions[i * 3 + 2] = Math.sin(a) * r;
    }
    const asteroidGeo = new THREE.BufferGeometry();
    asteroidGeo.setAttribute('position', new THREE.BufferAttribute(asteroidPositions, 3));
    const asteroidMat = new THREE.PointsMaterial({
      color: '#9baac4',
      size: 0.06,
      transparent: true,
      opacity: 0.58,
    });
    const asteroidBelt = new THREE.Points(asteroidGeo, asteroidMat);
    solarGroup.add(asteroidBelt);

    const saturnRingTex = createSaturnRingTexture();
    disposableTextures.push(saturnRingTex);

    interface PlanetRuntime {
      spec: SolarPlanetSpec;
      orbitPivot: THREE.Group;
      planetGroup: THREE.Group;
      bodyMesh: THREE.Mesh;
      moonPivot?: THREE.Group;
      angle: number;
    }

    const planetRuntimes: PlanetRuntime[] = [];

    for (const spec of SOLAR_SYSTEM_PLANETS) {
      const orbitPivot = new THREE.Group();
      orbitPivot.rotation.z = THREE.MathUtils.degToRad(spec.inclinationDeg);
      solarGroup.add(orbitPivot);

      const orbitLine = buildOrbitRingLine(
        spec.sceneOrbitRadius,
        spec.id === 'earth' ? '#42d9ff' : spec.id === 'saturn' || spec.id === 'jupiter' ? '#9177ff' : '#647aa3',
        spec.id === 'earth' ? 0.65 : 0.34
      );
      orbitPivot.add(orbitLine);

      const planetGroup = new THREE.Group();
      const tex = createProceduralPlanetTexture(spec);
      disposableTextures.push(tex);

      const bodyGeo = new THREE.SphereGeometry(spec.sceneRadius, 24, 18);
      const bodyMat = new THREE.MeshStandardMaterial({
        color: 0xffffff,
        map: tex,
        roughness: spec.textureKind === 'jupiter' || spec.textureKind === 'saturn' ? 0.72 : 0.55,
        metalness: 0.08,
      });
      const bodyMesh = new THREE.Mesh(bodyGeo, bodyMat);
      bodyMesh.rotation.z = THREE.MathUtils.degToRad(spec.axialTiltDeg);
      planetGroup.add(bodyMesh);

      // Thin atmospheric rim shell for Earth & Venus
      if (spec.id === 'earth' || spec.id === 'venus') {
        const atmo = new THREE.Mesh(
          new THREE.SphereGeometry(spec.sceneRadius * 1.12, 20, 14),
          new THREE.MeshBasicMaterial({
            color: spec.id === 'earth' ? '#60c8ff' : '#f2d08f',
            transparent: true,
            opacity: 0.22,
            depthWrite: false,
          })
        );
        planetGroup.add(atmo);
      }

      // Rings for Saturn & Uranus
      if (spec.hasRing && spec.ringInnerRatio && spec.ringOuterRatio) {
        const ringGeo = new THREE.RingGeometry(
          spec.sceneRadius * spec.ringInnerRatio,
          spec.sceneRadius * spec.ringOuterRatio,
          64
        );
        // Map UVs radially so linear ring gradient texture wraps cleanly
        const pos = ringGeo.attributes.position;
        const uv = ringGeo.attributes.uv;
        const inner = spec.sceneRadius * spec.ringInnerRatio;
        const outer = spec.sceneRadius * spec.ringOuterRatio;
        for (let i = 0; i < pos.count; i++) {
          const vx = pos.getX(i);
          const vy = pos.getY(i);
          const dist = Math.hypot(vx, vy);
          uv.setXY(i, (dist - inner) / (outer - inner), 0.5);
        }

        const ringMat =
          spec.id === 'saturn'
            ? new THREE.MeshStandardMaterial({
                color: 0xffffff,
                map: saturnRingTex,
                transparent: true,
                opacity: 0.9,
                side: THREE.DoubleSide,
                roughness: 0.78,
                metalness: 0.05,
                depthWrite: false,
              })
            : new THREE.MeshBasicMaterial({
                color: spec.ringColor ?? '#9ce0f0',
                transparent: true,
                opacity: 0.42,
                side: THREE.DoubleSide,
                depthWrite: false,
              });

        const ringMesh = new THREE.Mesh(ringGeo, ringMat);
        ringMesh.rotation.x = Math.PI / 2;
        if (spec.id === 'saturn') {
          ringMesh.rotation.y = THREE.MathUtils.degToRad(26.73);
        } else {
          ringMesh.rotation.y = THREE.MathUtils.degToRad(82);
        }
        planetGroup.add(ringMesh);
      }

      // Earth's Moon
      let moonPivot: THREE.Group | undefined;
      if (spec.hasMoon) {
        moonPivot = new THREE.Group();
        const moonMesh = new THREE.Mesh(
          new THREE.SphereGeometry(0.055, 14, 10),
          new THREE.MeshStandardMaterial({
            color: '#cbd5e1',
            roughness: 0.85,
            metalness: 0.02,
          })
        );
        moonMesh.position.set(0.42, 0.04, 0);
        moonPivot.add(moonMesh);
        planetGroup.add(moonPivot);
      }

      orbitPivot.add(planetGroup);
      planetRuntimes.push({
        spec,
        orbitPivot,
        planetGroup,
        bodyMesh,
        moonPivot,
        angle: spec.initialAngleRad,
      });
    }

    // Subtle +X vernal equinox reference ray (0° ecliptic longitude)
    const equinoxGeo = new THREE.BufferGeometry().setFromPoints([
      new THREE.Vector3(1.25, 0, 0),
      new THREE.Vector3(9.8, 0, 0),
    ]);
    const equinoxMat = new THREE.LineBasicMaterial({
      color: '#42d9ff',
      transparent: true,
      opacity: 0.25,
    });
    const equinoxLine = new THREE.Line(equinoxGeo, equinoxMat);
    solarGroup.add(equinoxLine);

    const applyLiveAngles = () => {
      const latest = liveDataRef.current;
      if (!latest) return;
      for (const rt of planetRuntimes) {
        const match = latest.planets.find((p) => p.id === rt.spec.id);
        if (match) {
          // Right-handed Y-up: X = r cos(lon), Z = -r sin(lon) so +lon runs counter-clockwise
          rt.angle = -THREE.MathUtils.degToRad(match.eclipticLongitudeDeg);
          rt.planetGroup.position.set(
            Math.cos(rt.angle) * rt.spec.sceneOrbitRadius,
            0,
            Math.sin(rt.angle) * rt.spec.sceneOrbitRadius
          );
        }
      }
    };
    applyLiveAnglesRef.current = applyLiveAngles;
    applyLiveAngles();

    // ====================
    // GROUP 2: MILKY WAY GALAXY
    // ====================
    const milkyWay = buildMilkyWayAssembly();
    milkyWay.group.visible = modeRef.current === 'milkyway';
    scene.add(milkyWay.group);

    // Animation loop (paced cleanly on software WebGL)
    let lastTime = performance.now();
    let frameId = 0;
    let disposed = false;

    const updateScene = (dt: number) => {
      const activeMode = modeRef.current;
      solarGroup.visible = activeMode === 'solar';
      milkyWay.group.visible = activeMode === 'milkyway';

      if (activeMode === 'solar') {
        sunMesh.rotation.y += dt * 0.08;
        const isLiveMode = timeModeRef.current === 'live' && Boolean(liveDataRef.current);
        asteroidBelt.rotation.y -= dt * (isLiveMode ? 0.002 : 0.03);
        for (const rt of planetRuntimes) {
          if (isLiveMode) {
            // True physical angular motion in rad/s: 2π / (periodDays * 86400)
            const realRadPerSec = (Math.PI * 2) / (rt.spec.orbitalPeriodDays * 86400);
            rt.angle -= dt * realRadPerSec;
          } else {
            // Accelerated counter-clockwise Keplerian motion starting from NASA epoch
            rt.angle -= dt * rt.spec.sceneAngularSpeed;
          }
          rt.planetGroup.position.set(
            Math.cos(rt.angle) * rt.spec.sceneOrbitRadius,
            0,
            Math.sin(rt.angle) * rt.spec.sceneOrbitRadius
          );
          rt.bodyMesh.rotation.y += dt * (isLiveMode ? 0.16 : 0.35);
          if (rt.moonPivot) {
            rt.moonPivot.rotation.y += dt * (isLiveMode ? 0.25 : 1.3);
          }
        }
      } else {
        milkyWay.update(dt);
      }
    };

    const afterDraw = (cb: () => void) => {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      if (!gl || typeof gl.fenceSync !== 'function') {
        frameId = window.setTimeout(cb, 85);
        return;
      }
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed) return;
        const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 6);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 85);
        }
      };
      frameId = window.setTimeout(poll, 6);
    };

    updateScene(0);

    const tick = () => {
      if (disposed) return;
      const now = performance.now();
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;

      updateScene(dt);
      controls.update();
      renderer.render(scene, camera);

      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = requestAnimationFrame(tick);
      }
    };

    const handleResize = () => {
      if (!container || disposed) return;
      const w = container.clientWidth || 540;
      const h = container.clientHeight || 380;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };

    window.addEventListener('resize', handleResize);
    tick();

    return () => {
      disposed = true;
      resetCameraFnRef.current = null;
      applyLiveAnglesRef.current = null;
      window.removeEventListener('resize', handleResize);
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      controls.dispose();
      envTarget.dispose();
      milkyWay.dispose();
      disposableTextures.forEach((t) => t.dispose());
      scene.traverse((obj) => {
        if (
          obj instanceof THREE.Mesh ||
          obj instanceof THREE.Points ||
          obj instanceof THREE.LineLoop ||
          obj instanceof THREE.Line
        ) {
          obj.geometry.dispose();
          if (Array.isArray(obj.material)) obj.material.forEach((m) => m.dispose());
          else obj.material.dispose();
        } else if (obj instanceof THREE.Sprite) {
          obj.material.dispose();
        }
      });
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div
      className="flex h-full min-h-[340px] flex-col overflow-hidden rounded-xl border border-[rgba(148,179,255,0.16)] bg-[#070C1B]"
      data-testid="hero-orbital-3d"
    >
      {/* 3D Viewport */}
      <div className="relative flex-1 min-h-[290px] w-full">
        <div
          ref={mountRef}
          className="absolute inset-0 h-full w-full cursor-grab active:cursor-grabbing"
          aria-label={
            mode === 'solar'
              ? 'Visualisasi 3D orbit seluruh 8 planet Tata Surya mengelilingi Matahari'
              : 'Visualisasi 3D spiral Galaksi Bima Sakti dengan lintasan orbit Tata Surya'
          }
        />
        <div className="pointer-events-none absolute top-3 left-3 right-3 flex items-center justify-between gap-2 text-[11px] font-mono text-[#9BAAC4]">
          <span>
            {mode === 'solar'
              ? liveData
                ? timeMode === 'live'
                  ? 'NASA JPL Horizons · Posisi Waktu Nyata'
                  : 'NASA JPL Horizons · Simulasi Dipercepat'
                : isLoadingLive
                  ? 'Menghubungi NASA JPL Horizons...'
                  : '8 Planet Tata Surya · Model Konseptual'
              : 'Galaksi Bima Sakti (Model Konseptual 3D)'}
          </span>
          <span className="hidden sm:inline">Seret untuk memutar · Gulir untuk zoom</span>
        </div>
      </div>

      {/* Bottom control dock (solid fill, zero backdrop-filter over WebGL) */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[rgba(148,179,255,0.14)] bg-[#0D1426] px-3 py-2.5">
        <div
          className="flex items-center gap-1 rounded-lg bg-[#070B18] p-0.5"
          role="tablist"
          aria-label="Pilih mode visualisasi 3D"
        >
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'solar'}
            onClick={() => setMode('solar')}
            className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
              mode === 'solar'
                ? 'bg-[#42D9FF] text-[#070B18]'
                : 'text-[#9BAAC4] hover:text-[#F3F6FF]'
            }`}
          >
            Tata Surya (8 Planet)
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'milkyway'}
            onClick={() => setMode('milkyway')}
            className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
              mode === 'milkyway'
                ? 'bg-[#9177FF] text-[#F3F6FF]'
                : 'text-[#9BAAC4] hover:text-[#F3F6FF]'
            }`}
          >
            Galaksi Bima Sakti
          </button>
        </div>

        <div className="flex items-center gap-2">
          {mode === 'solar' ? (
            <div
              className="flex items-center gap-0.5 rounded-md border border-[rgba(148,179,255,0.16)] bg-[#070B18] p-0.5"
              role="group"
              aria-label="Mode waktu orbit"
            >
              <button
                type="button"
                onClick={() => setTimeMode('live')}
                className={`rounded px-2 py-1 text-[11px] font-medium transition-colors whitespace-nowrap ${
                  timeMode === 'live'
                    ? 'bg-[#111C32] text-[#42D9FF]'
                    : 'text-[#9BAAC4] hover:text-[#F3F6FF]'
                }`}
              >
                NASA Live
              </button>
              <button
                type="button"
                onClick={() => setTimeMode('fast')}
                className={`rounded px-2 py-1 text-[11px] font-medium transition-colors whitespace-nowrap ${
                  timeMode === 'fast'
                    ? 'bg-[#111C32] text-[#9177FF]'
                    : 'text-[#9BAAC4] hover:text-[#F3F6FF]'
                }`}
              >
                Simulasi
              </button>
            </div>
          ) : null}

          <button
            type="button"
            aria-label="Reset sudut kamera 3D"
            onClick={() => resetCameraFnRef.current?.()}
            className="inline-flex items-center gap-1.5 rounded-md border border-[rgba(148,179,255,0.18)] bg-[#111C32] px-2.5 py-1.5 text-xs text-[#9BAAC4] hover:text-[#F3F6FF] hover:border-[#42D9FF]/40 transition-colors whitespace-nowrap"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            Reset
          </button>
        </div>
      </div>

      {/* Honest scientific legend */}
      <div className="border-t border-[rgba(148,179,255,0.1)] bg-[#091022] px-3 py-2 text-[11px] leading-relaxed text-[#9BAAC4]">
        {mode === 'solar' ? (
          <span>
            {liveData
              ? timeMode === 'live'
                ? 'Sudut bujur ekliptika 8 planet diambil langsung dari NASA JPL Horizons (garis sian = arah 0°).'
                : 'Dimulai dari posisi live NASA JPL Horizons lalu dipercepat berlawanan arah jarum jam.'
              : 'Merkurius · Venus · Bumi (+Bulan) · Mars · Jupiter · Saturnus · Uranus · Neptunus.'}{' '}
            <span className="text-[#F3F6FF]/75">
              Skala jarak &amp; ukuran dikompresi agar seluruh orbit terbaca.
            </span>
          </span>
        ) : (
          <span>
            Lingkaran biru-sian menunjukkan lintasan Tata Surya (~26.000 thn cahaya dari pusat).{' '}
            <span className="text-[#F3F6FF]/75">
              Pergerakan live seluruh galaksi tidak tersedia di NASA karena 1 orbit galaktik ≈ 230
              juta tahun.
            </span>
          </span>
        )}
      </div>
    </div>
  );
}
