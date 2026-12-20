export type ModuleId =
  | 'overview'
  | 'exoplanets'
  | 'transit'
  | 'gravity'
  | 'spectrum'
  | 'library'
  | 'about';

export interface TransitSimulationParams {
  /** Rasio radius planet terhadap bintang (Rp / Rs), rentang 0.02 - 0.20 */
  radiusRatio: number;
  /** Parameter impak (b) dalam satuan radius bintang, rentang 0 - 0.95 */
  impactParameter: number;
  /** Pengali kecepatan animasi */
  speed: number;
}

export interface LightCurvePoint {
  /** Fase transit ternormalisasi (x dalam satuan radius bintang dari pusat) */
  phase: number;
  /** Fluks bintang ternormalisasi (0 - 1) */
  flux: number;
  /** Jarak pusat planet ke pusat bintang (d / Rs) */
  centerDistance: number;
  /** Luas irisan ternormalisasi terhadap luas cakram bintang */
  overlapFraction: number;
}

export interface TransitMetrics {
  radiusRatio: number;
  impactParameter: number;
  /** Kedalaman transit pendekatan pusat (Rp / Rs)^2 */
  approxCentralDepthFraction: number;
  /** Kedalaman transit minimum aktual dari geometri irisan lingkaran */
  minFlux: number;
  depthFraction: number;
  depthPercent: number;
  depthPpm: number;
  isFullTransit: boolean;
  isGrazing: boolean;
  isNoTransit: boolean;
  ingressPhase: number;
  egressPhase: number;
  durationNormalized: number;
}

export interface GravitySimulationParams {
  /** Massa bintang pusat dalam massa Matahari (M_sun) */
  stellarMassSolar: number;
  /** Radius orbit melingkar dalam satuan astronomi (AU) */
  orbitalRadiusAU: number;
  /** Pengali kecepatan animasi */
  speed: number;
}

export interface GravityMetrics {
  stellarMassSolar: number;
  stellarMassKg: number;
  orbitalRadiusAU: number;
  orbitalRadiusMeters: number;
  orbitalVelocityMs: number;
  orbitalVelocityKms: number;
  orbitalPeriodSeconds: number;
  orbitalPeriodDays: number;
  orbitalPeriodYears: number;
  gravitationalAccelerationMs2: number;
  angularVelocityRadPerDay: number;
}

export interface SpectrumPoint {
  /** Panjang gelombang dalam nanometer (nm) */
  wavelengthNm: number;
  /** Radiansi spektral Planck (W / sr / m^3) */
  spectralRadiance: number;
  /** Intensitas ternormalisasi (0 - 1) terhadap puncak suhu terpilih */
  normalizedIntensity: number;
}

export interface BlackbodyMetrics {
  temperatureK: number;
  peakWavelengthNm: number;
  dominantRegion: string;
  dominantRegionCode: 'UV' | 'VISIBLE' | 'IR';
  spectralClassApprox: string;
  colorHex: string;
  peakRadiance: number;
}
