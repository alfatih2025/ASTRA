import type { BlackbodyMetrics, SpectrumPoint } from '../../types/simulation';

/** Konstanta fisika SI (CODATA) */
export const PLANCK_CONSTANT_H = 6.62607015e-34; // J s
export const SPEED_OF_LIGHT_C = 2.99792458e8; // m / s
export const BOLTZMANN_CONSTANT_K = 1.380649e-23; // J / K
export const WIEN_CONSTANT_B = 2.897771955e-3; // m K

/**
 * Radiansi spektral Planck B(lambda, T) dalam W sr^-1 m^-3.
 * Menggunakan panjang gelombang dalam meter.
 */
export function calculatePlanckRadiance(wavelengthMeters: number, temperatureK: number): number {
  const lambda = Math.max(1e-9, wavelengthMeters);
  const T = Math.max(100, temperatureK);

  const c1 = 2 * PLANCK_CONSTANT_H * SPEED_OF_LIGHT_C * SPEED_OF_LIGHT_C;
  const exponent = (PLANCK_CONSTANT_H * SPEED_OF_LIGHT_C) / (lambda * BOLTZMANN_CONSTANT_K * T);

  // Hindari overflow exp() pada panjang gelombang sangat pendek
  if (exponent > 700) return 0;

  const denom = Math.pow(lambda, 5) * Math.expm1(exponent);
  if (!Number.isFinite(denom) || denom <= 0) return 0;

  return c1 / denom;
}

/**
 * Hukum Pergeseran Wien: lambda_max = b / T (dikembalikan dalam nanometer).
 */
export function calculateWienPeakNm(temperatureK: number): number {
  const T = Math.max(100, temperatureK);
  return (WIEN_CONSTANT_B / T) * 1e9;
}

/**
 * Menentukan wilayah spektral dominan berdasarkan panjang gelombang puncak.
 */
export function classifySpectralRegion(peakWavelengthNm: number): {
  label: string;
  code: 'UV' | 'VISIBLE' | 'IR';
} {
  if (peakWavelengthNm < 380) {
    return { label: 'Ultraviolet (UV)', code: 'UV' };
  }
  if (peakWavelengthNm <= 750) {
    return { label: 'Cahaya Tampak', code: 'VISIBLE' };
  }
  return { label: 'Inframerah (IR)', code: 'IR' };
}

/**
 * Estimasi kelas spektral bintang deret utama (pendekatan edukatif berdasarkan suhu efektif).
 */
export function estimateSpectralClass(temperatureK: number): string {
  if (temperatureK >= 10_000) return 'B (Biru-Putih)';
  if (temperatureK >= 7_500) return 'A (Putih)';
  if (temperatureK >= 6_000) return 'F (Putih-Kuning)';
  if (temperatureK >= 5_200) return 'G (Kuning seperti Matahari)';
  if (temperatureK >= 3_700) return 'K (Jingga)';
  return 'M (Merah Dingin)';
}

/**
 * Konversi suhu benda hitam (K) ke warna RGB pendekatan (algoritma Tanner Helland)
 * untuk visualisasi warna bintang yang intuitif.
 */
export function temperatureToColorHex(temperatureK: number): string {
  const temp = Math.max(1000, Math.min(40000, temperatureK)) / 100;
  let r: number;
  let g: number;
  let b: number;

  if (temp <= 66) {
    r = 255;
    g = 99.4708025861 * Math.log(temp) - 161.1195681661;
    b = temp <= 19 ? 0 : 138.5177312231 * Math.log(temp - 10) - 305.0447927307;
  } else {
    r = 329.698727446 * Math.pow(temp - 60, -0.1332047592);
    g = 288.1221695283 * Math.pow(temp - 60, -0.0755148492);
    b = 255;
  }

  const clampByte = (v: number) => Math.max(0, Math.min(255, Math.round(v)));
  const toHex = (v: number) => clampByte(v).toString(16).padStart(2, '0');

  return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
}

/**
 * Menghasilkan kurva radiasi Planck ternormalisasi dari 100 nm sampai 3000 nm.
 */
export function generateBlackbodyCurve(
  temperatureK: number,
  minNm = 100,
  maxNm = 3000,
  stepNm = 20
): SpectrumPoint[] {
  const T = Math.max(2500, Math.min(12000, temperatureK));
  const peakNm = calculateWienPeakNm(T);
  const peakRadiance = calculatePlanckRadiance(peakNm * 1e-9, T);

  const rawPoints: { wavelengthNm: number; spectralRadiance: number }[] = [];
  let maxVal = peakRadiance;

  for (let nm = minNm; nm <= maxNm; nm += stepNm) {
    const val = calculatePlanckRadiance(nm * 1e-9, T);
    if (val > maxVal) maxVal = val;
    rawPoints.push({ wavelengthNm: nm, spectralRadiance: val });
  }

  return rawPoints.map((pt) => ({
    wavelengthNm: pt.wavelengthNm,
    spectralRadiance: pt.spectralRadiance,
    normalizedIntensity: maxVal > 0 ? pt.spectralRadiance / maxVal : 0,
  }));
}

export function calculateBlackbodyMetrics(temperatureK: number): BlackbodyMetrics {
  const T = Math.max(2500, Math.min(12000, temperatureK));
  const peakWavelengthNm = calculateWienPeakNm(T);
  const region = classifySpectralRegion(peakWavelengthNm);
  const peakRadiance = calculatePlanckRadiance(peakWavelengthNm * 1e-9, T);

  return {
    temperatureK: T,
    peakWavelengthNm,
    dominantRegion: region.label,
    dominantRegionCode: region.code,
    spectralClassApprox: estimateSpectralClass(T),
    colorHex: temperatureToColorHex(T),
    peakRadiance,
  };
}

export function getBlackbodyExplanation(temperatureK: number): string {
  const metrics = calculateBlackbodyMetrics(temperatureK);
  if (metrics.dominantRegionCode === 'UV') {
    return `Pada suhu tinggi ${Math.round(temperatureK).toLocaleString('id-ID')} K, bintang memancarkan foton berenergi tinggi sehingga puncak radiasi bergeser ke wilayah Ultraviolet (${metrics.peakWavelengthNm.toFixed(0)} nm) dan bintang tampak putih-kebiruan.`;
  }
  if (metrics.dominantRegionCode === 'IR') {
    return `Pada suhu lebih rendah ${Math.round(temperatureK).toLocaleString('id-ID')} K, energi foton rata-rata lebih kecil sehingga puncak radiasi berada di Inframerah (${metrics.peakWavelengthNm.toFixed(0)} nm). Di mata manusia, bintang tampak kemerahan atau jingga.`;
  }
  return `Pada suhu ${Math.round(temperatureK).toLocaleString('id-ID')} K, puncak emisi berada di rentang cahaya tampak (${metrics.peakWavelengthNm.toFixed(0)} nm), mirip dengan bintang kelas ${metrics.spectralClassApprox}.`;
}
