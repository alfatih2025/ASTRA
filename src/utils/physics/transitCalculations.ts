import type { LightCurvePoint, TransitMetrics } from '../../types/simulation';

/**
 * Menghitung luas irisan eksak antara dua cakram lingkaran berjari-jari R dan r
 * dengan jarak antar pusat d. Asumsi: cakram bintang seragam tanpa penggelapan tepi
 * (limb darkening).
 */
export function calculateCircleOverlapArea(
  starRadius: number,
  planetRadius: number,
  centerDistance: number
): number {
  const R = Math.max(0, starRadius);
  const r = Math.max(0, planetRadius);
  const d = Math.abs(centerDistance);

  if (R === 0 || r === 0) return 0;

  // Tidak bersentuhan sama sekali
  if (d >= R + r) return 0;

  // Satu cakram seluruhnya berada di dalam cakram lain
  if (d <= Math.abs(R - r)) {
    const smaller = Math.min(R, r);
    return Math.PI * smaller * smaller;
  }

  // Irisan parsial (lens geometry)
  const r2 = r * r;
  const R2 = R * R;
  const d2 = d * d;

  const cosAlpha = Math.max(-1, Math.min(1, (d2 + r2 - R2) / (2 * d * r)));
  const cosBeta = Math.max(-1, Math.min(1, (d2 + R2 - r2) / (2 * d * R)));

  const part1 = r2 * Math.acos(cosAlpha);
  const part2 = R2 * Math.acos(cosBeta);
  const term = Math.max(0, (-d + r + R) * (d + r - R) * (d - r + R) * (d + r + R));
  const part3 = 0.5 * Math.sqrt(term);

  return part1 + part2 - part3;
}

/**
 * Menghitung fluks bintang ternormalisasi saat planet berada di posisi proyeksi (x, b)
 * dalam satuan radius bintang (Rs = 1).
 */
export function calculateNormalizedFlux(
  radiusRatio: number,
  impactParameter: number,
  phaseX: number
): { flux: number; overlapFraction: number; centerDistance: number } {
  const k = Math.max(0.001, Math.min(0.5, radiusRatio));
  const b = Math.max(0, Math.min(1.5, impactParameter));
  const d = Math.hypot(phaseX, b);
  const starArea = Math.PI; // karena Rs = 1
  const overlapArea = calculateCircleOverlapArea(1, k, d);
  const overlapFraction = Math.max(0, Math.min(1, overlapArea / starArea));
  return {
    flux: Math.max(0, 1 - overlapFraction),
    overlapFraction,
    centerDistance: d,
  };
}

/**
 * Menghasilkan larik titik kurva cahaya transit yang responsif terhadap Rp/Rs dan b.
 */
export function generateLightCurve(
  radiusRatio: number,
  impactParameter: number,
  numPoints = 181,
  phaseLimit = 1.6
): LightCurvePoint[] {
  const points: LightCurvePoint[] = [];
  const count = Math.max(21, numPoints);

  for (let i = 0; i < count; i++) {
    const phase = -phaseLimit + (2 * phaseLimit * i) / (count - 1);
    const { flux, overlapFraction, centerDistance } = calculateNormalizedFlux(
      radiusRatio,
      impactParameter,
      phase
    );
    points.push({
      phase: Number(phase.toFixed(4)),
      flux,
      centerDistance,
      overlapFraction,
    });
  }

  return points;
}

/**
 * Menghitung metrik fisika transit lengkap berdasarkan geometri cakram proyeksi.
 */
export function calculateTransitMetrics(
  radiusRatio: number,
  impactParameter: number
): TransitMetrics {
  const k = Math.max(0.02, Math.min(0.2, radiusRatio));
  const b = Math.max(0, Math.min(0.95, impactParameter));

  const approxCentralDepthFraction = k * k;
  const midTransit = calculateNormalizedFlux(k, b, 0);
  const depthFraction = Math.max(0, 1 - midTransit.flux);
  const depthPercent = depthFraction * 100;
  const depthPpm = depthFraction * 1_000_000;

  const isNoTransit = b >= 1 + k;
  const isFullTransit = !isNoTransit && b <= 1 - k;
  const isGrazing = !isNoTransit && !isFullTransit;

  const halfChord = isNoTransit ? 0 : Math.sqrt(Math.max(0, (1 + k) * (1 + k) - b * b));

  return {
    radiusRatio: k,
    impactParameter: b,
    approxCentralDepthFraction,
    minFlux: midTransit.flux,
    depthFraction,
    depthPercent,
    depthPpm,
    isFullTransit,
    isGrazing,
    isNoTransit,
    ingressPhase: -halfChord,
    egressPhase: halfChord,
    durationNormalized: 2 * halfChord,
  };
}

export function getTransitExplanation(
  radiusRatio: number,
  impactParameter: number,
  changedParam?: 'radius' | 'impact' | 'speed'
): string {
  const metrics = calculateTransitMetrics(radiusRatio, impactParameter);

  if (changedParam === 'speed') {
    return 'Mengubah kecepatan simulasi hanya mempercepat atau memperlambat waktu tampilan tanpa mengubah geometri transit maupun kedalaman kurva cahaya.';
  }

  if (metrics.isGrazing) {
    return `Dengan parameter impak b = ${impactParameter.toFixed(2)} dan rasio radius ${radiusRatio.toFixed(3)}, planet hanya menyerempet tepi cakram bintang (transit menyerempet / grazing). Luas yang tertutup lebih kecil daripada (Rp/Rs)² sehingga kurva berbentuk huruf V dan lebih dangkal.`;
  }

  if (changedParam === 'radius') {
    return `Planet dengan rasio radius Rp/Rs = ${radiusRatio.toFixed(3)} menutup sekitar ${metrics.depthPercent.toFixed(3)}% (${Math.round(metrics.depthPpm).toLocaleString('id-ID')} ppm) luas cakram bintang. Semakin besar planet, semakin dalam penurunan fluks cahaya yang terukur.`;
  }

  if (changedParam === 'impact') {
    return `Parameter impak b = ${impactParameter.toFixed(2)} menggeser lintasan planet dari pusat cakram bintang. Lintasan yang lebih dekat ke kutub bintang memperpendek durasi transit karena tali busur yang dilalui lebih pendek.`;
  }

  return `Pada model cakram seragam tanpa penggelapan tepi, transit penuh menghasilkan kedalaman konstan di dasar kurva sebesar (Rp/Rs)² = ${metrics.depthPercent.toFixed(3)}% (${Math.round(metrics.depthPpm).toLocaleString('id-ID')} ppm).`;
}
