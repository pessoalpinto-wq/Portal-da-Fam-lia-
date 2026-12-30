import { test } from 'node:test';
import assert from 'node:assert/strict';
import '../supabase/functions/_shared/ipma.js';

const I = globalThis.IPMA;
const w = (area, type, level, start, end, text = '') => ({ idAreaAviso: area, awarenessTypeName: type, awarenessLevelID: level, startTime: start, endTime: end, text });

// Como vem do IPMA (horas em UTC): verdes ignorados, outras áreas ignoradas, avisos já acabados ignorados.
const LIST = [
  w('PTO', 'Vento', 'green', '2026-12-30T07:00:00', '2027-01-02T07:00:00'),
  w('PTO', 'Agitação Marítima', 'orange', '2026-12-31T09:00:00', '2027-01-01T06:00:00', 'Ondas de 5 metros.'),
  w('PTO', 'Agitação Marítima', 'yellow', '2026-12-31T03:00:00', '2026-12-31T09:00:00'),
  w('PTO', 'Precipitação', 'yellow', '2026-12-29T10:00:00', '2026-12-29T18:00:00'),
  w('LSB', 'Vento', 'red', '2026-12-31T00:00:00', '2026-12-31T12:00:00'),
];
const NOW = Date.parse('2026-12-30T12:00:00Z');

test('avisos de uma área: só amarelo ou mais, só os que não acabaram, por ordem de início', () => {
  const c = I.current(LIST, 'PTO', NOW);
  assert.deepEqual(c.map((x) => `${x.level}:${x.start.slice(11, 13)}`), ['yellow:03', 'orange:09']);
  assert.equal(c[1].text, 'Ondas de 5 metros.');
  assert.equal(c[1].risk, 'tempestade');
  assert.equal(c[0].active, false);
  assert.equal(I.current(LIST, 'PTO', Date.parse('2026-12-31T10:00:00Z'))[0].active, true);
  assert.equal(I.top(c), 'orange');
  assert.equal(I.top([]), null);
  assert.deepEqual(I.current(LIST, 'FAR', NOW), []);
});

test('horas do IPMA em UTC, mostradas na hora legal da área (verão: +1 no continente; Açores −1 no inverno)', () => {
  assert.equal(I.when('2026-12-31T09:00:00', 'PTO', NOW), 'amanhã às 09:00'); // inverno: igual a UTC
  assert.equal(I.when('2027-07-15T09:00:00', 'PTO', Date.parse('2027-07-15T06:00:00Z')), 'hoje às 10:00');
  assert.equal(I.when('2026-12-31T09:00:00', 'ACE', NOW), 'amanhã às 08:00');
  assert.equal(I.when('2027-01-01T06:00:00', 'PTO', NOW), 'sexta, 1/1 às 06:00');
});

test('áreas: os 18 distritos, a Madeira e os Açores, todas com nome', () => {
  assert.equal(I.AREAS.length, 25);
  assert.equal(I.AREA.PTO, 'Porto');
  assert.equal(new Set(I.AREAS.map(([id]) => id)).size, 25);
});
