import { test } from 'node:test';
import assert from 'node:assert/strict';
import '../js/ve.js';

const V = globalThis.VE;
// Coordenadas inventadas, perto da Maia e de Lisboa.
const MAIA = { id: 'maia', kind: 'local', name: 'Escritório Maia', lat: 41.2357, lng: -8.6199, radius: 300, price: 0.2 };
const SEDE = { id: 'sede', kind: 'local', name: 'Sede Lisboa', lat: 38.7369, lng: -9.1427, radius: 300 };

test('leituras do contador em qualquer formato', () => {
  assert.equal(V.num('12.345,6'), 12345.6);
  assert.equal(V.num('12345.6'), 12345.6);
  assert.equal(V.num('12 345,6 kWh'), 12345.6);
  assert.equal(V.num('12.345'), 12345);
  assert.equal(V.num(''), null);
});

test('descobrir o local pela localização (o mais perto dentro do raio, contando com a imprecisão)', () => {
  const near = { lat: 41.2365, lng: -8.6195, accuracy: 20 }; // ~95 m do escritório da Maia
  const d = V.detect([MAIA, SEDE], near);
  assert.equal(d.place.id, 'maia');
  assert.ok(d.meters > 50 && d.meters < 150);
  assert.equal(V.detect([MAIA, SEDE], { lat: 41.15, lng: -8.61, accuracy: 30 }), null); // Porto: longe dos dois
  assert.equal(V.detect([MAIA], { lat: 41.2395, lng: -8.6199, accuracy: 200 })?.place.id, 'maia'); // ~420 m, GPS impreciso
  assert.equal(V.detect([MAIA], null), null);
  assert.ok(Math.abs(V.distance(MAIA, SEDE) - 278000) < 5000); // Maia–Lisboa ≈ 278 km
});

test('fechar um carregamento: kWh pela diferença do contador e custo pelo preço do local', () => {
  assert.deepEqual(V.finish({ meterStart: '12.345,6' }, '12.363,9', MAIA), { meterEnd: 12363.9, kwh: 18.3, cost: 3.66 });
  assert.deepEqual(V.finish({ meterStart: 100 }, 130, SEDE), { meterEnd: 130, kwh: 30, cost: null }); // sem preço
  assert.match(V.finish({ meterStart: 100 }, 90, MAIA).error, /menor/);
  // Diferença enorme: pede confirmação, não recusa.
  const big = V.finish({ meterStart: 1200 }, 1500, SEDE);
  assert.equal(big.confirm, true);
  assert.match(big.error, /300 kWh/);
  assert.equal(V.finish({ meterStart: 1200 }, 1500, SEDE, true).kwh, 300);
  assert.ok(!V.finish({ meterStart: 100 }, 90, MAIA, true).kwh); // menor do que a inicial: nem confirmando
  assert.match(V.finish({ meterStart: 100 }, '', MAIA).error, /Falta/);
});

test('carregamento a decorrer, resumo do mês por local e texto para enviar', () => {
  const items = [MAIA, SEDE,
    { id: 'c1', kind: 'carga', place: 'maia', start: '2026-12-02T09:10', end: '2026-12-02T12:00', meterStart: 100, meterEnd: 120, kwh: 20, cost: 4, km: 10000 },
    { id: 'c2', kind: 'carga', place: 'sede', start: '2026-12-10T10:00', end: '2026-12-10T11:00', meterStart: 500, meterEnd: 512.5, kwh: 12.5, cost: null, km: 10250 },
    { id: 'c3', kind: 'carga', place: 'maia', start: '2026-11-28T09:00', end: '2026-11-28T10:00', meterStart: 90, meterEnd: 100, kwh: 10 },
    { id: 'c4', kind: 'carga', place: 'maia', start: '2026-12-20T09:00', meterStart: 120 },
  ];
  assert.equal(V.active(items).id, 'c4');
  const s = V.month(items, '2026-12');
  assert.equal(s.kwh, 32.5);
  assert.equal(s.cost, 4);
  assert.equal(s.n, 2);
  assert.deepEqual(s.byPlace.maia, { kwh: 20, cost: 4, n: 1 });
  assert.equal(s.km, 250);
  assert.equal(s.per100, 13);
  const txt = V.monthText(items, '2026-12', (id) => ({ maia: 'Escritório Maia', sede: 'Sede Lisboa' }[id]));
  assert.match(txt, /02\/12 · Escritório Maia · 100 → 120 = 20 kWh · 4,00 €/);
  assert.match(txt, /Sede Lisboa: 12,5 kWh em 1 carregamento/);
  assert.match(txt, /Total: 32,5 kWh/);
  assert.equal(V.duration('2026-12-02T09:10', '2026-12-02T12:00'), '2 h 50 min');
});
