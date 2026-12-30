import { test } from 'node:test';
import assert from 'node:assert/strict';
import '../js/novidades.js';

const N = globalThis.Novidades;
const NEWS = [
  { id: 'a', date: '2026-12-30', who: 'all' },
  { id: 'b', date: '2026-12-30', who: 'parent' },
  { id: 'c', date: '2026-12-30', who: 'remote' },
  { id: 'old', date: '2026-10-01', who: 'all' },
];
const ids = (l) => l.map((n) => n.id);

test('novidades: só as recentes, para quem são e ainda não vistas', () => {
  assert.deepEqual(ids(N.toShow(NEWS, [], '2026-12-31')), ['a', 'b', 'c']);
  assert.deepEqual(ids(N.toShow(NEWS, ['a'], '2026-12-31')), ['b', 'c']);
  assert.deepEqual(ids(N.toShow(NEWS, [], '2026-12-31', { parent: false })), ['a', 'c']); // filhas: sem as dos pais
  assert.deepEqual(ids(N.toShow(NEWS, [], '2026-12-31', { remote: false })), ['a', 'b']); // sem conta: sem as da conta
  assert.deepEqual(ids(N.toShow(NEWS, [], '2027-03-01')), []); // passados 45 dias já não aparecem
  assert.deepEqual(ids(N.toShow(NEWS, ['a', 'b', 'c'], '2026-12-31', { all: true })), ['a', 'b', 'c']); // "Ver as novidades"
});

test('as novidades do portal têm id único, data, título e texto', () => {
  assert.equal(new Set(N.NEWS.map((n) => n.id)).size, N.NEWS.length);
  N.NEWS.forEach((n) => { assert.match(n.date, /^\d{4}-\d{2}-\d{2}$/); assert.ok(n.title && n.text && ['all', 'parent', 'remote'].includes(n.who)); });
});
