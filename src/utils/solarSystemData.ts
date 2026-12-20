export interface SolarPlanetSpec {
  id: string;
  name: string;
  semiMajorAu: number;
  /** Radius visual orbit di ruang 3D (terkompresi agar ke-8 planet terlihat jelas) */
  sceneOrbitRadius: number;
  /** Radius bola planet di ruang 3D (tidak berskala linear terhadap Matahari) */
  sceneRadius: number;
  /** Inklinasi orbit terhadap bidang ekliptika (derajat, data NASA Fact Sheet) */
  inclinationDeg: number;
  /** Kemiringan sumbu rotasi (derajat) */
  axialTiltDeg: number;
  /** Periode orbit riil (hari Bumi) untuk menghitung rasio kecepatan Kepler */
  orbitalPeriodDays: number;
  /** Kecepatan sudut visual di adegan 3D (rad/s) */
  sceneAngularSpeed: number;
  /** Sudut awal agar tata letak pertama tampak seimbang */
  initialAngleRad: number;
  color: string;
  accentColor: string;
  textureKind:
    | 'mercury'
    | 'venus'
    | 'earth'
    | 'mars'
    | 'jupiter'
    | 'saturn'
    | 'uranus'
    | 'neptune';
  hasRing?: boolean;
  ringInnerRatio?: number;
  ringOuterRatio?: number;
  ringColor?: string;
  hasMoon?: boolean;
}

/**
 * Seluruh 8 planet Tata Surya dengan data periode orbit & inklinasi riil (NASA Planetary Fact Sheet).
 * Jarak dan radius visual dikompresi agar seluruh 8 lintasan terbaca dalam satu bidang pandang 3D.
 */
export const SOLAR_SYSTEM_PLANETS: SolarPlanetSpec[] = [
  {
    id: 'mercury',
    name: 'Merkurius',
    semiMajorAu: 0.387,
    sceneOrbitRadius: 2.05,
    sceneRadius: 0.13,
    inclinationDeg: 7.0,
    axialTiltDeg: 0.03,
    orbitalPeriodDays: 87.97,
    sceneAngularSpeed: 0.85,
    initialAngleRad: 0.55,
    color: '#a8a29e',
    accentColor: '#78716c',
    textureKind: 'mercury',
  },
  {
    id: 'venus',
    name: 'Venus',
    semiMajorAu: 0.723,
    sceneOrbitRadius: 2.65,
    sceneRadius: 0.19,
    inclinationDeg: 3.39,
    axialTiltDeg: 177.4,
    orbitalPeriodDays: 224.7,
    sceneAngularSpeed: 0.56,
    initialAngleRad: 2.15,
    color: '#e6c28b',
    accentColor: '#c48f4d',
    textureKind: 'venus',
  },
  {
    id: 'earth',
    name: 'Bumi',
    semiMajorAu: 1.0,
    sceneOrbitRadius: 3.35,
    sceneRadius: 0.21,
    inclinationDeg: 0.0,
    axialTiltDeg: 23.44,
    orbitalPeriodDays: 365.25,
    sceneAngularSpeed: 0.42,
    initialAngleRad: -0.75,
    color: '#3b82f6',
    accentColor: '#22c55e',
    textureKind: 'earth',
    hasMoon: true,
  },
  {
    id: 'mars',
    name: 'Mars',
    semiMajorAu: 1.524,
    sceneOrbitRadius: 4.05,
    sceneRadius: 0.16,
    inclinationDeg: 1.85,
    axialTiltDeg: 25.19,
    orbitalPeriodDays: 686.98,
    sceneAngularSpeed: 0.31,
    initialAngleRad: 1.05,
    color: '#d96b43',
    accentColor: '#8c3b20',
    textureKind: 'mars',
  },
  {
    id: 'jupiter',
    name: 'Jupiter',
    semiMajorAu: 5.204,
    sceneOrbitRadius: 5.45,
    sceneRadius: 0.46,
    inclinationDeg: 1.3,
    axialTiltDeg: 3.13,
    orbitalPeriodDays: 4332.59,
    sceneAngularSpeed: 0.18,
    initialAngleRad: 3.55,
    color: '#d4a373',
    accentColor: '#a35d3a',
    textureKind: 'jupiter',
  },
  {
    id: 'saturn',
    name: 'Saturnus',
    semiMajorAu: 9.582,
    sceneOrbitRadius: 6.95,
    sceneRadius: 0.39,
    inclinationDeg: 2.49,
    axialTiltDeg: 26.73,
    orbitalPeriodDays: 10759.22,
    sceneAngularSpeed: 0.13,
    initialAngleRad: 0.3,
    color: '#e5cf9a',
    accentColor: '#b89f69',
    textureKind: 'saturn',
    hasRing: true,
    ringInnerRatio: 1.35,
    ringOuterRatio: 2.25,
    ringColor: '#d9c391',
  },
  {
    id: 'uranus',
    name: 'Uranus',
    semiMajorAu: 19.201,
    sceneOrbitRadius: 8.2,
    sceneRadius: 0.28,
    inclinationDeg: 0.77,
    axialTiltDeg: 97.77,
    orbitalPeriodDays: 30688.5,
    sceneAngularSpeed: 0.09,
    initialAngleRad: 2.75,
    color: '#7dd3e8',
    accentColor: '#3ea2bd',
    textureKind: 'uranus',
    hasRing: true,
    ringInnerRatio: 1.45,
    ringOuterRatio: 1.72,
    ringColor: '#9ce0f0',
  },
  {
    id: 'neptune',
    name: 'Neptunus',
    semiMajorAu: 30.047,
    sceneOrbitRadius: 9.3,
    sceneRadius: 0.27,
    inclinationDeg: 1.77,
    axialTiltDeg: 28.32,
    orbitalPeriodDays: 60182.0,
    sceneAngularSpeed: 0.068,
    initialAngleRad: -1.85,
    color: '#3b6df6',
    accentColor: '#1e3a8a',
    textureKind: 'neptune',
  },
];
