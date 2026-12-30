import { test } from 'node:test';
import assert from 'node:assert/strict';
import { computeReminders, lisbonNow, occursOn, addDays } from '../supabase/functions/_shared/reminders.js';

const members = [
  { id: 'pai', name: 'Pai', role: 'pai' },
  { id: 'mae', name: 'Mãe', role: 'mae' },
  { id: 'f16', name: 'Marta', role: 'filha', birthday: '2010-03-14' },
  { id: 'f12', name: 'Inês', role: 'filha' },
];
const profiles = [
  { user_id: 'U-pai', member_id: 'pai', role: 'parent' },
  { user_id: 'U-mae', member_id: 'mae', role: 'parent' },
  { user_id: 'U-f16', member_id: 'f16', role: 'child' },
  { user_id: 'U-f12', member_id: 'f12', role: 'child', notify: { tasks: false } },
];
const T = '2026-09-24'; // quinta-feira
const run = (state, date, hhmm, profs = profiles) => {
  const [h, m] = hhmm.split(':').map(Number);
  return computeReminders({ state: { members, ...state }, profiles: profs, now: { date, minutes: h * 60 + m } });
};
const who = (list) => list.map((r) => r.userId).sort();

test('hora de Lisboa, incluindo horário de verão e de inverno', () => {
  assert.deepEqual(lisbonNow(new Date('2026-07-01T12:05:00Z')), { date: '2026-07-01', minutes: 13 * 60 + 5 });
  assert.deepEqual(lisbonNow(new Date('2026-12-01T12:05:00Z')), { date: '2026-12-01', minutes: 12 * 60 + 5 });
  assert.deepEqual(lisbonNow(new Date('2026-07-01T23:30:00Z')), { date: '2026-07-02', minutes: 30 });
});

test('repetições de compromissos', () => {
  const e = { date: '2026-09-03', repeat: 'weekly', until: '2026-10-01' };
  assert.ok(occursOn(e, T));
  assert.ok(!occursOn(e, '2026-09-25'));
  assert.ok(!occursOn(e, '2026-10-08'));
  assert.ok(occursOn({ date: '2026-01-24', repeat: 'monthly' }, T));
  assert.ok(occursOn({ date: '2020-09-24', repeat: 'yearly' }, T));
  assert.equal(addDays('2026-12-31', 1), '2027-01-01');
});

test('compromisso: 1 hora antes, só para quem vai e para quem leva, uma vez', () => {
  const state = { events: [{ id: 'e1', title: 'Dentista', date: T, start: '15:00', members: ['f12'], driver: 'mae', location: 'Clínica' }] };
  assert.equal(run(state, T, '13:50').length, 0);
  const r = run(state, T, '14:00');
  assert.deepEqual(who(r), ['U-f12', 'U-mae']);
  assert.match(r.find((x) => x.userId === 'U-mae').body, /És tu quem leva/);
  assert.match(r.find((x) => x.userId === 'U-f12').body, /Hoje às 15:00 · Clínica · 🚗 Mãe leva/);
  assert.equal(run(state, T, '14:20').length, 2, 'ainda na janela: a chave única evita repetição');
  assert.equal(run(state, T, '14:30').length, 0);
  assert.deepEqual(new Set(r.map((x) => x.key)).size, 2);
});

test('compromisso logo a seguir à meia-noite é lembrado na véspera', () => {
  const state = { events: [{ id: 'e2', title: 'Voo', date: addDays(T, 1), start: '00:30', members: ['pai'] }] };
  const r = run(state, T, '23:35');
  assert.equal(r.length, 1);
  assert.match(r[0].body, /Amanhã às 00:30/);
});

test('compromisso sem pessoas avisa toda a família; sem hora avisa às 8h', () => {
  const state = { events: [{ id: 'e3', title: 'Reunião de condomínio', date: T, members: [] }] };
  assert.equal(run(state, T, '08:05').length, 4);
});

test('teste: na véspera às 19h para a aluna e para os pais', () => {
  const state = { exams: [{ id: 'x1', memberId: 'f16', subject: 'Matemática A', kind: 'Teste', date: addDays(T, 1) }] };
  const r = run(state, T, '19:10');
  assert.deepEqual(who(r), ['U-f16', 'U-mae', 'U-pai']);
  assert.match(r.find((x) => x.userId === 'U-f16').body, /Bom estudo/);
});

test('tarefas às 18h, respeitando as preferências', () => {
  const state = {
    tasks: [
      { id: 't1', title: 'Lixo', assignee: 'f16', due: T },
      { id: 't2', title: 'Quarto', assignee: 'f16', due: addDays(T, -1) },
      { id: 't3', title: 'Mesa', assignee: 'f12', due: T },
      { id: 't4', title: 'Feita', assignee: 'pai', due: T, done: true },
      { id: 't5', title: 'Pendente', assignee: 'pai', due: T, pending: { by: 'pai', date: T } },
    ],
  };
  const r = run(state, T, '18:00').filter((x) => x.type === 'tasks');
  assert.deepEqual(who(r), ['U-f16'], 'f12 desligou tarefas; feitas e pendentes não contam');
  assert.equal(r[0].title, '✅ Tens 2 tarefas por fazer');
});

test('resumo do dia com aulas, testes e compromissos', () => {
  const state = {
    classes: [{ memberId: 'f12', day: 4, start: '08:30', end: '13:30' }],
    exams: [{ id: 'x2', memberId: 'f12', subject: 'Inglês', kind: 'Ficha', date: T }],
    events: [{ id: 'e4', title: 'Treino', date: '2026-09-17', repeat: 'weekly', start: '18:00', members: ['f12'] }],
  };
  const r = run(state, T, '07:30').filter((x) => x.type === 'digest');
  assert.deepEqual(who(r), ['U-f12']);
  assert.equal(r[0].body, '🎒 Aulas 08:30–13:30 · 📝 Ficha de Inglês · 18:00 Treino');
});

test('aprovações: pais recebem pedidos; filha recebe a resposta', () => {
  const state = {
    tasks: [{ id: 't6', title: 'Loiça', assignee: 'f12', pending: { by: 'f12', date: T } }],
    redemptions: [
      { id: 'r1', memberId: 'f16', title: 'Filme', cost: 15, status: 'pending', date: T },
      { id: 'r2', memberId: 'f12', title: 'Ecrã', cost: 20, status: 'approved', date: T },
      { id: 'r3', memberId: 'f12', title: 'Antigo', cost: 20, status: 'approved', date: addDays(T, -10) },
    ],
  };
  const r = run(state, T, '11:11').filter((x) => x.type === 'approvals');
  assert.deepEqual(r.filter((x) => x.tag.startsWith('ap:')).map((x) => x.userId).sort(), ['U-mae', 'U-mae', 'U-pai', 'U-pai']);
  const reply = r.filter((x) => x.tag.startsWith('rd:'));
  assert.deepEqual(who(reply), ['U-f12']);
  assert.match(reply[0].title, /Aprovado: Ecrã/);
});

test('viagem 7 dias antes e aniversário na véspera', () => {
  const state = {
    trips: [{ id: 'v1', destination: 'Algarve', start: addDays(T, 7), members: ['pai', 'f16'], packing: [{ done: false }] }],
    members: [...members.slice(0, 2), { ...members[2], birthday: '2010-09-25' }, members[3]],
  };
  const r19 = run(state, T, '19:00');
  assert.deepEqual(who(r19.filter((x) => x.type === 'trips')), ['U-f16', 'U-pai']);
  const r20 = run(state, T, '20:00').filter((x) => x.type === 'birthdays');
  assert.deepEqual(who(r20), ['U-f12', 'U-mae', 'U-pai'], 'a aniversariante não recebe');
});

test('resumo da semana só ao domingo', () => {
  const sunday = '2026-09-27';
  const state = { exams: [{ id: 'x3', memberId: 'f16', subject: 'Física', kind: 'Teste', date: '2026-09-29' }] };
  assert.equal(run(state, T, '20:00').filter((x) => x.type === 'weekly').length, 0);
  const r = run(state, sunday, '20:00').filter((x) => x.type === 'weekly');
  assert.deepEqual(who(r), ['U-f16', 'U-mae', 'U-pai']);
  assert.match(r[0].body, /Física \(terça\)/);
});

test('"vou às compras": avisa a família menos quem vai e quem desligou', async () => {
  const { shoppingNotice } = await import('../supabase/functions/_shared/reminders.js');
  const state = {
    members,
    shopping: [{ text: 'Pão', done: false }, { text: 'Leite', done: false }, { text: 'Ovos', done: true }],
  };
  const profs = profiles.map((p) => (p.user_id === 'U-f16' ? { ...p, notify: { shopping: false } } : p));
  const n = shoppingNotice({ state, profiles: profs, senderId: 'U-pai', minutes: 30, store: 'Continente', now: { minutes: 18 * 60 + 5 } });
  assert.deepEqual(n.userIds.sort(), ['U-f12', 'U-mae']);
  assert.equal(n.title, '🛒 Pai vai às compras às 18:35 (Continente)');
  assert.equal(n.body, 'Falta alguma coisa? Acrescentem à lista antes de sair! Estão 2 produtos na lista.');
  const agora = shoppingNotice({ state: { members, shopping: [] }, profiles, senderId: 'U-mae', minutes: 0, now: { minutes: 600 } });
  assert.equal(agora.title, '🛒 Mãe vai às compras agora');
  assert.ok(agora.body.endsWith('A lista está vazia.'));
  assert.equal(shoppingNotice({ state, profiles, senderId: 'U-pai', minutes: 999, now: { minutes: 23 * 60 } }).title, '🛒 Pai vai às compras às 03:00');
});

test('despensa: o que acaba o prazo amanhã, numa notificação às 19h', () => {
  const pantry = [
    { id: 'p1', name: 'Iogurtes', expires: addDays(T, 1) },
    { id: 'p2', name: 'Fiambre', expires: addDays(T, 1) },
    { id: 'p3', name: 'Queijo', expires: addDays(T, 5) },
    { id: 'p4', name: 'Arroz' },
  ];
  const profs = profiles.map((p) => (p.user_id === 'U-f12' ? { ...p, notify: { pantry: false } } : p));
  const r = run({ pantry }, T, '19:05', profs).filter((x) => x.type === 'pantry');
  assert.deepEqual(who(r), ['U-f16', 'U-mae', 'U-pai']);
  assert.equal(r[0].title, '🧺 Acaba o prazo amanhã: Fiambre, Iogurtes');
  assert.equal(r[0].key, `pantry:${addDays(T, 1)}:${r[0].userId}`);
  assert.equal(run({ pantry }, T, '18:30').filter((x) => x.type === 'pantry').length, 0);
  assert.equal(run({ pantry: [pantry[2]] }, T, '19:05').filter((x) => x.type === 'pantry').length, 0);
});

test('pedidos das filhas: os pais recebem o pedido e a filha a resposta', () => {
  const pend = [{ id: 'r1', by: 'f12', text: 'Gelado', qty: '1', note: 'de morango', status: 'pending' }];
  const r = run({ shopreqs: pend }, T, '15:07').filter((x) => x.key.startsWith('ap:sr:'));
  assert.deepEqual(who(r), ['U-mae', 'U-pai']);
  assert.equal(r[0].body, 'Inês pede: 1 Gelado — de morango');
  const ans = [{ id: 'r1', by: 'f12', text: 'Gelado', status: 'refused', answeredBy: 'mae', answeredAt: `${T}T20:00:00Z`, reason: 'Ainda há' }];
  const a = run({ shopreqs: ans }, T, '21:00');
  assert.deepEqual(who(a), ['U-f12']);
  assert.equal(a[0].title, 'Pedido recusado: Gelado');
  assert.equal(a[0].body, 'Ainda há');
  assert.equal(run({ shopreqs: ans }, addDays(T, 5), '21:00').length, 0);
});

test('compromisso cancelado só num dia: sem lembrete nesse dia, os outros continuam', () => {
  const ev = { id: 'sw', title: 'Natação', date: addDays(T, -7), repeat: 'weekly', start: '18:30', members: ['f12'], skip: [T] };
  assert.equal(occursOn(ev, T), false);
  assert.equal(occursOn(ev, addDays(T, 7)), true);
  assert.equal(run({ events: [ev] }, T, '17:35').filter((r) => r.type === 'events').length, 0);
  assert.equal(run({ events: [ev] }, addDays(T, 7), '17:35').filter((r) => r.type === 'events').length, 1);
});

test('produtos juntados: quem está às compras recebe; os outros só se ligarem', async () => {
  const { additionsNotice, tripActive } = await import('../supabase/functions/_shared/reminders.js');
  const now = Date.parse('2026-09-30T17:40:00Z');
  const trip = { id: 'current', by: 'pai', at: '2026-09-30T17:30:00Z', minutes: 0 };
  const items = [{ id: 'i1', text: 'Leite', qty: '6' }, { id: 'i2', text: 'Ovos' }];
  const profs = profiles.map((p) => (p.user_id === 'U-f16' ? { ...p, notify: { shopadd: true } } : p));
  const r = additionsNotice({ state: { members, shoptrip: [trip] }, profiles: profs, senderId: 'U-mae', items, nowMs: now });
  assert.deepEqual(r.map((x) => x.userId).sort(), ['U-f16', 'U-pai']);
  const pai = r.find((x) => x.userId === 'U-pai');
  assert.equal(pai.title, '🛒 Já que estás às compras: Mãe juntou 6 Leite, Ovos');
  assert.equal(r.find((x) => x.userId === 'U-f16').title, '🛒 Mãe juntou à lista: 6 Leite, Ovos');
  assert.deepEqual(pai.itemIds, ['i1', 'i2']);
  // Sem ninguém às compras e sem ninguém com o aviso ligado: ninguém recebe.
  assert.equal(additionsNotice({ state: { members, shoptrip: [] }, profiles, senderId: 'U-mae', items, nowMs: now }).length, 0);
  // Quem está às compras e juntou ele próprio não recebe; o aviso acaba 3 h depois da saída.
  assert.equal(additionsNotice({ state: { members, shoptrip: [trip] }, profiles, senderId: 'U-pai', items, nowMs: now }).length, 0);
  assert.equal(tripActive(trip, now + 4 * 3600000), false);
  // Quem desligou os avisos das compras não recebe, mesmo às compras.
  const off = profiles.map((p) => (p.user_id === 'U-pai' ? { ...p, notify: { shopping: false } } : p));
  assert.equal(additionsNotice({ state: { members, shoptrip: [trip] }, profiles: off, senderId: 'U-mae', items, nowMs: now }).length, 0);
});

test('horário só de um dia: o lembrete usa a hora desse dia', () => {
  const ev = { id: 'sw2', title: 'Natação', date: addDays(T, -7), repeat: 'weekly', start: '18:30', members: ['f12'], overrides: { [T]: { start: '19:30' } } };
  assert.equal(run({ events: [ev] }, T, '17:35').filter((r) => r.type === 'events').length, 0);
  const r = run({ events: [ev] }, T, '18:35').filter((x) => x.type === 'events');
  assert.equal(r.length, 1);
  assert.match(r[0].body, /Hoje às 19:30 · 🕐 horário só deste dia/);
  // Na semana seguinte volta à hora normal.
  assert.equal(run({ events: [ev] }, addDays(T, 7), '17:35').filter((x) => x.type === 'events').length, 1);
});

test('extratos por importar: dia 3 às 19h, só para os pais, só as contas que faltam', () => {
  const state = {
    faccounts: [
      { id: 'a', name: 'Santander', kind: 'ordem', lastImport: '2026-09-29' },
      { id: 'b', name: 'Wizink', kind: 'cartao' },
      { id: 'c', name: 'CGD', kind: 'ordem', lastImport: '2026-10-02' },
    ],
    ftx: [{ id: 't1', account: 'b', src: 'import', date: '2026-09-15', amount: -10 }],
  };
  const r = run(state, '2026-10-03', '19:05').filter((x) => x.type === 'extratos');
  assert.deepEqual(who(r), ['U-mae', 'U-pai']);
  assert.equal(r[0].title, '📥 Extratos de setembro');
  assert.match(r[0].body, /^Faltam Santander, Wizink\./);
  assert.equal(run(state, '2026-10-04', '19:05').filter((x) => x.type === 'extratos').length, 0);
  // Tudo importado: não avisa.
  const done = { ...state, faccounts: state.faccounts.map((a) => ({ ...a, lastImport: '2026-10-01' })) };
  assert.equal(run(done, '2026-10-03', '19:05').filter((x) => x.type === 'extratos').length, 0);
});

test('avisos do IPMA: laranja e vermelho do distrito da família, para todos; de noite só os vermelhos', () => {
  const w = (type, level, start, end) => ({ idAreaAviso: 'PTO', awarenessTypeName: type, awarenessLevelID: level, startTime: start, endTime: end, text: 'Ondas de 5 metros.' });
  const ipma = [
    w('Agitação Marítima', 'orange', '2026-12-31T09:00:00', '2027-01-01T06:00:00'),
    w('Vento', 'yellow', '2026-12-31T00:00:00', '2026-12-31T12:00:00'),
    w('Precipitação', 'red', '2027-01-03T09:00:00', '2027-01-03T18:00:00'), // daqui a mais de 24 h: ainda não
    { ...w('Vento', 'red', '2026-12-31T00:00:00', '2026-12-31T12:00:00'), idAreaAviso: 'LSB' }, // outro distrito
  ];
  const state = { emergencia: [{ id: 'ipma', kind: 'ipma', area: 'PTO' }] };
  const at = (date, hhmm) => {
    const [h, m] = hhmm.split(':').map(Number);
    return computeReminders({ state: { members, ...state }, profiles, now: { date, minutes: h * 60 + m }, ipma, nowMs: Date.parse(`${date}T${hhmm}:00Z`) }).filter((r) => r.type === 'ipma');
  };
  const day = at('2026-12-30', '15:00');
  assert.deepEqual(who(day), ['U-f12', 'U-f16', 'U-mae', 'U-pai']); // toda a família
  assert.equal(day[0].title, '🟠 Aviso laranja · 🌊 Agitação Marítima');
  assert.match(day[0].body, /^Porto, amanhã às 09:00 até sexta, 1\/1 às 06:00\. Ondas de 5 metros\.$/);
  assert.equal(new Set(day.map((r) => r.key.split(':U-')[0])).size, 1); // a mesma chave: só se envia uma vez
  assert.equal(at('2026-12-30', '23:30').length, 0); // laranja de noite: fica para as 7h
  assert.equal(at('2026-12-31', '07:10').length, 4);
  const night = computeReminders({ state: { members, ...state }, profiles, now: { date: '2027-01-03', minutes: 2 * 60 }, ipma, nowMs: Date.parse('2027-01-03T02:00:00Z') }).filter((r) => r.type === 'ipma');
  assert.equal(night.length, 4); // vermelho a começar daqui a 7 h: de noite também
  assert.equal(computeReminders({ state: { members }, profiles, now: { date: '2026-12-30', minutes: 900 }, ipma, nowMs: Date.parse('2026-12-30T15:00:00Z') }).filter((r) => r.type === 'ipma').length, 0); // sem distrito
});
