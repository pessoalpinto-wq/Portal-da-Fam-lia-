import { test } from 'node:test';
import assert from 'node:assert/strict';
import '../js/autoprotecao.js';

const A = globalThis.Autoprotecao;

test('cada risco tem antes, durante e depois, e uma ideia-chave', () => {
  const ids = new Set();
  A.RISKS.forEach((r) => {
    assert.ok(!ids.has(r.id), `risco repetido: ${r.id}`);
    ids.add(r.id);
    assert.ok(r.key && r.name && r.emoji, r.id);
    ['before', 'during', 'after'].forEach((k) => assert.ok(r[k].length >= 1, `${r.id}.${k}`));
  });
  assert.ok(ids.has('sismo') && ids.has('cheia') && ids.has('incendio-casa'));
});

test('perguntas do teste: resposta certa válida, explicação e risco que existe', () => {
  A.QUIZ.forEach((q, i) => {
    assert.ok(q.options.length >= 3, `pergunta ${i}`);
    assert.ok(q.correct >= 0 && q.correct < q.options.length, `pergunta ${i}: resposta certa fora das opções`);
    assert.ok(q.why, `pergunta ${i}: falta a explicação`);
    assert.ok(q.risk === 'geral' || A.RISKS.some((r) => r.id === q.risk), `pergunta ${i}: risco ${q.risk}`);
  });
});

test('ordem baralhada: todas as perguntas uma vez, igual para a mesma semente', () => {
  const o = A.order(42);
  assert.equal(o.length, A.QUIZ.length);
  assert.deepEqual([...o].sort((a, b) => a - b), A.QUIZ.map((_, i) => i));
  assert.deepEqual(A.order(42), o);
  assert.notDeepEqual(A.order(7), o);
});

test('resultado: certas, percentagem e riscos a rever', () => {
  const sismo = A.QUIZ.findIndex((q) => q.risk === 'sismo');
  const cheia = A.QUIZ.findIndex((q) => q.risk === 'cheia');
  const geral = A.QUIZ.findIndex((q) => q.risk === 'geral');
  const r = A.score({ [sismo]: A.QUIZ[sismo].correct, [cheia]: (A.QUIZ[cheia].correct + 1) % 4, [geral]: (A.QUIZ[geral].correct + 1) % 4 });
  assert.deepEqual(r, { right: 1, total: 3, pct: 33, review: ['cheia'] }); // "geral" não tem página para rever
  assert.deepEqual(A.score({}), { right: 0, total: 0, pct: 0, review: [] });
});
