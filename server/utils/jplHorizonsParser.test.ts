import assert from 'node:assert/strict';
import test from 'node:test';
import { normalizeDegrees, parseHorizonsVectorResult } from './jplHorizonsParser.ts';

const SAMPLE_HORIZONS_OUTPUT = `
*******************************************************************************
$$SOE
2461394.780555556 = A.D. 2026-Dec-20 06:44:00.0000 TDB
 X = 3.417344732734192E-02 Y = 9.832571436916138E-01 Z =-6.430447838660363E-05
 VX=-1.746909399840217E-02 VY= 5.271148805572166E-04 VZ=-8.204283873665493E-08
$$EOE
*******************************************************************************
`;

test('parseHorizonsVectorResult membaca vektor Bumi dengan jarak ~0.984 AU dan laju ~30.26 km/s', () => {
  const parsed = parseHorizonsVectorResult(SAMPLE_HORIZONS_OUTPUT);
  assert.ok(parsed);
  assert.equal(parsed.epochLabel, '2026-Dec-20 06:44:00.0000');
  assert.ok(Math.abs(parsed.distanceAu - 0.98385) < 0.001, `distance=${parsed.distanceAu}`);
  assert.ok(Math.abs(parsed.speedKms - 30.26) < 0.2, `speed=${parsed.speedKms}`);
  assert.ok(parsed.eclipticLongitudeDeg > 87 && parsed.eclipticLongitudeDeg < 89);
  assert.ok(Math.abs(parsed.eclipticLatitudeDeg) < 0.05);
});

test('parseHorizonsVectorResult mengembalikan null bila marker tidak lengkap', () => {
  assert.equal(parseHorizonsVectorResult('no ephemeris here'), null);
  assert.equal(parseHorizonsVectorResult('$$SOE broken $$EOE'), null);
});

test('normalizeDegrees selalu mengembalikan rentang [0, 360)', () => {
  assert.equal(normalizeDegrees(0), 0);
  assert.equal(normalizeDegrees(360), 0);
  assert.equal(normalizeDegrees(-90), 270);
  assert.equal(normalizeDegrees(450), 90);
});
