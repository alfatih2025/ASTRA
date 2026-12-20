import test from 'node:test';
import assert from 'node:assert/strict';
import { calculateCircularOrbit } from './gravityCalculations';

test('orbit Bumi (1 M_sun, 1 AU) menghasilkan v ~ 29.78 km/s dan T ~ 1 tahun', () => {
  const earth = calculateCircularOrbit(1.0, 1.0);
  assert.ok(Math.abs(earth.orbitalVelocityKms - 29.78) < 0.05);
  assert.ok(Math.abs(earth.orbitalPeriodYears - 1.0) < 0.005);
  assert.ok(Math.abs(earth.orbitalPeriodDays - 365.25) < 1.0);
});

test('Hukum III Kepler: memperbesar radius 4x meningkatkan periode 8x', () => {
  const inner = calculateCircularOrbit(1.0, 1.0);
  const outer = calculateCircularOrbit(1.0, 4.0);
  const ratio = outer.orbitalPeriodYears / inner.orbitalPeriodYears;
  assert.ok(Math.abs(ratio - 8.0) < 1e-9);
});

test('massa bintang 4x melipatgandakan kecepatan orbit 2x', () => {
  const base = calculateCircularOrbit(1.0, 1.0);
  const heavy = calculateCircularOrbit(4.0, 1.0);
  const ratio = heavy.orbitalVelocityKms / base.orbitalVelocityKms;
  assert.ok(Math.abs(ratio - 2.0) < 1e-9);
});
