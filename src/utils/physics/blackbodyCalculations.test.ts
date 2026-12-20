import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateBlackbodyMetrics,
  calculatePlanckRadiance,
  calculateWienPeakNm,
  classifySpectralRegion,
  generateBlackbodyCurve,
} from './blackbodyCalculations';

test('Hukum Wien pada suhu Matahari (5778 K) ~ 501.5 nm', () => {
  const peak = calculateWienPeakNm(5778);
  assert.ok(Math.abs(peak - 501.52) < 0.5);
});

test('radiansi Planck maksimum berada di sekitar panjang gelombang Wien', () => {
  const T = 6000;
  const peakNm = calculateWienPeakNm(T);
  const atPeak = calculatePlanckRadiance(peakNm * 1e-9, T);
  const shorter = calculatePlanckRadiance((peakNm - 80) * 1e-9, T);
  const longer = calculatePlanckRadiance((peakNm + 80) * 1e-9, T);
  assert.ok(atPeak > shorter);
  assert.ok(atPeak > longer);
});

test('klasifikasi wilayah spektral UV, cahaya tampak, dan IR akurat', () => {
  assert.equal(classifySpectralRegion(290).code, 'UV');
  assert.equal(classifySpectralRegion(550).code, 'VISIBLE');
  assert.equal(classifySpectralRegion(950).code, 'IR');
});

test('kurva ternormalisasi memiliki puncak mendekati 1.0', () => {
  const curve = generateBlackbodyCurve(5778, 100, 3000, 10);
  const maxIntensity = Math.max(...curve.map((p) => p.normalizedIntensity));
  assert.ok(maxIntensity > 0.99 && maxIntensity <= 1.0001);
  const metrics = calculateBlackbodyMetrics(10000);
  assert.equal(metrics.dominantRegionCode, 'UV');
});
