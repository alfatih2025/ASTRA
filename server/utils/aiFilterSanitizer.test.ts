import assert from 'node:assert/strict';
import test from 'node:test';
import {
  buildOpenRouterFreeModelList,
  extractJsonObjectFromText,
  isAllowedOpenRouterFreeModel,
  sanitizeAiFilters,
} from './aiFilterSanitizer.ts';

test('isAllowedOpenRouterFreeModel hanya mengizinkan openrouter/free atau model :free', () => {
  assert.equal(isAllowedOpenRouterFreeModel('openrouter/free'), true);
  assert.equal(isAllowedOpenRouterFreeModel('google/gemma-4-31b-it:free'), true);
  assert.equal(isAllowedOpenRouterFreeModel('meta-llama/llama-3.2-3b-instruct:free'), true);
  assert.equal(isAllowedOpenRouterFreeModel('openai/gpt-4o'), false);
  assert.equal(isAllowedOpenRouterFreeModel('anthropic/claude-3.5-sonnet'), false);
  assert.equal(isAllowedOpenRouterFreeModel(''), false);
  assert.equal(isAllowedOpenRouterFreeModel(undefined), false);
});

test('buildOpenRouterFreeModelList mengabaikan model berbayar', () => {
  const listPaid = buildOpenRouterFreeModelList('openai/gpt-4o-mini');
  assert.equal(listPaid.includes('openai/gpt-4o-mini'), false);
  assert.equal(listPaid[0], 'openrouter/free');

  const listFree = buildOpenRouterFreeModelList('google/gemma-4-26b-a4b-it:free');
  assert.equal(listFree[0], 'google/gemma-4-26b-a4b-it:free');
  assert.equal(listFree.filter((m) => m === 'google/gemma-4-26b-a4b-it:free').length, 1);
});

test('sanitizeAiFilters memvalidasi kategori, rentang tahun, dan metode', () => {
  const result = sanitizeAiFilters(
    {
      search: '  TRAPPIST  ',
      method: 'transit',
      yearMin: 2024,
      yearMax: 2020,
      radiusCategory: 'super_earth',
      periodMax: 30,
      tempCategory: 'temperate',
    },
    ['Transit', 'Radial Velocity']
  );

  assert.deepEqual(result, {
    search: 'TRAPPIST',
    method: 'Transit',
    yearMin: '2020',
    yearMax: '2024',
    radiusCategory: 'super_earth',
    periodMax: '30',
    tempCategory: 'temperate',
  });

  const bad = sanitizeAiFilters(
    {
      search: 'a'.repeat(200),
      method: 'Metode Palsu',
      yearMin: 1500,
      yearMax: 'abc',
      radiusCategory: 'invalid',
      periodMax: -5,
      tempCategory: 'volcanic',
    },
    ['Transit']
  );

  assert.equal(bad.search.length, 80);
  assert.equal(bad.method, 'all');
  assert.equal(bad.yearMin, '');
  assert.equal(bad.yearMax, '');
  assert.equal(bad.radiusCategory, 'all');
  assert.equal(bad.periodMax, '');
  assert.equal(bad.tempCategory, 'all');
});

test('extractJsonObjectFromText menangani markdown fence dan teks pengantar', () => {
  const fenced = 'Berikut hasilnya:\n```json\n{"filters":{"tempCategory":"temperate"},"explanation":"Suhu sedang"}\n```';
  assert.deepEqual(extractJsonObjectFromText(fenced), {
    filters: { tempCategory: 'temperate' },
    explanation: 'Suhu sedang',
  });

  assert.equal(extractJsonObjectFromText('tidak ada json di sini'), null);
});
