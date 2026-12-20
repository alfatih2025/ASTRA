import type { GravityMetrics } from '../../types/simulation';

/** Konstanta fisika SI sesuai spesifikasi ASTRA */
export const GRAVITATIONAL_CONSTANT_G = 6.6743e-11; // m^3 kg^-1 s^-2
export const SOLAR_MASS_KG = 1.98847e30; // kg
export const ASTRONOMICAL_UNIT_M = 1.495978707e11; // m
export const SECONDS_PER_DAY = 86_400; // s
export const DAYS_PER_YEAR = 365.25; // hari

/**
 * Menghitung parameter orbit melingkar Newtonian di sekitar satu massa pusat dominan.
 * - Kecepatan orbit: v = sqrt(G * M / r)
 * - Periode orbit: T = 2 * pi * sqrt(r^3 / (G * M))
 * - Percepatan gravitasi: a_g = G * M / r^2
 */
export function calculateCircularOrbit(
  stellarMassSolar: number,
  orbitalRadiusAU: number
): GravityMetrics {
  const safeMassSolar = Math.max(0.1, Math.min(10, stellarMassSolar));
  const safeRadiusAU = Math.max(0.1, Math.min(10, orbitalRadiusAU));

  const stellarMassKg = safeMassSolar * SOLAR_MASS_KG;
  const orbitalRadiusMeters = safeRadiusAU * ASTRONOMICAL_UNIT_M;

  const gm = GRAVITATIONAL_CONSTANT_G * stellarMassKg;
  const orbitalVelocityMs = Math.sqrt(gm / orbitalRadiusMeters);
  const orbitalVelocityKms = orbitalVelocityMs / 1000;

  const orbitalPeriodSeconds =
    2 * Math.PI * Math.sqrt((orbitalRadiusMeters ** 3) / gm);
  const orbitalPeriodDays = orbitalPeriodSeconds / SECONDS_PER_DAY;
  const orbitalPeriodYears = orbitalPeriodDays / DAYS_PER_YEAR;

  const gravitationalAccelerationMs2 = gm / (orbitalRadiusMeters * orbitalRadiusMeters);
  const angularVelocityRadPerDay = (2 * Math.PI) / orbitalPeriodDays;

  return {
    stellarMassSolar: safeMassSolar,
    stellarMassKg,
    orbitalRadiusAU: safeRadiusAU,
    orbitalRadiusMeters,
    orbitalVelocityMs,
    orbitalVelocityKms,
    orbitalPeriodSeconds,
    orbitalPeriodDays,
    orbitalPeriodYears,
    gravitationalAccelerationMs2,
    angularVelocityRadPerDay,
  };
}

export function getGravityExplanation(
  stellarMassSolar: number,
  orbitalRadiusAU: number,
  changedParam?: 'mass' | 'radius' | 'speed'
): string {
  const metrics = calculateCircularOrbit(stellarMassSolar, orbitalRadiusAU);

  if (changedParam === 'speed') {
    return 'Pengali kecepatan animasi hanya mengubah laju waktu simulasi di layar tanpa memengaruhi nilai kecepatan fisik, percepatan gravitasi, maupun periode orbit sebenarnya.';
  }

  if (changedParam === 'mass') {
    return `Massa bintang pusat (${stellarMassSolar.toFixed(2)} M☉) menentukan kuat medan gravitasi. Massa yang lebih besar menarik planet lebih kuat sehingga kecepatan orbit meningkat (v ∝ √M) menjadi ${metrics.orbitalVelocityKms.toFixed(2)} km/s dan periode orbit memendek menjadi ${metrics.orbitalPeriodYears.toFixed(2)} tahun.`;
  }

  if (changedParam === 'radius') {
    return `Pada radius orbit ${orbitalRadiusAU.toFixed(2)} AU, planet bergerak lebih lambat di orbit yang lebih jauh (v ∝ 1/√r) dan membutuhkan waktu lebih lama untuk menyelesaikan satu revolusi (${metrics.orbitalPeriodYears.toFixed(2)} tahun, sesuai Hukum III Kepler T² ∝ r³).`;
  }

  return `Dengan massa bintang ${stellarMassSolar.toFixed(2)} M☉ dan jarak orbit ${orbitalRadiusAU.toFixed(2)} AU, planet menempuh satu putaran penuh setiap ${metrics.orbitalPeriodDays.toFixed(1)} hari pada kelajuan ${metrics.orbitalVelocityKms.toFixed(2)} km/s.`;
}
