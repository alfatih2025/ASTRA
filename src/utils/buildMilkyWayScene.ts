import * as THREE from 'three';

function seededRandom(seed: number): number {
  const x = Math.sin(seed * 12.9898 + 78.233) * 43758.5453;
  return x - Math.floor(x);
}

/** Membuat sprite radial lembut agar bintang dan inti galaksi tidak tampak seperti kotak piksel */
export function createSoftGlowTexture(innerRgba: string, midRgba: string): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 64;
  canvas.height = 64;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
    grad.addColorStop(0, innerRgba);
    grad.addColorStop(0.35, midRgba);
    grad.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 64, 64);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export interface MilkyWayAssembly {
  group: THREE.Group;
  orbitingSolarMarker: THREE.Group;
  solarOrbitRadius: number;
  solarOrbitAngle: number;
  update: (dt: number) => void;
  dispose: () => void;
}

/**
 * Membangun model konseptual 3D Galaksi Bima Sakti (spiral berpalang / barred spiral)
 * lengkap dengan inti galaksi, 4 lengan spiral utama + lengan Orion, jalur debu,
 * lintasan orbit Tata Surya mengelilingi pusat galaksi (~26.000 tahun cahaya),
 * serta penanda sistem eksoplanet perwakilan.
 */
export function buildMilkyWayAssembly(): MilkyWayAssembly {
  const group = new THREE.Group();
  const disposableTextures: THREE.Texture[] = [];

  const starCount = 4600;
  const positions = new Float32Array(starCount * 3);
  const colors = new Float32Array(starCount * 3);

  const armCount = 4;
  const galaxyRadius = 11.2;

  const colorCore = new THREE.Color('#ffe2b0');
  const colorInner = new THREE.Color('#f7c08a');
  const colorArmBlue = new THREE.Color('#66b8ff');
  const colorArmCyan = new THREE.Color('#42d9ff');
  const colorArmViolet = new THREE.Color('#9177ff');
  const tmpColor = new THREE.Color();

  for (let i = 0; i < starCount; i++) {
    const u = seededRandom(i * 1.13 + 3);
    const v = seededRandom(i * 2.41 + 11);
    const w = seededRandom(i * 3.17 + 23);
    const yRand = seededRandom(i * 4.71 + 41);

    let x = 0;
    let y = 0;
    let z = 0;

    if (i < 750) {
      // Inti / tonjolan pusat berpalang (central barred bulge)
      const r = Math.pow(u, 1.8) * 2.6;
      const theta = v * Math.PI * 2;
      x = Math.cos(theta) * r * 1.38;
      z = Math.sin(theta) * r * 0.72;
      y = (yRand - 0.5) * 1.1 * Math.exp(-r * 0.55);
      tmpColor.copy(colorCore).lerp(colorInner, Math.min(1, r / 2.4));
    } else {
      // Lengan spiral logaritmik
      const armIndex = i % armCount;
      const r = 1.2 + Math.pow(u, 0.88) * (galaxyRadius - 1.2);
      const spinAngle = r * 0.54;
      const branchAngle = (armIndex / armCount) * Math.PI * 2;

      const spread = (0.14 + (r / galaxyRadius) * 0.38) * (v < 0.5 ? -1 : 1) * Math.pow(w, 1.5);
      const radialJitter = (seededRandom(i * 5.03) - 0.5) * 1.1;

      const angle = branchAngle + spinAngle + spread;
      const rr = Math.max(0.8, r + radialJitter);

      x = Math.cos(angle) * rr;
      z = Math.sin(angle) * rr;
      y = (yRand - 0.5) * (0.28 + 0.55 * Math.exp(-rr * 0.25));

      const t = Math.min(1, rr / galaxyRadius);
      if (t < 0.25) {
        tmpColor.copy(colorCore).lerp(colorInner, t / 0.25);
      } else if (armIndex % 2 === 0) {
        tmpColor.copy(colorInner).lerp(colorArmBlue, (t - 0.25) / 0.75);
      } else {
        tmpColor
          .copy(colorArmCyan)
          .lerp(colorArmViolet, Math.min(1, (t - 0.25) / 0.75));
      }
      // Variasi kecerahan bintang halus
      tmpColor.multiplyScalar(0.65 + seededRandom(i * 6.31) * 0.55);
    }

    positions[i * 3] = x;
    positions[i * 3 + 1] = y;
    positions[i * 3 + 2] = z;

    colors[i * 3] = tmpColor.r;
    colors[i * 3 + 1] = tmpColor.g;
    colors[i * 3 + 2] = tmpColor.b;
  }

  const galaxyGeo = new THREE.BufferGeometry();
  galaxyGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  galaxyGeo.setAttribute('color', new THREE.BufferAttribute(colors, 3));

  const starSpriteTex = createSoftGlowTexture('rgba(255,255,255,1)', 'rgba(200,230,255,0.45)');
  disposableTextures.push(starSpriteTex);

  const galaxyMat = new THREE.PointsMaterial({
    size: 0.24,
    map: starSpriteTex,
    vertexColors: true,
    transparent: true,
    opacity: 0.9,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    sizeAttenuation: true,
  });
  const galaxyPoints = new THREE.Points(galaxyGeo, galaxyMat);
  group.add(galaxyPoints);

  // Inti galaksi bercahaya (Sagittarius A* region)
  const coreGlowTex = createSoftGlowTexture('rgba(255,244,214,0.95)', 'rgba(255,190,110,0.35)');
  disposableTextures.push(coreGlowTex);
  const coreSpriteMat = new THREE.SpriteMaterial({
    map: coreGlowTex,
    transparent: true,
    opacity: 0.9,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const coreSprite = new THREE.Sprite(coreSpriteMat);
  coreSprite.scale.set(5.4, 3.6, 1);
  group.add(coreSprite);

  // Jalur orbit Matahari & seluruh 8 planet mengelilingi pusat Galaksi (~26.000 tahun cahaya)
  const solarOrbitRadius = 5.95;
  const galacticOrbitGeo = new THREE.TorusGeometry(solarOrbitRadius, 0.025, 8, 128);
  const galacticOrbitMat = new THREE.MeshBasicMaterial({
    color: '#42d9ff',
    transparent: true,
    opacity: 0.6,
  });
  const galacticOrbitRing = new THREE.Mesh(galacticOrbitGeo, galacticOrbitMat);
  galacticOrbitRing.rotation.x = Math.PI / 2;
  group.add(galacticOrbitRing);

  // Penanda sistem Tata Surya (Matahari + 2 cincin mini melambangkan seluruh 8 planet)
  const orbitingSolarMarker = new THREE.Group();
  const sunDotGeo = new THREE.SphereGeometry(0.16, 16, 12);
  const sunDotMat = new THREE.MeshBasicMaterial({ color: '#ffe4a0' });
  orbitingSolarMarker.add(new THREE.Mesh(sunDotGeo, sunDotMat));

  const miniOrbitGeo = new THREE.TorusGeometry(0.46, 0.015, 6, 48);
  const miniOrbitMat = new THREE.MeshBasicMaterial({
    color: '#42d9ff',
    transparent: true,
    opacity: 0.9,
  });
  const miniOrbit = new THREE.Mesh(miniOrbitGeo, miniOrbitMat);
  miniOrbit.rotation.x = Math.PI / 2;
  orbitingSolarMarker.add(miniOrbit);

  const outerBeaconGeo = new THREE.TorusGeometry(0.76, 0.012, 6, 48);
  const outerBeaconMat = new THREE.MeshBasicMaterial({
    color: '#9177ff',
    transparent: true,
    opacity: 0.6,
  });
  const outerBeacon = new THREE.Mesh(outerBeaconGeo, outerBeaconMat);
  outerBeacon.rotation.x = Math.PI / 2;
  orbitingSolarMarker.add(outerBeacon);
  group.add(orbitingSolarMarker);

  // Penanda beberapa cincin/wilayah sistem eksoplanet perwakilan di lengan spiral
  const sampleSystems = [
    { angle: 1.45, radius: 5.1, color: '#9177ff' }, // Kepler region (Cygnus direction)
    { angle: 2.35, radius: 6.4, color: '#42d9ff' }, // TRAPPIST / nearby Orion Spur
    { angle: 4.15, radius: 5.6, color: '#328cff' }, // TESS survey zone
    { angle: 5.2, radius: 4.5, color: '#f59e0b' }, // Bulge microlensing zone (OGLE/KMT)
  ];
  for (const sys of sampleSystems) {
    const markerGeo = new THREE.SphereGeometry(0.11, 12, 10);
    const markerMat = new THREE.MeshBasicMaterial({ color: sys.color });
    const m = new THREE.Mesh(markerGeo, markerMat);
    m.position.set(Math.cos(sys.angle) * sys.radius, 0.05, Math.sin(sys.angle) * sys.radius);
    group.add(m);
  }

  let solarOrbitAngle = 0.72;
  orbitingSolarMarker.position.set(
    Math.cos(solarOrbitAngle) * solarOrbitRadius,
    0.04,
    Math.sin(solarOrbitAngle) * solarOrbitRadius
  );

  const update = (dt: number) => {
    group.rotation.y += dt * 0.05;
    solarOrbitAngle += dt * 0.09;
    orbitingSolarMarker.position.set(
      Math.cos(solarOrbitAngle) * solarOrbitRadius,
      0.04,
      Math.sin(solarOrbitAngle) * solarOrbitRadius
    );
  };

  const dispose = () => {
    disposableTextures.forEach((t) => t.dispose());
    group.traverse((obj) => {
      if (obj instanceof THREE.Mesh || obj instanceof THREE.Points) {
        obj.geometry.dispose();
        if (Array.isArray(obj.material)) obj.material.forEach((m) => m.dispose());
        else obj.material.dispose();
      } else if (obj instanceof THREE.Sprite) {
        obj.material.dispose();
      }
    });
  };

  return { group, orbitingSolarMarker, solarOrbitRadius, solarOrbitAngle, update, dispose };
}
