import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateCircleOverlapArea,
  calculateNormalizedFlux,
  calculateTransitMetrics,
  generateLightCurve,
} from './transitCalculations';

test('tidak ada tumpang tindih saat jarak pusat >= Rs + Rp', () => {
  assert.equal(calculateCircleOverlapArea(1, 0.1, 1.15), 0);
  assert.equal(calculateNormalizedFlux(0.1, 0, 1.2).flux, 1);
});

test('transit penuh di pusat menghasilkan kedalaman (Rp/Rs)^2', () => {
  const k = 0.1;
  const metrics = calculateTransitMetrics(k, 0);
  assert.equal(metrics.isFullTransit, true);
  assert.ok(Math.abs(metrics.depthFraction - 0.01) < 1e-10);
  assert.ok(Math.abs(metrics.depthPercent - 1.0) < 1e-8);
  assert.ok(Math.abs(metrics.depthPpm - 10_000) < 1e-4);
});

test('transit menyerempet (grazing) lebih dangkal dari transit penuh', () => {
  const full = calculateTransitMetrics(0.1, 0.0);
  const grazing = calculateTransitMetrics(0.1, 0.95);
  assert.equal(grazing.isGrazing, true);
  assert.ok(grazing.depthFraction > 0);
  assert.ok(grazing.depthFraction < full.depthFraction);
});

test('kurva cahaya simetris dan minimum di fase 0', () => {
  const curve = generateLightCurve(0.12, 0.25, 101, 1.5);
  const first = curve[0];
  const last = curve[curve.length - 1];
  const mid = curve[50];
  assert.equal(first.flux, 1);
  assert.equal(last.flux, 1);
  assert.ok(mid.flux < 1);
  assert.ok(Math.abs(curve[25].flux - curve[75].flux) < 1e-10);
});
